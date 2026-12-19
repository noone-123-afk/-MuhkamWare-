import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Download,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { solveProductMix, type ProductMixInput } from '../utils/productMixSolver';
import { downloadProductMixWorkbook } from '../utils/productMixExcel';
import { AuditReportExportButton } from './AuditReportExportButton';

interface ConstraintRow {
  id: string;
  nameAr: string;
  nameEn: string;
  a: number;
  b: number;
  rhs: number;
}

const DEFAULT_LP_C1 = 40;
const DEFAULT_LP_C2 = 30;
const DEFAULT_CONSTRAINTS: ConstraintRow[] = [
  { id: 'c1', nameAr: 'المواد الخام', nameEn: 'Raw Materials', a: 2, b: 1, rhs: 100 },
  { id: 'c2', nameAr: 'ساعات العمل', nameEn: 'Labor Hours', a: 1, b: 2, rhs: 80 },
];

/**
 * Computes the convex feasible polygon vertices in R^2+ for:
 * x >= 0, y >= 0, a_i*x + b_i*y <= rhs_i
 */
function compute2DFeasiblePolygon(
  constraints: { a: number; b: number; rhs: number }[]
): { x: number; y: number }[] {
  const halfPlanes: { a: number; b: number; c: number }[] = [
    { a: -1, b: 0, c: 0 }, // x >= 0 -> -x <= 0
    { a: 0, b: -1, c: 0 }, // y >= 0 -> -y <= 0
    ...constraints.map((con) => ({ a: con.a, b: con.b, c: con.rhs })),
  ];

  const eps = 1e-7;
  const candidates: { x: number; y: number }[] = [];

  for (let i = 0; i < halfPlanes.length; i++) {
    for (let j = i + 1; j < halfPlanes.length; j++) {
      const h1 = halfPlanes[i];
      const h2 = halfPlanes[j];
      const det = h1.a * h2.b - h2.a * h1.b;
      if (Math.abs(det) < eps) continue;
      const x = (h1.c * h2.b - h2.c * h1.b) / det;
      const y = (h1.a * h2.c - h2.a * h1.c) / det;
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const feasible = halfPlanes.every((hp) => hp.a * x + hp.b * y <= hp.c + 1e-5);
      if (feasible) {
        candidates.push({ x: Math.max(0, x), y: Math.max(0, y) });
      }
    }
  }

  // Deduplicate
  const unique: { x: number; y: number }[] = [];
  for (const pt of candidates) {
    if (!unique.some((u) => Math.hypot(u.x - pt.x, u.y - pt.y) < 1e-4)) {
      unique.push(pt);
    }
  }
  if (unique.length < 2) return unique;

  // Sort counter-clockwise around centroid
  const cx = unique.reduce((s, p) => s + p.x, 0) / unique.length;
  const cy = unique.reduce((s, p) => s + p.y, 0) / unique.length;
  unique.sort((p1, p2) => Math.atan2(p1.y - cy, p1.x - cx) - Math.atan2(p2.y - cy, p2.x - cx));
  return [...unique, unique[0]];
}

export const Unit1LinearProgrammingQuickLab: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [c1, setC1] = useState<number>(DEFAULT_LP_C1);
  const [c2, setC2] = useState<number>(DEFAULT_LP_C2);
  const [mode, setMode] = useState<'continuous' | 'integer'>('continuous');
  const [constraints, setConstraints] = useState<ConstraintRow[]>(DEFAULT_CONSTRAINTS);
  const [downloadingExcel, setDownloadingExcel] = useState(false);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const lpInput: ProductMixInput = useMemo(
    () => ({
      products: [
        {
          name: isAr ? 'منتج 1 (X1)' : 'Product 1 (X1)',
          profit: Number.isFinite(c1) ? c1 : -1,
          minQty: 0,
          maxQty: 1_000_000,
        },
        {
          name: isAr ? 'منتج 2 (X2)' : 'Product 2 (X2)',
          profit: Number.isFinite(c2) ? c2 : -1,
          minQty: 0,
          maxQty: 1_000_000,
        },
      ],
      resources: constraints.map((row) => ({
        name: isAr ? row.nameAr : row.nameEn,
        available: Number.isFinite(row.rhs) ? row.rhs : -1,
      })),
      usage: constraints.map((row) => [
        Number.isFinite(row.a) ? row.a : -1,
        Number.isFinite(row.b) ? row.b : -1,
      ]),
      mode,
    }),
    [c1, c2, constraints, mode, isAr]
  );

  const hasNegativeOrEmpty = useMemo(() => {
    if (!Number.isFinite(c1) || !Number.isFinite(c2) || c1 < 0 || c2 < 0) return true;
    return constraints.some(
      (row) =>
        !Number.isFinite(row.a) ||
        !Number.isFinite(row.b) ||
        !Number.isFinite(row.rhs) ||
        row.a < 0 ||
        row.b < 0 ||
        row.rhs < 0
    );
  }, [c1, c2, constraints]);

  const result = useMemo(() => {
    if (hasNegativeOrEmpty) {
      return solveProductMix({
        ...lpInput,
        products: lpInput.products.map((p) => ({ ...p, profit: -1 })),
      });
    }
    return solveProductMix(lpInput);
  }, [lpInput, hasNegativeOrEmpty]);

  const polygonPoints = useMemo(() => {
    if (hasNegativeOrEmpty || !result.feasible) return [];
    return compute2DFeasiblePolygon(constraints);
  }, [constraints, hasNegativeOrEmpty, result.feasible]);

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas || !result.feasible || polygonPoints.length < 3) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      return;
    }

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const optX1 = result.quantities[0] ?? 0;
    const optX2 = result.quantities[1] ?? 0;
    const maxPolyX = Math.max(...polygonPoints.map((p) => p.x), optX1, 10);
    const maxPolyY = Math.max(...polygonPoints.map((p) => p.y), optX2, 10);
    const xCap = Math.ceil(maxPolyX * 1.25);
    const yCap = Math.ceil(maxPolyY * 1.25);

    const lineColors = ['#0B5394', '#9E7823', '#6D4C41', '#546E7A'];
    const constraintDatasets = constraints.map((con, idx) => {
      const pts: { x: number; y: number }[] = [];
      if (con.a > 0 && con.b > 0) {
        pts.push({ x: 0, y: con.rhs / con.b }, { x: con.rhs / con.a, y: 0 });
      } else if (con.a > 0 && con.b === 0) {
        const vx = con.rhs / con.a;
        pts.push({ x: vx, y: 0 }, { x: vx, y: yCap });
      } else if (con.a === 0 && con.b > 0) {
        const hy = con.rhs / con.b;
        pts.push({ x: 0, y: hy }, { x: xCap, y: hy });
      }
      return {
        label: isAr ? con.nameAr : con.nameEn,
        data: pts,
        borderColor: lineColors[idx % lineColors.length],
        borderWidth: 2,
        borderDash: idx % 2 === 1 ? [5, 4] : undefined,
        pointRadius: 0,
        fill: false,
        showLine: true,
      };
    });

    chartInstanceRef.current = new Chart(canvas, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: isAr ? 'منطقة الحل الممكن (Feasible Region)' : 'Feasible Region',
            data: polygonPoints,
            borderColor: '#137333',
            backgroundColor: 'rgba(19, 115, 51, 0.14)',
            borderWidth: 1.5,
            pointRadius: 2.5,
            showLine: true,
            fill: true,
          },
          ...constraintDatasets,
          {
            label: isAr
              ? `الحل الأمثل (${optX1.toLocaleString('en-US')}, ${optX2.toLocaleString('en-US')})`
              : `Optimal (${optX1.toLocaleString('en-US')}, ${optX2.toLocaleString('en-US')})`,
            data: [{ x: optX1, y: optX2 }],
            backgroundColor: '#C5221F',
            borderColor: '#FFFFFF',
            borderWidth: 2,
            pointRadius: 7,
            pointHoverRadius: 8,
            showLine: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 11, font: { size: 11 } },
          },
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            suggestedMax: xCap,
            title: {
              display: true,
              text: isAr ? 'كمية المنتج الأول (X1)' : 'Product 1 Quantity (X1)',
              font: { size: 11 },
            },
          },
          y: {
            type: 'linear',
            min: 0,
            suggestedMax: yCap,
            title: {
              display: true,
              text: isAr ? 'كمية المنتج الثاني (X2)' : 'Product 2 Quantity (X2)',
              font: { size: 11 },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [constraints, polygonPoints, result, isAr]);

  const handleUpdateConstraint = (
    id: string,
    field: 'a' | 'b' | 'rhs' | 'nameAr' | 'nameEn',
    rawVal: string
  ) => {
    setConstraints((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === 'nameAr' || field === 'nameEn') {
          return { ...row, [field]: rawVal };
        }
        const parsed = rawVal.trim() === '' ? Number.NaN : Number(rawVal);
        return { ...row, [field]: parsed };
      })
    );
  };

  const handleAddConstraint = () => {
    if (constraints.length >= 4) return;
    const n = constraints.length + 1;
    setConstraints((prev) => [
      ...prev,
      {
        id: `c${Date.now()}`,
        nameAr: `قيد المورد ${n}`,
        nameEn: `Resource Constraint ${n}`,
        a: 1,
        b: 1,
        rhs: 55,
      },
    ]);
  };

  const handleRemoveConstraint = (id: string) => {
    if (constraints.length <= 2) return;
    setConstraints((prev) => prev.filter((c) => c.id !== id));
  };

  const handleReset = () => {
    setC1(DEFAULT_LP_C1);
    setC2(DEFAULT_LP_C2);
    setMode('continuous');
    setConstraints(DEFAULT_CONSTRAINTS);
  };

  const handleDownloadExcel = async () => {
    if (!result.feasible) return;
    setDownloadingExcel(true);
    try {
      await downloadProductMixWorkbook({
        lang,
        input: lpInput,
        result,
      });
    } finally {
      setDownloadingExcel(false);
    }
  };

  const x1Opt = result.quantities[0] ?? 0;
  const x2Opt = result.quantities[1] ?? 0;

  return (
    <section
      id="unit1-lp-lab"
      aria-label={
        isAr
          ? 'حاسبة البرمجة الخطية وتخصيص الموارد'
          : 'Linear Programming Simplex Calculator'
      }
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0B5394] shrink-0" />
            <h3 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? 'حاسبة البرمجة الخطية وتخصيص الموارد (Linear Programming — Simplex)'
                : 'Linear Programming & Resource Allocation Calculator (Simplex)'}
            </h3>
            <span
              dir="ltr"
              className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]"
            >
              Simplex Solver · Protected .xlsx
            </span>
          </div>
          <p className="text-xs text-[#5A6B7C]">
            {isAr
              ? 'تعظيم الربح وتحديد الكميات المثلى للإنتاج (X1, X2) تحت قيود الموارد المحدودة مع حساب أسعار الظل.'
              : 'Maximize total profit and determine optimal production quantities (X1, X2) under scarce resource constraints with shadow prices.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {result.feasible && (
            <AuditReportExportButton
              variant="compact"
              toolName={isAr ? 'البرمجة الخطية (Simplex LP)' : 'Linear Programming (Simplex)'}
              fileName="linear-programming-audit"
              isValid={result.feasible}
              mandatoryValues={[c1, c2, result.totalProfit]}
              inputs={[
                { label: isAr ? 'ربح X1 (C1)' : 'Profit X1 (C1)', value: c1 },
                { label: isAr ? 'ربح X2 (C2)' : 'Profit X2 (C2)', value: c2 },
                ...constraints.map((con) => ({
                  label: isAr ? con.nameAr : con.nameEn,
                  value: `${con.a}·X1 + ${con.b}·X2 <= ${con.rhs}`,
                })),
              ]}
              equations={[
                { name: 'Objective Function', formula: 'Max Z = C1*X1 + C2*X2' },
                { name: 'Resource Limits', formula: 'Sum(a_ij * X_j) <= RHS_i' },
              ]}
              results={[
                { label: isAr ? 'الكمية المثلى X1*' : 'Optimal X1*', value: x1Opt },
                { label: isAr ? 'الكمية المثلى X2*' : 'Optimal X2*', value: x2Opt },
                { label: isAr ? 'أقصى ربح Z*' : 'Maximum Profit Z*', value: result.totalProfit },
              ]}
              interpretation={
                isAr
                  ? `لتحقيق أقصى ربح (${result.totalProfit})، يُوصى بإنتاج ${x1Opt} وحدة من المنتج 1 و ${x2Opt} وحدة من المنتج 2.`
                  : `To maximize profit (${result.totalProfit}), produce ${x1Opt} units of Product 1 and ${x2Opt} units of Product 2.`
              }
            />
          )}

          <button
            type="button"
            onClick={handleDownloadExcel}
            disabled={downloadingExcel || !result.feasible}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5C29] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {downloadingExcel
                ? isAr
                  ? 'جاري التصدير...'
                  : 'Exporting...'
                : isAr
                ? 'تحميل نموذج Excel المدقق (.xlsx)'
                : 'Download Audited LP (.xlsx)'}
            </span>
          </button>

          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research/product-mix')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] whitespace-nowrap shrink-0"
          >
            <span>{isAr ? 'النموذج المتقدم (10×8)' : 'Full 10×8 Matrix'}</span>
            <ForwardArrow className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعادة المثال' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Mode Switch & Objective Function */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end bg-[#FAF9F6] border border-[#E3E0D8] p-4 sm:p-5">
        <div className="lg:col-span-8 space-y-2">
          <p className="text-xs font-bold text-[#122D4A]">
            {isAr
              ? 'دالة الهدف (تعظيم الربح): Maximize Z = C1·X1 + C2·X2'
              : 'Objective Function (Maximize Profit): Z = C1·X1 + C2·X2'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <span dir="ltr" className="text-sm font-mono-num font-bold text-[#122D4A]">
              Z =
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder={isAr ? 'مثال: 40' : 'e.g. 40'}
                value={Number.isFinite(c1) ? c1 : ''}
                onChange={(e) =>
                  setC1(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                aria-label={isAr ? 'ربح المنتج الأول C1' : 'Product 1 Profit C1'}
                className="w-28 px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
              <span dir="ltr" className="text-xs font-mono-num font-bold text-[#122D4A]">
                × X1 +
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder={isAr ? 'مثال: 30' : 'e.g. 30'}
                value={Number.isFinite(c2) ? c2 : ''}
                onChange={(e) =>
                  setC2(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                aria-label={isAr ? 'ربح المنتج الثاني C2' : 'Product 2 Profit C2'}
                className="w-28 px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
              <span dir="ltr" className="text-xs font-mono-num font-bold text-[#122D4A]">
                × X2
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-1.5">
          <p className="text-xs font-semibold text-[#5A6B7C]">
            {isAr ? 'نوع متغيرات القرار' : 'Decision Variable Type'}
          </p>
          <div className="grid grid-cols-2 border border-[#D3E0EE] bg-white p-1 gap-1">
            <button
              type="button"
              onClick={() => setMode('continuous')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'continuous'
                  ? 'bg-[#122D4A] text-white'
                  : 'text-[#4A5E73] hover:text-[#122D4A]'
              }`}
            >
              {isAr ? 'مستمر (LP)' : 'Continuous (LP)'}
            </button>
            <button
              type="button"
              onClick={() => setMode('integer')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'integer'
                  ? 'bg-[#122D4A] text-white'
                  : 'text-[#4A5E73] hover:text-[#122D4A]'
              }`}
            >
              {isAr ? 'أعداد صحيحة (ILP)' : 'Integer (ILP)'}
            </button>
          </div>
        </div>
      </div>

      {/* Constraints Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#122D4A]">
            {isAr
              ? 'قيود الموارد المحدودة (Constraints: a·X1 + b·X2 ≤ المتاح)'
              : 'Scarce Resource Constraints (a·X1 + b·X2 ≤ Available RHS)'}
          </p>
          {constraints.length < 4 && (
            <button
              type="button"
              onClick={handleAddConstraint}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة قيد مورد إضافي' : 'Add Resource Constraint'}</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {constraints.map((con, idx) => (
            <div
              key={con.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center bg-[#FAF9F6] border border-[#EFECE4] p-3"
            >
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={isAr ? con.nameAr : con.nameEn}
                  onChange={(e) =>
                    handleUpdateConstraint(con.id, isAr ? 'nameAr' : 'nameEn', e.target.value)
                  }
                  placeholder={isAr ? `قيد ${idx + 1}` : `Constraint ${idx + 1}`}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold text-[#122D4A] bg-white border border-[#E3E0D8]"
                />
              </div>

              <div className="md:col-span-8 flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  placeholder={isAr ? 'معامل X1' : 'Coeff a'}
                  value={Number.isFinite(con.a) ? con.a : ''}
                  onChange={(e) => handleUpdateConstraint(con.id, 'a', e.target.value)}
                  className="w-24 px-2.5 py-1.5 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
                <span dir="ltr" className="text-xs font-mono-num font-bold text-[#122D4A]">
                  X1 +
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  placeholder={isAr ? 'معامل X2' : 'Coeff b'}
                  value={Number.isFinite(con.b) ? con.b : ''}
                  onChange={(e) => handleUpdateConstraint(con.id, 'b', e.target.value)}
                  className="w-24 px-2.5 py-1.5 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
                <span dir="ltr" className="text-xs font-mono-num font-bold text-[#122D4A]">
                  X2 ≤
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  placeholder={isAr ? 'المتاح (RHS)' : 'RHS'}
                  value={Number.isFinite(con.rhs) ? con.rhs : ''}
                  onChange={(e) => handleUpdateConstraint(con.id, 'rhs', e.target.value)}
                  className="w-28 px-2.5 py-1.5 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div className="md:col-span-1 flex justify-end">
                {constraints.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveConstraint(con.id)}
                    aria-label={isAr ? 'حذف القيد' : 'Remove constraint'}
                    className="p-1.5 text-[#C5221F] hover:bg-[#FCE8E6] border border-transparent hover:border-[#C5221F] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Results & Feasible Region */}
      {hasNegativeOrEmpty || !result.feasible ? (
        <div className="bg-[#FCE8E6] border border-[#C5221F] p-5 flex items-start gap-3 text-sm text-[#C5221F] font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>
            {hasNegativeOrEmpty
              ? isAr
                ? 'يرجى إدخال قيم رقمية غير سالبة لجميع معاملات دالة الهدف والقيود لحساب الحل الأمثل.'
                : 'Please enter valid non-negative numeric values for objective coefficients and constraints.'
              : result.unbounded
              ? isAr
                ? 'النموذج غير مقيد (Unbounded): تأكد من وجود قيود تحدّ الكميات المثلى.'
                : 'The LP model is unbounded: ensure resource constraints bound all active products.'
              : isAr
              ? 'لا يوجد حل ممكن (Infeasible) يفي بجميع القيود معاً.'
              : 'No feasible solution satisfies all constraints simultaneously.'}
          </span>
        </div>
      ) : (
        <div className="bg-[#F4F5F7] border border-[#E3E0D8] p-5 sm:p-6 space-y-5">
          {/* Optimal KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'الكمية المثلى من المنتج الأول (X1*)' : 'Optimal Product 1 (X1*)'}
              </p>
              <p
                dir="ltr"
                className="text-2xl font-bold font-mono-num tabular-nums text-[#0B5394]"
              >
                {x1Opt.toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-normal text-[#5A6B7C]">
                  {isAr ? 'وحدة' : 'units'}
                </span>
              </p>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'الكمية المثلى من المنتج الثاني (X2*)' : 'Optimal Product 2 (X2*)'}
              </p>
              <p
                dir="ltr"
                className="text-2xl font-bold font-mono-num tabular-nums text-[#0B5394]"
              >
                {x2Opt.toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-normal text-[#5A6B7C]">
                  {isAr ? 'وحدة' : 'units'}
                </span>
              </p>
            </div>

            <div className="bg-[#E6F4EA] border border-[#9CD4AC] p-4">
              <p className="text-[11px] text-[#0F5C29] mb-1">
                {isAr ? 'أقصى ربح إجمالي ممكن (Z*)' : 'Maximum Total Profit (Z*)'}
              </p>
              <p
                dir="ltr"
                className="text-2xl font-bold font-mono-num tabular-nums text-[#137333]"
              >
                {result.totalProfit.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Feasible Region Plot */}
            <div className="lg:col-span-6 bg-white border border-[#E3E0D8] p-4 space-y-2.5 flex flex-col">
              <h4 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#137333]" />
                <span>
                  {isAr
                    ? 'منطقة الحل الممكن والنقطة المثلى (2D Feasible Region)'
                    : 'Feasible Region & Optimal Corner Point'}
                </span>
              </h4>
              <div className="h-60 w-full flex-1" dir="ltr">
                <canvas ref={chartCanvasRef} />
              </div>
            </div>

            {/* Resource Sensitivity & Bottleneck Table */}
            <div className="lg:col-span-6 bg-white border border-[#E3E0D8] p-4 space-y-3 overflow-x-auto">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? 'استغلال الموارد وأسعار الظل (Bottleneck & Shadow Price)'
                  : 'Resource Utilization & Shadow Prices'}
              </h4>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                    <th className="py-2 px-2.5 text-start">{isAr ? 'المورد' : 'Resource'}</th>
                    <th className="py-2 px-2.5 text-end">{isAr ? 'المستخدم / المتاح' : 'Used / Avail'}</th>
                    <th className="py-2 px-2.5 text-end">{isAr ? 'سعر الظل' : 'Shadow Price'}</th>
                    <th className="py-2 px-2.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {result.resourceSensitivity.map((r) => (
                    <tr key={r.index}>
                      <td className="py-2 px-2.5 font-semibold text-[#122D4A]">{r.name}</td>
                      <td dir="ltr" className="py-2 px-2.5 text-end font-mono-num tabular-nums text-[#3B4E62]">
                        {r.used.toLocaleString('en-US')} / {r.available.toLocaleString('en-US')}
                      </td>
                      <td dir="ltr" className="py-2 px-2.5 text-end font-mono-num tabular-nums font-bold text-[#0B5394]">
                        +{r.shadowPrice.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5">
                        {r.isBottleneck ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#7A5B11]">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>{isAr ? 'عنق زجاجة' : 'Bottleneck'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#137333]">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>
                              {isAr
                                ? `فائض ${r.remaining.toLocaleString('en-US')}`
                                : `Slack ${r.remaining.toLocaleString('en-US')}`}
                            </span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-[#5A6B7C] leading-relaxed">
                {isAr
                  ? 'ملاحظة: سعر الظل يوضح مقدار الزيادة في أقصى ربح (Z*) عند إضافة وحدة واحدة من مورد عنق الزجاجة.'
                  : 'Note: Shadow Price quantifies the marginal gain in Z* from adding one extra unit of a bottleneck resource.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Practical Factory Guide */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3">
        <p className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-[#9E7823]" />
          <span>
            {isAr
              ? 'دليل الاستخدام العملي: كيف تستخدم البرمجة الخطية في مصنعك؟'
              : 'Practical Factory Guide: Applying Linear Programming on the Floor'}
          </span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">01</p>
            <p className="font-bold text-[#122D4A]">{isAr ? 'تحديد الهدف' : 'Define the Objective'}</p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'حدد هامش ربح كل وحدة منتجة (C1, C2) بعد خصم التكاليف المتغيرة المباشرة.'
                : 'Specify net unit contribution profit (C1, C2) after direct variable costs.'}
            </p>
          </div>
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">02</p>
            <p className="font-bold text-[#122D4A]">{isAr ? 'حصر القيود النادرة' : 'Identify Constraints'}</p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'سجل سقف الموارد الحقيقي خلال الوردية أو الشهر: ساعات تشغيل الآلات، العمالة، أو المواد الخام.'
                : 'Capture hard shift or monthly capacities: machine hours, labor hours, and raw materials.'}
            </p>
          </div>
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">03</p>
            <p className="font-bold text-[#122D4A]">{isAr ? 'تفسير الكميات المثلى' : 'Execute Optimal Mix'}</p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'اعتمد خطة التشغيل وفق قيم (X1*, X2*)؛ ولا تنتج دائماً المنتج الأعلى سعراً إذا كان يستهلك عنق الزجاجة.'
                : 'Schedule X1* and X2* rather than chasing only the highest-margin product blindly.'}
            </p>
          </div>
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">04</p>
            <p className="font-bold text-[#122D4A]">{isAr ? 'استثمار سعر الظل' : 'Leverage Shadow Prices'}</p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'إذا كان سعر الظل لساعات العمل +15 وتكلفة الساعة الإضافية 8، فإن العمل الإضافي يرفع صافي الربح.'
                : 'If overtime costs 8/hr and the Labor Shadow Price is +15, adding overtime increases net profit.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

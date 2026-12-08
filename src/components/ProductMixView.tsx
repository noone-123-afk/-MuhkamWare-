import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_PRODUCT_MIX_AR,
  DEFAULT_PRODUCT_MIX_EN,
  type ProductMixInput,
  solveProductMix,
} from '../utils/productMixSolver';
import { downloadProductMixWorkbook } from '../utils/productMixExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';

type ProductTab = 'tool' | 'solver' | 'overview';

const VBA_PRODUCT_MIX = `Sub RunProductMix()
    SolverReset
    SolverOk SetCell:="$B$20", MaxMinVal:=1, ByChange:="$B$4:$K$4", Engine:=2
    SolverAdd CellRef:="$L$8:$L$15", Relation:=1, FormulaText:="$M$8:$M$15"
    SolverAdd CellRef:="$B$4:$K$4", Relation:=3, FormulaText:="$B$17:$K$17"
    SolverAdd CellRef:="$B$4:$K$4", Relation:=1, FormulaText:="$B$18:$K$18"
    If Range("Mode").Value = "صحيح" Or Range("Mode").Value = "Integer" Then
        SolverAdd CellRef:="$B$4:$K$4", Relation:=4
    End If
    SolverOptions Integer:=0, AssumeNonNeg:=True
    SolverSolve UserFinish:=True
End Sub`;

export const ProductMixView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<ProductTab>('tool');
  const [input, setInput] = useState<ProductMixInput>(() =>
    isAr ? DEFAULT_PRODUCT_MIX_AR : DEFAULT_PRODUCT_MIX_EN
  );
  const [downloading, setDownloading] = useState(false);
  const [copiedVba, setCopiedVba] = useState(false);

  const result = useMemo(() => solveProductMix(input), [input]);

  const loadPreset = (preset: 'default' | 'integer' | 'bakery') => {
    const base = isAr ? DEFAULT_PRODUCT_MIX_AR : DEFAULT_PRODUCT_MIX_EN;
    if (preset === 'default') {
      setInput({ ...base, mode: 'continuous' });
    } else if (preset === 'integer') {
      setInput({ ...base, mode: 'integer' });
    } else {
      setInput({
        products: [
          { name: isAr ? 'خبز صامولي' : 'Sourdough Loaf', profit: 14, minQty: 10, maxQty: 120, currentQty: 40 },
          { name: isAr ? 'كرواسون زبدة' : 'Butter Croissant', profit: 22, minQty: 5, maxQty: 90, currentQty: 30 },
          { name: isAr ? 'فطيرة جبن' : 'Cheese Pastry', profit: 18, minQty: 0, maxQty: 100, currentQty: 25 },
          { name: isAr ? 'كيك يومي' : 'Pound Cake', profit: 45, minQty: 0, maxQty: 40, currentQty: 10 },
        ],
        resources: [
          { name: isAr ? 'ساعات الفرن' : 'Oven Hours', available: 160 },
          { name: isAr ? 'ساعات التحضير' : 'Prep Labor Hours', available: 140 },
          { name: isAr ? 'الدقيق والزبدة (كغ)' : 'Flour & Butter (kg)', available: 210 },
        ],
        usage: [
          [1.2, 1.8, 1.4, 3.0],
          [0.8, 1.5, 1.1, 2.5],
          [1.5, 2.0, 1.2, 3.8],
        ],
        mode: 'integer',
      });
    }
  };

  const addProduct = () => {
    if (input.products.length >= 10) return;
    const idx = input.products.length + 1;
    setInput((prev) => ({
      ...prev,
      products: [
        ...prev.products,
        {
          name: isAr ? `منتج ${idx}` : `Product ${idx}`,
          profit: 25,
          minQty: 0,
          maxQty: 1000000,
          currentQty: 0,
        },
      ],
      usage: prev.usage.map((row) => [...row, 1]),
    }));
  };

  const removeProduct = () => {
    if (input.products.length <= 2) return;
    setInput((prev) => ({
      ...prev,
      products: prev.products.slice(0, -1),
      usage: prev.usage.map((row) => row.slice(0, -1)),
    }));
  };

  const addResource = () => {
    if (input.resources.length >= 8) return;
    const idx = input.resources.length + 1;
    setInput((prev) => ({
      ...prev,
      resources: [
        ...prev.resources,
        { name: isAr ? `مورد ${idx}` : `Resource ${idx}`, available: 80 },
      ],
      usage: [...prev.usage, new Array(prev.products.length).fill(1)],
    }));
  };

  const removeResource = () => {
    if (input.resources.length <= 1) return;
    setInput((prev) => ({
      ...prev,
      resources: prev.resources.slice(0, -1),
      usage: prev.usage.slice(0, -1),
    }));
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadProductMixWorkbook({ lang, input, result });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyVba = async () => {
    try {
      await navigator.clipboard.writeText(VBA_PRODUCT_MIX);
      setCopiedVba(true);
      setTimeout(() => setCopiedVba(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'بحوث العمليات' : 'Operations Research'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'خلطة المنتجات' : 'Product Mix'}
          </span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering/operations-research')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى بحوث العمليات' : 'Back to Operations Research'}</span>
        </Link>
      </div>

      {/* Product Header + Primary Download */}
      <section className="py-10 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-[66ch]">
          <p className="text-xs font-medium text-[#9E7823] mb-2">
            {isAr
              ? 'المنتج 03 · شبكة مرنة حتى 10 منتجات × 8 موارد مع تحليل الحساسية والأسعار الظل'
              : 'Product 03 · Flexible 10×8 Production Mix with Bottleneck Sensitivity Analysis'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'قالب خلطة المنتجات في Excel: تعظيم الربح واكتشاف الموارد الحرجة'
              : 'Excel Product Mix Optimizer: Maximize Profit & Pinpoint Bottlenecks'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'حدد كمية الإنتاج المثلى لكل منتج في ظل قيود الماكينات والعمالة والمواد، وقارن الحل المستمر بالصحيح، واكتشف أي مورد يرفع ربحك فور توسعته.'
              : 'Find the profit-maximizing production quantities under machine, labor, and material constraints—comparing continuous LP vs. integer ILP and quantifying bottleneck expansion value.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <MethodologyTransparencyButton toolId="product-mix" />
          <AuditReportExportButton
            toolName={
              isAr
                ? 'محسّن خلطة المنتجات الإنتاجية (Product Mix LP/ILP)'
                : 'Product Mix Profit Optimizer (LP/ILP)'
            }
            fileName="product-mix-audit"
            isValid={
              result.feasible &&
              input.products.every(
                (p) =>
                  Number.isFinite(p.profit) &&
                  Number.isFinite(p.minQty) &&
                  Number.isFinite(p.maxQty) &&
                  p.minQty >= 0 &&
                  p.maxQty >= p.minQty
              ) &&
              input.resources.every((r) => Number.isFinite(r.available) && r.available >= 0) &&
              input.usage.every((row) => row.every((u) => Number.isFinite(u) && u >= 0))
            }
            mandatoryValues={[
              ...input.products.flatMap((p) => [p.profit, p.minQty, p.maxQty]),
              ...input.resources.map((r) => r.available),
              ...input.usage.flat(),
            ]}
            inputs={[
              {
                label: isAr ? 'نمط الحل' : 'Solver Mode',
                value:
                  input.mode === 'integer'
                    ? isAr
                      ? 'صحيح (Integer ILP)'
                      : 'Integer ILP'
                    : isAr
                    ? 'مستمر (Continuous LP)'
                    : 'Continuous LP',
              },
              {
                label: isAr ? 'المنتجات والربح/وحدة' : 'Products & Unit Profit',
                value: input.products.map((p) => `${p.name}:${p.profit}`).join(' | '),
              },
              {
                label: isAr ? 'سعات الموارد المتاحة' : 'Resource Capacities',
                value: input.resources.map((r) => `${r.name}:${r.available}`).join(' | '),
              },
            ]}
            equations={[
              {
                name: 'Objective Function (Maximize Profit)',
                formula: 'max Z = Σ_j (Profit_j · x_j)',
              },
              {
                name: 'Resource Capacity & Bound Constraints',
                formula: 'Σ_j (a_ij · x_j) ≤ Available_i , Min_j ≤ x_j ≤ Max_j',
              },
            ]}
            results={[
              { label: isAr ? 'أقصى ربح إجمالي' : 'Optimal Total Profit', value: result.totalProfit.toFixed(2) },
              {
                label: isAr ? 'كميات الإنتاج المثلى' : 'Optimal Quantities',
                value: input.products
                  .map((p, idx) => `${p.name}=${result.quantities[idx]?.toFixed(2) ?? 0}`)
                  .join(' | '),
              },
              {
                label: isAr ? 'الموارد المختنقة (Bottlenecks)' : 'Binding Bottlenecks',
                value:
                  result.resourceSensitivity
                    .filter((rs) => rs.isBottleneck)
                    .map((rs) => `${rs.name} (SP=${rs.shadowPrice.toFixed(2)})`)
                    .join(' | ') || (isAr ? 'لا يوجد' : 'None'),
              },
            ]}
            interpretation={
              isAr
                ? `يحقق مزيج الإنتاج الأمثل (${input.mode === 'integer' ? 'الصحيح' : 'المستمر'}) ربحاً إجمالياً قدره ${result.totalProfit.toFixed(2)} ضمن جميع قيود الطاقة المتاحة للموارد.`
                : `The optimal ${input.mode} production mix achieves a total profit of ${result.totalProfit.toFixed(2)} within all resource capacity bounds.`
            }
          />
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري تجهيز الملف...'
                  : 'Preparing Workbook...'
                : isAr
                ? 'تنزيل قالب خلطة المنتجات (.xlsx)'
                : 'Download Product Mix (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="product-mix" className="mt-4" />

      {/* Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'tool',
              ar: 'النموذج التفاعلي وتحليل الحساسية',
              en: 'Interactive Model & Sensitivity',
            },
            {
              id: 'solver',
              ar: 'إعدادات Solver وكود VBA',
              en: 'Solver Setup & VBA Code',
            },
            {
              id: 'overview',
              ar: 'دليل القرار وحدود الاستخدام',
              en: 'Decision Guide & Limitations',
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#122D4A] text-white border-[#122D4A] font-semibold'
                : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {/* TAB 1: Interactive Product Mix */}
      {activeTab === 'tool' && (
        <div className="space-y-10 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr
                    ? `مصفوفة المنتجات والموارد (${input.products.length} × ${input.resources.length})`
                    : `Products & Resources Matrix (${input.products.length} × ${input.resources.length})`}
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'يدعم حتى 10 منتجات × 8 موارد مع التبديل الفوري بين الحل المستمر والصحيح.'
                    : 'Supports up to 10 products × 8 resources with instant Continuous vs. Integer solving.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadPreset('default')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'مثال الدليل مستمر (2,290.91)' : 'Guide Continuous (2,290.91)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('integer')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  {isAr ? 'مثال الدليل صحيح (2,280)' : 'Guide Integer (2,280)'}
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('bakery')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  {isAr ? 'مثال مخبز (4 منتجات)' : 'Bakery Case (4 Products)'}
                </button>
              </div>
            </div>

            {/* Grid Size + Continuous vs Integer Mode Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={addProduct}
                  disabled={input.products.length >= 10}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إضافة منتج' : 'Add Product'}</span>
                </button>
                <button
                  type="button"
                  onClick={removeProduct}
                  disabled={input.products.length <= 2}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حذف منتج' : 'Remove Product'}</span>
                </button>
                <button
                  type="button"
                  onClick={addResource}
                  disabled={input.resources.length >= 8}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إضافة مورد' : 'Add Resource'}</span>
                </button>
                <button
                  type="button"
                  onClick={removeResource}
                  disabled={input.resources.length <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حذف مورد' : 'Remove Resource'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#122D4A]">
                  {isAr ? 'وضع الحل:' : 'Mode:'}
                </span>
                <button
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, mode: 'continuous' }))}
                  className={`px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                    input.mode === 'continuous'
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {isAr ? 'مستمر (كسور + حساسية كاملة)' : 'Continuous (LP + Full Sensitivity)'}
                </button>
                <button
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, mode: 'integer' }))}
                  className={`px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                    input.mode === 'integer'
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {isAr ? 'صحيح (وحدات كاملة)' : 'Integer (Whole Units)'}
                </button>
              </div>
            </div>

            {/* Editable Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2.5 px-3 text-start font-semibold w-48">
                      {isAr ? 'البند \\ المنتج' : 'Parameter \\ Product'}
                    </th>
                    {input.products.map((prod, pIdx) => (
                      <th key={pIdx} className="p-1.5">
                        <input
                          type="text"
                          value={prod.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInput((prev) => ({
                              ...prev,
                              products: prev.products.map((item, i) =>
                                i === pIdx ? { ...item, name: val } : item
                              ),
                            }));
                          }}
                          className="w-full py-1 px-2 text-center font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                        />
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-center font-semibold w-32">
                      {isAr ? 'المتاح' : 'Available'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                      {isAr ? 'ربح الوحدة' : 'Unit Profit'}
                    </td>
                    {input.products.map((prod, pIdx) => (
                      <td key={pIdx} className="p-1.5">
                        <input
                          type="number"
                          step="any"
                          value={Number.isFinite(prod.profit) ? prod.profit : ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              products: prev.products.map((item, i) =>
                                i === pIdx ? { ...item, profit: val } : item
                              ),
                            }));
                          }}
                          className={`w-full py-1 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                            !Number.isFinite(prod.profit)
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-center text-xs text-[#94A3B8]">—</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-medium text-[#4A5E73]">
                      {isAr ? 'الحد الأدنى للإنتاج' : 'Min Qty'}
                    </td>
                    {input.products.map((prod, pIdx) => (
                      <td key={pIdx} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={Number.isFinite(prod.minQty) ? prod.minQty : ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              products: prev.products.map((item, i) =>
                                i === pIdx ? { ...item, minQty: val } : item
                              ),
                            }));
                          }}
                          className={`w-full py-1 px-2 text-center font-mono-num border focus:outline-none ${
                            !Number.isFinite(prod.minQty) ||
                            prod.minQty < 0 ||
                            (Number.isFinite(prod.maxQty) && prod.minQty > prod.maxQty)
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#122D4A] bg-[#FAF9F6] border-[#E3E0D8] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-center text-xs text-[#94A3B8]">—</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-medium text-[#4A5E73]">
                      {isAr ? 'الحد الأقصى للإنتاج' : 'Max Qty'}
                    </td>
                    {input.products.map((prod, pIdx) => (
                      <td key={pIdx} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={
                            Number.isFinite(prod.maxQty)
                              ? prod.maxQty >= 1e6
                                ? 999999
                                : prod.maxQty
                              : ''
                          }
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              products: prev.products.map((item, i) =>
                                i === pIdx ? { ...item, maxQty: val } : item
                              ),
                            }));
                          }}
                          className={`w-full py-1 px-2 text-center font-mono-num border focus:outline-none ${
                            !Number.isFinite(prod.maxQty) ||
                            prod.maxQty < 0 ||
                            (Number.isFinite(prod.minQty) && prod.maxQty < prod.minQty)
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#122D4A] bg-[#FAF9F6] border-[#E3E0D8] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-center text-xs text-[#94A3B8]">—</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-medium text-[#4A5E73]">
                      {isAr ? 'الكمية الحالية (للمقارنة)' : 'Current Plan Qty'}
                    </td>
                    {input.products.map((prod, pIdx) => (
                      <td key={pIdx} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={
                            prod.currentQty !== undefined && Number.isFinite(prod.currentQty)
                              ? prod.currentQty
                              : ''
                          }
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? undefined : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              products: prev.products.map((item, i) =>
                                i === pIdx ? { ...item, currentQty: val } : item
                              ),
                            }));
                          }}
                          className="w-full py-1 px-2 text-center font-mono-num text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                        />
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-center text-xs text-[#94A3B8]">—</td>
                  </tr>

                  {/* Resource rows */}
                  {input.resources.map((res, rIdx) => (
                    <tr key={rIdx} className="bg-[#FAF9F6]/50">
                      <td className="p-1.5">
                        <input
                          type="text"
                          value={res.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInput((prev) => ({
                              ...prev,
                              resources: prev.resources.map((item, i) =>
                                i === rIdx ? { ...item, name: val } : item
                              ),
                            }));
                          }}
                          className="w-full py-1.5 px-2 font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                        />
                      </td>
                      {input.products.map((_, pIdx) => {
                        const uVal = input.usage[rIdx]?.[pIdx] ?? 0;
                        return (
                          <td key={pIdx} className="p-1.5">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={Number.isFinite(uVal) ? uVal : ''}
                              onChange={(e) => {
                                const raw = e.target.value;
                                const val = raw.trim() === '' ? Number.NaN : Number(raw);
                                setInput((prev) => ({
                                  ...prev,
                                  usage: prev.usage.map((row, ri) =>
                                    ri === rIdx
                                      ? row.map((v, pi) => (pi === pIdx ? val : v))
                                      : row
                                  ),
                                }));
                              }}
                              className={`w-full py-1 px-2 text-center font-mono-num border focus:outline-none ${
                                !Number.isFinite(uVal) || uVal < 0
                                  ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                  : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                              }`}
                            />
                          </td>
                        );
                      })}
                      <td className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={Number.isFinite(res.available) ? res.available : ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              resources: prev.resources.map((item, i) =>
                                i === rIdx ? { ...item, available: val } : item
                              ),
                            }));
                          }}
                          className={`w-full py-1.5 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                            !Number.isFinite(res.available) || res.available < 0
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Validation / Results */}
          {!result.feasible ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#C5221F]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {input.products.some(
                    (p) =>
                      !Number.isFinite(p.profit) ||
                      !Number.isFinite(p.minQty) ||
                      !Number.isFinite(p.maxQty)
                  ) ||
                  input.resources.some((r) => !Number.isFinite(r.available)) ||
                  input.usage.some((row) => row.some((u) => !Number.isFinite(u)))
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : result.unbounded
                    ? isAr
                      ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — المسألة غير محدودة (Unbounded)'
                      : 'Model Is Unbounded'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — تعذر إيجاد حل يحقق جميع القيود'
                    : 'No Feasible Solution Found'}
                </p>
                <p>
                  {input.products.some(
                    (p) =>
                      !Number.isFinite(p.profit) ||
                      !Number.isFinite(p.minQty) ||
                      !Number.isFinite(p.maxQty)
                  ) ||
                  input.resources.some((r) => !Number.isFinite(r.available)) ||
                  input.usage.some((row) => row.some((u) => !Number.isFinite(u)))
                    ? isAr
                      ? 'أدخل جميع القيم الرقمية المطلوبة للأرباح والحدود واستهلاك الموارد.'
                      : 'Enter all required profit, bounds, and resource usage numbers.'
                    : isAr
                    ? 'تأكد من أن 0 ≤ Min ≤ Max، واستهلاك الموارد المتاحة ≥ 0، وأن الحد الأدنى لا يتجاوز طاقة الموارد.'
                    : 'Verify 0 <= Min <= Max, resource capacities >= 0, and minimum bounds do not exceed available capacity.'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Executive KPIs */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'الربح الإجمالي الأمثل' : 'Optimal Total Profit'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.totalProfit.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'ربح الخطة الحالية' : 'Current Plan Profit'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.currentPlanProfit !== null
                      ? result.currentPlanProfit.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })
                      : '—'}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'الربح الإضافي المكتسب' : 'Profit Gain vs. Current'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#137333]">
                    {result.profitImprovementAmount !== null
                      ? `+${result.profitImprovementAmount.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}${
                          result.profitImprovementPercent !== null
                            ? ` (${result.profitImprovementPercent}%)`
                            : ''
                        }`
                      : '—'}
                  </p>
                </div>
                <div className="bg-[#E6F4EA] border border-[#B7DFC3] text-[#137333] p-5">
                  <p className="text-xs opacity-85 mb-1">
                    {isAr ? 'وضع التحسين' : 'Optimization Mode'}
                  </p>
                  <p className="text-lg font-bold flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>
                      {result.mode === 'integer'
                        ? isAr
                          ? 'أعداد صحيحة (ILP)'
                          : 'Integer (ILP)'
                        : isAr
                        ? 'مستمر (Simplex LP)'
                        : 'Continuous (LP)'}
                    </span>
                  </p>
                </div>
              </section>

              {/* Optimal Quantities & Resource Utilization */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-6 bg-white border border-[#E3E0D8] overflow-hidden">
                  <div className="p-6 border-b border-[#E3E0D8]">
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr ? 'الكميات المثلى ونطاق استقرار الربح' : 'Optimal Quantities & Profit Stability'}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                          <th className="py-2.5 px-4 text-start font-semibold">
                            {isAr ? 'المنتج' : 'Product'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'الكمية المثلى' : 'Optimal Qty'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'الربح' : 'Contribution'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'مدى ثبات الربح' : 'Profit Stability Range'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {result.productSensitivity.map((ps) => {
                          const minP =
                            ps.allowableDecrease === null
                              ? '−∞'
                              : Number((ps.profit - ps.allowableDecrease).toFixed(2));
                          const maxP =
                            ps.allowableIncrease === null
                              ? '+∞'
                              : Number((ps.profit + ps.allowableIncrease).toFixed(2));
                          return (
                            <tr key={ps.index} className="hover:bg-[#FAF9F6]">
                              <td className="py-2.5 px-4 font-semibold text-[#122D4A]">
                                {ps.name}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num font-bold bg-[#FFF8E1]">
                                {result.mode === 'integer'
                                  ? ps.qty
                                  : ps.qty.toLocaleString('en-US', {
                                      maximumFractionDigits: 2,
                                    })}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num">
                                {(ps.qty * ps.profit).toLocaleString('en-US', {
                                  maximumFractionDigits: 2,
                                })}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num text-xs text-[#4A5E73]" dir="ltr">
                                [{minP}, {maxP}]
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="lg:col-span-6 bg-white border border-[#E3E0D8] p-6 space-y-4">
                  <h3 className="text-lg font-bold text-[#122D4A]">
                    {isAr ? 'استغلال الموارد وتحديد الاختناقات' : 'Resource Utilization & Bottlenecks'}
                  </h3>
                  <div className="space-y-4">
                    {result.resourceSensitivity.map((rs) => {
                      const pct = rs.available > 0 ? Math.min(100, (rs.used / rs.available) * 100) : 0;
                      return (
                        <div key={rs.index} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-semibold text-[#122D4A]">{rs.name}</span>
                            <span className="font-mono-num text-[#3B4E62]">
                              {rs.used.toLocaleString('en-US', { maximumFractionDigits: 2 })} /{' '}
                              {rs.available.toLocaleString('en-US', { maximumFractionDigits: 2 })} (
                              {pct.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="h-2.5 bg-[#EFECE4] overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                rs.isBottleneck ? 'bg-[#C89B3C]' : 'bg-[#122D4A]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Plain-Language Sensitivity & Expansion Decisions */}
              <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                <div className="p-6 border-b border-[#E3E0D8] flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#122D4A]">
                    {isAr
                      ? 'تحليل الحساسية: أي مورد يستحق التوسعة الآن؟'
                      : 'Sensitivity Analysis: Which Resource Should You Expand?'}
                  </h3>
                  {result.mode === 'integer' && (
                    <span className="text-xs text-[#9E7823] font-medium">
                      {isAr
                        ? 'محسوب من نموذج الاسترخاء المستمر (LP) لأن القيود الصحيحة لا تملك أسعار ظل ثابتة في Excel'
                        : 'Derived from continuous LP relaxation (integer Solver models do not emit dual shadow prices)'}
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                        <th className="py-3 px-4 text-start font-semibold">
                          {isAr ? 'المورد' : 'Resource'}
                        </th>
                        <th className="py-3 px-4 text-center font-semibold">
                          {isAr ? 'السعر الظل' : 'Shadow Price'}
                        </th>
                        <th className="py-3 px-4 text-center font-semibold">
                          {isAr ? 'الزيادة المسموحة' : 'Allowable Increase'}
                        </th>
                        <th className="py-3 px-4 text-center font-semibold">
                          {isAr ? 'النقص المسموح' : 'Allowable Decrease'}
                        </th>
                        <th className="py-3 px-4 text-start font-semibold">
                          {isAr ? 'القرار العملي بلغة واضحة' : 'Plain-Language Decision'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      {result.resourceSensitivity.map((rs) => (
                        <tr key={rs.index} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 px-4 font-semibold text-[#122D4A]">{rs.name}</td>
                          <td className="py-3 px-4 text-center font-mono-num font-bold text-[#122D4A]">
                            {rs.shadowPrice.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-center font-mono-num">
                            {rs.allowableIncrease === null
                              ? isAr
                                ? 'غير محدود'
                                : 'Infinity'
                              : rs.allowableIncrease}
                          </td>
                          <td className="py-3 px-4 text-center font-mono-num">
                            {rs.allowableDecrease === null
                              ? isAr
                                ? 'غير محدود'
                                : 'Infinity'
                              : rs.allowableDecrease}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#3B4E62]">
                            {rs.isBottleneck
                              ? isAr
                                ? `مورد حرج (مستنفد 100%): كل وحدة إضافية من ${rs.name} تزيد الربح بمقدار ${rs.shadowPrice} حتى زيادة ${rs.allowableIncrease ?? '∞'} وحدة.`
                                : `Bottleneck (100% used): +1 unit of ${rs.name} raises profit by ${rs.shadowPrice} up to +${rs.allowableIncrease ?? '∞'} units.`
                              : isAr
                              ? `به فائض (${rs.remaining} وحدة غير مستخدمة): شراؤك المزيد منه حالياً لا يزيد الربح (السعر الظل = 0).`
                              : `Has slack (${rs.remaining} unused): adding capacity right now generates 0 extra profit.`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Solver & VBA */}
      {activeTab === 'solver' && (
        <div className="space-y-8 pt-8">
          <section className="bg-white border border-[#E3E0D8] overflow-hidden">
            <div className="p-6 border-b border-[#E3E0D8]">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr
                  ? 'إعدادات Excel Solver (الوضع المستمر والوضع الصحيح)'
                  : 'Excel Solver Configuration (Continuous & Integer Modes)'}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <tbody className="divide-y divide-[#EFECE4]">
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] w-1/3 bg-[#FAF9F6]">
                      Set Objective
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $B$20
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">To</td>
                    <td className="py-3 px-6 font-mono-num">Max</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      By Changing Variable Cells
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $B$4:$K$4
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'قيود الموارد' : 'Resource Constraints'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $L$8:$L$15 &lt;= $M$8:$M$15
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'حدود الإنتاج الدنيا والقصوى' : 'Min/Max Product Bounds'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $B$4:$K$4 &gt;= $B$17:$K$17 &nbsp;|&nbsp; $B$4:$K$4 &lt;= $B$18:$K$18
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'ملاحظة تقرير الحساسية' : 'Sensitivity Report Note'}
                    </td>
                    <td className="py-3 px-6 text-xs text-[#3B4E62]">
                      {isAr
                        ? 'تقرير Sensitivity في Excel متاح فقط في الوضع المستمر (بدون قيد int). عند إضافة $B$4:$K$4 = int اضبط Integer Optimality (%) = 0.'
                        : 'Excel Solver emits Sensitivity Report only in Continuous mode (no int constraint). When integer is needed, set Integer Optimality (%) = 0.'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#122D4A]">
                {isAr ? 'كود VBA المرجعي لتبديل الوضع تلقائياً' : 'VBA Macro Reference (Auto Mode Switch)'}
              </h3>
              <button
                type="button"
                onClick={handleCopyVba}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A]"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {copiedVba
                    ? isAr
                      ? 'تم النسخ'
                      : 'Copied'
                    : isAr
                    ? 'نسخ الكود'
                    : 'Copy VBA'}
                </span>
              </button>
            </div>
            <pre
              dir="ltr"
              className="font-mono-num text-xs bg-[#F8FAFC] border border-[#E3E0D8] p-5 overflow-x-auto leading-relaxed text-[#1E293B]"
            >
              {VBA_PRODUCT_MIX}
            </pre>
          </section>
        </div>
      )}

      {/* TAB 3: Overview & Disclaimers */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'ما الذي تحصل عليه من هذا القالب؟' : 'What This Template Delivers'}
            </h2>
            <ul className="space-y-3 text-sm text-[#3B4E62] leading-relaxed">
              <li>
                ·{' '}
                {isAr
                  ? 'خطة إنتاج مثلى تحدد الكمية الدقيقة من كل منتج لتحقيق أعلى ربح ممكن ضمن الموارد المتاحة.'
                  : 'Exact profit-maximizing production plan across up to 10 products and 8 shared resources.'}
              </li>
              <li>
                ·{' '}
                {isAr
                  ? 'تحليل الحساسية وأسعار الظل لمعرفة قيمة كل ساعة آلة أو عمل إضافية قبل دفع أي تكلفة توسعة.'
                  : 'Shadow prices & allowable bounds quantifying the profit upside of expanding each bottleneck.'}
              </li>
              <li>
                ·{' '}
                {isAr
                  ? 'مقارنة مباشرة مع خطتك الحالية لإثبات مقدار التحسن في الربح بالأرقام.'
                  : 'Direct Before/After comparison against your current production quantities.'}
              </li>
            </ul>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'المتطلبات وحدود الاستخدام' : 'Requirements & Scope Limits'}
            </h2>
            <ul className="space-y-3 text-sm text-[#3B4E62] leading-relaxed">
              <li>
                ·{' '}
                {isAr
                  ? 'تحديث الحل داخل ملف Excel المحمّل يتطلب نسخة سطح المكتب مع تفعيل إضافة Solver المجانية.'
                  : 'Re-solving inside the exported .xlsx file requires Desktop Microsoft Excel with the free Solver Add-in enabled.'}
              </li>
              <li>
                ·{' '}
                {isAr
                  ? 'يفترض النموذج ثبات ربح الوحدة (علاقة خطية) وعدم وجود تكاليف إعداد ماكينة ثابتة (Setup Cost) لكل دفعة.'
                  : 'Assumes linear unit profit margins and does not include binary machine setup changeover costs unless extended.'}
              </li>
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};

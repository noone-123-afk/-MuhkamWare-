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
  DEFAULT_TRANSPORT_3X4,
  DEFAULT_TRANSPORT_3X4_EN,
  type TransportationInput,
  solveTransportation,
} from '../utils/transportationSolver';
import { downloadTransportationWorkbook } from '../utils/transportationExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { GreenIETransportModule } from './GreenIETransportModule';
import { AuditReportExportButton } from './AuditReportExportButton';

type ProductTab = 'tool' | 'solver' | 'overview';

const VBA_TRANSPORT = `Sub RunTransport()
    SolverReset
    SolverOk SetCell:="$B$29", MaxMinVal:=2, ByChange:="$B$16:$I$24", Engine:=2
    SolverAdd CellRef:="$J$16:$J$24", Relation:=1, FormulaText:="$K$16:$K$24"
    SolverAdd CellRef:="$B$26:$I$26", Relation:=2, FormulaText:="$B$27:$I$27"
    SolverAdd CellRef:="$B$16:$I$23", Relation:=1, FormulaText:="$B$32:$I$39"
    SolverOptions AssumeNonNeg:=True
    Dim r As Integer
    r = SolverSolve(UserFinish:=True)
    If r <> 0 And r <> 1 And r <> 2 Then
        MsgBox "تعذر إيجاد حل. راجعي المدخلات."
    End If
End Sub`;

export const TransportationProductView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<ProductTab>('tool');
  const [input, setInput] = useState<TransportationInput>(() =>
    isAr ? DEFAULT_TRANSPORT_3X4 : DEFAULT_TRANSPORT_3X4_EN
  );
  const [downloading, setDownloading] = useState(false);
  const [copiedVba, setCopiedVba] = useState(false);

  const result = useMemo(() => solveTransportation(input), [input]);

  const loadPreset = (preset: 'default' | 'shortage' | 'balanced' | 'grid8') => {
    const base = isAr ? DEFAULT_TRANSPORT_3X4 : DEFAULT_TRANSPORT_3X4_EN;
    if (preset === 'default') {
      setInput(base);
    } else if (preset === 'shortage') {
      setInput({
        ...base,
        destinations: base.destinations.map((d, j) =>
          j === 3 ? { ...d, demand: 55 } : d
        ),
      });
    } else if (preset === 'balanced') {
      setInput({
        ...base,
        sources: [
          { ...base.sources[0], supply: 50 },
          { ...base.sources[1], supply: 40 },
          { ...base.sources[2], supply: 45 },
        ],
      });
    } else {
      const m = 8;
      const n = 8;
      setInput({
        sources: Array.from({ length: m }, (_, i) => ({
          name: isAr ? `مصنع ${i + 1}` : `Plant ${i + 1}`,
          supply: 50 + i * 10,
        })),
        destinations: Array.from({ length: n }, (_, j) => ({
          name: isAr ? `مستودع ${j + 1}` : `Warehouse ${j + 1}`,
          demand: 40 + j * 10,
        })),
        costs: Array.from({ length: m }, (_, i) =>
          Array.from({ length: n }, (__, j) => 4 + ((i * 3 + j * 5) % 15))
        ),
        penaltyCosts: new Array(n).fill(1000),
        blockedRoutes: Array.from({ length: m }, () => new Array(n).fill(false)),
        manualCost: 5100,
      });
    }
  };

  const addSource = () => {
    if (input.sources.length >= 8) return;
    const idx = input.sources.length + 1;
    setInput((prev) => ({
      ...prev,
      sources: [
        ...prev.sources,
        { name: isAr ? `مصدر ${idx}` : `Source ${idx}`, supply: 30 },
      ],
      costs: [...prev.costs, new Array(prev.destinations.length).fill(10)],
      blockedRoutes: [
        ...(prev.blockedRoutes || []),
        new Array(prev.destinations.length).fill(false),
      ],
    }));
  };

  const removeSource = () => {
    if (input.sources.length <= 2) return;
    setInput((prev) => ({
      ...prev,
      sources: prev.sources.slice(0, -1),
      costs: prev.costs.slice(0, -1),
      blockedRoutes: prev.blockedRoutes?.slice(0, -1),
    }));
  };

  const addDestination = () => {
    if (input.destinations.length >= 8) return;
    const idx = input.destinations.length + 1;
    setInput((prev) => ({
      ...prev,
      destinations: [
        ...prev.destinations,
        { name: isAr ? `وجهة ${idx}` : `Dest ${idx}`, demand: 25 },
      ],
      costs: prev.costs.map((r) => [...r, 10]),
      penaltyCosts: [...prev.penaltyCosts, 1000],
      blockedRoutes: prev.blockedRoutes?.map((r) => [...r, false]),
    }));
  };

  const removeDestination = () => {
    if (input.destinations.length <= 2) return;
    setInput((prev) => ({
      ...prev,
      destinations: prev.destinations.slice(0, -1),
      costs: prev.costs.map((r) => r.slice(0, -1)),
      penaltyCosts: prev.penaltyCosts.slice(0, -1),
      blockedRoutes: prev.blockedRoutes?.map((r) => r.slice(0, -1)),
    }));
  };

  const toggleRouteBlock = (i: number, j: number) => {
    setInput((prev) => {
      const nextBlocked = (
        prev.blockedRoutes ||
        prev.sources.map(() => new Array(prev.destinations.length).fill(false))
      ).map((row, rIdx) =>
        rIdx === i ? row.map((val, cIdx) => (cIdx === j ? !val : val)) : row
      );
      return { ...prev, blockedRoutes: nextBlocked };
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadTransportationWorkbook({ lang, input, result });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyVba = async () => {
    try {
      await navigator.clipboard.writeText(VBA_TRANSPORT);
      setCopiedVba(true);
      setTimeout(() => setCopiedVba(false), 2000);
    } catch {
      // Ignore clipboard permission failure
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
            {isAr ? 'قالب النقل' : 'Transportation Model'}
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
              ? 'المنتج 02 · شبكة نقل مرنة حتى 8×8 مع صف نقص تلقائي وتحليل حساسية'
              : 'Product 02 · Flexible 8×8 Network with Automatic Shortage Row & Shadow Prices'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'قالب النقل في Excel: أقل تكلفة شحن من مصانعك إلى فروعك'
              : 'Excel Transportation Model: Minimum Shipping Cost From Plants to Branches'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'أدخل طاقات المصادر واحتياج الوجهات وتكلفة الشحن لتحصل على خطة التوزيع المثلى فوراً، مع معالجة تلقائية لعدم توازن العرض والطلب وتفسير الأسعار الظل.'
              : 'Enter source capacities, destination demands, and unit costs to compute the optimal distribution plan—automatically handling unbalanced demand and interpreting shadow prices.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <MethodologyTransparencyButton toolId="network-lp" />
          <AuditReportExportButton
            toolName={
              isAr
                ? 'نموذج النقل اللوجستي الأمثل (Transportation LP)'
                : 'Transportation Network Linear Program'
            }
            fileName="transportation-lp-audit"
            isValid={
              result.feasible &&
              input.sources.every((s) => Number.isFinite(s.supply) && s.supply >= 0) &&
              input.destinations.every((d) => Number.isFinite(d.demand) && d.demand >= 0) &&
              input.costs.every((row) => row.every((c) => Number.isFinite(c) && c >= 0))
            }
            mandatoryValues={[
              ...input.sources.map((s) => s.supply),
              ...input.destinations.map((d) => d.demand),
              ...input.costs.flat(),
            ]}
            inputs={[
              {
                label: isAr ? 'عدد المصادر × الوجهات' : 'Network Size',
                value: `${input.sources.length} × ${input.destinations.length}`,
              },
              {
                label: isAr ? 'إجمالي العرض المتاح' : 'Total Supply',
                value: result.totalSupply,
              },
              {
                label: isAr ? 'إجمالي الطلب المطلوب' : 'Total Demand',
                value: result.totalDemand,
              },
              {
                label: isAr ? 'تفصيل المصادر' : 'Sources Supply',
                value: input.sources.map((s) => `${s.name}:${s.supply}`).join(' | '),
              },
              {
                label: isAr ? 'تفصيل الوجهات' : 'Destinations Demand',
                value: input.destinations.map((d) => `${d.name}:${d.demand}`).join(' | '),
              },
            ]}
            equations={[
              {
                name: 'Objective Function (Min Shipping + Penalty Cost)',
                formula: 'min Z = Σ_i Σ_j c_ij · x_ij + Σ_j p_j · s_j',
              },
              {
                name: 'Supply & Demand Flow Balance',
                formula: 'Σ_j x_ij ≤ Supply_i , Σ_i x_ij + s_j = Demand_j , x_ij ≥ 0',
              },
            ]}
            results={[
              {
                label: isAr ? 'التكلفة الكلية المثلى' : 'Optimal Total Cost',
                value: result.totalCost.toFixed(2),
              },
              {
                label: isAr ? 'تكلفة الشحن الفعلي' : 'Real Shipping Cost',
                value: result.realShippingCost.toFixed(2),
              },
              {
                label: isAr ? 'إجمالي العجز غير الملبى' : 'Total Shortage Units',
                value: result.totalShortage,
              },
              {
                label: isAr ? 'عدد المسارات النشطة' : 'Active Routes',
                value: result.activeShipments.length,
              },
            ]}
            interpretation={
              isAr
                ? `التكلفة الإجمالية المثلى لخطة النقل هي ${result.totalCost.toFixed(2)} عبر ${result.activeShipments.length} مساراً نشطاً (عرض ${result.totalSupply} مقابل طلب ${result.totalDemand}، عجز ${result.totalShortage}).`
                : `Optimal transportation total cost is ${result.totalCost.toFixed(2)} across ${result.activeShipments.length} active shipments (Supply ${result.totalSupply} vs Demand ${result.totalDemand}).`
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
                ? 'تنزيل قالب النقل (.xlsx)'
                : 'Download Transportation (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="network-lp" className="mt-4" />

      {/* Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'tool',
              ar: 'النموذج التفاعلي وتنزيل Excel',
              en: 'Interactive Model & Excel Export',
            },
            {
              id: 'solver',
              ar: 'إعدادات Solver وكود VBA',
              en: 'Solver Setup & VBA Code',
            },
            {
              id: 'overview',
              ar: 'وصف المنتج وحدود الاستخدام',
              en: 'Product Overview & Scope Limits',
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

      {/* TAB 1: Interactive Transportation LP */}
      {activeTab === 'tool' && (
        <div className="space-y-10 pt-8">
          {/* Network Controls & Presets */}
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr
                    ? `شبكة التكلفة والطاقات والطلبات (${input.sources.length} × ${input.destinations.length})`
                    : `Network Inputs Matrix (${input.sources.length} × ${input.destinations.length})`}
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'يمكنك التوسيع حتى 8 × 8 أو النقر على "حظر" لمنع الشحن عبر مسار محدد.'
                    : 'Expand up to 8 × 8 or toggle route locks to forbid specific shipments.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadPreset('default')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'مثال الدليل (1075)' : 'Guide Example (1075)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('shortage')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  {isAr ? 'طلب > عرض (صف النقص)' : 'Demand > Supply (Shortage)'}
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('balanced')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  {isAr ? 'توازن تام' : 'Balanced Supply = Demand'}
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('grid8')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  {isAr ? 'شبكة 8 × 8' : 'Full 8 × 8 Grid'}
                </button>
              </div>
            </div>

            {/* Grid Size + Manual Cost Baseline */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={addSource}
                  disabled={input.sources.length >= 8}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مصدر' : 'Source'}</span>
                </button>
                <button
                  type="button"
                  onClick={removeSource}
                  disabled={input.sources.length <= 2}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حذف مصدر' : 'Remove Source'}</span>
                </button>
                <button
                  type="button"
                  onClick={addDestination}
                  disabled={input.destinations.length >= 8}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'وجهة' : 'Dest'}</span>
                </button>
                <button
                  type="button"
                  onClick={removeDestination}
                  disabled={input.destinations.length <= 2}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حذف وجهة' : 'Remove Dest'}</span>
                </button>
              </div>

              <div className="w-full sm:w-64">
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? 'تكلفة التوزيع اليدوي الحالية (قبل/بعد)'
                    : 'Current Manual Plan Cost (Before/After)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={input.manualCost ?? ''}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      manualCost:
                        e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  className="w-full px-3 py-1.5 text-sm font-mono-num bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                />
              </div>
            </div>

            {/* Editable Cost + Supply + Demand + Penalty + Route Blocking Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2.5 px-3 text-start font-semibold w-44">
                      {isAr ? 'المصدر \\ الوجهة' : 'Source \\ Destination'}
                    </th>
                    {input.destinations.map((dst, j) => (
                      <th key={j} className="p-1.5">
                        <input
                          type="text"
                          value={dst.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInput((prev) => ({
                              ...prev,
                              destinations: prev.destinations.map((d, idx) =>
                                idx === j ? { ...d, name: val } : d
                              ),
                            }));
                          }}
                          className="w-full py-1 px-2 text-center font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                        />
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-center font-semibold w-28">
                      {isAr ? 'الطاقة (Supply)' : 'Supply'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                  {input.sources.map((src, i) => (
                    <tr key={i}>
                      <td className="p-1.5">
                        <input
                          type="text"
                          value={src.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInput((prev) => ({
                              ...prev,
                              sources: prev.sources.map((s, idx) =>
                                idx === i ? { ...s, name: val } : s
                              ),
                            }));
                          }}
                          className="w-full py-1.5 px-2 font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                        />
                      </td>
                      {input.destinations.map((_, j) => {
                        const blocked = input.blockedRoutes?.[i]?.[j] ?? false;
                        return (
                          <td key={j} className="p-1.5">
                            <div className="flex flex-col gap-1">
                              <input
                                type="number"
                                min={0}
                                step="any"
                                disabled={blocked}
                                value={Number.isFinite(input.costs[i][j]) ? input.costs[i][j] : ''}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const val = raw.trim() === '' ? Number.NaN : Number(raw);
                                  setInput((prev) => ({
                                    ...prev,
                                    costs: prev.costs.map((row, rIdx) =>
                                      rIdx === i
                                        ? row.map((c, cIdx) => (cIdx === j ? val : c))
                                        : row
                                    ),
                                  }));
                                }}
                                className={`w-full py-1 px-2 text-center font-mono-num text-sm border focus:outline-none ${
                                  blocked
                                    ? 'bg-[#FCE8E6] text-[#C5221F] border-[#F2B8B5] line-through'
                                    : !Number.isFinite(input.costs[i][j]) || input.costs[i][j] < 0
                                    ? 'bg-[#FCE8E6] text-[#C5221F] border-[#C5221F]'
                                    : 'bg-[#EEF4FB] text-[#0B5394] border-[#D3E0EE] focus:border-[#122D4A]'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => toggleRouteBlock(i, j)}
                                className={`text-[10px] py-0.5 border transition-colors ${
                                  blocked
                                    ? 'bg-[#C5221F] text-white border-[#C5221F]'
                                    : 'bg-[#FAF9F6] text-[#5A6B7C] border-[#E3E0D8] hover:border-[#122D4A]'
                                }`}
                              >
                                {blocked
                                  ? isAr
                                    ? 'محظور'
                                    : 'Blocked'
                                  : isAr
                                  ? 'مسموح'
                                  : 'Open'}
                              </button>
                            </div>
                          </td>
                        );
                      })}
                      <td className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={Number.isFinite(src.supply) ? src.supply : ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              sources: prev.sources.map((s, idx) =>
                                idx === i ? { ...s, supply: val } : s
                              ),
                            }));
                          }}
                          className={`w-full py-1.5 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                            !Number.isFinite(src.supply) || src.supply < 0
                              ? 'bg-[#FCE8E6] text-[#C5221F] border-[#C5221F]'
                              : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    </tr>
                  ))}

                  {/* Shortage Penalty Row */}
                  <tr className="bg-[#FAF9F6]">
                    <td className="py-2.5 px-3 font-semibold text-[#C5221F]">
                      {isAr ? 'نقص (عقوبة الوحدة)' : 'Shortage Penalty / Unit'}
                    </td>
                    {input.penaltyCosts.map((pen, j) => (
                      <td key={j} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={Number.isFinite(pen) ? pen : ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              penaltyCosts: prev.penaltyCosts.map((p, idx) =>
                                idx === j ? val : p
                              ),
                            }));
                          }}
                          className={`w-full py-1 px-2 text-center font-mono-num text-xs font-semibold border focus:outline-none ${
                            !Number.isFinite(pen) || pen < 0
                              ? 'bg-[#FCE8E6] text-[#C5221F] border-[#C5221F]'
                              : 'text-[#C5221F] bg-white border-[#E3E0D8] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                    <td className="py-2 px-3 text-center font-mono-num text-xs text-[#C5221F]">
                      {result.dummySupply}
                    </td>
                  </tr>

                  {/* Destination Demands Row */}
                  <tr className="bg-[#F4F2EC]">
                    <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                      {isAr ? 'الطلب (Demand)' : 'Demand'}
                    </td>
                    {input.destinations.map((dst, j) => (
                      <td key={j} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={Number.isFinite(dst.demand) ? dst.demand : ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw.trim() === '' ? Number.NaN : Number(raw);
                            setInput((prev) => ({
                              ...prev,
                              destinations: prev.destinations.map((d, idx) =>
                                idx === j ? { ...d, demand: val } : d
                              ),
                            }));
                          }}
                          className={`w-full py-1.5 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                            !Number.isFinite(dst.demand) || dst.demand < 0
                              ? 'bg-[#FCE8E6] text-[#C5221F] border-[#C5221F]'
                              : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-center font-mono-num text-xs font-bold text-[#122D4A]">
                      {result.totalSupply} / {result.totalDemand}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {!result.feasible ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#C5221F]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {input.sources.some((s) => !Number.isFinite(s.supply)) ||
                  input.destinations.some((d) => !Number.isFinite(d.demand)) ||
                  input.costs.some((row) => row.some((c) => !Number.isFinite(c))) ||
                  input.penaltyCosts.some((p) => !Number.isFinite(p))
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً'
                    : 'No Valid Solution'}
                </p>
                <p>
                  {input.sources.some((s) => !Number.isFinite(s.supply)) ||
                  input.destinations.some((d) => !Number.isFinite(d.demand)) ||
                  input.costs.some((row) => row.some((c) => !Number.isFinite(c))) ||
                  input.penaltyCosts.some((p) => !Number.isFinite(p))
                    ? isAr
                      ? 'أدخل جميع قيم التكاليف والطاقات والطلبات لاستكمال الحل الأمثل.'
                      : 'Fill in all supply, demand, penalty, and cost cells to solve.'
                    : isAr
                    ? 'تأكد من أن جميع الطاقات والطلبات والتكاليف وعقوبات النقص أعداد غير سالبة (≥ 0).'
                    : 'Ensure all supplies, demands, and costs are non-negative numbers.'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Executive KPIs */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'التكلفة الإجمالية المثلى' : 'Optimal Total Cost'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.totalCost.toLocaleString('en-US', {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'تكلفة الشحن الفعلي' : 'Real Shipping Cost'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.realShippingCost.toLocaleString('en-US', {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'التوفير مقارنة بالخطة اليدوية' : 'Savings vs. Manual Cost'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#137333]">
                    {result.savingsAmount !== null
                      ? `${result.savingsAmount.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })} (${Number(result.savingsPercent ?? 0).toFixed(2)}%)`
                      : '—'}
                  </p>
                </div>
                <div
                  className={`border p-5 ${
                    result.totalShortage === 0
                      ? 'bg-[#E6F4EA] border-[#B7DFC3] text-[#137333]'
                      : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
                  }`}
                >
                  <p className="text-xs opacity-85 mb-1">
                    {isAr ? 'حالة التغطية (صف النقص)' : 'Coverage (Dummy Shortage)'}
                  </p>
                  <p className="text-lg font-bold flex items-center gap-2">
                    {result.totalShortage === 0 ? (
                      <>
                        <Check className="w-5 h-5" />
                        <span>{isAr ? 'العرض يغطي الطلب' : 'Full Coverage'}</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5" />
                        <span>
                          {isAr
                            ? `نقص ${result.totalShortage} وحدة`
                            : `Shortage: ${result.totalShortage}`}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </section>

              {/* Decision Matrix + Active Shipments List */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 bg-white border border-[#E3E0D8] overflow-hidden">
                  <div className="p-6 border-b border-[#E3E0D8]">
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr
                        ? 'مصفوفة القرار المثلى (الكميات المشحونة)'
                        : 'Optimal Shipment Decision Matrix'}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                          <th className="py-2.5 px-3 text-start font-semibold">
                            {isAr ? 'المصدر' : 'Source'}
                          </th>
                          {input.destinations.map((d, j) => (
                            <th key={j} className="py-2.5 px-2 text-center font-semibold">
                              {d.name}
                            </th>
                          ))}
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'المشحون' : 'Shipped'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'المتبقي' : 'Unused'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {input.sources.map((src, i) => (
                          <tr key={i} className="hover:bg-[#FAF9F6]">
                            <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                              {src.name}
                            </td>
                            {result.shipments[i].map((q, j) => (
                              <td
                                key={j}
                                className={`py-2.5 px-2 text-center font-mono-num ${
                                  q > 0
                                    ? 'bg-[#FFF8E1] font-bold text-[#122D4A]'
                                    : 'text-[#94A3B8]'
                                }`}
                              >
                                {q}
                              </td>
                            ))}
                            <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                              {result.shippedPerSource[i]}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                              {result.unusedPerSource[i]}
                            </td>
                          </tr>
                        ))}
                        {result.totalShortage > 0 && (
                          <tr className="bg-[#FCE8E6]/60 text-[#C5221F] font-semibold">
                            <td className="py-2.5 px-3">
                              {isAr ? 'نقص (وهمي)' : 'Shortage (Dummy)'}
                            </td>
                            {result.shortageShipments.map((sq, j) => (
                              <td key={j} className="py-2.5 px-2 text-center font-mono-num">
                                {sq}
                              </td>
                            ))}
                            <td className="py-2.5 px-3 text-center font-mono-num">
                              {result.totalShortage}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono-num">0</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Active Shipments Only (No Zero Clutter) */}
                <section className="lg:col-span-5 bg-white border border-[#E3E0D8] overflow-hidden">
                  <div className="p-6 border-b border-[#E3E0D8]">
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr
                        ? 'خطة الشحنات الفعلية (بدون أصفار)'
                        : 'Active Shipments Summary (Non-Zero)'}
                    </h3>
                  </div>
                  <div className="overflow-x-auto max-h-[380px]">
                    <table className="w-full text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                          <th className="py-2.5 px-3 text-start font-semibold">
                            {isAr ? 'المسار' : 'Route'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'الكمية' : 'Qty'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'التكلفة' : 'Cost'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {result.activeShipments.map((s, idx) => (
                          <tr key={idx} className={s.isShortage ? 'bg-[#FCE8E6]/50' : ''}>
                            <td className="py-2.5 px-3 font-medium text-[#122D4A]">
                              {s.isShortage
                                ? isAr
                                  ? `نقص → ${s.destName}`
                                  : `Shortage → ${s.destName}`
                                : `${s.sourceName} → ${s.destName}`}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono-num font-bold">
                              {s.quantity}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono-num">
                              {s.totalCost}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Plain-Language Shadow Prices Interpretation */}
              <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                <div className="p-6 border-b border-[#E3E0D8]">
                  <h3 className="text-lg font-bold text-[#122D4A]">
                    {isAr
                      ? 'تفسير الأسعار الظل (Shadow Prices) بلغة مبسطة'
                      : 'Plain-Language Shadow Prices (Simplex LP Duals)'}
                  </h3>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#EFECE4]">
                  <div className="p-6 space-y-3">
                    <h4 className="text-sm font-bold text-[#9E7823]">
                      {isAr
                        ? 'الأسعار الظل لطاقات المصادر (التوسعة)'
                        : 'Source Capacity Shadow Prices (Expansion Savings)'}
                    </h4>
                    <div className="divide-y divide-[#EFECE4] text-sm">
                      {result.sourceShadowPrices.map((sp) => (
                        <div key={sp.index} className="py-2.5">
                          <div className="flex items-center justify-between font-semibold text-[#122D4A]">
                            <span>{sp.name}</span>
                            <span className="font-mono-num">
                              {isAr ? 'السعر الظل:' : 'Shadow Price:'}{' '}
                              {sp.shadowSavingsPerUnit}
                            </span>
                          </div>
                          <p className="text-xs text-[#4A5E73] mt-1">
                            {sp.shadowSavingsPerUnit > 0
                              ? isAr
                                ? `طاقة مستنفدة: إضافة 10 وحدات لطاقة ${sp.name} توفّر ${(
                                    sp.shadowSavingsPerUnit * 10
                                  ).toLocaleString('en-US')} في إجمالي التكلفة.`
                                : `Bottleneck: Adding +10 units to ${sp.name} saves ${(
                                    sp.shadowSavingsPerUnit * 10
                                  ).toLocaleString('en-US')}.`
                              : isAr
                              ? `لديه طاقة غير مستخدمة (${sp.unused})، لذا توسيعه لا يخفض التكلفة حالياً.`
                              : `Has ${sp.unused} unused units; expanding capacity yields 0 extra savings.`}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <h4 className="text-sm font-bold text-[#9E7823]">
                      {isAr
                        ? 'الأسعار الظل للوجهات (التكلفة الحدية للطلب)'
                        : 'Destination Demand Shadow Prices (Marginal Cost / Unit)'}
                    </h4>
                    <div className="divide-y divide-[#EFECE4] text-sm">
                      {result.destShadowPrices.map((dp) => (
                        <div
                          key={dp.index}
                          className="py-2.5 flex items-center justify-between"
                        >
                          <span className="font-medium text-[#122D4A]">{dp.name}</span>
                          <span className="font-mono-num text-[#3B4E62]">
                            {isAr
                              ? `تكلفة تلبية وحدة إضافية = ${dp.marginalCostPerUnit}`
                              : `Marginal cost per +1 unit = ${dp.marginalCostPerUnit}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Modular Green IE Module (Optional Sustainability Toggles) */}
              <GreenIETransportModule
                defaultBaselineCost={result.totalCost > 0 ? result.totalCost : 1075}
                defaultDistanceKm={450}
                contextMode="transport"
              />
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
                  ? 'إعدادات Solver للشبكة المرنة (8 × 8 + صف النقص)'
                  : 'Excel Solver Settings (Flexible 8 × 8 Grid + Shortage Row)'}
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
                      $B$29 ({isAr ? 'أو $B$19 في النسخة المصغرة 3×4' : 'or $B$19 in 3×4 layout'})
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      To
                    </td>
                    <td className="py-3 px-6 font-mono-num">Min</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      By Changing Variable Cells
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $B$16:$I$24
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'القيد 1 (قيود العرض)' : 'Constraint 1 (Supply)'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $J$16:$J$24 &lt;= $K$16:$K$24
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'القيد 2 (تلبية الطلب)' : 'Constraint 2 (Demand)'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $B$26:$I$26 = $B$27:$I$27
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'القيد 3 (حظر المسارات 0/1)' : 'Constraint 3 (Blocked Routes)'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $B$16:$I$23 &lt;= $B$32:$I$39
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      Method &amp; Integrality
                    </td>
                    <td className="py-3 px-6">
                      <span className="font-mono-num font-bold">Simplex LP</span> ·{' '}
                      {isAr
                        ? 'لا حاجة لقيد int لأن مسائل النقل تعطي حلولاً صحيحة تلقائياً'
                        : 'No int constraint needed; transportation LPs are naturally integral'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr ? 'كود VBA لتشغيل النقل بزر (اختياري)' : 'Optional VBA Macro (RunTransport)'}
              </h2>
              <button
                type="button"
                onClick={handleCopyVba}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A]"
              >
                {copiedVba ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedVba ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ كود VBA' : 'Copy VBA'}
                </span>
              </button>
            </div>
            <pre
              dir="ltr"
              className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 text-xs font-mono-num text-[#122D4A] overflow-x-auto leading-relaxed"
            >
              {VBA_TRANSPORT}
            </pre>
          </section>
        </div>
      )}

      {/* TAB 3: Overview & Honest Scope */}
      {activeTab === 'overview' && (
        <div className="space-y-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr ? 'لماذا هذا القالب عملي وليس مجرد تمرين؟' : 'Why This Model Goes Beyond a Textbook Exercise'}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#3B4E62]">
                <li>
                  ·{' '}
                  {isAr
                    ? 'معالجة تلقائية لعدم تساوي العرض والطلب عبر صف النقص الوهمي دون فشل الحل.'
                    : 'Automatic handling of unbalanced supply and demand via a penalty shortage row.'}
                </li>
                <li>
                  ·{' '}
                  {isAr
                    ? 'شبكة ثابتة مرنة حتى 8 مصادر × 8 وجهات دون الحاجة لتعديل نطاقات Solver.'
                    : 'Fixed flexible 8×8 grid requiring zero Solver range edits when scaling.'}
                </li>
                <li>
                  ·{' '}
                  {isAr
                    ? 'تفسير الأسعار الظل بلغة واضحة لمعرفة أي مصنع يستحق التوسعة.'
                    : 'Plain-language shadow price interpretation identifying true capacity bottlenecks.'}
                </li>
                <li>
                  ·{' '}
                  {isAr
                    ? 'إمكانية حظر مسارات محددة (0/1) ومقارنة التوفير أمام الخطة اليدوية.'
                    : 'Route blocking toggles (0/1) and before/after savings calculation.'}
                </li>
              </ul>
            </section>

            <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr ? 'وضوح الحدود (ملاحظة الصدق)' : 'Explicit Scope Boundary (Honest Note)'}
              </h2>
              <p className="text-sm text-[#3B4E62] leading-relaxed">
                {isAr
                  ? 'هذا النموذج يحسب كميات الشحن المثلى من كل مصدر إلى كل وجهة بأقل تكلفة، ولا يقوم بجدولة الشاحنات أو ترتيب مسارات التوصيل المتعددة (تلك مسألة VRP مختلفة).'
                  : 'This model optimizes shipment quantities between sources and destinations—it does not sequence multi-stop vehicle routes or truck schedules (which is a separate Vehicle Routing Problem / VRP).'}
              </p>
              <div className="pt-3 border-t border-[#EFECE4] text-sm text-[#4A5E73]">
                {isAr
                  ? 'المتطلبات: Microsoft Excel لسطح المكتب (Windows) مع تفعيل إضافة Solver (غير مدعوم في Excel Online).'
                  : 'Requirements: Desktop Microsoft Excel for Windows with Solver Add-in enabled (not supported in Excel Online).'}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

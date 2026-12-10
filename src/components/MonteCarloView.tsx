import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_MONTE_CARLO,
  type DistributionType,
  type MonteCarloInput,
  type MonteCarloVariableSpec,
  runMonteCarloSimulation,
} from '../utils/monteCarloSolver';
import { downloadMonteCarloWorkbook } from '../utils/monteCarloExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';
import {
  MonteCarloDistributionChart,
  type DistributionChartBin,
} from './MonteCarloDistributionChart';

type ProductTab = 'tool' | 'excel' | 'overview';

const VBA_MONTE_CARLO = `Sub RegenerateFixedNumbers()
    Dim ws As Worksheet
    Set ws = ThisWorkbook.Sheets("Random_Numbers")
    Dim i As Long, j As Long
    Randomize
    For i = 2 To 1001
        For j = 1 To 3
            ws.Cells(i, j).Value = Rnd()
        Next j
    Next i
End Sub`;

export const MonteCarloView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<ProductTab>('tool');
  const [input, setInput] = useState<MonteCarloInput>(DEFAULT_MONTE_CARLO);
  const [scenarioB, setScenarioB] = useState<MonteCarloInput | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [copiedVba, setCopiedVba] = useState(false);

  const result = useMemo(() => runMonteCarloSimulation(input), [input]);
  const resultB = useMemo(
    () => (scenarioB ? runMonteCarloSimulation(scenarioB) : null),
    [scenarioB]
  );

  const chartBins = useMemo<DistributionChartBin[]>(() => {
    let cumCount = 0;
    const total = Math.max(1, input.trials);
    return result.histogram.map((b, idx) => {
      cumCount += b.count;
      return {
        index: idx,
        min: b.min,
        max: b.max,
        label: b.label,
        count: b.count,
        pct: Math.round((b.count / total) * 1000) / 10,
        cumulativePct: Math.round((cumCount / total) * 1000) / 10,
        isRiskZone: b.isNegative,
        isThresholdBin: b.min <= 0 && b.max >= 0,
      };
    });
  }, [result.histogram, input.trials]);

  const updateVar = (
    key: 'demand' | 'price' | 'varCost',
    patch: Partial<MonteCarloVariableSpec>
  ) => {
    setInput((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleRerun = () => {
    setInput((prev) => ({
      ...prev,
      seedValue: Math.floor(Math.random() * 10000000),
    }));
  };

  const handleSaveAsScenarioB = () => {
    setScenarioB({
      ...input,
      seedMode: 'fixed',
      seedValue: input.seedValue ?? 20261127,
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadMonteCarloWorkbook({ lang, input, result });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyVba = async () => {
    try {
      await navigator.clipboard.writeText(VBA_MONTE_CARLO);
      setCopiedVba(true);
      setTimeout(() => setCopiedVba(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const varMeta: {
    key: 'demand' | 'price' | 'varCost';
    labelAr: string;
    labelEn: string;
  }[] = [
    { key: 'demand', labelAr: 'الطلب المتوقع (وحدة)', labelEn: 'Demand (Units)' },
    { key: 'price', labelAr: 'سعر بيع الوحدة', labelEn: 'Unit Selling Price' },
    { key: 'varCost', labelAr: 'التكلفة المتغيرة للوحدة', labelEn: 'Unit Variable Cost' },
  ];

  const factorLabels = {
    demand: isAr ? 'الطلب (Demand)' : 'Demand',
    price: isAr ? 'سعر البيع (Price)' : 'Unit Price',
    varCost: isAr ? 'التكلفة المتغيرة (Var Cost)' : 'Variable Cost',
  } as const;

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
            {isAr ? 'محاكاة مونت كارلو للمخاطر' : 'Monte Carlo Risk Simulation'}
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

      {/* Header + Export */}
      <section className="py-10 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-[66ch]">
          <p className="text-xs font-medium text-[#9E7823] mb-2">
            {isAr
              ? 'المنتج 04 · تحليل المخاطر وعدم اليقين (1,000 / 5,000 تجربة بدون إضافات)'
              : 'Product 04 · Quantitative Risk Simulation (1,000 / 5,000 Trials — Native Excel)'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'نموذج محاكاة مونت كارلو: كم احتمال خسارتك الحقيقي؟'
              : 'Monte Carlo Risk Simulator: Quantify Your True Probability of Loss'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'النموذج التقليدي يحسب الربح عند المتوسطات فيُخفي المخاطر. اختبر 1,000 إلى 5,000 سيناريو عشوائي لقياس احتمال الخسارة، ونطاق p5 إلى p95، وأكثر متغير يتحكم في أرباحك.'
              : 'Deterministic averages hide downside risk. Run 1,000 or 5,000 simulated futures to measure loss probability, p5–p95 profit range, 95% confidence interval, and correlation tornado drivers.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <MethodologyTransparencyButton toolId="monte-carlo" />
          <AuditReportExportButton
            toolName={
              isAr
                ? 'نموذج محاكاة مونت كارلو لتحليل المخاطر'
                : 'Monte Carlo Quantitative Risk Simulation'
            }
            fileName="monte-carlo-risk-audit"
            isValid={
              result.valid &&
              Number.isFinite(input.fixedCost) &&
              input.fixedCost >= 0 &&
              Number.isFinite(input.profitThreshold) &&
              [input.demand, input.price, input.varCost].every((spec) =>
                spec.distribution === 'normal'
                  ? Number.isFinite(spec.mean) && Number.isFinite(spec.sd) && spec.sd >= 0
                  : spec.distribution === 'uniform'
                  ? Number.isFinite(spec.min) &&
                    Number.isFinite(spec.max) &&
                    spec.min <= spec.max
                  : Number.isFinite(spec.min) &&
                    Number.isFinite(spec.mode) &&
                    Number.isFinite(spec.max) &&
                    spec.min <= spec.mode &&
                    spec.mode <= spec.max
              )
            }
            mandatoryValues={[
              input.fixedCost,
              input.profitThreshold,
              input.trials,
              ...[input.demand, input.price, input.varCost].flatMap((spec) =>
                spec.distribution === 'normal'
                  ? [spec.mean, spec.sd]
                  : spec.distribution === 'uniform'
                  ? [spec.min, spec.max]
                  : [spec.min, spec.mode, spec.max]
              ),
            ]}
            inputs={[
              { label: isAr ? 'التكلفة الثابتة' : 'Fixed Cost', value: input.fixedCost },
              { label: isAr ? 'حد الربح المستهدف' : 'Target Profit Threshold', value: input.profitThreshold },
              { label: isAr ? 'عدد التجارب العشوائية' : 'Simulation Trials', value: input.trials },
              {
                label: isAr ? 'توزيع الطلب' : 'Demand Distribution',
                value: `${input.demand.distribution} (μ=${input.demand.mean}, min=${input.demand.min}, max=${input.demand.max})`,
              },
              {
                label: isAr ? 'توزيع السعر' : 'Price Distribution',
                value: `${input.price.distribution} (μ=${input.price.mean}, min=${input.price.min}, max=${input.price.max})`,
              },
              {
                label: isAr ? 'توزيع التكلفة المتغيرة' : 'Var Cost Distribution',
                value: `${input.varCost.distribution} (μ=${input.varCost.mean}, min=${input.varCost.min}, max=${input.varCost.max})`,
              },
            ]}
            equations={[
              {
                name: 'Trial Profit Equation',
                formula: 'Profit_k = Demand_k × (Price_k - VarCost_k) - FixedCost',
              },
              {
                name: '95% Confidence Interval for Mean Profit',
                formula: 'CI_95% = Mean ± 1.96 · (σ / √N)',
              },
            ]}
            results={[
              { label: isAr ? 'متوسط الربح المتوقع' : 'Expected Mean Profit', value: result.meanProfit.toFixed(2) },
              { label: isAr ? 'احتمال الخسارة P(Profit < 0)' : 'Loss Probability', value: `${(result.probLoss * 100).toFixed(2)}%` },
              { label: isAr ? 'نطاق الثقة 95%' : '95% Confidence Interval', value: `[${result.ci95Low.toFixed(0)}, ${result.ci95High.toFixed(0)}]` },
              { label: isAr ? 'المئين الخامس (P5) و 95 (P95)' : 'P5 to P95 Range', value: `${result.p5.toFixed(0)} → ${result.p95.toFixed(0)}` },
              { label: isAr ? 'الربح الحتمي عند المتوسطات' : 'Deterministic @ Means', value: result.deterministicProfitAtMeans.toFixed(2) },
            ]}
            interpretation={
              isAr
                ? `عبر ${input.trials.toLocaleString('en-US')} تجربة محاكاة، يبلغ متوسط الربح ${result.meanProfit.toFixed(0)} مع احتمال خسارة فعلي ${(result.probLoss * 100).toFixed(1)}% ونطاق P5–P95 بين ${result.p5.toFixed(0)} و ${result.p95.toFixed(0)}.`
                : `Across ${input.trials.toLocaleString('en-US')} trials, expected profit is ${result.meanProfit.toFixed(0)} with ${(result.probLoss * 100).toFixed(1)}% loss probability and P5–P95 range [${result.p5.toFixed(0)}, ${result.p95.toFixed(0)}].`
            }
          />
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || !result.valid}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري تجهيز 7 أوراق...'
                  : 'Building 7-Sheet Workbook...'
                : isAr
                ? 'تنزيل نموذج مونت كارلو (.xlsx)'
                : 'Download Monte Carlo (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="monte-carlo" className="mt-4" />

      {/* Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'tool',
              ar: 'المحاكاة التفاعلية والرسوم البيانية',
              en: 'Interactive Simulation & Charts',
            },
            {
              id: 'excel',
              ar: 'معادلات Excel وكود VBA',
              en: 'Excel Formulas & VBA Reference',
            },
            {
              id: 'overview',
              ar: 'الفجوة التحليلية وحدود النموذج',
              en: 'Risk Methodology & Limitations',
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

      {/* TAB 1: Interactive Simulation */}
      {activeTab === 'tool' && (
        <div className="space-y-10 pt-8">
          {/* Controls & Parameters */}
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr ? 'مدخلات عدم اليقين وإعدادات المحاكاة' : 'Uncertainty Distributions & Controls'}
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'اختر التوزيع الاحتمالي لكل متغير وقارن بين الوضع الثابت (المقارن) والوضع الحي.'
                    : 'Configure probability distributions per variable and compare Fixed Common Random Numbers vs. Live runs.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInput(DEFAULT_MONTE_CARLO)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'المثال القياسي (~34% خسارة)' : 'Default Benchmark (~34% Loss)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRerun}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#122D4A] text-white hover:bg-[#0D2136]"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{isAr ? 'توليد عينة جديدة' : 'Resample Randoms'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAsScenarioB}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                >
                  {isAr ? 'حفظ للمقارنة (سيناريو مرجعي)' : 'Snapshot Baseline (Compare)'}
                </button>
              </div>
            </div>

            {/* Global simulation settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'التكلفة الثابتة (Fixed)' : 'Fixed Cost'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={Number.isFinite(input.fixedCost) ? input.fixedCost : ''}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      fixedCost:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border focus:outline-none ${
                    !Number.isFinite(input.fixedCost) || input.fixedCost < 0
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'حد الربح المستهدف (Threshold)' : 'Target Profit Threshold'}
                </label>
                <input
                  type="number"
                  value={Number.isFinite(input.profitThreshold) ? input.profitThreshold : ''}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      profitThreshold:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border focus:outline-none ${
                    !Number.isFinite(input.profitThreshold)
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'عدد التجارب' : 'Trials Count'}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {([1000, 5000] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, trials: cnt }))}
                      className={`py-2 text-xs font-mono-num font-semibold border ${
                        input.trials === cnt
                          ? 'bg-[#122D4A] text-white border-[#122D4A]'
                          : 'bg-white text-[#4A5E73] border-[#E3E0D8]'
                      }`}
                    >
                      {cnt.toLocaleString('en-US')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'وضع العشوائية' : 'Random Stream Mode'}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, seedMode: 'fixed' }))}
                    className={`py-2 text-xs font-semibold border ${
                      input.seedMode === 'fixed'
                        ? 'bg-[#122D4A] text-white border-[#122D4A]'
                        : 'bg-white text-[#4A5E73] border-[#E3E0D8]'
                    }`}
                  >
                    {isAr ? 'ثابت (للمقارنة)' : 'Fixed (CRN)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, seedMode: 'live' }))}
                    className={`py-2 text-xs font-semibold border ${
                      input.seedMode === 'live'
                        ? 'bg-[#122D4A] text-white border-[#122D4A]'
                        : 'bg-white text-[#4A5E73] border-[#E3E0D8]'
                    }`}
                  >
                    {isAr ? 'حي (عشوائي)' : 'Live'}
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Uncertain Variables Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2.5 px-4 text-start font-semibold w-52">
                      {isAr ? 'المتغير' : 'Variable'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold w-36">
                      {isAr ? 'التوزيع' : 'Distribution'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {isAr ? 'المعامل 1' : 'Param 1'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {isAr ? 'المعامل 2' : 'Param 2'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {isAr ? 'المعامل 3' : 'Param 3'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                  {varMeta.map(({ key, labelAr, labelEn }) => {
                    const spec = input[key];
                    return (
                      <tr key={key}>
                        <td className="py-2.5 px-4 font-semibold text-[#122D4A]">
                          {isAr ? labelAr : labelEn}
                        </td>
                        <td className="p-2">
                          <select
                            value={spec.distribution}
                            onChange={(e) =>
                              updateVar(key, {
                                distribution: e.target.value as DistributionType,
                              })
                            }
                            className="w-full py-1.5 px-2 text-xs font-medium bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                          >
                            <option value="normal">{isAr ? 'طبيعي (Normal)' : 'Normal'}</option>
                            <option value="triangular">
                              {isAr ? 'مثلثي (Triangular)' : 'Triangular'}
                            </option>
                            <option value="uniform">{isAr ? 'منتظم (Uniform)' : 'Uniform'}</option>
                          </select>
                        </td>

                        {spec.distribution === 'normal' ? (
                          <>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'المتوسط (Mean)' : 'Mean'}
                                </span>
                                <input
                                  type="number"
                                  min={0}
                                  step="any"
                                  value={Number.isFinite(spec.mean) ? spec.mean : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      mean:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.mean)
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'الانحراف (SD)' : 'Std Dev (SD)'}
                                </span>
                                <input
                                  type="number"
                                  min={0}
                                  step="any"
                                  value={Number.isFinite(spec.sd) ? spec.sd : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      sd:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.sd) || spec.sd < 0
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="p-2 text-center text-xs text-[#94A3B8]">—</td>
                          </>
                        ) : spec.distribution === 'uniform' ? (
                          <>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'الأدنى (Min)' : 'Min'}
                                </span>
                                <input
                                  type="number"
                                  step="any"
                                  value={Number.isFinite(spec.min) ? spec.min : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      min:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.min) ||
                                    (Number.isFinite(spec.max) && spec.min > spec.max)
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'الأقصى (Max)' : 'Max'}
                                </span>
                                <input
                                  type="number"
                                  step="any"
                                  value={Number.isFinite(spec.max) ? spec.max : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      max:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.max) ||
                                    (Number.isFinite(spec.min) && spec.min > spec.max)
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="p-2 text-center text-xs text-[#94A3B8]">—</td>
                          </>
                        ) : (
                          <>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'الأدنى (Min)' : 'Min'}
                                </span>
                                <input
                                  type="number"
                                  step="any"
                                  value={Number.isFinite(spec.min) ? spec.min : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      min:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.min) ||
                                    (Number.isFinite(spec.mode) && spec.min > spec.mode) ||
                                    (Number.isFinite(spec.max) && spec.min > spec.max)
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'الأكثر احتمالاً (Mode)' : 'Most Likely (Mode)'}
                                </span>
                                <input
                                  type="number"
                                  step="any"
                                  value={Number.isFinite(spec.mode) ? spec.mode : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      mode:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.mode) ||
                                    (Number.isFinite(spec.min) && spec.mode < spec.min) ||
                                    (Number.isFinite(spec.max) && spec.mode > spec.max)
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="p-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-[#5A6B7C]">
                                  {isAr ? 'الأقصى (Max)' : 'Max'}
                                </span>
                                <input
                                  type="number"
                                  step="any"
                                  value={Number.isFinite(spec.max) ? spec.max : ''}
                                  onChange={(e) =>
                                    updateVar(key, {
                                      max:
                                        e.target.value.trim() === ''
                                          ? Number.NaN
                                          : Number(e.target.value),
                                    })
                                  }
                                  className={`w-full py-1 px-2 text-center font-mono-num border ${
                                    !Number.isFinite(spec.max) ||
                                    (Number.isFinite(spec.mode) && spec.max < spec.mode) ||
                                    (Number.isFinite(spec.min) && spec.max < spec.min)
                                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                  }`}
                                />
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {(() => {
            const hasEmptyMc =
              !Number.isFinite(input.fixedCost) ||
              !Number.isFinite(input.profitThreshold) ||
              [input.demand, input.price, input.varCost].some((spec) =>
                spec.distribution === 'normal'
                  ? !Number.isFinite(spec.mean) || !Number.isFinite(spec.sd)
                  : spec.distribution === 'uniform'
                  ? !Number.isFinite(spec.min) || !Number.isFinite(spec.max)
                  : !Number.isFinite(spec.min) ||
                    !Number.isFinite(spec.mode) ||
                    !Number.isFinite(spec.max)
              );
            const isMcInvalid = !result.valid || hasEmptyMc || input.fixedCost < 0;
            if (!isMcInvalid) return null;
            return (
              <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#C5221F]">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold">
                    {hasEmptyMc
                      ? isAr
                        ? 'يرجى ملء جميع الحقول المطلوبة'
                        : 'Please fill in all required fields.'
                      : isAr
                      ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً'
                      : 'Invalid Distribution Parameters'}
                  </p>
                  <p>
                    {hasEmptyMc
                      ? isAr
                        ? 'أدخل جميع معاملات التوزيع والتكلفة الثابتة لتشغيل المحاكاة.'
                        : 'Enter all distribution and cost parameters to run the simulation.'
                      : isAr
                      ? 'تأكد من أن Min ≤ Mode ≤ Max في التوزيع المثلثي والمنتظم، وأن الانحراف المعياري والتكلفة الثابتة ≥ 0.'
                      : 'Ensure Min <= Mode <= Max for Triangular variables and SD / Fixed Cost >= 0.'}
                  </p>
                </div>
              </div>
            );
          })()}

          {result.valid &&
          Number.isFinite(input.fixedCost) &&
          input.fixedCost >= 0 &&
          Number.isFinite(input.profitThreshold) &&
          [input.demand, input.price, input.varCost].every((spec) =>
            spec.distribution === 'normal'
              ? Number.isFinite(spec.mean) && Number.isFinite(spec.sd) && spec.sd >= 0
              : spec.distribution === 'uniform'
              ? Number.isFinite(spec.min) && Number.isFinite(spec.max) && spec.min <= spec.max
              : Number.isFinite(spec.min) &&
                Number.isFinite(spec.mode) &&
                Number.isFinite(spec.max) &&
                spec.min <= spec.mode &&
                spec.mode <= spec.max
          ) && (
            <>
              {/* Deterministic vs Simulated Risk Gap */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'الربح الحتمي عند المتوسطات' : 'Deterministic Profit at Means'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.deterministicProfitAtMeans.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}
                  </p>
                </div>

                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'متوسط المحاكاة (± هامش 95%)' : 'Simulated Mean (± 95% CI)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.meanProfit.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-[11px] font-mono-num text-[#5A6B7C] mt-1" dir="ltr">
                    [{Math.round(result.ci95Low).toLocaleString('en-US')},{' '}
                    {Math.round(result.ci95High).toLocaleString('en-US')}]
                  </p>
                </div>

                <div className="bg-[#FCE8E6] border border-[#F2B8B5] text-[#C5221F] p-5">
                  <p className="text-xs opacity-90 mb-1">
                    {isAr ? 'احتمال الخسارة (ربح <= 0)' : 'Probability of Loss (Profit <= 0)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num">
                    {(result.probLoss * 100).toFixed(1)}%
                  </p>
                  <p className="text-[11px] font-mono-num mt-1">
                    {isAr ? 'احتمال الربح:' : 'P(Profit > 0):'}{' '}
                    {(result.probProfitPositive * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'نطاق المخاطر (p5 إلى p95)' : 'Risk Percentile Span (p5 to p95)'}
                  </p>
                  <p className="text-base font-bold font-mono-num text-[#122D4A]" dir="ltr">
                    {Math.round(result.p5).toLocaleString('en-US')} ..{' '}
                    {Math.round(result.p95).toLocaleString('en-US')}
                  </p>
                  <p className="text-[11px] font-mono-num text-[#5A6B7C] mt-1">
                    {isAr ? 'تجاوز الهدف:' : 'Above Target:'}{' '}
                    {(result.probAboveThreshold * 100).toFixed(1)}%
                  </p>
                </div>
              </section>

              {/* Baseline vs Current Comparison when Snapshot exists */}
              {resultB && resultB.valid && (
                <section className="bg-[#F4F2EC] border border-[#E3E0D8] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold text-[#122D4A]">
                      {isAr
                        ? 'مقارنة السيناريو المرجعي مقابل الإعداد الحالي (نفس الأرقام العشوائية)'
                        : 'Baseline Snapshot vs. Current Setup (Common Random Numbers)'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setScenarioB(null)}
                      className="text-xs text-[#5A6B7C] hover:text-[#122D4A] underline"
                    >
                      {isAr ? 'إغلاق المقارنة' : 'Clear Baseline'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono-num">
                    <div>
                      <span className="text-[#5A6B7C] block">{isAr ? 'المتوسط المرجعي' : 'Baseline Mean'}</span>
                      <span className="font-bold text-[#122D4A]">
                        {Math.round(resultB.meanProfit).toLocaleString('en-US')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5A6B7C] block">{isAr ? 'المتوسط الحالي' : 'Current Mean'}</span>
                      <span className="font-bold text-[#122D4A]">
                        {Math.round(result.meanProfit).toLocaleString('en-US')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5A6B7C] block">{isAr ? 'خسارة المرجعي' : 'Baseline Loss %'}</span>
                      <span className="font-bold text-[#C5221F]">
                        {(resultB.probLoss * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5A6B7C] block">{isAr ? 'خسارة الحالي' : 'Current Loss %'}</span>
                      <span className="font-bold text-[#137333]">
                        {(result.probLoss * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </section>
              )}

              {/* Histogram & Tornado Sensitivity */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 bg-white border border-[#E3E0D8] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFECE4]">
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr ? 'منحنى توزيع الأرباح والخسائر عبر التجارب' : 'Simulated Profit Distribution Curve'}
                    </h3>
                  </div>
                  <MonteCarloDistributionChart
                    bins={chartBins}
                    animationKey={`or-${input.trials}-${input.seedValue ?? 'fixed'}-${Math.round(result.meanProfit)}-${Math.round(result.stdDev)}`}
                    totalTrials={input.trials}
                    thresholdValue={0}
                    thresholdLabel={isAr ? 'التعادل = 0' : 'Break-Even = 0'}
                    meanValue={result.meanProfit}
                    meanLabel={`μ = ${Math.round(result.meanProfit).toLocaleString('en-US')}`}
                    safeLegendLabel={isAr ? 'منطقة الربح > 0' : 'Profit Zone > 0'}
                    riskLegendLabel={isAr ? 'منطقة الخسارة ≤ 0' : 'Loss Zone ≤ 0'}
                    curveLegendLabel={isAr ? 'منحنى الكثافة' : 'Density Curve'}
                    minAxisLabel={`Min: ${Math.round(result.minProfit).toLocaleString('en-US')}`}
                    maxAxisLabel={`Max: ${Math.round(result.maxProfit).toLocaleString('en-US')}`}
                    centerSummaryLabel={`P5 = ${Math.round(result.p5).toLocaleString('en-US')} | Median = ${Math.round(result.median).toLocaleString('en-US')} | P95 = ${Math.round(result.p95).toLocaleString('en-US')}`}
                    isAr={isAr}
                    safeZoneTextAr="ربح صافي"
                    safeZoneTextEn="Net Profit"
                    riskZoneTextAr="خسارة"
                    riskZoneTextEn="Loss Region"
                  />
                </section>

                <section className="lg:col-span-5 bg-white border border-[#E3E0D8] p-6 space-y-5">
                  <h3 className="text-lg font-bold text-[#122D4A]">
                    {isAr ? 'تحليل الحساسية (مخطط تورنادو)' : 'Sensitivity Tornado (Correlation with Profit)'}
                  </h3>
                  <div className="space-y-4">
                    {result.sensitivity.map((s) => (
                      <div key={s.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-[#122D4A]">
                            {factorLabels[s.key]}
                          </span>
                          <span
                            dir="ltr"
                            className={`font-mono-num font-bold ${
                              s.correlation >= 0 ? 'text-[#137333]' : 'text-[#C5221F]'
                            }`}
                          >
                            {s.correlation >= 0 ? '+' : ''}
                            {s.correlation.toFixed(3)}
                          </span>
                        </div>
                        <div className="h-3 bg-[#EFECE4] overflow-hidden">
                          <div
                            className={`h-full ${
                              s.correlation >= 0 ? 'bg-[#122D4A]' : 'bg-[#C5221F]'
                            }`}
                            style={{ width: `${Math.min(100, s.absCorrelation * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#4A5E73] leading-relaxed pt-2 border-t border-[#EFECE4]">
                    {isAr
                      ? 'المتغير الأعلى ارتباطاً هو المحرك الأكبر لتذبذب صافي الربح؛ تقليص عدم يقينه يخفض احتمال الخسارة بأكبر قدر ممكن.'
                      : 'The highest absolute correlation factor drives the majority of profit variance; stabilizing it yields the steepest risk reduction.'}
                  </p>
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Excel Formulas & VBA */}
      {activeTab === 'excel' && (
        <div className="space-y-8 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'صيغ التوليد العشوائي القياسية داخل Excel (بدون إضافات)'
                : 'Native Excel Inverse-CDF Formulas (No Add-ins Required)'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'التوزيع الطبيعي المقطوع (>= 0):' : 'Truncated Normal Distribution (>= 0):'}
                </p>
                <code
                  dir="ltr"
                  className="block font-mono-num bg-[#F4F2EC] border border-[#E3E0D8] p-3 overflow-x-auto"
                >
                  =MAX(0, DMean + DSd * NORM.S.INV(u))
                </code>
              </div>
              <div>
                <p className="font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'التوزيع المثلثي (Triangular Inverse CDF):' : 'Triangular Distribution (Exact Inverse CDF):'}
                </p>
                <code
                  dir="ltr"
                  className="block font-mono-num bg-[#F4F2EC] border border-[#E3E0D8] p-3 overflow-x-auto"
                >
                  =IF(u&lt;(PMode-PMin)/(PMax-PMin), PMin+SQRT(u*(PMax-PMin)*(PMode-PMin)), PMax-SQRT((1-u)*(PMax-PMin)*(PMax-PMode)))
                </code>
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#122D4A]">
                {isAr
                  ? 'كود VBA لتجديد جدول الأرقام العشوائية الثابتة'
                  : 'VBA Macro: Regenerate Fixed Random_Numbers Table'}
              </h3>
              <button
                type="button"
                onClick={handleCopyVba}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A]"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedVba ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
              </button>
            </div>
            <pre
              dir="ltr"
              className="font-mono-num text-xs bg-[#F8FAFC] border border-[#E3E0D8] p-5 overflow-x-auto leading-relaxed text-[#1E293B]"
            >
              {VBA_MONTE_CARLO}
            </pre>
          </section>
        </div>
      )}

      {/* TAB 3: Methodology & Limits */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'لماذا يفشل التحليل الحتمي عند المتوسطات؟' : 'Why Point-Average Forecasts Mislead'}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'في المثال القياسي يبدو المشروع رابحاً عند متوسط ربح ≈ 6,667، لكن عند محاكاة عدم اليقين في الطلب والسعر والتكلفة يظهر أن احتمال الخسارة الفعلي يقارب 34% وأن أسوأ 5% من السيناريوهات قد تخسر أكثر من 13,500.'
                : 'At average inputs the benchmark looks safely profitable (~6,667). Simulating joint uncertainty reveals a ~34% chance of actual financial loss and severe downside tail risk below -13,500 at the 5th percentile.'}
            </p>
          </section>
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'حدود الافتراض الإحصائي' : 'Statistical Assumptions & Scope'}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'النموذج يفترض استقلال المتغيرات الثلاثة عشوائياً. إذا كان ارتفاع السعر في مشروعك يخفض الطلب مباشرةً، يجب ربط دالة الطلب بالسعر قبل التعميم.'
                : 'This version treats Demand, Price, and Variable Cost as statistically independent inputs. Where price elasticity directly reduces demand, link demand explicitly to price.'}
            </p>
          </section>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckSquare,
  Code2,
  Compass,
  Copy,
  Database,
  Download,
  ExternalLink,
  FolderGit2,
  FolderKanban,
  GraduationCap,
  Layers,
  ShieldCheck,
  Square,
  Sun,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  CAPSTONE_ACADEMIC_TABLE,
  CAPSTONE_DOMAINS,
  CAPSTONE_ECON_RELIABILITY_NOTES,
  CAPSTONE_ECON_RELIABILITY_PIPELINE,
  CAPSTONE_GUIDELINES,
  CAPSTONE_HERO,
  CAPSTONE_INPUT_SCHEMAS,
  CAPSTONE_KPI_GROUPS,
  CAPSTONE_PYTHON_NOTES,
  CAPSTONE_PYTHON_PIPELINE,
  CAPSTONE_REPO_TREE,
  CAPSTONE_STEPS,
  CAPSTONE_SUPPORT_CATEGORIES,
  CAPSTONE_TOOL_MATRIX,
  CAPSTONE_TRACKS,
  CAPSTONE_VISUALIZATIONS_NOTES,
  CAPSTONE_VISUALIZATIONS_PIPELINE,
  type CapstoneTrackProfile,
} from '../data/ieCapstone';
import {
  type CapstoneScenarioId,
  runSolarCapstoneSimulation,
} from '../utils/solarCapstoneSim';

export interface AppliedCapstoneViewProps {
  standalone?: boolean;
}

export const AppliedCapstoneView: React.FC<AppliedCapstoneViewProps> = ({
  standalone = false,
}) => {
  const { lang, t, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;
  const iePath = localizedPath('/departments/industrial-engineering');

  // Interactive Capstone Lab Parameters
  const [pvKw, setPvKw] = useState(80);
  const [bessKwh, setBessKwh] = useState(120);
  const [scenario, setScenario] = useState<CapstoneScenarioId>('summer');
  const [tariffMultiplier, setTariffMultiplier] = useState(1.0);
  const [discountRatePct, setDiscountRatePct] = useState(8);

  // Interactive Blueprint Tabs & Checklists
  const [selectedSchemaId, setSelectedSchemaId] = useState<string>('timeseries');
  const [selectedTrack, setSelectedTrack] =
    useState<CapstoneTrackProfile['id']>('research');
  const [completedSteps, setCompletedSteps] = useState<string[]>(['01', '02', '03']);
  const [activePythonScript, setActivePythonScript] = useState<
    'timeseries' | 'econ_rel' | 'visualizations'
  >('timeseries');
  const [copiedPython, setCopiedPython] = useState(false);

  const pythonScripts = useMemo(
    () => [
      {
        id: 'timeseries' as const,
        fileName: 'solar_bess_8760_pipeline.py',
        badge: 'NumPy + Pandas · 8,760h',
        tabAr: '1 · السلاسل الزمنية والمؤشرات (8760h)',
        tabEn: '1 · 8,760h Pipeline & KPIs',
        descAr:
          'يولّد 8760 ساعة سنوية من الإشعاع والحرارة والأحمال مع حقن قيم مفقودة وشاذة، ثم ينظفها فيزيائياً ويحسب مؤشرات الأداء الأساسية وفاتورة الشرائح المتدرجة.',
        descEn:
          'Generates an 8,760-hour hourly dataset with injected gaps/outliers, enforces physical cleaning rules, and computes tiered-tariff bills and PV+BESS baseline KPIs.',
        code: CAPSTONE_PYTHON_PIPELINE,
        notes: CAPSTONE_PYTHON_NOTES,
      },
      {
        id: 'econ_rel' as const,
        fileName: 'economics_and_reliability.py',
        badge: 'NumPy + Pandas + SciPy',
        tabAr: '2 · الاقتصاد الهندسي و Weibull',
        tabEn: '2 · Economics & Weibull Reliability',
        descAr:
          'يحسب التدفقات النقدية (20 عاماً)، NPV، IRR عددياً بـ brentq، فترتي الاسترداد، EUAC، تحليل الحساسية (Tornado ±20%)، وملاءمة توزيع Weibull ثنائي المعاملات.',
        descEn:
          'Evaluates 20-year cash flows, numerical IRR via brentq, Simple/Discounted Payback, EUAC, ±20% Tornado sensitivity, and 2-parameter Weibull MLE reliability.',
        code: CAPSTONE_ECON_RELIABILITY_PIPELINE,
        notes: CAPSTONE_ECON_RELIABILITY_NOTES,
      },
      {
        id: 'visualizations' as const,
        fileName: 'visualizations.py',
        badge: 'Matplotlib · 300 DPI PNG + PDF',
        tabAr: '3 · الرسوم البحثية (visualizations.py)',
        tabEn: '3 · Publication Charts (300 DPI)',
        descAr:
          'يولّد الرسوم البيانية الخمسة الأساسية بدقة نشر علمي (300 DPI) داخل مجلد figures/ بصيغتي PNG وPDF المتجهة، مع ربط تلقائي بملفات CSV الناتجة عن السكربتين السابقين.',
        descEn:
          'Generates all five publication-grade figures (300 DPI PNG + Vector PDF) inside figures/, automatically reading CSV outputs from the previous two scripts.',
        code: CAPSTONE_VISUALIZATIONS_PIPELINE,
        notes: CAPSTONE_VISUALIZATIONS_NOTES,
      },
    ],
    []
  );

  const currentPython =
    pythonScripts.find((s) => s.id === activePythonScript) ?? pythonScripts[0];

  const handleCopyPython = async () => {
    try {
      await navigator.clipboard.writeText(currentPython.code);
      setCopiedPython(true);
      setTimeout(() => setCopiedPython(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const handleDownloadPython = () => {
    const blob = new Blob([currentPython.code], {
      type: 'text/x-python;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentPython.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleStep = (stepCode: string) => {
    setCompletedSteps((prev) =>
      prev.includes(stepCode) ? prev.filter((s) => s !== stepCode) : [...prev, stepCode]
    );
  };

  const sim = useMemo(
    () =>
      runSolarCapstoneSimulation({
        pvKw,
        bessKwh,
        scenario,
        tariffMultiplier,
        discountRatePct,
      }),
    [pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct]
  );

  const activeSchema =
    CAPSTONE_INPUT_SCHEMAS.find((s) => s.id === selectedSchemaId) ??
    CAPSTONE_INPUT_SCHEMAS[0];

  const activeTrack =
    CAPSTONE_TRACKS.find((tr) => tr.id === selectedTrack) ?? CAPSTONE_TRACKS[0];

  // ============================================================================
  // SVG Chart Geometries
  // ============================================================================
  const dispatchChart = useMemo(() => {
    const W = 560;
    const H = 220;
    const padL = 44;
    const padR = 38;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxKw = Math.max(
      110,
      ...sim.hourly.map((d) => Math.max(d.loadKw, d.pvKw))
    );
    const toX = (h: number) => padL + (h / 23) * plotW;
    const toY = (kw: number) => padT + plotH - (kw / maxKw) * plotH;
    const toSocY = (soc: number) => padT + plotH - (soc / 100) * plotH;

    const loadPath = sim.hourly
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.hour).toFixed(1)} ${toY(d.loadKw).toFixed(1)}`)
      .join(' ');
    const pvArea =
      `M ${toX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
      sim.hourly
        .map((d) => `L ${toX(d.hour).toFixed(1)} ${toY(d.pvKw).toFixed(1)}`)
        .join(' ') +
      ` L ${toX(23).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const pvPath = sim.hourly
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.hour).toFixed(1)} ${toY(d.pvKw).toFixed(1)}`)
      .join(' ');
    const socPath = sim.hourly
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.hour).toFixed(1)} ${toSocY(d.socPct).toFixed(1)}`)
      .join(' ');

    return {
      W,
      H,
      padL,
      padT,
      plotW,
      plotH,
      maxKw,
      toX,
      loadPath,
      pvArea,
      pvPath,
      socPath,
      peakStartX: toX(16),
      peakWidth: toX(21) - toX(16),
    };
  }, [sim.hourly]);

  const forecastChart = useMemo(() => {
    const W = 500;
    const H = 190;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxKw = Math.max(105, ...sim.hourly.map((d) => Math.max(d.loadKw, d.forecastLoadKw)));
    const toX = (h: number) => padL + (h / 23) * plotW;
    const toY = (kw: number) => padT + plotH - (kw / maxKw) * plotH;

    const actualPath = sim.hourly
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.hour).toFixed(1)} ${toY(d.loadKw).toFixed(1)}`)
      .join(' ');
    const fcPath = sim.hourly
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.hour).toFixed(1)} ${toY(d.forecastLoadKw).toFixed(1)}`)
      .join(' ');
    return { W, H, padL, padT, plotW, plotH, toX, actualPath, fcPath };
  }, [sim.hourly]);

  const content = (
    <section
      id="ie-applied-capstone"
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-10"
    >
      {/* =====================================================================
          0. HEADER & INTEGRATED ACADEMIC/PROFESSIONAL TABLE
         ===================================================================== */}
      <div className="space-y-5 pb-6 border-b border-[#EFECE4]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
            <GraduationCap className="w-4 h-4" />
            <span className="font-mono-num">{CAPSTONE_HERO.code}</span>
            <span aria-hidden="true">·</span>
            <span>
              {isAr
                ? 'منظومة تطبيقية وبحثية متكاملة للهندسة الصناعية'
                : 'Integrated Academic, Research & Portfolio Blueprint'}
            </span>
          </div>

          {!standalone && (
            <Link
              to={localizedPath('/departments/industrial-engineering/academic-project')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
            >
              <span>{isAr ? 'فتح في صفحة مستقلة' : 'Open Dedicated View'}</span>
              <ForwardArrow className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-[#122D4A] leading-snug">
          {isAr ? CAPSTONE_HERO.titleAr : CAPSTONE_HERO.titleEn}
        </h2>
        <p className="text-sm text-[#4A5E73] leading-relaxed max-w-[80ch]">
          {isAr ? CAPSTONE_HERO.subtitleAr : CAPSTONE_HERO.subtitleEn}
        </p>

        {/* Official Flagship Title Banner */}
        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-2">
          <span className="block text-[11px] font-semibold text-[#9E7823]">
            {isAr
              ? 'العنوان الرسمي للمشروع الأكاديمي والمهني المتكامل'
              : 'Official Flagship Capstone & Research Title'}
          </span>
          <blockquote className="text-base sm:text-lg font-bold text-[#122D4A] leading-relaxed">
            «{isAr ? CAPSTONE_HERO.projectTitleAr : CAPSTONE_HERO.projectTitleEn}»
          </blockquote>
        </div>

        {/* First: Academic & Professional Framing Table */}
        <div className="space-y-2.5 pt-1">
          <h3 className="text-xs font-bold text-[#122D4A]">
            {isAr
              ? 'أولاً · الهيكلة الأكاديمية والمهنية للمشروع'
              : '01 · Academic & Professional Project Framing'}
          </h3>
          <div className="overflow-x-auto border border-[#E3E0D8]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                  <th className="py-2.5 px-4 text-start font-bold w-44">
                    {isAr ? 'العنصر' : 'Element'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'الوصف الأكاديمي والمنهجي' : 'Academic & Methodological Scope'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'القيمة المهنية والتطبيقية' : 'Applied & Career Value'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {CAPSTONE_ACADEMIC_TABLE.map((row) => (
                  <tr key={row.elementEn} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-4 font-bold text-[#122D4A]">
                      {isAr ? row.elementAr : row.elementEn}
                    </td>
                    <td className="py-3 px-4 text-[#3B4E62] leading-relaxed">
                      {isAr ? row.academicAr : row.academicEn}
                    </td>
                    <td className="py-3 px-4 text-[#3B4E62] leading-relaxed">
                      {isAr ? row.professionalAr : row.professionalEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* =====================================================================
          1. INTERACTIVE PV + BESS OPTIMIZATION & 5-CHART ANALYTICS LAB
         ===================================================================== */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E3E0D8]">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
              <Sun className="w-4 h-4" />
              <span>
                {isAr
                  ? 'المختبر التفاعلي للمشروع التكاملي (PV + BESS · 24h Dispatch · Economics · Reliability)'
                  : 'Interactive Capstone Simulation & Analytics Laboratory'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'محاكاة التحجيم والجدولة الساعية ومؤشرات الأداء الأربعة والرسوم البيانية الخمسة'
                : 'Live Sizing, 24h Dispatch, 4 KPI Groups & 5 Analytical Charts'}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'summer', labelAr: 'صيف ذروة (Summer)', labelEn: 'Peak Summer' },
                { id: 'winter', labelAr: 'شتاء معتدل (Winter)', labelEn: 'Mild Winter' },
                { id: 'outage', labelAr: 'ضغط انقطاع الشبكة', labelEn: 'Grid Outage Stress' },
              ] as const
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenario(sc.id)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  scenario === sc.id
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {isAr ? sc.labelAr : sc.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Simulation Parameter Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#5A6B7C]">
                {isAr ? 'قدرة الطاقة الشمسية (PV)' : 'Solar PV Size'}
              </span>
              <span className="font-mono-num text-[#0B5394]">{pvKw} kWp</span>
            </div>
            <input
              type="range"
              min={20}
              max={160}
              step={5}
              value={pvKw}
              onChange={(e) => setPvKw(Number(e.target.value))}
              className="w-full accent-[#122D4A]"
            />
          </div>

          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#5A6B7C]">
                {isAr ? 'سعة البطارية (BESS)' : 'Battery Storage'}
              </span>
              <span className="font-mono-num text-[#0B5394]">{bessKwh} kWh</span>
            </div>
            <input
              type="range"
              min={0}
              max={260}
              step={10}
              value={bessKwh}
              onChange={(e) => setBessKwh(Number(e.target.value))}
              className="w-full accent-[#122D4A]"
            />
          </div>

          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#5A6B7C]">
                {isAr ? 'معامل التعرفة المتدرجة' : 'Tariff Multiplier'}
              </span>
              <span className="font-mono-num text-[#0B5394]">
                {tariffMultiplier.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.6}
              step={0.05}
              value={tariffMultiplier}
              onChange={(e) => setTariffMultiplier(Number(e.target.value))}
              className="w-full accent-[#9E7823]"
            />
          </div>

          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#5A6B7C]">
                {isAr ? 'معدل الخصم المالي' : 'Discount Rate'}
              </span>
              <span className="font-mono-num text-[#0B5394]">{discountRatePct}%</span>
            </div>
            <input
              type="range"
              min={4}
              max={16}
              step={0.5}
              value={discountRatePct}
              onChange={(e) => setDiscountRatePct(Number(e.target.value))}
              className="w-full accent-[#122D4A]"
            />
          </div>
        </div>

        {/* Live 4-Group KPI Scorecard */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Group 1: Economic */}
          <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
            <span className="block text-[11px] font-semibold text-[#9E7823]">
              {isAr ? '1. المؤشر الاقتصادي (NPV / IRR)' : '1. Economics (NPV / IRR)'}
            </span>
            <div
              className={`font-mono-num text-xl font-bold ${
                sim.npv >= 0 ? 'text-[#137333]' : 'text-[#C5221F]'
              }`}
            >
              ${Math.round(sim.npv).toLocaleString('en-US')}
            </div>
            <div className="font-mono-num text-[11px] text-[#4A5E73]">
              IRR: {sim.irrPct.toFixed(1)}% · Payback: {sim.paybackYrs.toFixed(1)}y
            </div>
            <div className="font-mono-num text-[11px] text-[#5A6B7C]">
              EUAC: ${Math.round(sim.euac).toLocaleString('en-US')} · Save {sim.billSavingsPct.toFixed(0)}%
            </div>
          </div>

          {/* Group 2: Operational & Energy */}
          <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
            <span className="block text-[11px] font-semibold text-[#0B5394]">
              {isAr ? '2. الطاقة والاكتفاء الذاتي (SSR / SCR)' : '2. Energy (SSR / SCR)'}
            </span>
            <div className="font-mono-num text-xl font-bold text-[#122D4A]">
              {sim.selfSufficiencyPct.toFixed(1)}% SSR
            </div>
            <div className="font-mono-num text-[11px] text-[#4A5E73]">
              SCR: {sim.selfConsumptionPct.toFixed(1)}% · Curtail: {sim.curtailmentKwhDay.toFixed(0)} kWh/d
            </div>
            <div className="font-mono-num text-[11px] text-[#5A6B7C]">
              Unmet Load: {sim.unmetKwhDay.toFixed(1)} kWh/d
            </div>
          </div>

          {/* Group 3: Forecasting */}
          <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
            <span className="block text-[11px] font-semibold text-[#122D4A]">
              {isAr ? '3. دقة التنبؤ (MAE / RMSE / MAPE)' : '3. Forecast (MAE / RMSE)'}
            </span>
            <div className="font-mono-num text-xl font-bold text-[#122D4A]">
              {sim.mapePct.toFixed(2)}% MAPE
            </div>
            <div className="font-mono-num text-[11px] text-[#4A5E73]">
              MAE: {sim.maeKw.toFixed(2)} kW · RMSE: {sim.rmseKw.toFixed(2)} kW
            </div>
            <div className="font-mono-num text-[11px] text-[#5A6B7C]">
              TimeSeriesSplit · Zero Leakage
            </div>
          </div>

          {/* Group 4: Reliability */}
          <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
            <span className="block text-[11px] font-semibold text-[#137333]">
              {isAr ? '4. الاعتمادية (Availability / MTBF)' : '4. Reliability (Avail / MTBF)'}
            </span>
            <div className="font-mono-num text-xl font-bold text-[#137333]">
              {sim.availabilityPct.toFixed(2)}%
            </div>
            <div className="font-mono-num text-[11px] text-[#4A5E73]">
              MTBF: {sim.mtbfHrs.toLocaleString('en-US')} hrs
            </div>
            <div className="font-mono-num text-[11px] text-[#5A6B7C]">
              EENS: {sim.eensKwhYr.toLocaleString('en-US')} kWh/yr
            </div>
          </div>
        </div>

        {/* 5 Visual Analytics Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Chart 1: 24h Stacked Profile (Load, PV & SoC %) */}
          <div className="lg:col-span-7 bg-white border border-[#E3E0D8] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? '1 · مخطط الملف الزمني (الحمل vs التوليد الشمسي وحالة البطارية SoC%)'
                  : '1 · 24h Load, PV Generation & Battery SoC (%) Profile'}
              </h4>
              <div className="flex items-center gap-2.5 text-[10px] font-mono-num text-[#4A5E73]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-[#122D4A] inline-block" /> Load
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2 bg-[#E6C770] inline-block" /> PV
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-[#137333] inline-block" /> SoC%
                </span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${dispatchChart.W} ${dispatchChart.H}`}
              className="w-full h-auto border border-[#EFECE4] bg-[#FDFDFB]"
              role="img"
              aria-label="24-Hour Load, PV Generation and Battery SoC Profile"
            >
              {/* TOU Peak Window */}
              <rect
                x={dispatchChart.peakStartX}
                y={dispatchChart.padT}
                width={dispatchChart.peakWidth}
                height={dispatchChart.plotH}
                fill="#FCE8E6"
                fillOpacity={0.45}
              />
              <text
                x={dispatchChart.peakStartX + dispatchChart.peakWidth / 2}
                y={dispatchChart.padT + 11}
                textAnchor="middle"
                fontSize="8"
                fontWeight="700"
                fill="#C5221F"
                fontFamily="ui-monospace, monospace"
              >
                {scenario === 'outage' ? 'OUTAGE / PEAK' : 'PEAK TARIFF'}
              </text>

              {/* Axes */}
              <line
                x1={dispatchChart.padL}
                y1={dispatchChart.padT}
                x2={dispatchChart.padL}
                y2={dispatchChart.padT + dispatchChart.plotH}
                stroke="#CBD5E1"
              />
              <line
                x1={dispatchChart.padL}
                y1={dispatchChart.padT + dispatchChart.plotH}
                x2={dispatchChart.padL + dispatchChart.plotW}
                y2={dispatchChart.padT + dispatchChart.plotH}
                stroke="#CBD5E1"
              />

              {/* PV Area + Curve */}
              <path d={dispatchChart.pvArea} fill="#FFF3CD" fillOpacity={0.75} />
              <path d={dispatchChart.pvPath} fill="none" stroke="#9E7823" strokeWidth="1.8" />
              {/* Load Curve */}
              <path d={dispatchChart.loadPath} fill="none" stroke="#122D4A" strokeWidth="2.2" />
              {/* Battery SoC Curve */}
              {bessKwh > 0 && (
                <path
                  d={dispatchChart.socPath}
                  fill="none"
                  stroke="#137333"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                />
              )}

              {[0, 6, 12, 18, 23].map((h) => (
                <text
                  key={h}
                  x={dispatchChart.toX(h)}
                  y={dispatchChart.H - 8}
                  textAnchor="middle"
                  fontSize="8.5"
                  fill="#5A6B7C"
                  fontFamily="ui-monospace, monospace"
                >
                  {String(h).padStart(2, '0')}:00
                </text>
              ))}
              <text
                x={dispatchChart.padL - 5}
                y={dispatchChart.padT + 8}
                textAnchor="end"
                fontSize="8"
                fill="#5A6B7C"
                fontFamily="ui-monospace, monospace"
              >
                {Math.round(dispatchChart.maxKw)}kW
              </text>
              <text
                x={dispatchChart.padL + dispatchChart.plotW + 4}
                y={dispatchChart.padT + 8}
                fontSize="8"
                fill="#137333"
                fontFamily="ui-monospace, monospace"
              >
                100%
              </text>
            </svg>
          </div>

          {/* Chart 2: Scenario Comparison Grouped Bars */}
          <div className="lg:col-span-5 bg-white border border-[#E3E0D8] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-[#9E7823]" />
                <span>
                  {isAr
                    ? '2 · مقارنة السيناريوهات (EUAC والتوفير %)'
                    : '2 · Scenario Comparison (EUAC & Savings)'}
                </span>
              </h4>
            </div>

            <div className="space-y-2.5 pt-1">
              {sim.scenarios.map((sc) => {
                const maxAnnual = Math.max(...sim.scenarios.map((s) => s.annualCost), 1);
                const widthPct = Math.min(100, (sc.annualCost / maxAnnual) * 100);
                const isOpt = sc.id === 'optimized';
                return (
                  <div key={sc.id} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span
                        className={`font-semibold ${
                          isOpt ? 'text-[#137333]' : 'text-[#122D4A]'
                        }`}
                      >
                        {isAr ? sc.labelAr : sc.labelEn}
                      </span>
                      <span className="font-mono-num text-[#4A5E73]">
                        ${sc.annualCost.toLocaleString('en-US')}/yr · Save{' '}
                        {sc.savingsPct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#EFECE4] overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: isOpt
                            ? '#137333'
                            : sc.id === 'baseline'
                            ? '#64748B'
                            : '#0B5394',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 3: Actual vs Forecast + Residuals */}
          <div className="lg:col-span-4 bg-white border border-[#E3E0D8] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? '3 · التنبؤ مقابل الفعلي (Actual vs Forecast)'
                  : '3 · Actual vs. Forecast Load'}
              </h4>
              <span className="font-mono-num text-[10px] text-[#0B5394]">
                MAPE {sim.mapePct.toFixed(2)}%
              </span>
            </div>
            <svg viewBox={`0 0 ${forecastChart.W} ${forecastChart.H}`} className="w-full h-auto bg-[#FDFDFB] border border-[#EFECE4]">
              <line
                x1={forecastChart.padL}
                y1={forecastChart.padT}
                x2={forecastChart.padL}
                y2={forecastChart.padT + forecastChart.plotH}
                stroke="#CBD5E1"
              />
              <line
                x1={forecastChart.padL}
                y1={forecastChart.padT + forecastChart.plotH}
                x2={forecastChart.padL + forecastChart.plotW}
                y2={forecastChart.padT + forecastChart.plotH}
                stroke="#CBD5E1"
              />
              <path d={forecastChart.actualPath} fill="none" stroke="#122D4A" strokeWidth="2" />
              <path
                d={forecastChart.fcPath}
                fill="none"
                stroke="#0B5394"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <text x={forecastChart.padL + 8} y={forecastChart.padT + 12} fontSize="8.5" fill="#122D4A" fontFamily="ui-monospace, monospace">
                MAE={sim.maeKw.toFixed(2)}kW · RMSE={sim.rmseKw.toFixed(2)}kW
              </text>
            </svg>
          </div>

          {/* Chart 4: Tornado Sensitivity Chart for NPV */}
          <div className="lg:col-span-4 bg-white border border-[#E3E0D8] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? '4 · مخطط الإعصار لحساسية صافي القيمة (Tornado NPV)'
                  : '4 · NPV Sensitivity Tornado Chart'}
              </h4>
              <span className="font-mono-num text-[10px] text-[#9E7823]">
                Base: ${Math.round(sim.npv / 1000)}k
              </span>
            </div>

            <div className="space-y-2">
              {sim.tornado.map((item) => {
                const maxSpread = Math.max(...sim.tornado.map((tItem) => tItem.spread), 1);
                const downSpan = Math.max(0, item.baseNpv - Math.min(item.lowNpv, item.highNpv));
                const upSpan = Math.max(0, Math.max(item.lowNpv, item.highNpv) - item.baseNpv);
                const leftPct = Math.min(48, (downSpan / maxSpread) * 85);
                const rightPct = Math.min(48, (upSpan / maxSpread) * 85);

                return (
                  <div key={item.factorEn} className="space-y-0.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[#122D4A] truncate">
                        {isAr ? item.factorAr : item.factorEn}
                      </span>
                      <span className="font-mono-num text-[#5A6B7C] shrink-0">
                        ±${Math.round(item.spread / 2000)}k
                      </span>
                    </div>
                    <div className="relative h-3 bg-[#F4F2EC] flex items-center">
                      <div className="w-1/2 flex justify-end">
                        <div
                          className="h-2.5 bg-[#C5221F]/80"
                          style={{ width: `${leftPct * 2}%` }}
                        />
                      </div>
                      <div className="w-[1px] h-full bg-[#122D4A]" />
                      <div className="w-1/2 flex justify-start">
                        <div
                          className="h-2.5 bg-[#137333]/80"
                          style={{ width: `${rightPct * 2}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 5: Monte Carlo NPV Histogram + Reliability R(t) */}
          <div className="lg:col-span-4 bg-white border border-[#E3E0D8] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#137333]" />
                <span>
                  {isAr
                    ? '5 · توزيع مونت كارلو لـ NPV والاعتمادية R(t)'
                    : '5 · Monte Carlo NPV & Reliability R(t)'}
                </span>
              </h4>
              <span className="font-mono-num text-[10px] font-bold text-[#137333]">
                P(&gt;0): {sim.mcProbPositive.toFixed(0)}%
              </span>
            </div>

            <div className="flex items-end gap-1 h-24 pt-2 px-1 bg-[#FDFDFB] border border-[#EFECE4]">
              {sim.mcBuckets.map((b, i) => {
                const maxCnt = Math.max(...sim.mcBuckets.map((x) => x.count), 1);
                const barH = Math.max(4, (b.count / maxCnt) * 76);
                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center justify-end"
                    title={`NPV ≈ $${Math.round(b.midNpv).toLocaleString('en-US')} (${b.count} trials)`}
                  >
                    <div
                      className="w-full"
                      style={{
                        height: `${barH}px`,
                        backgroundColor: b.midNpv >= 0 ? '#137333' : '#C5221F',
                        opacity: 0.85,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between text-[10px] font-mono-num text-[#4A5E73]">
              <span>P10: ${Math.round(sim.mcP10 / 1000)}k</span>
              <span>P50: ${Math.round(sim.mcP50 / 1000)}k</span>
              <span>P90: ${Math.round(sim.mcP90 / 1000)}k</span>
              <span>
                R(5kh): {sim.reliabilityCurve.find((r) => r.hours === 5000)?.rSystemPct ?? 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. FOUR INTEGRATED IE DOMAINS & SUPPORTING TOOLS/COURSES
         ===================================================================== */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
          <Layers className="w-4 h-4 text-[#9E7823]" />
          <span>
            {isAr
              ? 'تكامل محاور الهندسة الصناعية الأربعة داخل المشروع الموحّد'
              : 'Four Industrial Engineering Pillars Interlocked Inside This Framework'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CAPSTONE_DOMAINS.map((dom) => (
            <article
              key={dom.id}
              className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="pb-2.5 border-b border-[#E3E0D8]">
                  <h3 className="text-sm font-bold text-[#122D4A]">
                    <span className="font-mono-num text-[#9E7823] me-2">
                      {dom.number}
                    </span>
                    {isAr ? dom.titleAr : dom.titleEn}
                  </h3>
                </div>

                <ul className="space-y-2 text-xs text-[#3B4E62] leading-relaxed">
                  {(isAr ? dom.pointsAr : dom.pointsEn).map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-[#122D4A] mt-1.5 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#E3E0D8] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono-num text-[#5A6B7C]">
                  {isAr ? dom.toolsSummaryAr : dom.toolsSummaryEn}
                </span>
                <Link
                  to={localizedPath(dom.actionTo)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5394] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{isAr ? dom.actionLabelAr : dom.actionLabelEn}</span>
                  <ForwardArrow className="w-3 h-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* =====================================================================
          3. 8-WEEK SEQUENTIAL EXECUTION ROADMAP (7 PHASES)
         ===================================================================== */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
            <Compass className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'ثانياً · مراحل التنفيذ المتسلسلة للخطة (الأسبوع 1 إلى الأسبوع 8)'
                : '02 · Sequential 8-Week Execution Plan (Interactive Checklist)'}
            </span>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#137333]">
            {completedSteps.length} / {CAPSTONE_STEPS.length}{' '}
            {isAr ? 'مراحل مكتملة' : 'Phases Checked'}
          </span>
        </div>

        <div className="space-y-2.5">
          {CAPSTONE_STEPS.map((st) => {
            const done = completedSteps.includes(st.step);
            return (
              <div
                key={st.step}
                className={`border p-4 transition-colors ${
                  done
                    ? 'bg-[#F8FBF9] border-[#CEEAD6]'
                    : 'bg-[#FAF9F6] border-[#E3E0D8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleStep(st.step)}
                  className="w-full flex items-start gap-3 text-start"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-[#137333] mt-0.5 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#64748B] mt-0.5 shrink-0" />
                  )}
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#122D4A]">
                        <span className="font-mono-num text-[#9E7823] me-2">
                          {st.step}
                        </span>
                        {isAr ? st.titleAr : st.titleEn}
                      </span>
                      <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 bg-white border border-[#E3E0D8] text-[#0B5394]">
                        {isAr ? st.durationAr : st.durationEn}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5E73] leading-relaxed">
                      {isAr ? st.summaryAr : st.summaryEn}
                    </p>
                    <div className="text-[11px] font-semibold text-[#137333] pt-0.5">
                      {isAr ? 'المخرج: ' : 'Deliverable: '}
                      <span className="font-normal text-[#122D4A]">
                        {isAr ? st.deliverableAr : st.deliverableEn}
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          4. 5-TABLE INPUT DATA SCHEMA INSPECTOR
         ===================================================================== */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
            <Database className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'ثالثاً · هيكلة البيانات المدخلة (5 جداول وملفات رئيسية CSV / JSON / SQL)'
                : '03 · Input Data Architecture (5 Core Schemas)'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CAPSTONE_INPUT_SCHEMAS.map((sch) => (
              <button
                key={sch.id}
                type="button"
                onClick={() => setSelectedSchemaId(sch.id)}
                className={`px-2.5 py-1 text-[11px] font-mono-num font-semibold border transition-colors ${
                  selectedSchemaId === sch.id
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {sch.fileName}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#122D4A]">
                {isAr ? activeSchema.titleAr : activeSchema.titleEn}
              </h4>
              <p className="text-xs text-[#4A5E73] mt-0.5">
                {isAr ? activeSchema.usageAr : activeSchema.usageEn}
              </p>
            </div>
            <code
              dir="ltr"
              className="font-mono-num text-xs font-semibold px-2.5 py-1 bg-white border border-[#E3E0D8] text-[#0B5394]"
            >
              {activeSchema.fileName}
            </code>
          </div>

          <div className="overflow-x-auto bg-white border border-[#E3E0D8]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'اسم الحقل' : 'Field Name'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'النوع والوحدة' : 'Type / Unit'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'الدور الهندسي والتحليلي' : 'Engineering & Analytical Purpose'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {activeSchema.fields.map((f) => (
                  <tr key={f.name} className="hover:bg-[#FAF9F6]">
                    <td className="py-2.5 px-4 font-mono-num font-bold text-[#0B5394]">
                      {f.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num text-[#5A6B7C]">
                      {f.typeUnit}
                    </td>
                    <td className="py-2.5 px-4 text-[#3B4E62]">
                      {isAr ? f.purposeAr : f.purposeEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* =====================================================================
          5. KPI LEDGER TABLE & TOOL ALLOCATION MATRIX
         ===================================================================== */}
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
            <ShieldCheck className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'رابعاً · مصفوفة مؤشرات الأداء الرئيسية (KPIs) الأربعة'
                : '04 · 4-Domain KPI Reference Ledger'}
            </span>
          </div>

          <div className="overflow-x-auto border border-[#E3E0D8]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'المحور' : 'Domain'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'المؤشر (KPI)' : 'KPI'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'المعنى والمنطق الهندسي' : 'Engineering Meaning'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'الاتجاه المفضّل' : 'Target Direction'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {CAPSTONE_KPI_GROUPS.map((row) => (
                  <tr key={row.kpiEn} className="hover:bg-[#FAF9F6]">
                    <td className="py-2.5 px-4 font-semibold text-[#9E7823] whitespace-nowrap">
                      {isAr ? row.domainAr : row.domainEn}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-[#122D4A]">
                      {isAr ? row.kpiAr : row.kpiEn}
                    </td>
                    <td className="py-2.5 px-4 text-[#3B4E62]">
                      {isAr ? row.meaningAr : row.meaningEn}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-[#137333]">
                      {isAr ? row.directionAr : row.directionEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
            <Wrench className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'خامساً · توزيع الأدوات والبرمجيات والدورات الداعمة للمشروع'
                : '05 · Software Matrix & Supporting Academic Courses'}
            </span>
          </div>

          <div className="overflow-x-auto border border-[#E3E0D8]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'المرحلة في المشروع' : 'Project Stage'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'الأدوات والبرمجيات' : 'Tooling Stack'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-bold">
                    {isAr ? 'الدور الوظيفي' : 'Functional Role'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {CAPSTONE_TOOL_MATRIX.map((row) => (
                  <tr key={row.stageEn} className="hover:bg-[#FAF9F6]">
                    <td className="py-2.5 px-4 font-bold text-[#122D4A]">
                      {isAr ? row.stageAr : row.stageEn}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num text-[#0B5394] font-semibold">
                      {isAr ? row.softwareAr : row.softwareEn}
                    </td>
                    <td className="py-2.5 px-4 text-[#3B4E62]">
                      {isAr ? row.roleAr : row.roleEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {CAPSTONE_SUPPORT_CATEGORIES.map((cat) => (
              <div
                key={cat.titleEn}
                className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h4 className="text-xs font-bold text-[#122D4A] mb-1">
                    {isAr ? cat.titleAr : cat.titleEn}
                  </h4>
                  <p className="text-[11px] text-[#4A5E73] leading-relaxed">
                    {isAr ? cat.summaryAr : cat.summaryEn}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.links.map((lk) => (
                    <a
                      key={lk.label}
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#0B5394]"
                    >
                      <span>{lk.label}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          6. REPOSITORY ARCHITECTURE & 3 SCIENTIFIC/PROFESSIONAL GUIDELINES
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#122D4A] text-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#E6C770]">
            <span className="inline-flex items-center gap-1.5">
              <FolderGit2 className="w-4 h-4" />
              <span>
                {isAr
                  ? 'سادساً · مقترح هيكلة مجلدات المشروع البرمجي والبحثي'
                  : '06 · Modular Repository Architecture'}
              </span>
            </span>
            <span className="font-mono-num text-[11px]">Python · SQL · Power BI</span>
          </div>
          <pre
            dir="ltr"
            className="text-[11px] font-mono-num leading-relaxed overflow-x-auto text-[#E2E8F0] bg-[#0B1E33] p-4 border border-[#1E3A5F]"
          >
            {CAPSTONE_REPO_TREE}
          </pre>
        </div>

        <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
            <BookOpen className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'ضوابط القوة العلمية والمهنية للمشروع'
                : 'Principles for Academic & Career Rigor'}
            </span>
          </div>

          <div className="space-y-2.5">
            {CAPSTONE_GUIDELINES.map((g) => (
              <div key={g.num} className="bg-white border border-[#E3E0D8] p-3 space-y-1">
                <div className="text-xs font-bold text-[#122D4A]">
                  <span className="font-mono-num text-[#9E7823] me-1.5">{g.num}</span>
                  {isAr ? g.titleAr : g.titleEn}
                </div>
                <p className="text-[11px] text-[#4A5E73] leading-relaxed">
                  {isAr ? g.descAr : g.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          6b. EXECUTABLE PYTHON WORKBENCH (TIMESERIES / ECONOMICS+RELIABILITY / CHARTS)
         ===================================================================== */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#E3E0D8]">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#9E7823] mb-1">
              <Code2 className="w-4 h-4" />
              <span className="font-mono-num">{currentPython.badge}</span>
              <span className="text-[#CBD5E1]">·</span>
              <code dir="ltr" className="font-mono-num text-[11px] text-[#0B5394]">
                {currentPython.fileName}
              </code>
            </div>
            <h3 className="text-base font-bold text-[#122D4A]">
              {isAr
                ? 'سابعاً · حزمة سكربتات Python المتكاملة القابلة للتشغيل المباشر'
                : '07 · Runnable End-to-End Python Pipeline Suite'}
            </h3>
            <p className="text-xs text-[#4A5E73] mt-0.5">
              {isAr ? currentPython.descAr : currentPython.descEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPython}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
            >
              {copiedPython ? (
                <Check className="w-3.5 h-3.5 text-[#137333]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>
                {copiedPython
                  ? isAr
                    ? 'تم النسخ'
                    : 'Copied'
                  : isAr
                  ? 'نسخ الكود'
                  : 'Copy Script'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPython}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#E6C770]" />
              <span>
                {isAr
                  ? `تحميل (${currentPython.fileName})`
                  : `Download ${currentPython.fileName}`}
              </span>
            </button>
          </div>
        </div>

        {/* Script Selector Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {pythonScripts.map((script) => {
            const isSelected = script.id === activePythonScript;
            return (
              <button
                key={script.id}
                type="button"
                onClick={() => {
                  setActivePythonScript(script.id);
                  setCopiedPython(false);
                }}
                className={`text-start p-3 border transition-colors ${
                  isSelected
                    ? 'bg-[#122D4A] border-[#122D4A] text-white'
                    : 'bg-white border-[#E3E0D8] text-[#122D4A] hover:border-[#9E7823]'
                }`}
              >
                <div className="text-xs font-bold">
                  {isAr ? script.tabAr : script.tabEn}
                </div>
                <div
                  dir="ltr"
                  className={`font-mono-num text-[10px] mt-0.5 ${
                    isSelected ? 'text-[#E6C770]' : 'text-[#4A5E73]'
                  }`}
                >
                  {script.fileName} · {script.badge}
                </div>
              </button>
            );
          })}
        </div>

        <pre
          dir="ltr"
          className="text-[11px] font-mono-num leading-relaxed overflow-x-auto max-h-[420px] text-[#E2E8F0] bg-[#0B1E33] p-4 border border-[#1E3A5F]"
        >
          {currentPython.code}
        </pre>

        <div
          className={`grid grid-cols-1 gap-3 ${
            currentPython.notes.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {currentPython.notes.map((note) => (
            <div
              key={note.code}
              className="bg-white border border-[#E3E0D8] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#122D4A]">
                  {isAr ? note.titleAr : note.titleEn}
                </span>
                <code
                  dir="ltr"
                  className="font-mono-num text-[10px] font-semibold px-2 py-0.5 bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394] shrink-0"
                >
                  {note.code}
                </code>
              </div>
              <p className="text-[11px] text-[#4A5E73] leading-relaxed">
                {isAr ? note.descAr : note.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          7. TARGET OUTPUT MODE ADAPTER (RESEARCH / SOFTWARE / PORTFOLIO)
         ===================================================================== */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#E3E0D8]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
            <FolderKanban className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'تكييف مخرجات المشروع بدقة حسب هدفك الحالي'
                : 'Tailor Final Deliverables to Your Target Track'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CAPSTONE_TRACKS.map((tr) => {
              const active = tr.id === selectedTrack;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setSelectedTrack(tr.id)}
                  className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {isAr ? tr.labelAr : tr.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-base font-bold text-[#122D4A]">
              {isAr ? activeTrack.headlineAr : activeTrack.headlineEn}
            </h3>
            <p className="text-xs text-[#3B4E62] leading-relaxed">
              {isAr ? activeTrack.focusAr : activeTrack.focusEn}
            </p>
            <ul className="space-y-2 pt-1">
              {(isAr ? activeTrack.deliverablesAr : activeTrack.deliverablesEn).map(
                (item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-[#122D4A]">
                    <Check className="w-3.5 h-3.5 text-[#137333] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E3E0D8] p-4 space-y-2.5">
            <span className="block text-[11px] font-bold text-[#9E7823]">
              {isAr ? 'مؤشرات التقييم والنجاح الأساسية' : 'Key Evaluation Benchmarks'}
            </span>
            <div className="space-y-2">
              {(isAr ? activeTrack.metricsAr : activeTrack.metricsEn).map((m, idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF9F6] border border-[#EFECE4] px-3 py-2 text-xs font-semibold text-[#122D4A] flex items-center justify-between"
                >
                  <span>{m}</span>
                  <span className="font-mono-num text-[11px] text-[#137333]">
                    KPI 0{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  if (!standalone) {
    return content;
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A] transition-colors">
            {t.nav.home}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={iePath} className="hover:text-[#122D4A] transition-colors">
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'المحور التطبيقي: المشروع الأكاديمي المتكامل' : 'Applied Capstone Project'}
          </span>
        </div>

        <Link
          to={iePath}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى الهندسة الصناعية' : 'Back to Industrial Engineering'}</span>
        </Link>
      </div>

      {content}
    </div>
  );
};

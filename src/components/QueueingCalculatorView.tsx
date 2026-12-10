import React, { useMemo, useState } from 'react';
import Decimal from 'decimal.js';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_MM1,
  DEFAULT_MMC,
  findMaxArrivalRate,
  type MM1Input,
  type MMcInput,
  solveMM1,
  solveMMc,
} from '../utils/queueingSolver';
import { downloadQueueingWorkbook } from '../utils/queueingExcel';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';
import { ChkSheetPanel } from './ChkSheetPanel';
import { LatexEquationBox } from './LatexMath';
import {
  buildChkSuite,
  evaluateChk03QueueStability,
  evaluateChk04UnitConsistency,
  evaluateChk05NonNegativity,
} from '../utils/chkEngine';

type ActiveTab = 'mmc' | 'mm1' | 'reverse' | 'formulas';

export const QueueingCalculatorView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<ActiveTab>('mmc');
  const [mm1Input, setMm1Input] = useState<MM1Input>(DEFAULT_MM1);
  const [mmcInput, setMmcInput] = useState<MMcInput>(DEFAULT_MMC);

  // Reverse calculator state
  const [revAgents, setRevAgents] = useState<number>(12);
  const [revServiceMin, setRevServiceMin] = useState<number>(4);
  const [revMaxWaitMin, setRevMaxWaitMin] = useState<number>(0.3333);

  const [downloading, setDownloading] = useState(false);
  const [downloadingClinic, setDownloadingClinic] = useState(false);

  const mm1Result = useMemo(() => solveMM1(mm1Input), [mm1Input]);
  const mmcResult = useMemo(() => solveMMc(mmcInput), [mmcInput]);
  const maxArrivalPerMin = useMemo(
    () => findMaxArrivalRate(revAgents, revServiceMin, revMaxWaitMin),
    [revAgents, revServiceMin, revMaxWaitMin]
  );

  const mmcChkReport = useMemo(() => {
    const muPerMin =
      Number.isFinite(mmcInput.serviceTimeMin) && mmcInput.serviceTimeMin > 0
        ? new Decimal(1).div(mmcInput.serviceTimeMin).toNumber()
        : Number.NaN;
    const servers = mmcResult.recommendedC ?? mmcResult.minStableC ?? 1;
    return buildChkSuite([
      evaluateChk03QueueStability({
        lambda: mmcInput.lambdaPerMin,
        mu: muPerMin,
        servers,
      }),
      evaluateChk04UnitConsistency({
        inputUnitLabelAr: 'معدل/دقيقة + زمن خدمة (د) + SLA (ث)',
        inputUnitLabelEn: 'Arrivals/min + Service (min) + SLA (sec)',
        normalizedUnitLabelAr: 'دقيقة موحدة (min⁻¹)',
        normalizedUnitLabelEn: 'Unified per-minute (min⁻¹)',
        isNormalized:
          Number.isFinite(mmcInput.lambdaPerMin) &&
          Number.isFinite(mmcInput.serviceTimeMin) &&
          mmcInput.serviceTimeMin > 0,
      }),
      evaluateChk05NonNegativity([
        { labelAr: 'معدل الوصول λ', labelEn: 'Arrival Rate λ', value: mmcInput.lambdaPerMin, strictlyPositive: true },
        { labelAr: 'متوسط زمن الخدمة', labelEn: 'Service Time', value: mmcInput.serviceTimeMin, strictlyPositive: true },
        { labelAr: 'الانتظار المستهدف', labelEn: 'Target Wait', value: mmcInput.targetTimeMin },
        { labelAr: 'معامل التغيب', labelEn: 'Shrinkage', value: mmcInput.shrinkage },
      ]),
    ]);
  }, [mmcInput, mmcResult.recommendedC, mmcResult.minStableC]);

  const mm1ChkReport = useMemo(() => {
    return buildChkSuite([
      evaluateChk03QueueStability({
        lambda: mm1Input.lambda,
        mu: mm1Input.mu,
        servers: 1,
      }),
      evaluateChk04UnitConsistency({
        inputUnitLabelAr: 'عميل/ساعة (λ, μ)',
        inputUnitLabelEn: 'Customers/hour (λ, μ)',
        normalizedUnitLabelAr: 'عميل/ساعة + دقائق (×60)',
        normalizedUnitLabelEn: 'Hourly rates + W/Wq in min (×60)',
        isNormalized: Number.isFinite(mm1Input.lambda) && Number.isFinite(mm1Input.mu) && mm1Input.mu > 0,
      }),
      evaluateChk05NonNegativity([
        { labelAr: 'معدل الوصول λ', labelEn: 'Arrival Rate λ', value: mm1Input.lambda },
        { labelAr: 'معدل الخدمة μ', labelEn: 'Service Rate μ', value: mm1Input.mu, strictlyPositive: true },
      ]),
    ]);
  }, [mm1Input]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadQueueingWorkbook({
        lang,
        mm1Input,
        mm1Result,
        mmcInput,
        mmcResult,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadClinicModel = async () => {
    const spec = IE_EXCEL_TEMPLATES.find((t) => t.id === 'clinic-queue-scheduling');
    if (!spec) return;
    setDownloadingClinic(true);
    try {
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloadingClinic(false);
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
            {isAr ? 'حاسبة صفوف الانتظار (M/M/1 & M/M/c)' : 'Queueing Calculator (M/M/1 & M/M/c)'}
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
              ? 'المنتج 05 · حساب عدد الموظفين الأمثل (Erlang C المستقر عبر POISSON.DIST)'
              : 'Product 05 · Multi-Server Staffing & Service Level Calculator (Stable POISSON.DIST Erlang C)'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'حاسبة صفوف الانتظار في Excel: كم موظفاً تحتاج لتحقيق مستوى الخدمة؟'
              : 'Excel Queueing & Staffing Calculator: Exact Headcount for Target Service Level'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'احسب طول الطابور وزمن الانتظار في نموذج M/M/1 أو M/M/c (مراكز الاتصال والبنوك والعيادات)، وحوّل العدد الفعلي إلى موظفين مجدولين بمعامل التغيب Shrinkage.'
              : 'Compute M/M/1 and M/M/c (Erlang C) queue wait times, utilization, Service Level percentages, and rostered headcount adjusted for employee Shrinkage.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <MethodologyTransparencyButton toolId="queueing" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              activeTab === 'mm1'
                ? isAr
                  ? 'حاسبة صفوف الانتظار (M/M/1)'
                  : 'Queueing Model (M/M/1)'
                : activeTab === 'reverse'
                ? isAr
                  ? 'حاسبة الطاقة القصوى لصفوف الانتظار'
                  : 'Reverse Queueing Capacity Finder'
                : isAr
                ? 'حاسبة جدولة الموظفين وصفوف الانتظار (M/M/c Erlang C)'
                : 'M/M/c Erlang C Queueing & Staffing Calculator'
            }
            fileName="queueing-audit-report"
            isValid={
              activeTab === 'mm1'
                ? mm1Result.valid && mm1Result.stable
                : activeTab === 'reverse'
                ? Number.isFinite(revAgents) &&
                  revAgents >= 1 &&
                  Number.isFinite(revServiceMin) &&
                  revServiceMin > 0 &&
                  Number.isFinite(revMaxWaitMin) &&
                  revMaxWaitMin >= 0 &&
                  Number.isFinite(maxArrivalPerMin)
                : mmcResult.valid &&
                  Number.isFinite(mmcInput.lambdaPerMin) &&
                  mmcInput.lambdaPerMin > 0 &&
                  Number.isFinite(mmcInput.serviceTimeMin) &&
                  mmcInput.serviceTimeMin > 0
            }
            mandatoryValues={
              activeTab === 'mm1'
                ? [mm1Input.lambda, mm1Input.mu]
                : activeTab === 'reverse'
                ? [revAgents, revServiceMin, revMaxWaitMin]
                : [
                    mmcInput.lambdaPerMin,
                    mmcInput.serviceTimeMin,
                    mmcInput.targetSL,
                    mmcInput.targetTimeMin,
                    mmcInput.shrinkage,
                  ]
            }
            inputs={
              activeTab === 'mm1'
                ? [
                    { label: isAr ? 'معدل الوصول (λ/ساعة)' : 'Arrival Rate (λ/hr)', value: mm1Input.lambda },
                    { label: isAr ? 'معدل الخدمة (μ/ساعة)' : 'Service Rate (μ/hr)', value: mm1Input.mu },
                  ]
                : activeTab === 'reverse'
                ? [
                    { label: isAr ? 'عدد الموظفين المتاح (c)' : 'Available Agents (c)', value: revAgents },
                    { label: isAr ? 'متوسط الخدمة (دقيقة)' : 'Mean Service Time (min)', value: revServiceMin },
                    { label: isAr ? 'أقصى انتظار مقبول (دقيقة)' : 'Max Wait Wq (min)', value: revMaxWaitMin },
                  ]
                : [
                    { label: isAr ? 'معدل الوصول (λ/دقيقة)' : 'Arrival Rate (λ/min)', value: mmcInput.lambdaPerMin },
                    { label: isAr ? 'متوسط الخدمة (دقيقة)' : 'Service Time (min)', value: mmcInput.serviceTimeMin },
                    { label: isAr ? 'هدف مستوى الخدمة' : 'Target Service Level', value: `${(mmcInput.targetSL * 100).toFixed(1)}%` },
                    { label: isAr ? 'الزمن المستهدف (ثانية)' : 'Target Wait (sec)', value: Math.round(mmcInput.targetTimeMin * 60) },
                    { label: isAr ? 'معامل التغيب Shrinkage' : 'Shrinkage', value: `${(mmcInput.shrinkage * 100).toFixed(0)}%` },
                  ]
            }
            equations={
              activeTab === 'mm1'
                ? [
                    { name: 'Utilization (ρ)', formula: 'ρ = λ / μ (stable iff ρ < 1)' },
                    { name: 'Expected Queue Wait (Wq)', formula: 'Wq = λ / [μ · (μ - λ)] , Lq = ρ² / (1 - ρ)' },
                  ]
                : [
                    { name: 'Traffic Intensity (Erlang Load)', formula: 'a = λ · ServiceTime , ρ = a / c' },
                    { name: 'Erlang C Delay Probability', formula: 'P(Wait > 0) = [(a^c / c!) / (1 - ρ)] · P₀' },
                    { name: 'Service Level Target', formula: 'SL(t) = 1 - C(c, a) · exp(-(c·μ - λ)·t)' },
                  ]
            }
            results={
              activeTab === 'mm1'
                ? [
                    { label: isAr ? 'نسبة الإشغال (ρ)' : 'Utilization (ρ)', value: `${(mm1Result.rho * 100).toFixed(1)}%` },
                    { label: isAr ? 'متوسط الانتظار (Wq)' : 'Mean Wait (Wq)', value: `${mm1Result.Wq_minutes.toFixed(2)} min` },
                    { label: isAr ? 'طول الطابور (Lq)' : 'Queue Length (Lq)', value: mm1Result.Lq.toFixed(2) },
                    { label: isAr ? 'الزمن الكلي (W)' : 'Total System Time (W)', value: `${mm1Result.W_minutes.toFixed(2)} min` },
                  ]
                : activeTab === 'reverse'
                ? [
                    { label: isAr ? 'أقصى وصول/دقيقة' : 'Max Arrival Rate / min', value: maxArrivalPerMin.toFixed(3) },
                    { label: isAr ? 'أقصى وصول/ساعة' : 'Max Arrivals / hr', value: (maxArrivalPerMin * 60).toFixed(1) },
                  ]
                : [
                    { label: isAr ? 'حمل Erlang (a)' : 'Erlang Load (a)', value: mmcResult.erlangLoadA.toFixed(2) },
                    { label: isAr ? 'الحد الأدنى للاستقرار' : 'Min Stable Servers', value: mmcResult.minStableC },
                    { label: isAr ? 'الموظفون المطلوبون (c*)' : 'Recommended Active c*', value: mmcResult.recommendedC ?? '—' },
                    { label: isAr ? 'المجدول مع Shrinkage' : 'Rostered Staff', value: mmcResult.rosteredStaffWithShrinkage ?? '—' },
                  ]
            }
            interpretation={
              activeTab === 'mm1'
                ? isAr
                  ? `النظام مستقر بنسبة إشغال ${(mm1Result.rho * 100).toFixed(1)}% ومتوسط انتظار في الطابور ${mm1Result.Wq_minutes.toFixed(2)} دقيقة.`
                  : `Single-server system is stable at ${(mm1Result.rho * 100).toFixed(1)}% utilization with mean queue wait Wq = ${mm1Result.Wq_minutes.toFixed(2)} min.`
                : activeTab === 'reverse'
                ? isAr
                  ? `يستوعب ${revAgents} موظفاً حتى ${maxArrivalPerMin.toFixed(2)} عميل/دقيقة (${(maxArrivalPerMin * 60).toFixed(0)} عميل/ساعة) دون تجاوز انتظار ${revMaxWaitMin} دقيقة.`
                  : `${revAgents} agents handle up to ${maxArrivalPerMin.toFixed(2)} arrivals/min (${(maxArrivalPerMin * 60).toFixed(0)}/hr) within ${revMaxWaitMin} min average wait.`
                : isAr
                ? `لتحقيق مستوى خدمة ${(mmcInput.targetSL * 100).toFixed(0)}% عند حمل ${mmcResult.erlangLoadA.toFixed(2)} Erlang، يلزم ${mmcResult.recommendedC ?? '—'} موظفاً نشطاً (وما يعادل ${mmcResult.rosteredStaffWithShrinkage ?? '—'} مجدولاً بعد التغيب).`
                : `To meet ${(mmcInput.targetSL * 100).toFixed(0)}% SL under ${mmcResult.erlangLoadA.toFixed(2)} Erlang load, ${mmcResult.recommendedC ?? '—'} active agents (${mmcResult.rosteredStaffWithShrinkage ?? '—'} rostered) are required.`
            }
          />
          <button
            type="button"
            onClick={handleDownloadClinicModel}
            disabled={downloadingClinic}
            className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-[#9E7823]" />
            <span>
              {downloadingClinic
                ? isAr
                  ? 'جاري تجهيز نموذج العيادات...'
                  : 'Preparing Clinic Model...'
                : isAr
                ? 'نموذج العيادات والمواعيد (4 أوراق .xlsx)'
                : 'Clinic M/M/s & Schedule (.xlsx)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري تجهيز الملف...'
                  : 'Preparing Workbook...'
                : isAr
                ? 'تنزيل حاسبة الانتظار (.xlsx)'
                : 'Download Queueing (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="queueing" className="mt-4" />

      {/* Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'mmc',
              ar: 'جدولة الموظفين M/M/c (Erlang C)',
              en: 'M/M/c Staffing (Erlang C)',
            },
            {
              id: 'mm1',
              ar: 'نموذج M/M/1 (خادم واحد)',
              en: 'M/M/1 Single Server',
            },
            {
              id: 'reverse',
              ar: 'الحاسبة العكسية (الطاقة القصوى)',
              en: 'Reverse Capacity Finder',
            },
            {
              id: 'formulas',
              ar: 'صيغة POISSON.DIST وحدود Erlang C',
              en: 'POISSON.DIST Formula & Limits',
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

      {/* TAB 1: M/M/c */}
      {activeTab === 'mmc' && (
        <div className="space-y-8 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr ? 'مدخلات مركز الخدمة (M/M/c)' : 'Service Center Parameters (M/M/c)'}
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'المثال القياسي: وصول 2 عميل/دقيقة × خدمة 4 دقائق => حمل Erlang = 8.0.'
                    : 'Benchmark preset: 2 arrivals/min × 4 min service time => Erlang Load = 8.0.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMmcInput(DEFAULT_MMC)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? 'استعادة المثال المرجعي' : 'Reset Benchmark'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معدل الوصول (عميل/دقيقة)' : 'Arrival Rate (λ / min)'}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  value={Number.isFinite(mmcInput.lambdaPerMin) ? mmcInput.lambdaPerMin : ''}
                  onChange={(e) =>
                    setMmcInput((p) => ({
                      ...p,
                      lambdaPerMin:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mmcInput.lambdaPerMin) || mmcInput.lambdaPerMin <= 0
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'متوسط الخدمة (دقيقة)' : 'Mean Service Time (min)'}
                </label>
                <input
                  type="number"
                  min={0.1}
                  step="any"
                  value={Number.isFinite(mmcInput.serviceTimeMin) ? mmcInput.serviceTimeMin : ''}
                  onChange={(e) =>
                    setMmcInput((p) => ({
                      ...p,
                      serviceTimeMin:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mmcInput.serviceTimeMin) || mmcInput.serviceTimeMin <= 0
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'هدف مستوى الخدمة (%)' : 'Target Service Level (%)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={99.9}
                  step="any"
                  value={
                    Number.isFinite(mmcInput.targetSL)
                      ? Number((mmcInput.targetSL * 100).toFixed(1))
                      : ''
                  }
                  onChange={(e) =>
                    setMmcInput((p) => ({
                      ...p,
                      targetSL:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value) / 100,
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mmcInput.targetSL) ||
                    mmcInput.targetSL <= 0 ||
                    mmcInput.targetSL >= 1
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'الزمن المستهدف (ثانية)' : 'Target Wait Time (sec)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={
                    Number.isFinite(mmcInput.targetTimeMin)
                      ? Math.round(mmcInput.targetTimeMin * 60)
                      : ''
                  }
                  onChange={(e) =>
                    setMmcInput((p) => ({
                      ...p,
                      targetTimeMin:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value) / 60,
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mmcInput.targetTimeMin) || mmcInput.targetTimeMin < 0
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معامل التغيب Shrinkage (%)' : 'Shrinkage (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  step="1"
                  value={
                    Number.isFinite(mmcInput.shrinkage)
                      ? Math.round(mmcInput.shrinkage * 100)
                      : ''
                  }
                  onChange={(e) =>
                    setMmcInput((p) => ({
                      ...p,
                      shrinkage:
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value) / 100,
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mmcInput.shrinkage) ||
                    mmcInput.shrinkage < 0 ||
                    mmcInput.shrinkage >= 1
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>
            </div>
          </section>

          <ChkSheetPanel report={mmcChkReport} compact />

          {!mmcResult.valid || mmcResult.errorCode === 'TARGET_UNREACHABLE_100' ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#C5221F]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {!Number.isFinite(mmcInput.lambdaPerMin) ||
                  !Number.isFinite(mmcInput.serviceTimeMin) ||
                  !Number.isFinite(mmcInput.targetSL) ||
                  !Number.isFinite(mmcInput.targetTimeMin) ||
                  !Number.isFinite(mmcInput.shrinkage)
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : mmcResult.errorCode === 'TARGET_UNREACHABLE_100'
                    ? isAr
                      ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — هدف 100% مستحيل في نماذج الصفوف'
                      : '100% Service Level Target Is Mathematically Unreachable'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً'
                    : 'Invalid Input Parameters'}
                </p>
                <p>
                  {!Number.isFinite(mmcInput.lambdaPerMin) ||
                  !Number.isFinite(mmcInput.serviceTimeMin) ||
                  !Number.isFinite(mmcInput.targetSL) ||
                  !Number.isFinite(mmcInput.targetTimeMin) ||
                  !Number.isFinite(mmcInput.shrinkage)
                    ? isAr
                      ? 'أدخل جميع القيم المطلوبة لاستئناف الحسابات.'
                      : 'Enter all required parameters to resume calculations.'
                    : isAr
                    ? 'تأكد من أن معدل الوصول والخدمة > 0، ومستوى الخدمة < 100%، وزمن الانتظار ≥ 0، والتغيب < 100%.'
                    : 'Ensure rates > 0, Target Service Level < 100%, Target Wait >= 0, and Shrinkage < 100%.'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* KPIs */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'حمل العمل (Erlangs a)' : 'Traffic Load (Erlangs a)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {mmcResult.erlangLoadA.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-[#5A6B7C] mt-1">
                    {isAr
                      ? `أقل عدد مستقر c = ${mmcResult.minStableC}`
                      : `Min stable servers c = ${mmcResult.minStableC}`}
                  </p>
                </div>

                <div className="bg-[#FFF8E1] border border-[#E6C770] p-5">
                  <p className="text-xs text-[#7A5B11] mb-1">
                    {isAr ? 'العدد الفعلي الموصى به (c)' : 'Recommended Active Agents (c)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {mmcResult.recommendedC ?? '—'}
                  </p>
                </div>

                <div className="bg-[#E6F4EA] border border-[#B7DFC3] text-[#137333] p-5">
                  <p className="text-xs opacity-90 mb-1">
                    {isAr
                      ? 'الموظفون المجدولون (مع التغيب)'
                      : 'Rostered Headcount (w/ Shrinkage)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num">
                    {mmcResult.rosteredStaffWithShrinkage ?? '—'}
                  </p>
                </div>

                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'تحقيق الهدف' : 'Target Status'}
                  </p>
                  <p className="text-base font-bold text-[#137333] flex items-center gap-2 mt-1">
                    <Check className="w-5 h-5" />
                    <span>
                      {mmcResult.recommendedC !== null
                        ? isAr
                          ? `${(mmcInput.targetSL * 100).toFixed(0)}% خلال ${Math.round(
                              mmcInput.targetTimeMin * 60
                            )}ث`
                          : `${(mmcInput.targetSL * 100).toFixed(0)}% in ${Math.round(
                              mmcInput.targetTimeMin * 60
                            )}s`
                        : isAr
                        ? 'يتطلب > 12 موظفاً إضافياً'
                        : 'Needs more rows'}
                    </span>
                  </p>
                </div>
              </section>

              {/* Staffing Table + Service Level Curve */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-8 bg-white border border-[#E3E0D8] overflow-hidden">
                  <div className="p-6 border-b border-[#E3E0D8]">
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr ? 'جدول المقارنة لمستويات التوظيف' : 'Multi-Server Staffing Comparison Table'}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                          <th className="py-2.5 px-3 text-center font-semibold">c</th>
                          <th className="py-2.5 px-3 text-center font-semibold">ρ</th>
                          <th className="py-2.5 px-3 text-center font-semibold">Erlang C</th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'انتظار (د)' : 'Wq (min)'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">Lq</th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'مستوى الخدمة' : 'Service Level'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'الهدف' : 'Target'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {mmcResult.rows.map((row) => {
                          const isRec = row.c === mmcResult.recommendedC;
                          return (
                            <tr
                              key={row.c}
                              className={isRec ? 'bg-[#FFF8E1]' : 'hover:bg-[#FAF9F6]'}
                            >
                              <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                                {row.c}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num">
                                {(row.rho * 100).toFixed(1)}%
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num">
                                {(row.erlangC * 100).toFixed(2)}%
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num">
                                {row.Wq_min.toFixed(3)}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num">
                                {row.Lq.toFixed(2)}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                                {(row.serviceLevel * 100).toFixed(2)}%
                              </td>
                              <td className="py-2.5 px-3 text-center font-semibold">
                                {row.meetsTarget ? (
                                  <span className="text-[#137333]">
                                    {isAr ? 'نعم' : 'Yes'}
                                  </span>
                                ) : (
                                  <span className="text-[#94A3B8]">
                                    {isAr ? 'لا' : 'No'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="lg:col-span-4 bg-white border border-[#E3E0D8] p-6 space-y-4">
                  <h3 className="text-lg font-bold text-[#122D4A]">
                    {isAr ? 'منحنى تحسن الخدمة' : 'Service Level Progression'}
                  </h3>
                  <div className="space-y-3">
                    {mmcResult.rows.slice(0, 8).map((row) => (
                      <div key={row.c} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono-num">
                          <span className="font-bold text-[#122D4A]">c = {row.c}</span>
                          <span>{(row.serviceLevel * 100).toFixed(1)}%</span>
                        </div>
                        <div className="h-2.5 bg-[#EFECE4] overflow-hidden">
                          <div
                            className={`h-full ${
                              row.meetsTarget ? 'bg-[#137333]' : 'bg-[#122D4A]'
                            }`}
                            style={{ width: `${row.serviceLevel * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: M/M/1 */}
      {activeTab === 'mm1' && (
        <div className="space-y-8 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr ? 'مدخلات الخادم الواحد (M/M/1)' : 'Single-Server Queue Parameters (M/M/1)'}
              </h2>
              <button
                type="button"
                onClick={() => setMm1Input(DEFAULT_MM1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? 'مثال الدليل (λ=6, μ=8)' : 'Guide Example (λ=6, μ=8)'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معدل الوصول (λ عميل / ساعة)' : 'Arrival Rate (λ / hour)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(mm1Input.lambda) ? mm1Input.lambda : ''}
                  onChange={(e) =>
                    setMm1Input((p) => ({
                      ...p,
                      lambda: e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mm1Input.lambda) || mm1Input.lambda < 0
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معدل الخدمة (μ عميل / ساعة)' : 'Service Rate (μ / hour)'}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  value={Number.isFinite(mm1Input.mu) ? mm1Input.mu : ''}
                  onChange={(e) =>
                    setMm1Input((p) => ({
                      ...p,
                      mu: e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mm1Input.mu) || mm1Input.mu <= 0
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>
            </div>
          </section>

          <ChkSheetPanel report={mm1ChkReport} compact />

          {!mm1Result.valid ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#C5221F]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {!Number.isFinite(mm1Input.lambda) || !Number.isFinite(mm1Input.mu)
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً'
                    : 'Invalid Queue Parameters'}
                </p>
                <p>
                  {isAr
                    ? 'يجب أن يكون معدل الوصول λ ≥ 0 ومعدل الخدمة μ > 0 بقيم رقمية صحيحة.'
                    : 'Arrival rate λ must be ≥ 0 and service rate μ must be > 0.'}
                </p>
              </div>
            </div>
          ) : !mm1Result.stable ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#C5221F]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {isAr
                    ? `تنبيه: البيانات المدخلة غير متسقة رياضياً — نظام غير مستقر (ρ = ${(mm1Result.rho * 100).toFixed(1)}%)`
                    : `Unstable Queue (ρ = ${(mm1Result.rho * 100).toFixed(1)}%)`}
                </p>
                <p>
                  {isAr
                    ? 'معدل الوصول يساوي أو يفوق قدرة الخدمة؛ الصف ينمو بلا نهاية ما لم ترفع μ أو تضف خادماً آخر.'
                    : 'Arrival rate meets or exceeds service capacity; queue length diverges toward infinity.'}
                </p>
              </div>
            </div>
          ) : (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-[#E3E0D8] p-5">
                <p className="text-xs text-[#5A6B7C] mb-1">{isAr ? 'نسبة الإشغال ρ' : 'Utilization ρ'}</p>
                <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                  {(mm1Result.rho * 100).toFixed(1)}%
                </p>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-5">
                <p className="text-xs text-[#5A6B7C] mb-1">{isAr ? 'في النظام (L)' : 'In System (L)'}</p>
                <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                  {mm1Result.L.toFixed(2)}
                </p>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-5">
                <p className="text-xs text-[#5A6B7C] mb-1">{isAr ? 'في الصف (Lq)' : 'In Queue (Lq)'}</p>
                <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                  {mm1Result.Lq.toFixed(2)}
                </p>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-5">
                <p className="text-xs text-[#5A6B7C] mb-1">{isAr ? 'الزمن الكلي (W)' : 'Total Time (W)'}</p>
                <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                  {mm1Result.W_minutes.toFixed(1)} {isAr ? 'د' : 'min'}
                </p>
              </div>
              <div className="bg-[#FFF8E1] border border-[#E6C770] p-5">
                <p className="text-xs text-[#7A5B11] mb-1">
                  {isAr ? 'انتظار الصف (Wq)' : 'Queue Wait (Wq)'}
                </p>
                <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                  {mm1Result.Wq_minutes.toFixed(1)} {isAr ? 'د' : 'min'}
                </p>
              </div>
              <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 text-[#122D4A]">
                <span className="font-bold">
                  {isAr ? 'التحقق عبر قانون ليتل (Little’s Law):' : 'Little’s Law Parity Verification:'}
                </span>
                <span className="font-mono-num" dir="ltr">
                  L = λ · W = {mm1Input.lambda} × {(mm1Result.W_hours).toFixed(4)}h = {mm1Result.L.toFixed(3)} · Lq = λ · Wq = {mm1Result.Lq.toFixed(3)}
                </span>
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: Reverse Capacity Finder */}
      {activeTab === 'reverse' && (
        <section className="mt-8 bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'الحاسبة العكسية: كم عميلاً يتحمل فريقك الحالي؟'
                : 'Reverse Capacity Finder: Maximum Arrivals Your Team Can Handle'}
            </h2>
            <p className="text-xs text-[#5A6B7C] mt-1">
              {isAr
                ? 'أدخل عدد الموظفين المتاح لديك والحد الأقصى المقبول لمتوسط الانتظار لحساب أقصى معدل وصول ممكن.'
                : 'Enter your fixed agent headcount and maximum acceptable Wq to compute peak sustainable arrival rate.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
            <div>
              <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                {isAr ? 'عدد الموظفين الحالي (c)' : 'Available Agents (c)'}
              </label>
              <input
                type="number"
                min={1}
                value={Number.isFinite(revAgents) ? revAgents : ''}
                onChange={(e) =>
                  setRevAgents(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                  !Number.isFinite(revAgents) || revAgents < 1
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                {isAr ? 'متوسط الخدمة (دقيقة)' : 'Service Time (min)'}
              </label>
              <input
                type="number"
                min={0.1}
                step="any"
                value={Number.isFinite(revServiceMin) ? revServiceMin : ''}
                onChange={(e) =>
                  setRevServiceMin(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                  !Number.isFinite(revServiceMin) || revServiceMin <= 0
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                {isAr ? 'أقصى انتظار مقبول Wq (دقيقة)' : 'Max Avg Wait Wq (min)'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={Number.isFinite(revMaxWaitMin) ? revMaxWaitMin : ''}
                onChange={(e) =>
                  setRevMaxWaitMin(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                  !Number.isFinite(revMaxWaitMin) || revMaxWaitMin < 0
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                }`}
              />
            </div>
          </div>

          {!Number.isFinite(revAgents) ||
          !Number.isFinite(revServiceMin) ||
          !Number.isFinite(revMaxWaitMin) ||
          revAgents < 1 ||
          revServiceMin <= 0 ||
          revMaxWaitMin < 0 ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-5 flex items-start gap-3 text-[#C5221F] max-w-2xl">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {!Number.isFinite(revAgents) ||
                  !Number.isFinite(revServiceMin) ||
                  !Number.isFinite(revMaxWaitMin)
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً'
                    : 'Invalid Capacity Parameters'}
                </p>
                <p>
                  {isAr
                    ? 'تأكد أن عدد الموظفين c ≥ 1، وزمن الخدمة > 0، وزمن الانتظار المقبول ≥ 0.'
                    : 'Ensure agents c ≥ 1, service time > 0, and max wait ≥ 0.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-6 max-w-2xl">
              <p className="text-xs text-[#5A6B7C] mb-1">
                {isAr ? 'أقصى معدل وصول مستدام:' : 'Maximum Sustainable Arrival Rate:'}
              </p>
              <p className="text-3xl font-bold font-mono-num text-[#122D4A]">
                {maxArrivalPerMin.toFixed(3)}{' '}
                <span className="text-sm font-normal text-[#4A5E73]">
                  {isAr ? 'عميل / دقيقة' : 'customers / min'} (
                  {(maxArrivalPerMin * 60).toFixed(1)} {isAr ? 'عميل / ساعة' : '/ hour'})
                </span>
              </p>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Formulas & Limits */}
      {activeTab === 'formulas' && (
        <div className="space-y-6 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'المعادلات الرياضية لنموذج M/M/s Erlang-C وقانون ليتل (LaTeX)'
                : 'M/M/s Erlang-C & Little’s Law Mathematical Formulations (LaTeX)'}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <LatexEquationBox
                title={isAr ? '1. الاستغلال واحتمال الخلو P₀' : '1. Utilization & Idle Probability P₀'}
                latex={String.raw`\rho = \frac{\lambda}{s\,\mu} < 1 \quad \Big| \quad P_0 = \left[ \sum_{n=0}^{s-1} \frac{a^n}{n!} + \frac{a^s}{s!\,(1 - \rho)} \right]^{-1}`}
                caption={isAr ? 'حيث a = λ / μ تمثل حمل المرور بوحدة إيرلانج' : 'Where a = λ / μ denotes offered traffic intensity in Erlangs'}
                isAr={isAr}
              />
              <LatexEquationBox
                title={isAr ? '2. احتمال الانتظار ومتوسط الطول والزمن' : '2. Delay Probability & Little’s Law Metrics'}
                latex={String.raw`P_w = \frac{a^s}{s!\,(1-\rho)}P_0 \quad \Big| \quad L_q = \frac{P_w\,\rho}{1-\rho} \quad \Big| \quad W_q = \frac{L_q}{\lambda}`}
                caption={isAr ? 'الزمن الكلي بالنظام W_s = W_q + 1/μ' : 'Total time in system W_s = W_q + 1/μ'}
                isAr={isAr}
              />
            </div>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'صيغة Erlang C المستقرة رقمياً في Excel (بدون خطأ FACT)'
                : 'Numerically Stable Erlang C Formula in Excel (Zero FACT Overflow)'}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'تنهار معادلات FACT(c) التقليدية عند c > 170 بسبب تجاوز حد الدقة العائمة في Excel (#NUM!). لذلك يعتمد قالبنا على دالة POISSON.DIST القياسية التي تعمل بثبات لأي حجم فريق:'
                : 'Traditional FACT(c) Erlang formulas fail with #NUM! above 170 servers. Our workbook uses native POISSON.DIST so calculations remain stable at any staffing scale:'}
            </p>
            <code
              dir="ltr"
              className="block font-mono-num text-xs bg-[#F4F2EC] border border-[#E3E0D8] p-4 overflow-x-auto"
            >
              =(POISSON.DIST(c,A,FALSE)*(c/(c-A))) / (POISSON.DIST(c-1,A,TRUE)+POISSON.DIST(c,A,FALSE)*(c/(c-A)))
            </code>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'حدود نموذج Erlang C وتنبيه التطبيق العملي' : 'Erlang C Assumptions & Practical Guidance'}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#4A5E73] leading-relaxed">
              <li>
                ·{' '}
                {isAr
                  ? 'لا يحسب Erlang C انسحاب المتصلين من الصف (Abandonment)، لذا يقدّر زمن الانتظار بشكل متحفظ قليلاً.'
                  : 'Standard Erlang C assumes zero abandonment (infinite patience), making wait estimates slightly conservative.'}
              </li>
              <li>
                ·{' '}
                {isAr
                  ? 'لا تطبق النموذج على متوسط يوم كامل دفعة واحدة؛ قسّم اليوم إلى فترات نصف ساعية (30 دقيقة) لحساب عدد الموظفين في ساعات الذروة بدقة.'
                  : 'Never apply Erlang C to a full-day average; compute staffing per 30-minute interval to capture peak arrival bursts accurately.'}
              </li>
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};

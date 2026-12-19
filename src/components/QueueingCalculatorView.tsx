import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Info,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  computeQueueEconomics,
  convertRateBetweenUnits,
  DEFAULT_MM1,
  DEFAULT_MMC,
  findMaxArrivalRate,
  type MM1Input,
  type MMcInput,
  type RateTimeUnit,
  solveCoreQueueSystem,
  solveMM1,
  solveMMc,
  type WaitingCostBasis,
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
import { InfoTooltip } from './InfoTooltip';
import { LatexEquationBox } from './LatexMath';
import { QueueVisualSimulator } from './QueueVisualSimulator';
import { QueueEconomicPanel } from './QueueEconomicPanel';
import { QueueAdvancedModelsPanel } from './QueueAdvancedModelsPanel';
import {
  QueuingMultiServerStudio,
  type QueuingScenarioPreset,
} from './QueuingMultiServerStudio';
import { type RiskEventInput } from '../utils/queuingEngine';
import { performFullQueuingCalculation } from '../utils/queuingService';
import {
  buildChkSuite,
  evaluateQueueChkQ1Positive,
  evaluateQueueChkQ2Stability,
  evaluateQueueChkQ3Integer,
} from '../utils/chkEngine';

type ActiveTab = 'mmc' | 'mm1' | 'reverse' | 'v2' | 'formulas';
type ServiceInputMode = 'rate' | 'time';

export const QueueingCalculatorView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<ActiveTab>('mmc');

  // Core Unit 1-4 M/M/c(/K) + Auto-Normalization State
  const [arrivalValue, setArrivalValue] = useState<number>(2);
  const [arrivalUnit, setArrivalUnit] = useState<RateTimeUnit>('min');
  const [serviceInputMode, setServiceInputMode] = useState<ServiceInputMode>('time');
  const [serviceValue, setServiceValue] = useState<number>(4); // 4 min mean service time -> 0.25/min (15/hr)
  const [serviceUnit, setServiceUnit] = useState<RateTimeUnit>('min');
  const [baseUnit, setBaseUnit] = useState<RateTimeUnit>('hour');
  const [serverCountC, setServerCountC] = useState<number>(10);
  const [useFiniteCapacity, setUseFiniteCapacity] = useState<boolean>(false);
  const [capacityK, setCapacityK] = useState<number>(25);

  // Erlang C SLA Staffing Add-on Parameters
  const [targetSL, setTargetSL] = useState<number>(DEFAULT_MMC.targetSL);
  const [targetTimeSec, setTargetTimeSec] = useState<number>(Math.round(DEFAULT_MMC.targetTimeMin * 60));
  const [shrinkage, setShrinkage] = useState<number>(DEFAULT_MMC.shrinkage);

  // Economic Optimization Parameters (Unit 3)
  const [cw, setCw] = useState<number>(25);
  const [cs, setCs] = useState<number>(40);
  const [waitingCostPolicy, setWaitingCostPolicy] = useState<WaitingCostBasis>('Ls');

  // Multi-Server Parallel Channels & Risk EMV Matrix State
  const [channelSpan, setChannelSpan] = useState<number>(8);
  const [riskProbabilityMode, setRiskProbabilityMode] = useState<'exhaustive' | 'independent'>('independent');
  const [riskEvents, setRiskEvents] = useState<RiskEventInput[]>([
    { id: 'R1', label: 'Peak Queue Congestion Penalty', probability: 0.25, impact: 4000 },
    { id: 'R2', label: 'Primary Service Channel Outage', probability: 0.15, impact: 8000 },
    { id: 'R3', label: 'SLA Breach & Customer Reneging', probability: 0.10, impact: 5000 },
  ]);

  // Legacy M/M/1 + Reverse Capacity State
  const [mm1Input, setMm1Input] = useState<MM1Input>(DEFAULT_MM1);
  const [revAgents, setRevAgents] = useState<number>(12);
  const [revServiceMin, setRevServiceMin] = useState<number>(4);
  const [revMaxWaitMin, setRevMaxWaitMin] = useState<number>(0.3333);

  const [downloading, setDownloading] = useState(false);
  const [downloadingClinic, setDownloadingClinic] = useState(false);

  // Time-Unit Auto-Normalization
  const normalizedRates = useMemo(() => {
    const lambdaNorm = convertRateBetweenUnits(arrivalValue, arrivalUnit, baseUnit);
    const rawMuInServiceUnit =
      serviceInputMode === 'rate'
        ? serviceValue
        : Number.isFinite(serviceValue) && serviceValue > 0
        ? 1 / serviceValue
        : Number.NaN;
    const muNorm = convertRateBetweenUnits(rawMuInServiceUnit, serviceUnit, baseUnit);

    const lambdaPerMin = convertRateBetweenUnits(arrivalValue, arrivalUnit, 'min');
    const muPerMin = convertRateBetweenUnits(rawMuInServiceUnit, serviceUnit, 'min');
    const serviceTimeMin = Number.isFinite(muPerMin) && muPerMin > 0 ? 1 / muPerMin : Number.NaN;

    const unitMismatchDetected = arrivalUnit !== serviceUnit || arrivalUnit !== baseUnit || serviceUnit !== baseUnit;

    return {
      lambdaNorm,
      muNorm,
      lambdaPerMin,
      muPerMin,
      serviceTimeMin,
      unitMismatchDetected,
    };
  }, [arrivalValue, arrivalUnit, serviceInputMode, serviceValue, serviceUnit, baseUnit]);

  const activeCapacityK = useFiniteCapacity ? capacityK : null;

  // Synchronized Decimal.js Service Layer Execution + CHK-QUE-01..09 Validation Gate
  const queuingResponse = useMemo(
    () =>
      performFullQueuingCalculation(
        {
          modelType: 'M/M/c',
          arrivalRate: arrivalValue,
          serviceValue,
          serviceInputMode,
          arrivalUnit: arrivalUnit === 'hour' ? 'per_hr' : 'per_min',
          serviceUnit: serviceUnit === 'hour' ? 'per_hr' : 'per_min',
          baseUnit: baseUnit === 'hour' ? 'per_hr' : 'per_min',
          autoNormalizeUnits: true,
          serverCount: serverCountC,
          systemCapacityK: activeCapacityK,
          channelSpan,
          targetWaitTimeMinutes: Math.max(0, targetTimeSec) / 60,
          targetServiceLevel: targetSL,
          serverCostPerHour: cs,
          waitingCostPerUnitHour: cw,
          waitingCostBasis: waitingCostPolicy === 'Lq' ? 'Lq' : 'L',
          riskEvents,
          riskProbabilityMode,
        },
        lang
      ),
    [
      arrivalValue,
      serviceValue,
      serviceInputMode,
      arrivalUnit,
      serviceUnit,
      baseUnit,
      serverCountC,
      activeCapacityK,
      channelSpan,
      targetTimeSec,
      targetSL,
      cs,
      cw,
      waitingCostPolicy,
      riskEvents,
      riskProbabilityMode,
      lang,
    ]
  );

  // Critical Gate Check (Queue math critical errors halt queue KPIs; Risk EMV validation shows inline & in CHK Sheet)
  const queueChkReport = queuingResponse.chkReport;
  const hasCriticalChkError = queuingResponse.chkPreReport.criticalErrors.some((err) => {
    if (useFiniteCapacity && err.code === 'CHK-QUE-03') return false;
    return err.code !== 'CHK-QUE-05';
  });

  // Core Log-Gamma Queueing Solver
  const coreMetrics = useMemo(() => {
    const targetTimeBase =
      baseUnit === 'hour' ? Math.max(0, targetTimeSec) / 3600 : Math.max(0, targetTimeSec) / 60;
    return solveCoreQueueSystem({
      lambda: normalizedRates.lambdaNorm,
      mu: normalizedRates.muNorm,
      c: serverCountC,
      capacityK: activeCapacityK,
      baseUnit,
      targetSLTimeInBaseUnit: targetTimeBase,
    });
  }, [normalizedRates, serverCountC, activeCapacityK, baseUnit, targetTimeSec]);

  // Unit 3 Economic Optimization Solver
  const economics = useMemo(
    () =>
      computeQueueEconomics({
        lambda: normalizedRates.lambdaNorm,
        mu: normalizedRates.muNorm,
        baseUnit,
        cw,
        cs,
        waitingCostPolicy,
        capacityK: activeCapacityK,
      }),
    [normalizedRates.lambdaNorm, normalizedRates.muNorm, baseUnit, cw, cs, waitingCostPolicy, activeCapacityK]
  );

  // Synchronized Erlang C SLA Staffing Input & Result
  const mmcInput: MMcInput = useMemo(
    () => ({
      lambdaPerMin: normalizedRates.lambdaPerMin,
      serviceTimeMin: normalizedRates.serviceTimeMin,
      targetSL,
      targetTimeMin: Math.max(0, targetTimeSec) / 60,
      shrinkage,
      rowCount: 12,
    }),
    [normalizedRates.lambdaPerMin, normalizedRates.serviceTimeMin, targetSL, targetTimeSec, shrinkage]
  );

  const mmcResult = useMemo(() => solveMMc(mmcInput), [mmcInput]);
  const mm1Result = useMemo(() => solveMM1(mm1Input), [mm1Input]);
  const maxArrivalPerMin = useMemo(
    () => findMaxArrivalRate(revAgents, revServiceMin, revMaxWaitMin),
    [revAgents, revServiceMin, revMaxWaitMin]
  );

  // M/M/1 Validation Suite using CHK-Q1..Q3
  const mm1ChkReport = useMemo(() => {
    return buildChkSuite([
      evaluateQueueChkQ1Positive({
        lambda: mm1Input.lambda,
        mu: mm1Input.mu,
        servers: 1,
      }),
      evaluateQueueChkQ2Stability({
        lambda: mm1Input.lambda,
        mu: mm1Input.mu,
        servers: 1,
      }),
      evaluateQueueChkQ3Integer({ servers: 1 }),
    ]);
  }, [mm1Input]);

  const reverseValid =
    Number.isFinite(revAgents) &&
    Number.isInteger(revAgents) &&
    revAgents >= 1 &&
    Number.isFinite(revServiceMin) &&
    revServiceMin > 0 &&
    Number.isFinite(revMaxWaitMin) &&
    revMaxWaitMin >= 0;

  const canExportPrimary = !hasCriticalChkError && coreMetrics.valid && coreMetrics.stable;
  const activeTabIsValid =
    activeTab === 'mm1'
      ? mm1ChkReport.allPassed && mm1Result.valid && mm1Result.stable
      : activeTab === 'reverse'
      ? reverseValid
      : canExportPrimary;

  const handleLoadStudioPreset = (preset: QueuingScenarioPreset) => {
    setArrivalValue(preset.arrivalRate);
    setArrivalUnit(preset.arrivalUnit);
    setServiceInputMode(preset.serviceMode);
    setServiceValue(preset.serviceValue);
    setServiceUnit(preset.serviceUnit);
    setBaseUnit(preset.baseUnit);
    setServerCountC(preset.serverCount);
    setUseFiniteCapacity(false);
    setTargetTimeSec(preset.targetTimeSec);
    setTargetSL(preset.targetSL);
  };

  const handleResetBenchmark = () => {
    setArrivalValue(2);
    setArrivalUnit('min');
    setServiceInputMode('time');
    setServiceValue(4);
    setServiceUnit('min');
    setBaseUnit('hour');
    setServerCountC(10);
    setUseFiniteCapacity(false);
    setCapacityK(25);
    setTargetSL(DEFAULT_MMC.targetSL);
    setTargetTimeSec(Math.round(DEFAULT_MMC.targetTimeMin * 60));
    setShrinkage(DEFAULT_MMC.shrinkage);
    setCw(25);
    setCs(40);
    setWaitingCostPolicy('Ls');
  };

  const handleApplyWhatIf = (nextLambdaNorm: number, nextMuNorm: number, nextC: number) => {
    setArrivalValue(Number(nextLambdaNorm.toFixed(4)));
    setArrivalUnit(baseUnit);
    setServiceInputMode('rate');
    setServiceValue(Number(nextMuNorm.toFixed(4)));
    setServiceUnit(baseUnit);
    setServerCountC(Math.max(1, Math.round(nextC)));
  };

  const handleDownload = async () => {
    if (!canExportPrimary) return;
    setDownloading(true);
    try {
      await downloadQueueingWorkbook({
        lang,
        mm1Input,
        mm1Result,
        mmcInput,
        mmcResult,
        coreConfig: {
          lambda: normalizedRates.lambdaNorm,
          mu: normalizedRates.muNorm,
          c: serverCountC,
          capacityK: activeCapacityK,
          baseUnit,
          coreMetrics,
          cw,
          cs,
          policy: waitingCostPolicy,
          economics,
        },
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

  const unitWordAr = baseUnit === 'hour' ? 'الساعة' : 'الدقيقة';
  const unitWordEn = baseUnit === 'hour' ? 'Hour' : 'Minute';
  const unitShort = baseUnit === 'hour' ? (isAr ? 'ساعة' : 'hr') : isAr ? 'دقيقة' : 'min';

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
            {isAr ? 'نظام تحليل صفوف الانتظار (M/M/c & DSS)' : 'Queuing Analysis System (M/M/c & DSS)'}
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
              ? 'المنتج 05 · محرك تحليل صفوف الانتظار بمعايير الصفر أخطاء (Kendall + Log-Gamma + Economics + DES)'
              : 'Product 05 · Zero-Defect Queuing Analysis Engine (Kendall + Log-Gamma + Economics + DES)'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'نظام تحليل صفوف الانتظار المتكامل (M/M/c & Economic Optimization)'
              : 'Integrated Queuing Analysis & Economic Optimization System'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'حساب دقيق لمؤشرات الأداء (P₀, Lq, Ls, Wq, Ws) بدقة Log-Gamma، مع توحيد وحدات الزمن، التحسين الاقتصادي للخوادم c*، المحاكاة البصرية، ونماذج V2.0 المتقدمة.'
              : 'Log-Gamma precision M/M/c(/K) metrics, automatic time-unit normalization, economic server count c* optimization, live visual simulation, and 10k-trial DES.'}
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
                ? `نظام تحليل صفوف الانتظار (${coreMetrics.kendallNotation})`
                : `Queuing Analysis System (${coreMetrics.kendallNotation})`
            }
            fileName="queueing-audit-report"
            isValid={activeTabIsValid}
            mandatoryValues={
              activeTab === 'mm1'
                ? [mm1Input.lambda, mm1Input.mu]
                : activeTab === 'reverse'
                ? [revAgents, revServiceMin, revMaxWaitMin]
                : [normalizedRates.lambdaNorm, normalizedRates.muNorm, serverCountC]
            }
            inputs={
              activeTab === 'mm1'
                ? [
                    { label: isAr ? 'معدل الوصول (λ/ساعة)' : 'Arrival Rate (λ/hr)', value: mm1Input.lambda },
                    { label: isAr ? 'معدل الخدمة (μ/ساعة)' : 'Service Rate (μ/hr)', value: mm1Input.mu },
                  ]
                : activeTab === 'reverse'
                ? [
                    { label: isAr ? 'عدد الموظفين (c)' : 'Available Agents (c)', value: revAgents },
                    { label: isAr ? 'متوسط الخدمة (د)' : 'Service Time (min)', value: revServiceMin },
                    { label: isAr ? 'أقصى انتظار (د)' : 'Max Wait (min)', value: revMaxWaitMin },
                  ]
                : [
                    { label: isAr ? 'رموز كيندال' : 'Kendall Notation', value: coreMetrics.kendallNotation },
                    { label: isAr ? `λ الموحّد (/${unitShort})` : `Normalized λ (/${unitShort})`, value: normalizedRates.lambdaNorm.toFixed(3) },
                    { label: isAr ? `μ الموحّد (/${unitShort})` : `Normalized μ (/${unitShort})`, value: normalizedRates.muNorm.toFixed(3) },
                    { label: isAr ? 'عدد الخوادم (c)' : 'Servers (c)', value: serverCountC },
                    { label: isAr ? 'تكلفة الانتظار Cw / الخادم Cs' : 'Costs Cw / Cs', value: `${cw} / ${cs}` },
                  ]
            }
            equations={[
              { name: 'Stability (CHK-Q2)', formula: 'ρ = λ / (c · μ) < 1' },
              { name: 'Log-Gamma Precision', formula: 'ln(c!) = ln Γ(c + 1) ⇒ P₀, Pw, Lq = Pw·ρ/(1-ρ)' },
              { name: 'Economic Optimum c*', formula: 'min E(TC) = Cw · E(L) + Cs · c' },
            ]}
            results={
              activeTab === 'mm1'
                ? [
                    { label: 'ρ', value: `${(mm1Result.rho * 100).toFixed(1)}%` },
                    { label: 'Lq', value: mm1Result.Lq.toFixed(3) },
                    { label: 'Wq', value: `${mm1Result.Wq_minutes.toFixed(2)} min` },
                  ]
                : activeTab === 'reverse'
                ? [
                    { label: isAr ? 'أقصى وصول/دقيقة' : 'Max Arrival/min', value: maxArrivalPerMin.toFixed(3) },
                    { label: isAr ? 'أقصى وصول/ساعة' : 'Max Arrival/hr', value: (maxArrivalPerMin * 60).toFixed(1) },
                  ]
                : [
                    { label: 'P₀', value: `${(coreMetrics.P0 * 100).toFixed(2)}%` },
                    { label: 'Lq / Ls', value: `${coreMetrics.Lq.toFixed(3)} / ${coreMetrics.Ls.toFixed(3)}` },
                    { label: `Wq / Ws (${unitShort})`, value: `${coreMetrics.Wq.toFixed(4)} / ${coreMetrics.Ws.toFixed(4)}` },
                    { label: isAr ? 'العدد الاقتصادي c*' : 'Optimal c*', value: economics.optimalC ?? '—' },
                  ]
            }
            interpretation={
              activeTab === 'mm1'
                ? isAr
                  ? `النظام مستقر بنسبة إشغال ${(mm1Result.rho * 100).toFixed(1)}% ومتوسط انتظار ${mm1Result.Wq_minutes.toFixed(2)} دقيقة.`
                  : `M/M/1 stable at ${(mm1Result.rho * 100).toFixed(1)}% utilization.`
                : isAr
                ? `${economics.recommendationAr} كثافة المرور الحالية ${(coreMetrics.rho * 100).toFixed(1)}%.`
                : `${economics.recommendationEn} Current utilization ${(coreMetrics.rho * 100).toFixed(1)}%.`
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
                  ? 'جاري التجهيز...'
                  : 'Preparing...'
                : isAr
                ? 'نموذج العيادات (.xlsx)'
                : 'Clinic Model (.xlsx)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || !canExportPrimary}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            title={
              !canExportPrimary
                ? isAr
                  ? 'يجب اجتياز فحوصات CHK-Q1..Q3 قبل التصدير'
                  : 'Resolve CHK-Q1..Q3 errors before exporting'
                : undefined
            }
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري التجهيز...'
                  : 'Preparing Workbook...'
                : isAr
                ? 'تنزيل مصنف التحليل (.xlsx)'
                : 'Download Analysis (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="queueing" className="mt-4" />

      {/* Navigation Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'mmc',
              ar: 'محرك M/M/c والتحليل الاقتصادي',
              en: 'M/M/c Engine & Economics',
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
              id: 'v2',
              ar: 'نماذج V2.0 ومحاكاة DES (10k)',
              en: 'V2.0 Models & 10k DES',
            },
            {
              id: 'formulas',
              ar: 'المعادلات الرياضية و POISSON.DIST',
              en: 'Formulas & POISSON.DIST',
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

      {/* ========================================================= */}
      {/* TAB 1: M/M/c(/K) + Visual Simulator + Economic c* */}
      {/* ========================================================= */}
      {activeTab === 'mmc' && (
        <div className="space-y-8 pt-8">
          {/* WHITE INPUTS WORKSPACE */}
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-bold text-[#122D4A]">
                    {isAr
                      ? 'المدخلات القياسية ونظام التوحيد التلقائي للزمن'
                      : 'System Inputs & Automatic Time-Unit Normalization'}
                  </h2>
                  <span
                    dir="ltr"
                    className="font-mono-num text-xs font-bold px-2.5 py-0.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#9E7823]"
                  >
                    {coreMetrics.kendallNotation}
                  </span>
                </div>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'أدخل معدل الوصول ومعدل أو زمن الخدمة بوحدات مستقلة (ساعة أو دقيقة) ليتم توحيدها قبل الحساب.'
                    : 'Enter arrival and service inputs in independent time units (/hr or /min) with automatic normalization.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetBenchmark}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? 'استعادة المثال المرجعي' : 'Reset Benchmark'}</span>
              </button>
            </div>

            {/* Row 1: Core Kendall Inputs (λ, μ or 1/μ, c, K, Base Time Unit) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Arrival Rate λ */}
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معدل الوصول (λ)' : 'Arrival Rate (λ)'}
                  <InfoTooltip
                    text={
                      isAr
                        ? 'متوسط عدد العملاء الواصلين خلال وحدة الزمن المختارة (توزيع بواسون).'
                        : 'Mean customer arrival rate per chosen time unit (Poisson arrivals).'
                    }
                  />
                </label>
                <div className="flex">
                  <input
                    type="number"
                    min={0.001}
                    step="any"
                    value={Number.isFinite(arrivalValue) ? arrivalValue : ''}
                    onChange={(e) =>
                      setArrivalValue(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                    }
                    className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                      !Number.isFinite(arrivalValue) || arrivalValue <= 0
                        ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                        : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                    }`}
                  />
                  <select
                    value={arrivalUnit}
                    onChange={(e) => setArrivalUnit(e.target.value as RateTimeUnit)}
                    className="px-2 py-2 text-xs font-semibold bg-[#FAF9F6] border border-s-0 border-[#D3E0EE] text-[#122D4A]"
                  >
                    <option value="min">{isAr ? '/دقيقة' : '/min'}</option>
                    <option value="hour">{isAr ? '/ساعة' : '/hr'}</option>
                  </select>
                </div>
              </div>

              {/* Service Input (Rate μ or Mean Service Time 1/μ) */}
              <div className="lg:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#122D4A]">
                    {serviceInputMode === 'rate'
                      ? isAr
                        ? 'معدل الخدمة لكل خادم (μ)'
                        : 'Service Rate per Server (μ)'
                      : isAr
                      ? 'متوسط زمن الخدمة (1/μ)'
                      : 'Mean Service Time (1/μ)'}
                    <InfoTooltip
                      text={
                        isAr
                          ? 'يمكنك إدخال معدل الخدمة μ (عميل لكل وحدة زمن) أو متوسط زمن خدمة العميل الواحد.'
                          : 'Switch between service rate μ (customers per unit time) or mean service duration (1/μ).'
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextMode = serviceInputMode === 'rate' ? 'time' : 'rate';
                      if (Number.isFinite(serviceValue) && serviceValue > 0) {
                        setServiceValue(Number((1 / serviceValue).toFixed(4)));
                      }
                      setServiceInputMode(nextMode);
                    }}
                    className="text-[11px] font-semibold text-[#0B5394] hover:underline"
                  >
                    {serviceInputMode === 'rate'
                      ? isAr
                        ? 'تبديل إلى زمن الخدمة'
                        : 'Switch to Service Time'
                      : isAr
                      ? 'تبديل إلى معدل الخدمة μ'
                      : 'Switch to Rate μ'}
                  </button>
                </div>
                <div className="flex">
                  <input
                    type="number"
                    min={0.001}
                    step="any"
                    value={Number.isFinite(serviceValue) ? serviceValue : ''}
                    onChange={(e) =>
                      setServiceValue(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                    }
                    className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                      !Number.isFinite(serviceValue) || serviceValue <= 0
                        ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                        : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                    }`}
                  />
                  <select
                    value={serviceUnit}
                    onChange={(e) => setServiceUnit(e.target.value as RateTimeUnit)}
                    className="px-2.5 py-2 text-xs font-semibold bg-[#FAF9F6] border border-s-0 border-[#D3E0EE] text-[#122D4A]"
                  >
                    <option value="min">
                      {serviceInputMode === 'rate' ? (isAr ? '/دقيقة' : '/min') : isAr ? 'دقيقة' : 'min'}
                    </option>
                    <option value="hour">
                      {serviceInputMode === 'rate' ? (isAr ? '/ساعة' : '/hr') : isAr ? 'ساعة' : 'hr'}
                    </option>
                  </select>
                </div>
              </div>

              {/* Integer Server Count c */}
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'عدد الخوادم المتوازية (c)' : 'Parallel Servers (c)'}
                  <InfoTooltip
                    text={
                      isAr
                        ? 'عدد الخوادم أو الموظفين النشطين. يخضع لقاعدة التكامل العددي CHK-Q3 (عدد صحيح ≥ 1).'
                        : 'Number of active parallel servers. Subject to CHK-Q3 strict integer validation.'
                    }
                  />
                </label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={Number.isFinite(serverCountC) ? serverCountC : ''}
                  onChange={(e) =>
                    setServerCountC(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(serverCountC) ||
                    !Number.isInteger(serverCountC) ||
                    serverCountC < 1
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>

              {/* Base Normalized Unit & Optional Capacity K */}
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'وحدة التوحيد المرجعية' : 'Normalized Base Unit'}
                </label>
                <div className="grid grid-cols-2 border border-[#D3E0EE] bg-[#FAF9F6]">
                  <button
                    type="button"
                    onClick={() => setBaseUnit('hour')}
                    className={`py-2 text-xs font-semibold ${
                      baseUnit === 'hour' ? 'bg-[#122D4A] text-white' : 'text-[#4A5E73]'
                    }`}
                  >
                    {isAr ? 'الساعة' : 'Hour'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBaseUnit('min')}
                    className={`py-2 text-xs font-semibold ${
                      baseUnit === 'min' ? 'bg-[#122D4A] text-white' : 'text-[#4A5E73]'
                    }`}
                  >
                    {isAr ? 'الدقيقة' : 'Minute'}
                  </button>
                </div>
              </div>
            </div>

            {/* Time-Unit Auto-Normalization Notice Banner */}
            {normalizedRates.unitMismatchDetected && (
              <div className="bg-[#EEF4FB] border border-[#BFD6EE] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0B5394]">
                <div className="flex items-center gap-2 font-semibold">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>
                    {isAr
                      ? `تنبيه: تم توحيد وحدات الزمن إلى [${unitWordAr}] تلقائياً.`
                      : `Notice: Time units automatically normalized to [${unitWordEn}].`}
                  </span>
                </div>
                <span className="font-mono-num font-bold tabular-nums" dir="ltr">
                  λ = {Number.isFinite(normalizedRates.lambdaNorm) ? normalizedRates.lambdaNorm.toFixed(3) : '—'}/{unitShort} · μ ={' '}
                  {Number.isFinite(normalizedRates.muNorm) ? normalizedRates.muNorm.toFixed(3) : '—'}/{unitShort}
                </span>
              </div>
            )}

            {/* Row 2: Optional Finite Capacity K & Call-Center SLA Staffing Parameters */}
            <div className="pt-4 border-t border-[#EFECE4] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useFiniteCapacity}
                    onChange={(e) => setUseFiniteCapacity(e.target.checked)}
                    className="accent-[#122D4A] w-3.5 h-3.5"
                  />
                  <span>{isAr ? 'سعة نظام محدودة (K — M/M/c/K)' : 'Finite System Capacity (K — M/M/c/K)'}</span>
                </label>
                {useFiniteCapacity ? (
                  <input
                    type="number"
                    min={Math.max(1, serverCountC || 1)}
                    step="1"
                    value={Number.isFinite(capacityK) ? capacityK : ''}
                    onChange={(e) =>
                      setCapacityK(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                  />
                ) : (
                  <p className="text-[11px] text-[#5A6B7C] py-2">
                    {isAr ? 'المصدر والسعة غير محدودين (∞).' : 'Infinite queue capacity (∞) active.'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'هدف مستوى الخدمة SLA (%)' : 'Target Service Level (%)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={99.9}
                  step="any"
                  value={Number.isFinite(targetSL) ? Number((targetSL * 100).toFixed(1)) : ''}
                  onChange={(e) =>
                    setTargetSL(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value) / 100)
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'زمن الرد المستهدف (ثانية)' : 'SLA Answer Target (sec)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={Number.isFinite(targetTimeSec) ? targetTimeSec : ''}
                  onChange={(e) =>
                    setTargetTimeSec(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معامل التغيب Shrinkage (%)' : 'Staff Shrinkage (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  step="1"
                  value={Number.isFinite(shrinkage) ? Math.round(shrinkage * 100) : ''}
                  onChange={(e) =>
                    setShrinkage(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value) / 100)
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
            </div>
          </section>

          {/* STRICT CHK-QUE-01..09 VALIDATION PANEL */}
          <ChkSheetPanel report={queueChkReport} compact />

          {/* ZERO-DEFECT GATE: HALT COMPUTATIONS ON CRITICAL VALIDATION FAILURE */}
          {hasCriticalChkError || !coreMetrics.valid || !coreMetrics.stable ? (
            <div className="bg-[#FCE8E6] border-2 border-[#C5221F] p-6 space-y-4 text-[#C5221F]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
                  <div className="space-y-2 text-sm">
                    <h3 className="font-bold text-base">
                      {isAr
                        ? 'تم إيقاف المحرك الحسابي — مخالفة شروط التحقق الصارم (CHK-QUE-01..09)'
                        : 'Computation Halted — Strict Validation Violation (CHK-QUE-01..09)'}
                    </h3>
                    <ul className="space-y-1.5 list-disc ps-5 font-semibold">
                      {queueChkReport.rules
                        .filter((r) => r.status === 'fail' && r.priority === 'Critical')
                        .map((rule) => (
                          <li key={rule.id}>{isAr ? rule.detailAr : rule.detailEn}</li>
                        ))}
                    </ul>
                    {!useFiniteCapacity && coreMetrics.rho >= 1 && (
                      <p className="text-xs text-[#7F1D1D] pt-1 font-mono-num">
                        {isAr
                          ? `الحد الأدنى للاستقرار عند المعدلات الحالية هو c ≥ ${Math.floor(coreMetrics.a) + 1} خادم (الحمل a = ${coreMetrics.a.toFixed(2)}).`
                          : `Minimum stable servers for current rates: c ≥ ${Math.floor(coreMetrics.a) + 1} (Erlang load a = ${coreMetrics.a.toFixed(2)}).`}
                      </p>
                    )}
                  </div>
                </div>

                {!useFiniteCapacity && queuingResponse.minStableServers !== null && (
                  <button
                    type="button"
                    onClick={() => setServerCountC(queuingResponse.minStableServers!)}
                    className="px-4 py-2 text-xs font-bold bg-[#C5221F] text-white hover:bg-[#A31B18] whitespace-nowrap shrink-0"
                  >
                    {isAr
                      ? `تثبيت الاستقرار الآن (c = ${queuingResponse.minStableServers})`
                      : `Auto-Scale to Stable (c = ${queuingResponse.minStableServers})`}
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* LIGHT-GRAY OUTPUTS WORKSPACE (#F4F5F7) */
            <div className="bg-[#F4F5F7] border border-[#E3E0D8] p-5 sm:p-7 space-y-8">
              {/* Unit 2 Core Metrics Cards */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#122D4A]">
                    {isAr
                      ? `مؤشرات الأداء الهندسية (${coreMetrics.kendallNotation})`
                      : `Core Queueing Performance Metrics (${coreMetrics.kendallNotation})`}
                  </h3>
                  <span className="text-xs font-mono-num text-[#4A5E73] tabular-nums" dir="ltr">
                    a = λ/μ = {coreMetrics.a.toFixed(3)} Erlangs · ρ = {(coreMetrics.rho * 100).toFixed(2)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  <div className="bg-white border border-[#E3E0D8] p-4">
                    <p className="text-xs text-[#5A6B7C] mb-1">
                      {isAr ? 'احتمال الخلو P₀' : 'Empty Prob P₀'}
                      <InfoTooltip
                        text={
                          isAr
                            ? 'احتمال عدم وجود أي عميل في النظام (كل الخوادم متفرغة).'
                            : 'Probability that zero customers are in the system (all servers idle).'
                        }
                      />
                    </p>
                    <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums">
                      {(coreMetrics.P0 * 100).toFixed(2)}%
                    </p>
                  </div>

                  <div className="bg-white border border-[#E3E0D8] p-4">
                    <p className="text-xs text-[#5A6B7C] mb-1">
                      {isAr ? 'في الطابور Lq' : 'In Queue Lq'}
                      <InfoTooltip
                        text={
                          isAr
                            ? 'المتوسط المتوقع لعدد العملاء المنتظرين في الطابور قبل بدء الخدمة.'
                            : 'Expected number of customers waiting in queue before service.'
                        }
                      />
                    </p>
                    <p className="text-xl font-bold font-mono-num text-[#0B5394] tabular-nums">
                      {coreMetrics.Lq.toFixed(3)}
                    </p>
                  </div>

                  <div className="bg-white border border-[#E3E0D8] p-4">
                    <p className="text-xs text-[#5A6B7C] mb-1">
                      {isAr ? 'في النظام Ls' : 'In System Ls'}
                      <InfoTooltip
                        text={
                          isAr
                            ? 'المتوسط الكلي للعملاء داخل النظام (في الطابور + قيد الخدمة).'
                            : 'Expected total customers in the system (waiting plus in service).'
                        }
                      />
                    </p>
                    <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums">
                      {coreMetrics.Ls.toFixed(3)}
                    </p>
                  </div>

                  <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
                    <p className="text-xs text-[#7A5B11] mb-1">
                      {isAr ? 'انتظار الطابور Wq' : 'Queue Wait Wq'}
                      <InfoTooltip
                        text={
                          isAr
                            ? 'متوسط زمن انتظار العميل في الطابور وفق قانون ليتل (Lq / λ_eff).'
                            : 'Expected waiting time in queue via Little’s Law (Lq / λ_eff).'
                        }
                      />
                    </p>
                    <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums">
                      {coreMetrics.WqMinutes.toFixed(2)} {isAr ? 'د' : 'min'}
                    </p>
                    <p className="text-[10.5px] font-mono-num text-[#7A5B11] tabular-nums mt-0.5">
                      {(coreMetrics.WqMinutes * 60).toFixed(1)} {isAr ? 'ث' : 'sec'}
                    </p>
                  </div>

                  <div className="bg-white border border-[#E3E0D8] p-4">
                    <p className="text-xs text-[#5A6B7C] mb-1">
                      {isAr ? 'الزمن الكلي Ws' : 'System Time Ws'}
                      <InfoTooltip
                        text={
                          isAr
                            ? 'متوسط إجمالي الوقت الذي يقضيه العميل من الوصول حتى المغادرة (Wq + 1/μ).'
                            : 'Expected total sojourn time from arrival until service completion (Wq + 1/μ).'
                        }
                      />
                    </p>
                    <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums">
                      {coreMetrics.WsMinutes.toFixed(2)} {isAr ? 'د' : 'min'}
                    </p>
                  </div>

                  <div className="bg-white border border-[#E3E0D8] p-4">
                    <p className="text-xs text-[#5A6B7C] mb-1">
                      {isAr ? 'احتمال الانتظار Pw' : 'Wait Prob Pw'}
                      <InfoTooltip
                        text={
                          isAr
                            ? 'صيغة Erlang C: احتمال أن يجد العميل الواصل جميع الخوادم مشغولة ويضطر للانتظار.'
                            : 'Erlang C probability that an arriving customer must wait (all c servers busy).'
                        }
                      />
                    </p>
                    <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums">
                      {(coreMetrics.Pw * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>

                {coreMetrics.isFiniteCapacity && (
                  <div className="bg-white border border-[#E3E0D8] px-4 py-3 text-xs flex flex-wrap justify-between gap-3 text-[#122D4A]">
                    <span>
                      {isAr
                        ? `نموذج السعة المحدودة (K = ${coreMetrics.capacityK}): احتمال امتلاء النظام ورفض العميل Pk =`
                        : `Finite Capacity (K = ${coreMetrics.capacityK}): Blocking Probability Pk =`}{' '}
                      <strong className="font-mono-num text-[#C5221F]">
                        {(coreMetrics.blockingProbPk * 100).toFixed(2)}%
                      </strong>
                    </span>
                    <span>
                      {isAr ? 'معدل الدخول الفعلي λ_eff =' : 'Effective Throughput λ_eff ='}{' '}
                      <strong className="font-mono-num">
                        {coreMetrics.effectiveLambda.toFixed(3)} / {unitShort}
                      </strong>
                    </span>
                  </div>
                )}
              </section>

              {/* Interactive Multi-Server M/M/c Channel Evaluator, Wait-Time Charts & Risk EMV */}
              <QueuingMultiServerStudio
                isAr={isAr}
                serverCountC={serverCountC}
                channelSpan={channelSpan}
                targetTimeSec={targetTimeSec}
                response={queuingResponse}
                riskEvents={riskEvents}
                riskProbabilityMode={riskProbabilityMode}
                onChangeServerCountC={setServerCountC}
                onChangeChannelSpan={setChannelSpan}
                onChangeRiskEvents={setRiskEvents}
                onChangeRiskMode={setRiskProbabilityMode}
                onLoadPreset={handleLoadStudioPreset}
              />

              {/* Unit 4: Utilization Heatmap, Visual Queue Simulator, What-If Sliders + Explosion Curve */}
              <QueueVisualSimulator
                lambda={normalizedRates.lambdaNorm}
                mu={normalizedRates.muNorm}
                c={serverCountC}
                capacityK={activeCapacityK}
                baseUnit={baseUnit}
                metrics={coreMetrics}
                isAr={isAr}
                onApplyWhatIf={handleApplyWhatIf}
              />

              {/* Unit 3: Economic Optimization Engine c* */}
              <QueueEconomicPanel
                cw={cw}
                cs={cs}
                waitingCostPolicy={waitingCostPolicy}
                baseUnit={baseUnit}
                currentC={serverCountC}
                economics={economics}
                isAr={isAr}
                onChangeCw={setCw}
                onChangeCs={setCs}
                onChangePolicy={setWaitingCostPolicy}
                onApplyOptimalC={(cStar) => setServerCountC(cStar)}
              />

              {/* Preserved Call-Center SLA Staffing Comparison & Progression */}
              {mmcResult.valid && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
                      <p className="text-xs text-[#7A5B11] mb-1">
                        {isAr ? 'العدد الفعلي الموصى به لـ SLA (c)' : 'SLA Recommended Active c'}
                      </p>
                      <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                        {mmcResult.recommendedC ?? '—'}
                      </p>
                    </div>
                    <div className="bg-[#E6F4EA] border border-[#B7DFC3] text-[#137333] p-4">
                      <p className="text-xs opacity-90 mb-1">
                        {isAr ? 'الموظفون المجدولون (مع Shrinkage)' : 'Rostered Headcount (w/ Shrinkage)'}
                      </p>
                      <p className="text-2xl font-bold font-mono-num">
                        {mmcResult.rosteredStaffWithShrinkage ?? '—'}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E3E0D8] p-4">
                      <p className="text-xs text-[#5A6B7C] mb-1">
                        {isAr ? 'حالة تحقيق هدف SLA' : 'SLA Target Status'}
                      </p>
                      <p className="text-sm font-bold text-[#137333] flex items-center gap-2 mt-1">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>
                          {mmcResult.recommendedC !== null
                            ? isAr
                              ? `${(targetSL * 100).toFixed(0)}% خلال ${targetTimeSec}ث عند c = ${mmcResult.recommendedC}`
                              : `${(targetSL * 100).toFixed(0)}% in ${targetTimeSec}s at c = ${mmcResult.recommendedC}`
                            : isAr
                            ? 'يتطلب خوادم أكثر من النطاق'
                            : 'Needs additional servers'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <section className="lg:col-span-8 bg-white border border-[#E3E0D8] overflow-hidden">
                      <div className="p-5 border-b border-[#E3E0D8]">
                        <h3 className="text-base font-bold text-[#122D4A]">
                          {isAr ? 'جدول مقارنة مستويات التوظيف و SLA (Erlang C)' : 'Multi-Server Staffing & SLA Comparison Table'}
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
                                  <td className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                                    {row.c}
                                  </td>
                                  <td className="py-2 px-3 text-center font-mono-num">
                                    {(row.rho * 100).toFixed(1)}%
                                  </td>
                                  <td className="py-2 px-3 text-center font-mono-num">
                                    {(row.erlangC * 100).toFixed(2)}%
                                  </td>
                                  <td className="py-2 px-3 text-center font-mono-num">
                                    {row.Wq_min.toFixed(3)}
                                  </td>
                                  <td className="py-2 px-3 text-center font-mono-num">
                                    {row.Lq.toFixed(2)}
                                  </td>
                                  <td className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                                    {(row.serviceLevel * 100).toFixed(2)}%
                                  </td>
                                  <td className="py-2 px-3 text-center font-semibold">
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

                    <section className="lg:col-span-4 bg-white border border-[#E3E0D8] p-5 space-y-4">
                      <h3 className="text-base font-bold text-[#122D4A]">
                        {isAr ? 'منحنى تحسن الخدمة SLA' : 'Service Level Progression'}
                      </h3>
                      <div className="space-y-3">
                        {mmcResult.rows.slice(0, 8).map((row) => (
                          <div key={row.c} className="space-y-1">
                            <div className="flex justify-between text-xs font-mono-num">
                              <span className="font-bold text-[#122D4A]">c = {row.c}</span>
                              <span>{(row.serviceLevel * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-2.5 bg-[#EFECE4] overflow-hidden" dir="ltr">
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
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: M/M/1 */}
      {/* ========================================================= */}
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
                  min={0.01}
                  step="any"
                  value={Number.isFinite(mm1Input.lambda) ? mm1Input.lambda : ''}
                  onChange={(e) =>
                    setMm1Input((p) => ({
                      ...p,
                      lambda: e.target.value.trim() === '' ? Number.NaN : Number(e.target.value),
                    }))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    !Number.isFinite(mm1Input.lambda) || mm1Input.lambda <= 0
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

          {!mm1ChkReport.allPassed || !mm1Result.valid || !mm1Result.stable ? (
            <div className="bg-[#FCE8E6] border-2 border-[#C5221F] p-6 flex items-start gap-3 text-[#C5221F]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm space-y-1 font-semibold">
                {mm1ChkReport.rules
                  .filter((r) => r.status === 'fail')
                  .map((r) => (
                    <p key={r.id}>{isAr ? r.detailAr : r.detailEn}</p>
                  ))}
              </div>
            </div>
          ) : (
            <section className="bg-[#F4F5F7] border border-[#E3E0D8] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
              <div className="lg:col-span-5 bg-white border border-[#E3E0D8] px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 text-[#122D4A]">
                <span className="font-bold">
                  {isAr ? 'التحقق عبر قانون ليتل (Little’s Law):' : 'Little’s Law Parity Verification:'}
                </span>
                <span className="font-mono-num" dir="ltr">
                  L = λ · W = {mm1Input.lambda} × {mm1Result.W_hours.toFixed(4)}h = {mm1Result.L.toFixed(3)} · Lq = λ · Wq = {mm1Result.Lq.toFixed(3)}
                </span>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: Reverse Capacity Finder */}
      {/* ========================================================= */}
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
                step={1}
                value={Number.isFinite(revAgents) ? revAgents : ''}
                onChange={(e) =>
                  setRevAgents(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                  !Number.isFinite(revAgents) || !Number.isInteger(revAgents) || revAgents < 1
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

          {!reverseValid ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-5 flex items-start gap-3 text-[#C5221F] max-w-2xl">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">
                  {isAr
                    ? 'خطأ (CHK-Q1/Q3): تحقق من عدد الخوادم الصحيح والمدخلات الموجبة.'
                    : 'Validation Error (CHK-Q1/Q3): Ensure positive rates and integer server count.'}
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

      {/* ========================================================= */}
      {/* TAB 4: V2.0 ADVANCED MODELS & 10,000-TRIAL DES */}
      {/* ========================================================= */}
      {activeTab === 'v2' && (
        <div className="pt-8">
          <QueueAdvancedModelsPanel
            baseLambda={Number.isFinite(normalizedRates.lambdaNorm) && normalizedRates.lambdaNorm > 0 ? normalizedRates.lambdaNorm : 120}
            baseMu={Number.isFinite(normalizedRates.muNorm) && normalizedRates.muNorm > 0 ? normalizedRates.muNorm : 15}
            baseC={Number.isInteger(serverCountC) && serverCountC >= 1 ? serverCountC : 10}
            baseUnit={baseUnit}
            isAr={isAr}
          />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 5: Formulas & Limits */}
      {/* ========================================================= */}
      {activeTab === 'formulas' && (
        <div className="space-y-6 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'المعادلات الرياضية الصفر-أخطاء لنماذج صفوف الانتظار (Kendall + Log-Gamma + Economics)'
                : 'Zero-Defect Mathematical Formulations (Kendall M/M/c, Log-Gamma & Economics)'}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <LatexEquationBox
                title={isAr ? '1. شرط الاستقرار واحتمال خلو النظام P₀' : '1. Stability Condition & Empty System P₀'}
                latex={String.raw`\rho = \frac{\lambda}{c\,\mu} < 1 \quad \Big| \quad P_0 = \left[ \sum_{n=0}^{c-1} \frac{(\lambda/\mu)^n}{n!} + \frac{(\lambda/\mu)^c}{c!\,(1 - \rho)} \right]^{-1}`}
                caption={isAr ? 'يُحسب المضروب في لوغاريتم جاما ln(c!) = ln Γ(c+1) لمنع تجاوز الدقة العائمة' : 'Computed via Log-Gamma ln(c!) = ln Γ(c+1) with log-sum-exp to eliminate factorial overflow'}
                isAr={isAr}
              />
              <LatexEquationBox
                title={isAr ? '2. مؤشرات الطابور وقانون ليتل (Lq, Ls, Wq, Ws)' : '2. Erlang C & Little’s Law Metrics'}
                latex={String.raw`L_q = \frac{P_0 (\lambda/\mu)^c \rho}{c!\,(1-\rho)^2}, \quad L_s = L_q + \frac{\lambda}{\mu}, \quad W_q = \frac{L_q}{\lambda}, \quad W_s = W_q + \frac{1}{\mu}`}
                caption={isAr ? 'مُحققة رقمياً عبر معيار P_w · ρ / (1 − ρ)' : 'Exact identity Lq = Pw · ρ / (1 − ρ)'}
                isAr={isAr}
              />
              <LatexEquationBox
                title={isAr ? '3. دالة التحسين الاقتصادي للتكلفة الكلية E(TC)' : '3. Economic Total Cost Optimization E(TC)'}
                latex={String.raw`\min_{c \ge \lfloor \lambda/\mu \rfloor + 1} \; E(TC) = \underbrace{C_w \cdot L_s}_{\text{Waiting Cost } E(WC)} + \underbrace{C_s \cdot c}_{\text{Server Cost } E(SC)}`}
                caption={isAr ? 'تقييم التكلفة الكلية عند c = 1..c_max لتحديد العدد الاقتصادي الأمثل c*' : 'Evaluated across stable server counts to determine c* minimizing total cost'}
                isAr={isAr}
              />
              <LatexEquationBox
                title={isAr ? '4. نموذج المجتمع المحدود M/M/c//N' : '4. Finite Calling Population M/M/c//N'}
                latex={String.raw`\lambda_n = (N - n)\lambda, \quad \lambda_{\text{eff}} = \lambda (N - L_s), \quad W_q = \frac{L_q}{\lambda_{\text{eff}}}`}
                caption={isAr ? 'يُطبق في صيانة الآلات والأنظمة المغلقة حيث يتناقص الوصول مع تعطل الوحدات' : 'Closed machine-repair formulation where effective arrivals scale with operational units (N - Ls)'}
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
        </div>
      )}
    </div>
  );
};

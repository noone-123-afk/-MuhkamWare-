/**
 * MuhkamWare — Queuing Theory & Operational Risk Service Layer
 * طبقة الخدمة والتنسيق بين بوابة التحقق (Pre-CHK) والمحرك الحسابي (Engine) وفحص SLA البعدي
 */

import Decimal from 'decimal.js';
import type { ChkSuiteReport } from './chkEngine';
import type { QueueModelType, QueuingChkInputData, RateTimeUnit } from './queuingChk';
import {
  getValidationReport,
  type QueuingMiddlewareReport,
  toQueuingChkSuiteReport,
  validationMiddleware,
} from './queuingChkMiddleware';
import {
  calculateMM1Queue,
  calculateMMcQueue,
  calculateQueueEconomics,
  calculateRiskEmv,
  convertRateUnit,
  evaluateParallelChannels,
  type MM1QueueResult,
  type MMcQueueResult,
  type ParallelChannelSweepResult,
  type QueueEconomicsResult,
  type RiskEmvSummary,
  type RiskEventInput,
  type WaitingCostBasis,
} from './queuingEngine';

export interface QueuingServiceInput {
  modelType?: QueueModelType;
  arrivalRate: number;
  serviceValue: number;
  serviceInputMode?: 'rate' | 'time';
  arrivalUnit?: RateTimeUnit;
  serviceUnit?: RateTimeUnit;
  baseUnit?: RateTimeUnit;
  autoNormalizeUnits?: boolean;
  serverCount: number;
  systemCapacityK?: number | null;
  channelSpan?: number;
  targetWaitTimeMinutes?: number;
  targetServiceLevel?: number;
  serverCostPerHour?: number;
  waitingCostPerUnitHour?: number;
  waitingCostBasis?: WaitingCostBasis;
  riskEvents?: RiskEventInput[];
  riskProbabilityMode?: 'exhaustive' | 'independent';
}

export interface QueuingComputedResults {
  baseUnit: RateTimeUnit;
  normalizedArrivalRate: number;
  normalizedServiceRate: number;
  unitNormalizedNotice: boolean;
  mmc: MMcQueueResult;
  mm1Benchmark: MM1QueueResult | null;
  parallelChannels: ParallelChannelSweepResult;
  economics: QueueEconomicsResult;
  riskSummary: RiskEmvSummary;
}

export interface QueuingServiceResponse {
  success: boolean;
  status: 'ok' | 'validation_failed' | 'engine_error';
  executedAt: string;
  minStableServers: number | null;
  results: QueuingComputedResults | null;
  recommendationAr: string | null;
  recommendationEn: string | null;
  recommendation: string | null;
  chkPreReport: QueuingMiddlewareReport;
  chkPostReport: QueuingMiddlewareReport | null;
  chkReport: ChkSuiteReport;
  humanReadableReport: string;
  auditLog: string[];
  error: string | null;
}

/**
 * توليد توصية هندسية ثنائية اللغة بناءً على مؤشرات الطابور والقنوات المتوازية والمخاطر.
 * Generates actionable Arabic/English engineering recommendations covering stability, wait reduction, SLA, and Risk EMV.
 */
export function generateQueuingRecommendation(
  results: QueuingComputedResults,
  language: 'ar' | 'en' = 'ar'
): string {
  const { mmc, parallelChannels, economics, riskSummary } = results;
  const notesAr: string[] = [];
  const notesEn: string[] = [];

  if (mmc.utilizationRatio >= 0.95) {
    notesAr.push(
      `تحذير تشبع شديد: معامل الإشغال بلغ ${mmc.utilizationPercent.toFixed(2)}%؛ أضف قناة خدمة إضافية (c = ${mmc.serverCount + 1}) لتفادي انفجار زمن الانتظار.`
    );
    notesEn.push(
      `Severe saturation alert: utilization reached ${mmc.utilizationPercent.toFixed(2)}%; add a parallel channel (c = ${mmc.serverCount + 1}) to avoid queue explosion.`
    );
  } else if (mmc.utilizationRatio >= 0.85) {
    notesAr.push(
      `اقترب النظام من منطقة الاختناق (ρ = ${mmc.utilizationPercent.toFixed(2)}%) بمتوسط انتظار ${mmc.wqMinutes.toFixed(2)} دقيقة.`
    );
    notesEn.push(
      `Queue approaching congestion knee (ρ = ${mmc.utilizationPercent.toFixed(2)}%) with ${mmc.wqMinutes.toFixed(2)} min average wait.`
    );
  } else {
    notesAr.push(
      `تشغيل مستقر عند c = ${mmc.serverCount} قنوات متوازية (ρ = ${mmc.utilizationPercent.toFixed(2)}%، انتظار Wq = ${mmc.wqMinutes.toFixed(2)} دقيقة).`
    );
    notesEn.push(
      `Stable operation across c = ${mmc.serverCount} parallel channels (ρ = ${mmc.utilizationPercent.toFixed(2)}%, Wq = ${mmc.wqMinutes.toFixed(2)} min).`
    );
  }

  if (parallelChannels.waitReductionFromBaselinePct > 0) {
    notesAr.push(
      `تخفيض زمن الانتظار بنسبة ${parallelChannels.waitReductionFromBaselinePct.toFixed(1)}% مقارنة بالحد الأدنى للاستقرار (c = ${parallelChannels.minStableServers}).`
    );
    notesEn.push(
      `Queue wait drops ${parallelChannels.waitReductionFromBaselinePct.toFixed(1)}% compared to minimum stability baseline (c = ${parallelChannels.minStableServers}).`
    );
  }

  if (parallelChannels.optimalCostServers !== null) {
    if (parallelChannels.optimalCostServers === mmc.serverCount) {
      notesAr.push(
        `العدد الحالي (${mmc.serverCount}) يطابق العدد الاقتصادي الأمثل c* بأقل تكلفة إجمالية (${economics.totalCostFixed2}/ساعة).`
      );
      notesEn.push(
        `Current c = ${mmc.serverCount} matches the economic optimum c* minimizing total cost (${economics.totalCostFixed2}/hr).`
      );
    } else {
      notesAr.push(
        `لأفضل موازنة بين تكلفة الخوادم وتكلفة الانتظار يُوصى بـ c* = ${parallelChannels.optimalCostServers} بتكلفة إجمالية ${parallelChannels.minTotalCost?.toFixed(2)}/ساعة.`
      );
      notesEn.push(
        `Cost-optimal staffing occurs at c* = ${parallelChannels.optimalCostServers} (min total cost ${parallelChannels.minTotalCost?.toFixed(2)}/hr).`
      );
    }
  }

  if (riskSummary.events.length > 0) {
    notesAr.push(
      `إجمالي التعرض المتوقع للمخاطر Risk EMV = ${riskSummary.totalEmvFixed2}.`
    );
    notesEn.push(
      `Total operational risk exposure (Risk EMV) = ${riskSummary.totalEmvFixed2}.`
    );
  }

  return (language === 'ar' ? notesAr : notesEn).join(' ');
}

/**
 * تنفيذ دورة الحساب الكاملة لنموذج المصفوفات المتعددة M/M/c:
 * 1. تطبيع معدلات الوصول والخدمة إلى وحدة الزمن المرجعية
 * 2. بوابة الفحص المسبق (CHK-QUE-01..09) ومنع الحساب عند عدم الاستقرار (ρ ≥ 1)
 * 3. حساب مؤشرات M/M/c + مقارنة القنوات المتوازية + التكلفة الاقتصادية + Risk EMV
 * 4. بوابة التحقق البعدي لحدود اتفاقية مستوى الخدمة SLA
 */
export function performFullQueuingCalculation(
  rawInput: QueuingServiceInput,
  language: 'ar' | 'en' = 'ar'
): QueuingServiceResponse {
  const executedAt = new Date().toISOString();
  const auditLog: string[] = [];

  try {
    const modelType: QueueModelType = rawInput.modelType ?? 'M/M/c';
    const baseUnit: RateTimeUnit = rawInput.baseUnit ?? 'per_hr';
    const arrivalUnit: RateTimeUnit = rawInput.arrivalUnit ?? baseUnit;
    const serviceUnit: RateTimeUnit = rawInput.serviceUnit ?? baseUnit;
    const autoNormalize = rawInput.autoNormalizeUnits ?? true;
    const serviceInputMode = rawInput.serviceInputMode ?? 'rate';

    const rawArrivalValid =
      typeof rawInput.arrivalRate === 'number' &&
      Number.isFinite(rawInput.arrivalRate) &&
      rawInput.arrivalRate > 0;
    const rawServiceValid =
      typeof rawInput.serviceValue === 'number' &&
      Number.isFinite(rawInput.serviceValue) &&
      rawInput.serviceValue > 0;

    // Derive service rate μ in serviceUnit
    const rawMuInServiceUnit = rawServiceValid
      ? serviceInputMode === 'rate'
        ? rawInput.serviceValue
        : new Decimal(1).div(rawInput.serviceValue).toNumber()
      : rawInput.serviceValue;

    const unitNormalizedNotice =
      autoNormalize && (arrivalUnit !== baseUnit || serviceUnit !== baseUnit);

    const normalizedArrival =
      autoNormalize && rawArrivalValid
        ? convertRateUnit(rawInput.arrivalRate, arrivalUnit, baseUnit)
        : rawInput.arrivalRate;

    const normalizedService =
      autoNormalize && rawServiceValid
        ? convertRateUnit(rawMuInServiceUnit, serviceUnit, baseUnit)
        : rawMuInServiceUnit;

    const minStableServers =
      Number.isFinite(normalizedArrival) &&
      Number.isFinite(normalizedService) &&
      normalizedArrival > 0 &&
      normalizedService > 0
        ? new Decimal(normalizedArrival)
            .div(normalizedService)
            .floor()
            .plus(1)
            .toNumber()
        : null;

    const effectiveServerCount =
      modelType === 'M/M/1' ? rawInput.serverCount : rawInput.serverCount;

    const chkInput: QueuingChkInputData = {
      modelType,
      arrivalRate: normalizedArrival,
      serviceRate: normalizedService,
      arrivalUnit: autoNormalize ? baseUnit : arrivalUnit,
      serviceUnit: autoNormalize ? baseUnit : serviceUnit,
      serverCount: effectiveServerCount,
      systemCapacityK: rawInput.systemCapacityK,
      serverCostPerHour: rawInput.serverCostPerHour,
      waitingCostPerUnitHour: rawInput.waitingCostPerUnitHour,
      targetWaitTime: rawInput.targetWaitTimeMinutes,
      targetServiceLevel: rawInput.targetServiceLevel,
      riskEvents: rawInput.riskEvents,
      riskProbabilityMode: rawInput.riskProbabilityMode,
    };

    // 1. Pre-CHK Validation Gate
    // Finite capacity M/M/c/K systems reach steady-state balance even if raw λ >= cμ;
    // when K is omitted (infinite M/M/c), ρ < 1 is mandatory.
    const chkPreReport = validationMiddleware(chkInput, null, { lang: language });
    const allowFiniteBypass =
      rawInput.systemCapacityK !== null &&
      rawInput.systemCapacityK !== undefined &&
      chkPreReport.criticalErrors.every((err) => err.code === 'CHK-QUE-03');

    if (!chkPreReport.canProceed && !allowFiniteBypass) {
      auditLog.push(
        language === 'ar'
          ? `إيقاف الحساب عند بوابة CHK: ${chkPreReport.criticalErrors.map((e) => e.code).join('، ')}`
          : `CHK Gate halted execution at: ${chkPreReport.criticalErrors.map((e) => e.code).join(', ')}`
      );

      return {
        success: false,
        status: 'validation_failed',
        executedAt,
        minStableServers,
        results: null,
        recommendationAr: null,
        recommendationEn: null,
        recommendation: null,
        chkPreReport,
        chkPostReport: null,
        chkReport: toQueuingChkSuiteReport(chkPreReport),
        humanReadableReport: getValidationReport(chkPreReport, language),
        auditLog,
        error: language === 'ar' ? chkPreReport.message : chkPreReport.messageEn,
      };
    }

    // 2. Engine Execution (Decimal.js 20-digit precision)
    const mmc = calculateMMcQueue(normalizedArrival, normalizedService, rawInput.serverCount, {
      timeUnit: baseUnit,
      targetWaitTimeMinutes: rawInput.targetWaitTimeMinutes,
      targetServiceLevel: rawInput.targetServiceLevel,
      systemCapacityK: rawInput.systemCapacityK,
    });

    const mm1Benchmark =
      new Decimal(normalizedArrival).lt(normalizedService)
        ? calculateMM1Queue(normalizedArrival, normalizedService, baseUnit)
        : null;

    const parallelChannels = evaluateParallelChannels(
      normalizedArrival,
      normalizedService,
      {
        currentC: rawInput.serverCount,
        channelSpan: rawInput.channelSpan ?? 8,
        timeUnit: baseUnit,
        targetWaitTimeMinutes: rawInput.targetWaitTimeMinutes ?? 5,
        targetServiceLevel: rawInput.targetServiceLevel ?? 0.8,
        serverCostPerHour: rawInput.serverCostPerHour ?? 40,
        waitingCostPerUnitHour: rawInput.waitingCostPerUnitHour ?? 25,
        waitingCostBasis: rawInput.waitingCostBasis ?? 'L',
      }
    );

    const economics = calculateQueueEconomics(
      mmc,
      rawInput.serverCostPerHour ?? 40,
      rawInput.waitingCostPerUnitHour ?? 25,
      rawInput.waitingCostBasis ?? 'L'
    );

    const riskSummary = calculateRiskEmv(rawInput.riskEvents ?? []);

    const computedResults: QueuingComputedResults = {
      baseUnit,
      normalizedArrivalRate: normalizedArrival,
      normalizedServiceRate: normalizedService,
      unitNormalizedNotice,
      mmc,
      mm1Benchmark,
      parallelChannels,
      economics,
      riskSummary,
    };

    // 3. Post-CHK Output & SLA Compliance Gate
    const chkPostReport = validationMiddleware(
      chkInput,
      {
        computedWq: mmc.wqMinutes,
        computedServiceLevel: mmc.serviceLevelAchieved ?? undefined,
      },
      { lang: language }
    );

    const recommendationAr = generateQueuingRecommendation(computedResults, 'ar');
    const recommendationEn = generateQueuingRecommendation(computedResults, 'en');

    auditLog.push(
      language === 'ar'
        ? `تم حساب نموذج ${mmc.modelType} (c=${mmc.serverCount}) بنجاح: ρ=${mmc.formatted.rho}، Wq=${mmc.formatted.wqMinutes} دقيقة.`
        : `Solved ${mmc.modelType} (c=${mmc.serverCount}) successfully: ρ=${mmc.formatted.rho}, Wq=${mmc.formatted.wqMinutes} min.`
    );

    return {
      success: true,
      status: 'ok',
      executedAt,
      minStableServers,
      results: computedResults,
      recommendationAr,
      recommendationEn,
      recommendation: language === 'ar' ? recommendationAr : recommendationEn,
      chkPreReport,
      chkPostReport,
      chkReport: toQueuingChkSuiteReport(chkPostReport),
      humanReadableReport: getValidationReport(chkPostReport, language),
      auditLog,
      error: null,
    };
  } catch (err) {
    const fallbackError =
      err instanceof Error
        ? err.message
        : language === 'ar'
        ? 'خطأ غير متوقع في محرك الطوابير.'
        : 'Unexpected queuing engine error.';

    const emptyPre = validationMiddleware(
      {
        arrivalRate: rawInput.arrivalRate,
        serviceRate: rawInput.serviceValue,
        serverCount: rawInput.serverCount,
      },
      null,
      { lang: language }
    );

    return {
      success: false,
      status: 'engine_error',
      executedAt,
      minStableServers: null,
      results: null,
      recommendationAr: null,
      recommendationEn: null,
      recommendation: null,
      chkPreReport: emptyPre,
      chkPostReport: null,
      chkReport: toQueuingChkSuiteReport(emptyPre),
      humanReadableReport: getValidationReport(emptyPre, language),
      auditLog: [fallbackError],
      error: fallbackError,
    };
  }
}

/**
 * MuhkamWare — Decision Tree Service Layer
 * طبقة الخدمة المنسّقة بين ورقة الفحص الذاتي (CHK Sheet) والمحرك الحسابي (Engine)
 *
 * - تنسّق التحقق المسبق (CHK-01..06)، المحرك الحسابي، والتحقق البعدي (CHK-07)
 * - تدعم الحساب الفردي، الحساب السريع، والحساب الدفعي للسيناريوهات المتعددة
 */

import Decimal from 'decimal.js';
import { type ChkSuiteReport } from './chkEngine';
import {
  type ChkTranslator,
  type DecisionChkMiddlewareResult,
  toChkSuiteReport,
} from './decisionTreeChk';
import {
  calculateEfficiencyMetrics,
  calculateEMV,
  calculateEPPI,
  calculateEVPI,
  calculateNetEMV,
  type DecisionEngineInput,
  type DecisionEngineOutput,
  type DecisionRecommendation,
  findOptimalDecision,
  generateRecommendation,
  solveDecisionTreeEngine,
} from './decisionTreeEngine';
import {
  calculatePercentage,
  computePayoffSpan,
  convertDecisionInputCurrency,
  formatCurrencyAmount,
} from './decisionTreeUtils';

export interface DecisionTreeServiceOptions {
  lang?: 'ar' | 'en';
  t?: ChkTranslator;
  targetCurrency?: string;
  customFxRates?: Partial<Record<string, number>>;
  stopPreCheckOnFirstCritical?: boolean;
}

export interface DecisionTreeServiceResultsSummary {
  emv: string[];
  emvStar: string;
  optimalIndex: number;
  optimalAlternative: string;
  eppi: string;
  evpi: string;
  netEMV: string;
  rankings: Array<{ name: string; emv: string }>;
  efficiencyMetrics: Array<{
    alternativeIndex: number;
    emv: string;
    percentageOfOptimal: string;
    worstCase: string;
    bestCase: string;
    range: string;
  }>;
}

export interface DecisionTreeServiceResponse {
  success: boolean;
  status: 'ok' | 'validation_failed';
  executedAt: string;
  currency: string;
  validationReport: DecisionChkMiddlewareResult | null;
  preValidation: DecisionChkMiddlewareResult;
  postValidation: DecisionChkMiddlewareResult | null;
  chkReport: ChkSuiteReport;
  calculations: DecisionEngineOutput['results'];
  results: DecisionTreeServiceResultsSummary | null;
  recommendation: DecisionRecommendation | null;
  formattedMetrics: {
    emvStarFormatted: string;
    eppiFormatted: string;
    evpiFormatted: string;
    netEmvFormatted: string;
    studyCostFormatted: string;
    evpiShareOfEmvPct: number;
    payoffMinFormatted: string;
    payoffMaxFormatted: string;
  } | null;
  auditLog: string[];
  error: string | null;
}

export type BatchDecisionScenario = DecisionEngineInput & {
  name?: string;
};

export interface BatchDecisionScenarioResult extends DecisionTreeServiceResponse {
  scenarioIndex: number;
  scenarioName: string;
}

function resolveServiceOptions(
  optionsOrLang: DecisionTreeServiceOptions | 'ar' | 'en' = {}
): DecisionTreeServiceOptions {
  return typeof optionsOrLang === 'string' ? { lang: optionsOrLang } : optionsOrLang;
}

/**
 * تشغيل دورة الخدمة الكاملة لتحليل شجرة القرارات:
 * 1) توحيد العملة اختيارياً عبر دوال تحويل العملات
 * 2) التحقق المسبق للمدخلات (Pre-CHK)
 * 3) التنفيذ عبر المحرك الحسابي المعزول (Engine)
 * 4) التحقق البعدي للمخرجات (Post-CHK) وإرجاع حزمة نتائج منسقة
 */
export function runDecisionTreeService(
  rawInput: DecisionEngineInput,
  optionsOrLang: DecisionTreeServiceOptions | 'ar' | 'en' = {}
): DecisionTreeServiceResponse {
  const options = resolveServiceOptions(optionsOrLang);
  const lang = options.lang ?? 'ar';
  const executedAt = new Date().toISOString();
  const auditLog: string[] = [];

  const normalizedInput = options.targetCurrency
    ? convertDecisionInputCurrency(
        rawInput,
        options.targetCurrency,
        options.customFxRates
      )
    : rawInput;

  if (options.targetCurrency) {
    auditLog.push(
      lang === 'ar'
        ? `تم تحويل العملة الموحدة إلى ${options.targetCurrency.toUpperCase()}.`
        : `Normalized model currency to ${options.targetCurrency.toUpperCase()}.`
    );
  }

  const engineOutput = solveDecisionTreeEngine(normalizedInput, {
    lang,
    t: options.t,
    currency: normalizedInput.currency,
    stopPreCheckOnFirstCritical: options.stopPreCheckOnFirstCritical ?? false,
  });

  const activeChk = engineOutput.postValidation ?? engineOutput.preValidation;
  const chkReport = toChkSuiteReport(activeChk);

  if (!engineOutput.success || !engineOutput.results) {
    const isPreFail = !engineOutput.preValidation.criticalPassed;
    const errorMessage = isPreFail
      ? lang === 'ar'
        ? 'فشل التحقق من المدخلات. يرجى إصلاح الأخطاء الحرجة.'
        : 'Input validation failed. Please fix critical errors.'
      : lang === 'ar'
      ? 'خطأ في المخرجات المحسوبة. راجع المدخلات.'
      : 'Error in calculated outputs. Review inputs.';

    auditLog.push(
      lang === 'ar'
        ? `توقف الخدمة عند مرحلة الفحص: ${activeChk.criticalErrors.map((e) => e.code).join(', ')}`
        : `Service halted at validation gate: ${activeChk.criticalErrors.map((e) => e.code).join(', ')}`
    );

    return {
      success: false,
      status: 'validation_failed',
      executedAt,
      currency: engineOutput.currency,
      validationReport: activeChk,
      preValidation: engineOutput.preValidation,
      postValidation: engineOutput.postValidation,
      chkReport,
      calculations: null,
      results: null,
      recommendation: null,
      formattedMetrics: null,
      auditLog,
      error: errorMessage,
    };
  }

  const { emvList, optimal, eppi, evpi, netEmv } = engineOutput.results;
  const span = computePayoffSpan(normalizedInput.payoffMatrix);

  const orientedMatrix =
    normalizedInput.payoffOrientation === 'state-by-alt' &&
    normalizedInput.payoffMatrix.length > 0
      ? Array.from(
          { length: normalizedInput.payoffMatrix[0]?.length ?? 0 },
          (_, altIdx) => normalizedInput.payoffMatrix.map((row) => row[altIdx])
        )
      : normalizedInput.payoffMatrix;

  const adjustedMatrix = normalizedInput.upfrontCosts?.length
    ? orientedMatrix.map((row, j) =>
        row.map((val) => val - (normalizedInput.upfrontCosts?.[j] ?? 0))
      )
    : orientedMatrix;
  const numericEmvs = emvList.map((item) => item.emv);
  const efficiency = calculateEfficiencyMetrics(
    numericEmvs,
    adjustedMatrix,
    optimal.emvStar
  );
  const rankings = [...emvList]
    .sort((a, b) => b.emv - a.emv)
    .map((item) => ({
      name: item.name,
      emv: new Decimal(item.emv).toFixed(4),
    }));

  auditLog.push(
    lang === 'ar'
      ? `اجتياز الفحص المسبق والبعدي (${chkReport.passedCount}/${chkReport.totalCount}) وحساب EMV* = ${optimal.emvStar} ${engineOutput.currency}.`
      : `Passed pre/post validation (${chkReport.passedCount}/${chkReport.totalCount}); computed EMV* = ${optimal.emvStar} ${engineOutput.currency}.`
  );

  return {
    success: true,
    status: 'ok',
    executedAt,
    currency: engineOutput.currency,
    validationReport: activeChk,
    preValidation: engineOutput.preValidation,
    postValidation: engineOutput.postValidation,
    chkReport,
    calculations: engineOutput.results,
    results: {
      emv: emvList.map((e) => new Decimal(e.emv).toFixed(4)),
      emvStar: new Decimal(optimal.emvStar).toFixed(4),
      optimalIndex: optimal.optimalIndex,
      optimalAlternative: optimal.optimalName,
      eppi: new Decimal(eppi.eppi).toFixed(4),
      evpi: new Decimal(evpi.evpi).toFixed(4),
      netEMV: new Decimal(netEmv.netEmv).toFixed(4),
      rankings,
      efficiencyMetrics: efficiency.map((m) => ({
        alternativeIndex: m.alternativeIndex,
        emv: new Decimal(m.emv).toFixed(4),
        percentageOfOptimal: new Decimal(m.percentageOfOptimal).toFixed(2),
        worstCase: new Decimal(m.worstCase).toFixed(4),
        bestCase: new Decimal(m.bestCase).toFixed(4),
        range: new Decimal(m.range).toFixed(4),
      })),
    },
    recommendation: engineOutput.recommendation,
    formattedMetrics: {
      emvStarFormatted: formatCurrencyAmount(optimal.emvStar, engineOutput.currency),
      eppiFormatted: formatCurrencyAmount(eppi.eppi, engineOutput.currency),
      evpiFormatted: formatCurrencyAmount(evpi.evpi, engineOutput.currency),
      netEmvFormatted: formatCurrencyAmount(netEmv.netEmv, engineOutput.currency),
      studyCostFormatted: formatCurrencyAmount(netEmv.studyCost, engineOutput.currency),
      evpiShareOfEmvPct: calculatePercentage(evpi.evpi, Math.abs(optimal.emvStar)),
      payoffMinFormatted: formatCurrencyAmount(span.min, engineOutput.currency),
      payoffMaxFormatted: formatCurrencyAmount(span.max, engineOutput.currency),
    },
    auditLog,
    error: null,
  };
}

export const DecisionTreeAnalysisService = {
  execute: runDecisionTreeService,
};

/**
 * خدمة الحسابات الكاملة (Full Service Pipeline):
 * 1. تشغيل CHK Sheet على المدخلات
 * 2. إيقاف العملية إذا فشلت أي قاعدة Critical
 * 3. تشغيل المحرك الحسابي (Engine)
 * 4. تشغيل CHK-07 على المخرجات
 * 5. توليد التوصية النهائية مع النتائج الكاملة
 */
export const performFullCalculation = (
  inputData: DecisionEngineInput,
  optionsOrLang: DecisionTreeServiceOptions | 'ar' | 'en' = 'ar'
): DecisionTreeServiceResponse => runDecisionTreeService(inputData, optionsOrLang);

/**
 * خدمة الحسابات السريعة بدون CHK (للاستخدام الداخلي وحلقات الحساسية السريعة)
 */
export const performQuickCalculation = (
  inputData: DecisionEngineInput,
  lang: 'ar' | 'en' = 'ar'
) => {
  const orientedMatrix =
    inputData.payoffOrientation === 'state-by-alt' && inputData.payoffMatrix.length > 0
      ? Array.from({ length: inputData.payoffMatrix[0]?.length ?? 0 }, (_, altIdx) =>
          inputData.payoffMatrix.map((row) => row[altIdx])
        )
      : inputData.payoffMatrix;

  const adjustedMatrix = inputData.upfrontCosts?.length
    ? orientedMatrix.map((row, j) =>
        row.map((val) => val - (inputData.upfrontCosts?.[j] ?? 0))
      )
    : orientedMatrix;

  const emvValues = calculateEMV(adjustedMatrix, inputData.probabilities);
  const optimal = findOptimalDecision(emvValues, inputData.alternativeNames);
  const eppi = calculateEPPI(adjustedMatrix, inputData.probabilities);
  const evpi = calculateEVPI(eppi, optimal.maxEMV);
  const netEmv = calculateNetEMV(optimal.maxEMV, inputData.studyCost ?? 0);
  const currency = (inputData.currency || inputData.currencies?.[0] || 'USD').toUpperCase();

  const recommendation = generateRecommendation({
    optimalName: inputData.alternativeNames[optimal.maxIndex],
    maxIndex: optimal.maxIndex,
    emvStar: optimal.maxEMV,
    eppi,
    evpi,
    studyCost: inputData.studyCost ?? 0,
    netEmv,
    currency,
    lang,
  });

  return {
    emv: emvValues,
    emvValues,
    emvStar: optimal.maxEMV,
    optimalIndex: optimal.maxIndex,
    optimalName:
      inputData.alternativeNames[optimal.maxIndex] ??
      `Alternative #${optimal.maxIndex + 1}`,
    eppi,
    evpi,
    netEmv,
    recommendation,
  };
};

/**
 * حسابات دفعية متعددة لعدة سيناريوهات قرار متوازية مع تقرير CHK لكل سيناريو
 */
export const performBatchCalculation = (
  scenarios: BatchDecisionScenario[],
  optionsOrLang: DecisionTreeServiceOptions | 'ar' | 'en' = 'ar'
): BatchDecisionScenarioResult[] => {
  const options = resolveServiceOptions(optionsOrLang);
  const lang = options.lang ?? 'ar';

  return scenarios.map((scenario, idx) => {
    const fallbackName = lang === 'ar' ? `سيناريو ${idx + 1}` : `Scenario ${idx + 1}`;
    const scenarioName = scenario.name || scenario.decisionLabel || fallbackName;
    const response = performFullCalculation(scenario, options);
    return {
      scenarioIndex: idx,
      scenarioName,
      ...response,
    };
  });
};

export default {
  performFullCalculation,
  performQuickCalculation,
  performBatchCalculation,
  runDecisionTreeService,
};

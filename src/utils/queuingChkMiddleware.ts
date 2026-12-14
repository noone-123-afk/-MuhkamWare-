/**
 * MuhkamWare — Queuing Theory & Operational Risk Analysis CHK Middleware
 * وسيط الفحص المتسلسل وإصدار تقارير التحقق الهندسي للطوابير والمخاطر
 */

import { type ChkRuleId, type ChkRuleResult, type ChkSuiteReport } from './chkEngine';
import {
  checkChkQue01PositiveRates,
  checkChkQue02ServerIntegrality,
  checkChkQue03StabilityCondition,
  checkChkQue04InputCompleteness,
  checkChkQue05RiskProbabilitiesAndImpacts,
  checkChkQue06CongestionThreshold,
  checkChkQue07SlaCompliance,
  checkChkQue08NumericalSafetyAndOverstaffing,
  checkChkQue09UnitAndCapacity,
  type QueuingChkInputData,
  type QueuingChkResult,
} from './queuingChk';

export interface QueuingCalculatedMetrics {
  computedWq?: number;
  computedServiceLevel?: number;
}

export interface QueuingMiddlewareOptions {
  /** اللغة الافتراضية للتقارير والملخص ('ar' | 'en') */
  lang?: 'ar' | 'en';
  /** عند التفعيل يتوقف الفحص عند أول قاعدة Critical فاشلة */
  stopOnFirstCritical?: boolean;
}

export interface QueuingMiddlewareReport {
  isValid: boolean;
  canProceed: boolean;
  canProceedWithWarnings: boolean;
  haltedEarly: boolean;
  haltedAtCode: QueuingChkResult['code'] | null;
  summary: {
    total: number;
    passed: number;
    failed: number;
    criticalErrors: number;
    warnings: number;
  };
  results: QueuingChkResult[];
  criticalErrors: QueuingChkResult[];
  warnings: QueuingChkResult[];
  passed: QueuingChkResult[];
  message: string;
  messageEn: string;
}

/**
 * تشغيل جميع قواعد التحقق الهندسي للطوابير والمخاطر بالترتيب (CHK-QUE-01 .. CHK-QUE-09):
 * - يفصل الأخطاء الحرجة (Critical) عن التحذيرات (Warnings)
 * - يمنع متابعة الحسابات (canProceed = false) عند وجود أي خطأ حرج مثل عدم استقرار الطابور (ρ >= 1)
 */
export function validationMiddleware(
  inputData: QueuingChkInputData,
  calculatedResults: QueuingCalculatedMetrics | null = null,
  options: QueuingMiddlewareOptions = {}
): QueuingMiddlewareReport {
  const { stopOnFirstCritical = false } = options;
  const modelType = inputData.modelType ?? 'M/M/c';

  const steps: Array<() => QueuingChkResult> = [
    () => checkChkQue04InputCompleteness(inputData),
    () =>
      checkChkQue09UnitAndCapacity({
        arrivalUnit: inputData.arrivalUnit,
        serviceUnit: inputData.serviceUnit,
        serverCount: inputData.serverCount,
        systemCapacityK: inputData.systemCapacityK,
      }),
    () => checkChkQue01PositiveRates(inputData.arrivalRate, inputData.serviceRate),
    () => checkChkQue02ServerIntegrality(inputData.serverCount, modelType),
    () =>
      checkChkQue03StabilityCondition(
        inputData.arrivalRate,
        inputData.serviceRate,
        inputData.serverCount
      ),
    () =>
      checkChkQue05RiskProbabilitiesAndImpacts(
        inputData.riskEvents,
        inputData.riskProbabilityMode ?? 'exhaustive'
      ),
    () =>
      checkChkQue06CongestionThreshold(
        inputData.arrivalRate,
        inputData.serviceRate,
        inputData.serverCount
      ),
    () =>
      checkChkQue07SlaCompliance({
        computedWq: calculatedResults?.computedWq,
        targetWaitTime: inputData.targetWaitTime,
        computedServiceLevel: calculatedResults?.computedServiceLevel,
        targetServiceLevel: inputData.targetServiceLevel,
      }),
    () =>
      checkChkQue08NumericalSafetyAndOverstaffing(
        inputData.arrivalRate,
        inputData.serviceRate,
        inputData.serverCount
      ),
  ];

  const results: QueuingChkResult[] = [];
  let haltedEarly = false;
  let haltedAtCode: QueuingChkResult['code'] | null = null;

  for (const runRule of steps) {
    const ruleResult = runRule();
    results.push(ruleResult);
    if (
      stopOnFirstCritical &&
      !ruleResult.isValid &&
      ruleResult.priority === 'Critical'
    ) {
      haltedEarly = true;
      haltedAtCode = ruleResult.code;
      break;
    }
  }

  const criticalErrors = results.filter(
    (r) => !r.isValid && r.priority === 'Critical'
  );
  const warnings = results.filter(
    (r) => !r.isValid && r.priority === 'Warning'
  );
  const passed = results.filter((r) => r.isValid);

  const isValid = criticalErrors.length === 0;
  const canProceed = isValid;
  const canProceedWithWarnings = isValid && warnings.length > 0;

  return {
    isValid,
    canProceed,
    canProceedWithWarnings,
    haltedEarly,
    haltedAtCode,
    summary: {
      total: results.length,
      passed: passed.length,
      failed: criticalErrors.length + warnings.length,
      criticalErrors: criticalErrors.length,
      warnings: warnings.length,
    },
    results,
    criticalErrors,
    warnings,
    passed,
    message: !isValid
      ? `تم إيقاف الحساب: توجد ${criticalErrors.length} أخطاء حرجة تمنع استقرار الطابور أو سلامة المخاطر.`
      : canProceedWithWarnings
      ? `اجتياز الفحص الحرج مع وجود ${warnings.length} تحذير(ات) هندسية.`
      : 'اجتياز جميع قواعد التحقق الهندسي للطوابير والمخاطر بنجاح تام.',
    messageEn: !isValid
      ? `Calculation halted: ${criticalErrors.length} critical queuing or risk error(s) must be resolved.`
      : canProceedWithWarnings
      ? `Critical checks passed with ${warnings.length} engineering warning(s).`
      : 'All queuing stability and risk CHK rules passed cleanly.',
  };
}

/**
 * توليد تقرير تحقق نصي مقروء بالعربية أو الإنجليزية
 * Generates a human-readable bilingual validation audit report.
 */
export function getValidationReport(
  report: QueuingMiddlewareReport,
  language: 'ar' | 'en' = 'ar'
): string {
  const { isValid, summary, criticalErrors, warnings } = report;
  const lines: string[] = [];

  if (language === 'ar') {
    lines.push('══════════════════════════════════════════════════');
    lines.push('تقرير الفحص الذاتي — نظرية الطوابير والمخاطر (CHK)');
    lines.push('══════════════════════════════════════════════════');
    lines.push(
      `الإجمالي: ${summary.total} | ناجحة: ${summary.passed} | حرجة: ${summary.criticalErrors} | تحذيرات: ${summary.warnings}`
    );
    criticalErrors.forEach((err, i) => {
      lines.push(`[حرج ${i + 1}] ${err.code}: ${err.message} -> ${err.action ?? ''}`);
    });
    warnings.forEach((warn, i) => {
      lines.push(`[تحذير ${i + 1}] ${warn.code}: ${warn.message} -> ${warn.action ?? ''}`);
    });
    lines.push(
      isValid
        ? 'القرار النهائي: مسموح بالمتابعة إلى محرك حسابات الطوابير.'
        : 'القرار النهائي: مرفوض — صحح الأخطاء الحرجة أولاً.'
    );
  } else {
    lines.push('══════════════════════════════════════════════════');
    lines.push('Self-Check Report — Queuing Theory & Risk (CHK)');
    lines.push('══════════════════════════════════════════════════');
    lines.push(
      `Total: ${summary.total} | Passed: ${summary.passed} | Critical: ${summary.criticalErrors} | Warnings: ${summary.warnings}`
    );
    criticalErrors.forEach((err, i) => {
      lines.push(`[Critical ${i + 1}] ${err.code}: ${err.messageEn} -> ${err.actionEn ?? ''}`);
    });
    warnings.forEach((warn, i) => {
      lines.push(`[Warning ${i + 1}] ${warn.code}: ${warn.messageEn} -> ${warn.actionEn ?? ''}`);
    });
    lines.push(
      isValid
        ? 'Gate Decision: Permitted to run queuing engine.'
        : 'Gate Decision: Blocked — resolve critical errors first.'
    );
  }

  return lines.join('\n');
}

/**
 * محوّل لتنسيق الشاشة الموحدة ChkSheetPanel
 */
export function toQueuingChkSuiteReport(
  report: QueuingMiddlewareReport
): ChkSuiteReport {
  const rules: ChkRuleResult[] = report.results.map((r) => ({
    id: r.code as unknown as ChkRuleId,
    standardTag: 'ISO 31000 / Erlang-C',
    priority: r.priority,
    checkType: r.type,
    titleAr: r.name,
    titleEn: r.nameEn,
    detailAr: r.message,
    detailEn: r.messageEn,
    actionAr: r.action ?? undefined,
    actionEn: r.actionEn ?? undefined,
    measuredLabelAr: r.measuredAr,
    measuredLabelEn: r.measuredEn,
    status: r.isValid ? 'pass' : 'fail',
  }));

  return {
    allPassed: report.summary.failed === 0,
    passedCount: report.summary.passed,
    totalCount: report.summary.total,
    rules,
  };
}

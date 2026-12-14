/**
 * MuhkamWare — Production, Shift Scheduling & Internal Transport CHK Middleware
 * وسيط الفحص المتسلسل وإصدار تقارير التحقق الهندسي
 */

import { type ChkRuleId, type ChkRuleResult, type ChkSuiteReport } from './chkEngine';
import {
  checkChkSch01PositiveCoreInputs,
  checkChkSch02ShiftCapacity,
  checkChkSch03OeeAndQualityBounds,
  checkChkSch04UtilizationRate,
  checkChkSch05SetupRatio,
  checkChkSch06DataCompleteness,
  checkChkSch07TransportParameters,
  checkChkSch08MheUtilization,
  checkChkSch09ShiftUnitAndFatigue,
  checkChkSch10PerformanceRealism,
  checkChkSch11DiscreteIntegrality,
  checkChkSch12RosterFeasibility,
  type SchedulingChkInputData,
  type SchedulingChkResult,
} from './schedulingChk';

export interface SchedulingCalculatedMetrics {
  utilizationRate?: number;
  availability?: number;
  performance?: number;
  qualityRate?: number;
  runTime?: number;
}

export interface SchedulingMiddlewareOptions {
  /** اللغة الافتراضية للتقارير والملخص */
  lang?: 'ar' | 'en';
  /** عند التفعيل يتوقف الفحص عند أول قاعدة Critical فاشلة */
  stopOnFirstCritical?: boolean;
}

export interface SchedulingMiddlewareReport {
  isValid: boolean;
  canProceed: boolean;
  canProceedWithWarnings: boolean;
  haltedEarly: boolean;
  haltedAtCode: SchedulingChkResult['code'] | null;
  summary: {
    total: number;
    passed: number;
    failed: number;
    criticalErrors: number;
    warnings: number;
  };
  results: SchedulingChkResult[];
  criticalErrors: SchedulingChkResult[];
  warnings: SchedulingChkResult[];
  passed: SchedulingChkResult[];
  message: string;
  messageEn: string;
}

/**
 * تشغيل جميع قواعد الفحص الهندسي بالترتيب (CHK-SCH-01 .. CHK-SCH-08):
 * - يفصل الأخطاء الحرجة (Critical) عن التحذيرات (Warnings)
 * - يمنع متابعة الحسابات (canProceed = false) عند وجود أي خطأ حرج
 */
export function validationMiddleware(
  inputData: SchedulingChkInputData,
  calculatedResults: SchedulingCalculatedMetrics | null = null,
  options: SchedulingMiddlewareOptions = {}
): SchedulingMiddlewareReport {
  const { stopOnFirstCritical = false } = options;

  const steps: Array<() => SchedulingChkResult> = [
    () =>
      checkChkSch06DataCompleteness(inputData),
    () =>
      checkChkSch01PositiveCoreInputs(
        inputData.demand,
        inputData.shiftDuration,
        inputData.idealCycleTime
      ),
    () =>
      checkChkSch11DiscreteIntegrality(inputData),
    () =>
      checkChkSch02ShiftCapacity({
        shiftDuration: inputData.shiftDuration,
        setupTime: inputData.setupTime,
        downtime: inputData.downtime ?? 0,
        cycleTime: inputData.cycleTime ?? inputData.idealCycleTime,
        demand: inputData.demand,
        runTime: calculatedResults?.runTime ?? inputData.runTime,
      }),
    () =>
      checkChkSch03OeeAndQualityBounds({
        totalProduced: inputData.totalProduced,
        defectiveUnits: inputData.defectiveUnits ?? 0,
        availability: calculatedResults?.availability ?? inputData.availability,
        performance: calculatedResults?.performance ?? inputData.performance,
        qualityRate: calculatedResults?.qualityRate ?? inputData.qualityRate,
      }),
    () =>
      checkChkSch04UtilizationRate({
        shiftDuration: inputData.shiftDuration,
        setupTime: inputData.setupTime,
        idealCycleTime: inputData.idealCycleTime,
        demand: inputData.demand,
        utilizationOverride: calculatedResults?.utilizationRate,
        totalProduced: inputData.totalProduced,
        defectiveUnits: inputData.defectiveUnits ?? 0,
      }),
    () =>
      checkChkSch05SetupRatio(inputData.setupTime, inputData.shiftDuration),
    () =>
      checkChkSch07TransportParameters({
        routes: inputData.transportRoutes,
        mheSpeedMPerMin: inputData.mheSpeedMPerMin,
        trafficFactor: inputData.trafficFactor,
      }),
    () =>
      checkChkSch08MheUtilization({
        routes: inputData.transportRoutes,
        shiftDuration: inputData.shiftDuration,
        mheSpeedMPerMin: inputData.mheSpeedMPerMin,
        trafficFactor: inputData.trafficFactor,
        mheCount: inputData.mheCount,
      }),
    () =>
      checkChkSch09ShiftUnitAndFatigue(inputData.shiftDuration),
    () =>
      checkChkSch10PerformanceRealism({
        shiftDuration: inputData.shiftDuration,
        setupTime: inputData.setupTime,
        downtime: inputData.downtime ?? 0,
        idealCycleTime: inputData.idealCycleTime,
        totalProduced: inputData.totalProduced,
        runTime: calculatedResults?.runTime ?? inputData.runTime,
        performanceOverride: calculatedResults?.performance ?? inputData.performance,
      }),
    () =>
      checkChkSch12RosterFeasibility({
        weeklyNeed: inputData.weeklyNeed,
        maxStaff: inputData.maxStaff,
      }),
  ];

  const results: SchedulingChkResult[] = [];
  let haltedEarly = false;
  let haltedAtCode: SchedulingChkResult['code'] | null = null;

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
      ? `تم إيقاف الحساب: توجد ${criticalErrors.length} أخطاء حرجة يجب إصلاحها.`
      : canProceedWithWarnings
      ? `اجتياز الفحص الحرج مع وجود ${warnings.length} تحذير(ات) هندسية.`
      : 'اجتياز جميع قواعد التحقق الهندسي بنجاح تام.',
    messageEn: !isValid
      ? `Calculation halted: ${criticalErrors.length} critical error(s) must be fixed.`
      : canProceedWithWarnings
      ? `Critical checks passed with ${warnings.length} engineering warning(s).`
      : 'All scheduling and transport CHK rules passed cleanly.',
  };
}

/**
 * توليد تقرير تحقق نصي مقروء بالعربية أو الإنجليزية
 * Generates a human-readable bilingual validation audit report.
 */
export function getValidationReport(
  report: SchedulingMiddlewareReport,
  language: 'ar' | 'en' = 'ar'
): string {
  const { isValid, summary, criticalErrors, warnings } = report;
  const lines: string[] = [];

  if (language === 'ar') {
    lines.push('══════════════════════════════════════════════════');
    lines.push('تقرير الفحص الذاتي — جدولة الورشيات والنقل (CHK Sheet)');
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
    lines.push(isValid ? 'القرار النهائي: مسموح بالمتابعة إلى المحرك الحسابي.' : 'القرار النهائي: مرفوض — صحح الأخطاء الحرجة أولاً.');
  } else {
    lines.push('══════════════════════════════════════════════════');
    lines.push('Self-Check Report — Production & Shift Scheduling (CHK)');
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
    lines.push(isValid ? 'Gate Decision: Permitted to run calculation engine.' : 'Gate Decision: Blocked — resolve critical errors first.');
  }

  return lines.join('\n');
}

/**
 * محوّل لتنسيق الشاشة الموحدة ChkSheetPanel
 */
export function toSchedulingChkSuiteReport(
  report: SchedulingMiddlewareReport
): ChkSuiteReport {
  const rules: ChkRuleResult[] = report.results.map((r) => ({
    id: r.code as unknown as ChkRuleId,
    standardTag: 'ISO 22400-2 / Lean',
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

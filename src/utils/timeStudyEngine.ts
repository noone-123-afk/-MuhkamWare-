/**
 * MuhkamWare — Time & Motion Study Processing Engine (ILO / Niebel Work Measurement)
 * المحرك الحسابي المعزول لدراسة الحركة والزمن وحساب الزمن القياسي والطاقة الإنتاجية
 *
 * - معزول تماماً عن واجهة المستخدم (Decimal.js 20-digit precision)
 * - يدعم طريقتي السماحات القياسية (Additive Standard: NT*(1+A)) وطريقة ILO الإنتاجية (NT/(1-A))
 * - يحسب كفاية حجم العينة عند ثقة 95% ودقة ±5% (Westinghouse / Maytag Equation)
 */

import Decimal from 'decimal.js';
import type { ChkRuleId, ChkRuleResult, ChkSuiteReport } from './chkEngine';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export type AllowanceMethod = 'additive' | 'ilo';

export interface TimeStudyInput {
  observedCyclesSec: number[];
  performanceRatingPct: number; // standard = 100
  personalAllowancePct: number;
  fatigueAllowancePct: number;
  delayAllowancePct: number;
  allowanceMethod?: AllowanceMethod;
  shiftDurationMin?: number; // standard = 480
}

export interface TimeStudyResult {
  cycleCount: number;
  meanObservedSec: number;
  stdDevSec: number;
  minCycleSec: number;
  maxCycleSec: number;
  coefficientOfVariationPct: number;
  performanceRatingPct: number;
  normalTimeSec: number;
  normalTimeMin: number;
  totalAllowancePct: number;
  allowanceMethod: AllowanceMethod;
  standardTimeSec: number;
  standardTimeMin: number;
  standardUnitsPerHour: number;
  standardUnitsPerShift: number;
  requiredSampleSize95_5: number;
  sampleAdequate: boolean;
  outlierCycleIndices: number[];
  formatted: {
    meanObservedSec: string;
    normalTimeSec: string;
    standardTimeSec: string;
    standardTimeMin: string;
    unitsPerHour: string;
    unitsPerShift: string;
  };
}

export interface TimeStudyResponse {
  success: boolean;
  results: TimeStudyResult | null;
  chkReport: ChkSuiteReport;
  recommendationAr: string | null;
  recommendationEn: string | null;
  error: string | null;
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function evaluateTimeStudy(input: TimeStudyInput): TimeStudyResponse {
  const {
    observedCyclesSec,
    performanceRatingPct,
    personalAllowancePct,
    fatigueAllowancePct,
    delayAllowancePct,
    allowanceMethod = 'additive',
    shiftDurationMin = 480,
  } = input;

  const rules: ChkRuleResult[] = [];

  // CHK-TM-01: At least 1 valid positive finite cycle observation
  const cyclesValid =
    Array.isArray(observedCyclesSec) &&
    observedCyclesSec.length >= 1 &&
    observedCyclesSec.every((v) => isFiniteNum(v) && v > 0);

  rules.push({
    id: 'CHK-TM-01',
    standardTag: 'Work Measurement',
    priority: 'Critical',
    checkType: 'Range',
    titleAr: 'إيجابية قراءات الزمن المرصودة (T_i > 0)',
    titleEn: 'Positive Observed Cycle Times (T_i > 0)',
    detailAr: cyclesValid
      ? `تم قبول ${observedCyclesSec.length} دورة قياس زمني صالحة.`
      : 'يجب إدخال قراءة واحدة موجبة (> 0) على الأقل من ساعة الإيقاف.',
    detailEn: cyclesValid
      ? `Accepted ${observedCyclesSec.length} positive stopwatch cycle observation(s).`
      : 'Provide at least 1 strictly positive (> 0) observed cycle reading.',
    measuredLabelAr: `n = ${Array.isArray(observedCyclesSec) ? observedCyclesSec.length : 0}`,
    measuredLabelEn: `n = ${Array.isArray(observedCyclesSec) ? observedCyclesSec.length : 0} cycles`,
    status: cyclesValid ? 'pass' : 'fail',
  });

  // CHK-TM-02: Performance Rating Factor (> 0 and <= 200)
  const ratingValid =
    isFiniteNum(performanceRatingPct) &&
    performanceRatingPct > 0 &&
    performanceRatingPct <= 200;

  rules.push({
    id: 'CHK-TM-02',
    standardTag: 'Westinghouse Pace',
    priority: 'Critical',
    checkType: 'Range',
    titleAr: 'صلاحية معامل الأداء (0% < RF ≤ 200%)',
    titleEn: 'Valid Performance Rating Factor (0% < RF ≤ 200%)',
    detailAr: ratingValid
      ? `معامل تقييم الأداء (${performanceRatingPct}%) ضمن النطاق المعتمد.`
      : 'معامل تقييم الأداء (RF%) يجب أن يكون أكبر من الصفر وحتى 200%.',
    detailEn: ratingValid
      ? `Operator rating factor (${performanceRatingPct}%) is within bounds.`
      : 'Performance rating factor must be > 0% and <= 200%.',
    measuredLabelAr: `RF = ${performanceRatingPct}%`,
    measuredLabelEn: `RF = ${performanceRatingPct}%`,
    status: ratingValid ? 'pass' : 'fail',
  });

  // CHK-TM-03: Allowances non-negative & < 100% (critical guard)
  const allowNumsValid =
    isFiniteNum(personalAllowancePct) &&
    isFiniteNum(fatigueAllowancePct) &&
    isFiniteNum(delayAllowancePct) &&
    personalAllowancePct >= 0 &&
    fatigueAllowancePct >= 0 &&
    delayAllowancePct >= 0 &&
    isFiniteNum(shiftDurationMin) &&
    shiftDurationMin > 0;

  const totalAllowDec = allowNumsValid
    ? new Decimal(personalAllowancePct)
        .plus(fatigueAllowancePct)
        .plus(delayAllowancePct)
    : new Decimal(0);

  const allowValid =
    allowNumsValid &&
    (allowanceMethod === 'ilo' ? totalAllowDec.lt(100) : totalAllowDec.lte(100));

  rules.push({
    id: 'CHK-TM-03',
    standardTag: 'ILO Allowances',
    priority: 'Critical',
    checkType: 'Mathematical',
    titleAr: 'صلاحية السماحات الشخصية والإجهاد والتأخير (PFD < 100%)',
    titleEn: 'Valid Non-Negative PFD Allowances (< 100%)',
    detailAr: allowValid
      ? `إجمالي السماحات ${totalAllowDec.toFixed(1)}% وطول الوردية ${shiftDurationMin} دقيقة.`
      : 'السماحات يجب أن تكون ≥ 0% ومجموعها < 100% مع وردية موجبة.',
    detailEn: allowValid
      ? `Total PFD allowance is ${totalAllowDec.toFixed(1)}% over a ${shiftDurationMin}-min shift.`
      : 'PFD allowances must be >= 0% with total < 100% and positive shift duration.',
    measuredLabelAr: `PFD = ${totalAllowDec.toFixed(1)}%`,
    measuredLabelEn: `PFD = ${totalAllowDec.toFixed(1)}%`,
    status: allowValid ? 'pass' : 'fail',
  });

  if (!cyclesValid || !ratingValid || !allowValid) {
    const passed = rules.filter((r) => r.status === 'pass').length;
    return {
      success: false,
      results: null,
      chkReport: {
        allPassed: false,
        passedCount: passed,
        totalCount: rules.length,
        rules,
      },
      recommendationAr: null,
      recommendationEn: null,
      error: rules.find((r) => r.status === 'fail')?.detailEn ?? 'Invalid time study inputs.',
    };
  }

  const n = observedCyclesSec.length;
  const nDec = new Decimal(n);
  const sumDec = observedCyclesSec.reduce(
    (acc, v) => acc.plus(new Decimal(v)),
    new Decimal(0)
  );
  const sumSqDec = observedCyclesSec.reduce(
    (acc, v) => acc.plus(new Decimal(v).pow(2)),
    new Decimal(0)
  );

  const meanDec = sumDec.div(nDec);
  const minCycle = Math.min(...observedCyclesSec);
  const maxCycle = Math.max(...observedCyclesSec);

  // Sample Standard Deviation s
  let stdDevDec = new Decimal(0);
  if (n > 1) {
    const varianceNum = sumSqDec.minus(sumDec.pow(2).div(nDec)).div(nDec.minus(1));
    stdDevDec = Decimal.max(0, varianceNum).sqrt();
  }

  const cvPctDec = meanDec.gt(0) ? stdDevDec.div(meanDec).times(100) : new Decimal(0);

  // Required sample size at 95% confidence and ±5% precision:
  // N' = [ 40 * sqrt( n*sum(T^2) - (sum T)^2 ) / sum T ]^2
  let reqN = 1;
  if (n > 1) {
    const inner = nDec.times(sumSqDec).minus(sumDec.pow(2));
    if (inner.gt(0)) {
      const ratio = new Decimal(40).times(inner.sqrt()).div(sumDec);
      reqN = Math.max(1, ratio.pow(2).ceil().toNumber());
    }
  } else {
    reqN = 5; // Minimum baseline recommendation when only 1 stopwatch cycle entered
  }

  const normalTimeSecDec = meanDec.times(new Decimal(performanceRatingPct).div(100));
  const normalTimeMinDec = normalTimeSecDec.div(60);

  const allowFracDec = totalAllowDec.div(100);
  const stdTimeSecDec =
    allowanceMethod === 'ilo'
      ? normalTimeSecDec.div(new Decimal(1).minus(allowFracDec))
      : normalTimeSecDec.times(new Decimal(1).plus(allowFracDec));
  const stdTimeMinDec = stdTimeSecDec.div(60);

  const unitsPerHrDec = new Decimal(3600).div(stdTimeSecDec);
  const unitsPerShiftDec = new Decimal(shiftDurationMin).times(60).div(stdTimeSecDec);

  // Detect statistical outlier cycles (> ±35% away from mean)
  const meanNum = meanDec.toNumber();
  const outlierCycleIndices: number[] = [];
  observedCyclesSec.forEach((t, idx) => {
    if (Math.abs(t - meanNum) / meanNum > 0.35) {
      outlierCycleIndices.push(idx + 1);
    }
  });

  // CHK-TM-04: Sample Size Adequacy Check (95% CI, ±5%)
  const sampleAdequate = n >= reqN;
  rules.push({
    id: 'CHK-TM-04',
    standardTag: '95% ±5% Maytag',
    priority: 'Warning',
    checkType: 'Mathematical',
    titleAr: 'كفاية حجم العينة الإحصائية (ثقة 95% ودقة ±5%)',
    titleEn: 'Statistical Sample Adequacy (95% CI, ±5% Error)',
    detailAr: sampleAdequate
      ? `عدد القراءات (${n}) كافٍ إحصائياً مقارنة بالحد الأدنى المطلوب (${reqN} قراءة).`
      : `تحذير إحصائي: التباين بين القراءات يتطلب ${reqN} دورة قياس لتحقيق دقة ±5% (المُدخل حالياً ${n}).`,
    detailEn: sampleAdequate
      ? `Sample size (${n} cycles) satisfies 95% ±5% adequacy requirement (N' = ${reqN}).`
      : `Statistical Warning: Observed spread requires ${reqN} cycles for 95% ±5% accuracy (current: ${n}).`,
    actionAr: sampleAdequate ? undefined : `أضف ${reqN - n} قراءات إضافية أو استبعد القيم الشاذة.`,
    actionEn: sampleAdequate ? undefined : `Record ${reqN - n} additional cycles or inspect outliers.`,
    measuredLabelAr: `n = ${n} / N' = ${reqN}`,
    measuredLabelEn: `n = ${n} / N' = ${reqN}`,
    status: sampleAdequate ? 'pass' : 'fail',
  });

  // CHK-TM-05: Outlier Cycle & Rating Bounds Check
  const noOutliers = outlierCycleIndices.length === 0 && performanceRatingPct >= 60 && performanceRatingPct <= 140;
  rules.push({
    id: 'CHK-TM-05',
    standardTag: 'Cycle Stability',
    priority: 'Warning',
    checkType: 'Logical',
    titleAr: 'استقرار الدورات وعدم وجود قراءات شاذة (>±35%)',
    titleEn: 'Cycle Consistency & Rating Range (60%–140%)',
    detailAr: noOutliers
      ? 'جميع الدورات متجانسة ومعامل الأداء ضمن النطاق القياسي الطبيعي.'
      : outlierCycleIndices.length > 0
      ? `تحذير: القراءة/القراءات رقم (${outlierCycleIndices.join('، ')}) تنحرف بأكثر من ±35% عن المتوسط.`
      : `تحذير: معامل الأداء (${performanceRatingPct}%) خارج النطاق الاعتيادي (60%–140%).`,
    detailEn: noOutliers
      ? 'Cycle observations are consistent and operator rating sits within normal range (60–140%).'
      : outlierCycleIndices.length > 0
      ? `Warning: Cycle(s) #${outlierCycleIndices.join(', #')} deviate > ±35% from mean.`
      : `Warning: Rating factor (${performanceRatingPct}%) is outside typical 60%–140% pace.`,
    measuredLabelAr: outlierCycleIndices.length > 0 ? `${outlierCycleIndices.length} شاذة` : 'متجانس',
    measuredLabelEn: outlierCycleIndices.length > 0 ? `${outlierCycleIndices.length} outlier(s)` : 'Consistent',
    status: noOutliers ? 'pass' : 'fail',
  });

  const passedCount = rules.filter((r) => r.status === 'pass').length;
  const results: TimeStudyResult = {
    cycleCount: n,
    meanObservedSec: meanDec.toDecimalPlaces(3).toNumber(),
    stdDevSec: stdDevDec.toDecimalPlaces(3).toNumber(),
    minCycleSec: Number(minCycle.toFixed(3)),
    maxCycleSec: Number(maxCycle.toFixed(3)),
    coefficientOfVariationPct: cvPctDec.toDecimalPlaces(2).toNumber(),
    performanceRatingPct,
    normalTimeSec: normalTimeSecDec.toDecimalPlaces(3).toNumber(),
    normalTimeMin: normalTimeMinDec.toDecimalPlaces(4).toNumber(),
    totalAllowancePct: totalAllowDec.toDecimalPlaces(2).toNumber(),
    allowanceMethod,
    standardTimeSec: stdTimeSecDec.toDecimalPlaces(3).toNumber(),
    standardTimeMin: stdTimeMinDec.toDecimalPlaces(4).toNumber(),
    standardUnitsPerHour: unitsPerHrDec.toDecimalPlaces(2).toNumber(),
    standardUnitsPerShift: unitsPerShiftDec.toDecimalPlaces(1).toNumber(),
    requiredSampleSize95_5: reqN,
    sampleAdequate,
    outlierCycleIndices,
    formatted: {
      meanObservedSec: meanDec.toFixed(2),
      normalTimeSec: normalTimeSecDec.toFixed(2),
      standardTimeSec: stdTimeSecDec.toFixed(2),
      standardTimeMin: stdTimeMinDec.toFixed(3),
      unitsPerHour: unitsPerHrDec.toFixed(1),
      unitsPerShift: unitsPerShiftDec.toFixed(0),
    },
  };

  const recommendationAr = `الزمن القياسي للعملية هو ${results.formatted.standardTimeSec} ثانية (${results.formatted.standardTimeMin} دقيقة/وحدة)، ما يعادل إنتاجية قياسية ${results.formatted.unitsPerHour} وحدة/ساعة (${results.formatted.unitsPerShift} وحدة في وردية ${shiftDurationMin} دقيقة).`;
  const recommendationEn = `Standard Time is ${results.formatted.standardTimeSec} sec (${results.formatted.standardTimeMin} min/unit), yielding a standard output of ${results.formatted.unitsPerHour} units/hr (${results.formatted.unitsPerShift} units per ${shiftDurationMin}-min shift).`;

  return {
    success: true,
    results,
    chkReport: {
      allPassed: passedCount === rules.length,
      passedCount,
      totalCount: rules.length,
      rules,
    },
    recommendationAr,
    recommendationEn,
    error: null,
  };
}

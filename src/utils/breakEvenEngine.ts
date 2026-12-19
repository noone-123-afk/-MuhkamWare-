/**
 * MuhkamWare — Break-Even & Cost-Volume-Profit (CVP) Processing Engine
 * المحرك الحسابي المعزول لتحليل نقطة التعادل والتكلفة والحجم والربح (Phase 1 Roadmap)
 *
 * - معزول تماماً عن واجهة المستخدم (Decimal.js 20-digit precision)
 * - مزود ببوابة التحقق الهندسي والمالي (CHK-BE-01 .. CHK-BE-05)
 */

import Decimal from 'decimal.js';
import type { ChkRuleId, ChkRuleResult, ChkSuiteReport } from './chkEngine';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export interface BreakEvenInput {
  fixedCosts: number;
  variableCostPerUnit: number;
  sellingPricePerUnit: number;
  expectedUnits: number;
  targetProfit?: number;
}

export interface BreakEvenChartPoint {
  units: number;
  fixedCost: number;
  totalCost: number;
  totalRevenue: number;
  profit: number;
}

export interface BreakEvenResult {
  unitContributionMargin: number;
  contributionMarginRatio: number; // fraction [0..1]
  contributionMarginPercent: number;
  breakEvenUnits: number;
  breakEvenUnitsCeil: number;
  breakEvenRevenue: number;
  totalRevenueAtExpected: number;
  totalCostAtExpected: number;
  operatingProfitAtExpected: number;
  marginOfSafetyUnits: number;
  marginOfSafetyPercent: number;
  operatingLeverageDol: number | null;
  unitsForTargetProfit: number | null;
  revenueForTargetProfit: number | null;
  chartCurve: BreakEvenChartPoint[];
  formatted: {
    cm: string;
    cmrPct: string;
    bepUnits: string;
    bepRevenue: string;
    profit: string;
    mosPct: string;
  };
}

export interface BreakEvenResponse {
  success: boolean;
  results: BreakEvenResult | null;
  chkReport: ChkSuiteReport;
  recommendationAr: string | null;
  recommendationEn: string | null;
  error: string | null;
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function evaluateBreakEvenAnalysis(
  input: BreakEvenInput
): BreakEvenResponse {
  const {
    fixedCosts,
    variableCostPerUnit,
    sellingPricePerUnit,
    expectedUnits,
    targetProfit = 0,
  } = input;

  const rules: ChkRuleResult[] = [];

  // CHK-BE-01: Non-negative FC/VC and strictly positive Selling Price P > 0
  const r1Valid =
    isFiniteNum(fixedCosts) &&
    isFiniteNum(variableCostPerUnit) &&
    isFiniteNum(sellingPricePerUnit) &&
    fixedCosts >= 0 &&
    variableCostPerUnit >= 0 &&
    sellingPricePerUnit > 0;

  rules.push({
    id: 'CHK-BE-01',
    standardTag: 'CVP Accounting',
    priority: 'Critical',
    checkType: 'Range',
    titleAr: 'سلامة حدود التكاليف وسعر البيع (FC, VC ≥ 0 و P > 0)',
    titleEn: 'Non-Negative Costs & Positive Price (FC, VC ≥ 0, P > 0)',
    detailAr: r1Valid
      ? `التكاليف الثابتة (${fixedCosts}) والمتغيرة (${variableCostPerUnit}) وسعر البيع (${sellingPricePerUnit}) صالحة.`
      : 'يجب إدخال تكاليف غير سالبة وسعر بيع موجب أكبر تماماً من الصفر.',
    detailEn: r1Valid
      ? `Fixed cost (${fixedCosts}), variable cost (${variableCostPerUnit}), and price (${sellingPricePerUnit}) are valid.`
      : 'Fixed and variable costs must be >= 0 and selling price strictly > 0.',
    actionAr: r1Valid ? undefined : 'صحح قيم التكاليف وسعر البيع أولاً.',
    actionEn: r1Valid ? undefined : 'Provide non-negative costs and positive unit price.',
    measuredLabelAr: `P = ${sellingPricePerUnit} | VC = ${variableCostPerUnit}`,
    measuredLabelEn: `P = ${sellingPricePerUnit} | VC = ${variableCostPerUnit}`,
    status: r1Valid ? 'pass' : 'fail',
  });

  // CHK-BE-02: Positive Unit Contribution Margin (P > VC)
  const cmDec = r1Valid
    ? new Decimal(sellingPricePerUnit).minus(variableCostPerUnit)
    : new Decimal(0);
  const r2Valid = r1Valid && cmDec.gt(0);

  rules.push({
    id: 'CHK-BE-02',
    standardTag: 'CVP Contribution',
    priority: 'Critical',
    checkType: 'Mathematical',
    titleAr: 'إيجابية هامش المساهمة للوحدة (P > VC)',
    titleEn: 'Positive Unit Contribution Margin (P > VC)',
    detailAr: r2Valid
      ? `هامش المساهمة موجب (${cmDec.toFixed(2)} للوحدة) مما يمكّن من تغطية التكاليف الثابتة.`
      : 'سعر البيع أقل من أو يساوي التكلفة المتغيرة (P ≤ VC)؛ يتعذر الوصول لنقطة التعادل.',
    detailEn: r2Valid
      ? `Contribution margin is positive (${cmDec.toFixed(2)}/unit), recovering fixed costs.`
      : 'Selling price is <= variable cost (P <= VC); break-even is mathematically unreachable.',
    actionAr: r2Valid ? undefined : 'ارفع سعر البيع (P) أو خفّض التكلفة المتغيرة للوحدة (VC).',
    actionEn: r2Valid ? undefined : 'Increase selling price (P) above variable cost (VC).',
    measuredLabelAr: `CM = ${cmDec.toFixed(2)}`,
    measuredLabelEn: `CM = ${cmDec.toFixed(2)}/u`,
    status: r2Valid ? 'pass' : 'fail',
  });

  // CHK-BE-03: Expected sales quantity & Target profit non-negativity
  const r3Valid =
    isFiniteNum(expectedUnits) &&
    expectedUnits >= 0 &&
    isFiniteNum(targetProfit) &&
    targetProfit >= 0;

  rules.push({
    id: 'CHK-BE-03',
    standardTag: 'CVP Volume',
    priority: 'Critical',
    checkType: 'Completeness',
    titleAr: 'صلاحية حجم المبيعات المتوقع والربح المستهدف (Q, Target ≥ 0)',
    titleEn: 'Valid Expected Volume & Target Profit (Q, Target ≥ 0)',
    detailAr: r3Valid
      ? `حجم المبيعات المتوقع (${expectedUnits}) والربح المستهدف (${targetProfit}) قيم صالحة.`
      : 'حجم المبيعات المتوقع والربح المستهدف يجب أن يكونا أرقاماً غير سالبة.',
    detailEn: r3Valid
      ? `Expected volume (${expectedUnits}) and target profit (${targetProfit}) are valid.`
      : 'Expected sales units and target profit must be finite non-negative values.',
    measuredLabelAr: `Q = ${expectedUnits}`,
    measuredLabelEn: `Q = ${expectedUnits} units`,
    status: r3Valid ? 'pass' : 'fail',
  });

  const criticalFailed = !r1Valid || !r2Valid || !r3Valid;

  if (criticalFailed) {
    // CHK-BE-04 warning placeholder
    rules.push({
      id: 'CHK-BE-04',
      standardTag: 'Risk Margin',
      priority: 'Warning',
      checkType: 'Logical',
      titleAr: 'هامش الأمان التشغيلي (MOS ≥ 15%)',
      titleEn: 'Operational Margin of Safety (MOS ≥ 15%)',
      detailAr: 'بانتظار استيفاء المدخلات الحرجة لحساب هامش الأمان.',
      detailEn: 'Awaiting valid critical inputs to compute Margin of Safety.',
      measuredLabelAr: '—',
      measuredLabelEn: '—',
      status: 'pass',
    });

    const suite: ChkSuiteReport = {
      allPassed: false,
      passedCount: rules.filter((r) => r.status === 'pass').length,
      totalCount: rules.length,
      rules,
    };

    return {
      success: false,
      results: null,
      chkReport: suite,
      recommendationAr: null,
      recommendationEn: null,
      error: rules.find((r) => r.status === 'fail')?.detailEn ?? 'Invalid Break-Even inputs.',
    };
  }

  const fcDec = new Decimal(fixedCosts);
  const vcDec = new Decimal(variableCostPerUnit);
  const pDec = new Decimal(sellingPricePerUnit);
  const qDec = new Decimal(expectedUnits);
  const targetDec = new Decimal(targetProfit);

  const cmrDec = cmDec.div(pDec);
  const bepUnitsDec = fcDec.div(cmDec);
  const bepUnitsCeil = bepUnitsDec.ceil().toNumber();
  const bepRevDec = bepUnitsDec.times(pDec);

  const revExpDec = pDec.times(qDec);
  const totalCostExpDec = fcDec.plus(vcDec.times(qDec));
  const profitExpDec = revExpDec.minus(totalCostExpDec);
  const mosUnitsDec = qDec.minus(bepUnitsDec);
  const mosPctDec = qDec.gt(0)
    ? mosUnitsDec.div(qDec).times(100)
    : new Decimal(0);

  const totalCmAtQDec = cmDec.times(qDec);
  const dol =
    profitExpDec.abs().gt('0.0001')
      ? totalCmAtQDec.div(profitExpDec).toDecimalPlaces(3).toNumber()
      : null;

  const targetUnitsDec = fcDec.plus(targetDec).div(cmDec);
  const targetRevDec = targetUnitsDec.times(pDec);

  // Build CVP curve across 0 .. max(2 * BEP, 1.3 * Q, 10)
  const maxUnits = Math.max(
    10,
    Math.ceil(Math.max(bepUnitsDec.times(2).toNumber(), qDec.times(1.3).toNumber()))
  );
  const steps = 10;
  const chartCurve: BreakEvenChartPoint[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const uDec = new Decimal(maxUnits).times(i).div(steps).round();
    const u = uDec.toNumber();
    const tr = pDec.times(uDec);
    const tc = fcDec.plus(vcDec.times(uDec));
    chartCurve.push({
      units: u,
      fixedCost: fcDec.toDecimalPlaces(2).toNumber(),
      totalCost: tc.toDecimalPlaces(2).toNumber(),
      totalRevenue: tr.toDecimalPlaces(2).toNumber(),
      profit: tr.minus(tc).toDecimalPlaces(2).toNumber(),
    });
  }

  // CHK-BE-04: Margin of Safety Warning (warn if profit < 0 or MOS% < 15%)
  const mosPctNum = mosPctDec.toDecimalPlaces(2).toNumber();
  const r4Valid = profitExpDec.gte(0) && mosPctNum >= 15;
  rules.push({
    id: 'CHK-BE-04',
    standardTag: 'Risk Margin',
    priority: 'Warning',
    checkType: 'Logical',
    titleAr: 'هامش الأمان التشغيلي (MOS ≥ 15%)',
    titleEn: 'Operational Margin of Safety (MOS ≥ 15%)',
    detailAr: r4Valid
      ? `هامش الأمان صحي (${mosPctNum.toFixed(1)}%) فوق نقطة التعادل (${bepUnitsCeil} وحدة).`
      : profitExpDec.lt(0)
      ? `تحذير: الحجم المتوقع (${expectedUnits}) أقل من نقطة التعادل (${bepUnitsCeil}) ويحقق خسارة تشغيلية.`
      : `تحذير: هامش الأمان منخفض (${mosPctNum.toFixed(1)}% < 15%)؛ أي هبوط طفيف في المبيعات سيكسر التعادل.`,
    detailEn: r4Valid
      ? `Healthy safety margin (${mosPctNum.toFixed(1)}%) above break-even (${bepUnitsCeil} units).`
      : profitExpDec.lt(0)
      ? `Warning: Expected volume (${expectedUnits}) sits below break-even (${bepUnitsCeil}), generating a loss.`
      : `Warning: Thin Margin of Safety (${mosPctNum.toFixed(1)}% < 15%); sales dip threatens profitability.`,
    measuredLabelAr: `MOS = ${mosPctNum.toFixed(1)}%`,
    measuredLabelEn: `MOS = ${mosPctNum.toFixed(1)}%`,
    status: r4Valid ? 'pass' : 'fail',
  });

  const passedCount = rules.filter((r) => r.status === 'pass').length;
  const results: BreakEvenResult = {
    unitContributionMargin: cmDec.toDecimalPlaces(4).toNumber(),
    contributionMarginRatio: cmrDec.toDecimalPlaces(6).toNumber(),
    contributionMarginPercent: cmrDec.times(100).toDecimalPlaces(2).toNumber(),
    breakEvenUnits: bepUnitsDec.toDecimalPlaces(4).toNumber(),
    breakEvenUnitsCeil: bepUnitsCeil,
    breakEvenRevenue: bepRevDec.toDecimalPlaces(2).toNumber(),
    totalRevenueAtExpected: revExpDec.toDecimalPlaces(2).toNumber(),
    totalCostAtExpected: totalCostExpDec.toDecimalPlaces(2).toNumber(),
    operatingProfitAtExpected: profitExpDec.toDecimalPlaces(2).toNumber(),
    marginOfSafetyUnits: mosUnitsDec.toDecimalPlaces(2).toNumber(),
    marginOfSafetyPercent: mosPctNum,
    operatingLeverageDol: dol,
    unitsForTargetProfit: targetUnitsDec.ceil().toNumber(),
    revenueForTargetProfit: targetRevDec.toDecimalPlaces(2).toNumber(),
    chartCurve,
    formatted: {
      cm: cmDec.toFixed(2),
      cmrPct: `${cmrDec.times(100).toFixed(2)}%`,
      bepUnits: bepUnitsDec.toFixed(2),
      bepRevenue: bepRevDec.toFixed(2),
      profit: profitExpDec.toFixed(2),
      mosPct: `${mosPctDec.toFixed(2)}%`,
    },
  };

  const recommendationAr =
    profitExpDec.gte(0)
      ? `تحتاج المنشأة لبيع ${bepUnitsCeil.toLocaleString('en-US')} وحدة (مبيعات ${bepRevDec.toFixed(0)}) لتغطية التكاليف الثابتة. عند الحجم المتوقع (${expectedUnits}) تحقق ربحاً قدره ${profitExpDec.toFixed(2)} وبهامش أمان ${mosPctNum.toFixed(1)}%.`
      : `الحجم الحالي (${expectedUnits}) لا يغطي التكاليف الثابتة؛ يلزم زيادة المبيعات بمقدار ${Math.ceil(bepUnitsDec.minus(qDec).toNumber())} وحدة للوصول للتعادل.`;

  const recommendationEn =
    profitExpDec.gte(0)
      ? `Break-even requires ${bepUnitsCeil.toLocaleString('en-US')} units (${bepRevDec.toFixed(0)} revenue). At ${expectedUnits} units, operating profit is ${profitExpDec.toFixed(2)} with a ${mosPctNum.toFixed(1)}% Margin of Safety.`
      : `Current volume (${expectedUnits}) sits below break-even; add ${Math.ceil(bepUnitsDec.minus(qDec).toNumber())} units to cover fixed costs.`;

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

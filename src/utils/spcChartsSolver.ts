import Decimal from 'decimal.js';
import {
  buildChkSuite,
  evaluateChk05NonNegativity,
  type ChkSuiteReport,
} from './chkEngine';

export interface SpcSubgroupPoint {
  index: number;
  values: number[];
  mean: number;
  range: number;
  xOutOfControl: boolean;
  rOutOfControl: boolean;
}

export interface SpcChartResult {
  valid: boolean;
  errorType: 'empty' | 'math' | null;
  errorMessageAr: string | null;
  errorMessageEn: string | null;
  subgroupSize: number;
  subgroupCount: number;
  xDoubleBar: number;
  rBar: number;
  a2: number;
  d3: number;
  d4: number;
  uclX: number;
  lclX: number;
  uclR: number;
  lclR: number;
  outOfControlXCount: number;
  outOfControlRCount: number;
  points: SpcSubgroupPoint[];
  chkReport: ChkSuiteReport;
}

// Standard ASTM / Montgomery control chart constants for n = 2..10
export const SPC_CONSTANTS: Record<
  number,
  { A2: number; D3: number; D4: number; d2: number }
> = {
  2: { A2: 1.88, D3: 0, D4: 3.267, d2: 1.128 },
  3: { A2: 1.023, D3: 0, D4: 2.574, d2: 1.693 },
  4: { A2: 0.729, D3: 0, D4: 2.282, d2: 2.059 },
  5: { A2: 0.577, D3: 0, D4: 2.114, d2: 2.326 },
  6: { A2: 0.483, D3: 0, D4: 2.004, d2: 2.534 },
  7: { A2: 0.419, D3: 0.076, D4: 1.924, d2: 2.704 },
  8: { A2: 0.373, D3: 0.136, D4: 1.864, d2: 2.847 },
  9: { A2: 0.337, D3: 0.184, D4: 1.816, d2: 2.97 },
  10: { A2: 0.308, D3: 0.223, D4: 1.777, d2: 3.078 },
};

export const DEFAULT_SUBGROUPS_TEXT = `50.1, 49.9, 50.2, 50.0
50.3, 50.1, 49.8, 50.2
49.9, 50.0, 50.1, 49.9
50.2, 50.4, 50.1, 50.0
50.0, 49.7, 50.1, 50.2
50.8, 50.9, 50.7, 50.6
50.1, 50.0, 49.9, 50.1
49.8, 50.2, 50.0, 50.1`;

/**
 * Pure Xbar-R Control Chart processing engine with Decimal.js arithmetic.
 */
export function computeXbarRChart(rawText: string): SpcChartResult {
  const lines = rawText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    const chk = buildChkSuite([
      evaluateChk05NonNegativity([
        { labelAr: 'عدد العينات الفرعية', labelEn: 'Subgroups Count', value: Number.NaN, strictlyPositive: true },
      ]),
    ]);
    return {
      valid: false,
      errorType: 'empty',
      errorMessageAr: 'يرجى ملء جميع الحقول المطلوبة',
      errorMessageEn: 'Please fill in all required subgroup observations.',
      subgroupSize: 0,
      subgroupCount: 0,
      xDoubleBar: 0,
      rBar: 0,
      a2: 0,
      d3: 0,
      d4: 0,
      uclX: 0,
      lclX: 0,
      uclR: 0,
      lclR: 0,
      outOfControlXCount: 0,
      outOfControlRCount: 0,
      points: [],
      chkReport: chk,
    };
  }

  const parsedSubgroups: number[][] = [];
  let hasInvalidToken = false;

  for (const line of lines) {
    const tokens = line
      .split(/[\s,;،]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const nums = tokens.map(Number);
    if (nums.length === 0 || nums.some((v) => !Number.isFinite(v))) {
      hasInvalidToken = true;
      break;
    }
    parsedSubgroups.push(nums);
  }

  const firstSize = parsedSubgroups[0]?.length ?? 0;
  const consistentSize =
    !hasInvalidToken &&
    parsedSubgroups.length >= 2 &&
    firstSize >= 2 &&
    firstSize <= 10 &&
    parsedSubgroups.every((row) => row.length === firstSize);

  const nonNegAndRangeCheck = evaluateChk05NonNegativity([
    {
      labelAr: 'عدد العينات الفرعية (≥ 2)',
      labelEn: 'Subgroup Count (≥ 2)',
      value: parsedSubgroups.length >= 2 ? parsedSubgroups.length : Number.NaN,
      strictlyPositive: true,
    },
    {
      labelAr: 'حجم العينة n (2..10)',
      labelEn: 'Sample Size n (2..10)',
      value: consistentSize ? firstSize : Number.NaN,
      strictlyPositive: true,
    },
  ]);

  const chkReport = buildChkSuite([nonNegAndRangeCheck]);

  if (!consistentSize) {
    return {
      valid: false,
      errorType: 'math',
      errorMessageAr: hasInvalidToken
        ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — توجد قيم غير رقمية في العينات الفرعية.'
        : 'تنبيه: البيانات المدخلة غير متسقة رياضياً — أدخل عينتين فرعيتين على الأقل وبحجم موحد n بين 2 و 10 في كل سطر.',
      errorMessageEn: hasInvalidToken
        ? 'Invalid non-numeric reading found in subgroups.'
        : 'Enter at least 2 subgroups with identical sample size n between 2 and 10 per row.',
      subgroupSize: firstSize,
      subgroupCount: parsedSubgroups.length,
      xDoubleBar: 0,
      rBar: 0,
      a2: 0,
      d3: 0,
      d4: 0,
      uclX: 0,
      lclX: 0,
      uclR: 0,
      lclR: 0,
      outOfControlXCount: 0,
      outOfControlRCount: 0,
      points: [],
      chkReport,
    };
  }

  const consts = SPC_CONSTANTS[firstSize];
  const rawPoints = parsedSubgroups.map((vals, idx) => {
    const sumDec = vals.reduce((acc, v) => acc.plus(new Decimal(v)), new Decimal(0));
    const mean = sumDec.div(vals.length).toDecimalPlaces(4).toNumber();
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const range = new Decimal(maxVal).minus(new Decimal(minVal)).toDecimalPlaces(4).toNumber();
    return {
      index: idx + 1,
      values: vals,
      mean,
      range,
    };
  });

  const k = rawPoints.length;
  const xDoubleBarDec = rawPoints
    .reduce((acc, p) => acc.plus(new Decimal(p.mean)), new Decimal(0))
    .div(k);
  const rBarDec = rawPoints
    .reduce((acc, p) => acc.plus(new Decimal(p.range)), new Decimal(0))
    .div(k);

  const uclXDec = xDoubleBarDec.plus(new Decimal(consts.A2).times(rBarDec));
  const lclXDec = xDoubleBarDec.minus(new Decimal(consts.A2).times(rBarDec));
  const uclRDec = new Decimal(consts.D4).times(rBarDec);
  const lclRDec = new Decimal(consts.D3).times(rBarDec);

  const xDoubleBar = xDoubleBarDec.toDecimalPlaces(4).toNumber();
  const rBar = rBarDec.toDecimalPlaces(4).toNumber();
  const uclX = uclXDec.toDecimalPlaces(4).toNumber();
  const lclX = lclXDec.toDecimalPlaces(4).toNumber();
  const uclR = uclRDec.toDecimalPlaces(4).toNumber();
  const lclR = lclRDec.toDecimalPlaces(4).toNumber();

  const points: SpcSubgroupPoint[] = rawPoints.map((p) => ({
    ...p,
    xOutOfControl: p.mean > uclX || p.mean < lclX,
    rOutOfControl: p.range > uclR || p.range < lclR,
  }));

  return {
    valid: true,
    errorType: null,
    errorMessageAr: null,
    errorMessageEn: null,
    subgroupSize: firstSize,
    subgroupCount: k,
    xDoubleBar,
    rBar,
    a2: consts.A2,
    d3: consts.D3,
    d4: consts.D4,
    uclX,
    lclX,
    uclR,
    lclR,
    outOfControlXCount: points.filter((p) => p.xOutOfControl).length,
    outOfControlRCount: points.filter((p) => p.rOutOfControl).length,
    points,
    chkReport,
  };
}

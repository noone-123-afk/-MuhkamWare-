/**
 * MuhkamWare — Decision Tree Analysis Processing Engine
 * محرك الحسابات الرياضية المعزول لأداة تحليل شجرة القرارات
 *
 * - معزول تماماً عن طبقة الواجهة (UI-Independent Processing Engine)
 * - يعتمد على Decimal.js بدقة 20 خانة لتلافي أخطاء الفاصلة العائمة
 * - يحتوي على دوال مستقلة لكل معادلة + التكامل الكامل مع CHK Sheet
 */

import Decimal from 'decimal.js';
import {
  type ChkTranslator,
  type DecisionChkMiddlewareResult,
  runDecisionTreeChkMiddleware,
} from './decisionTreeChk';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export interface DecisionEngineInput {
  /** عدد البدائل (m ≥ 2) */
  numAlternatives?: number;
  /** عدد حالات الطبيعة (n ≥ 2) */
  numStates?: number;
  /** أسماء البدائل (A_j) */
  alternativeNames: string[];
  /** أسماء حالات الطبيعة (S_i) */
  stateNames: string[];
  /** احتمالات حالات الطبيعة (P_i) */
  probabilities: number[];
  /** مصفوفة العوائد: افتراضياً [بديل][حالة] أو [حالة][بديل] عند تحديد payoffOrientation='state-by-alt' */
  payoffMatrix: number[][];
  /** اتجاه مصفوفة العوائد: 'alt-by-state' (افتراضي) أو 'state-by-alt' (صيغة الجداول الأكاديمية) */
  payoffOrientation?: 'alt-by-state' | 'state-by-alt';
  /** التكاليف الاستثمارية المبدئية الاختيارية لكل بديل C_0,j */
  upfrontCosts?: number[];
  /** تكلفة الدراسة أو الحصول على المعلومات (C_study ≥ 0) */
  studyCost?: number;
  /** رمز العملة الموحدة */
  currency?: string;
  /** قائمة العملات للتحقق من اتساق العملة عبر CHK-05 */
  currencies?: string[];
  /** عنوان المشكلة / عقدة القرار الرئيسية */
  decisionLabel?: string;
}

export interface AlternativeEmvItem {
  index: number;
  name: string;
  emv: number;
  emvDecimal: string;
  upfrontCost: number;
  isOptimal: boolean;
}

export interface OptimalAlternativeResult {
  emvStar: number;
  emvStarDecimal: string;
  optimalIndex: number;
  optimalName: string;
  tiedIndices: number[];
  tiedNames: string[];
  hasTie: boolean;
}

export interface EppiStateChoice {
  stateIndex: number;
  stateName: string;
  probability: number;
  bestAlternativeIndex: number;
  bestAlternativeName: string;
  bestPayoff: number;
  weightedContribution: number;
}

export interface EppiResult {
  eppi: number;
  eppiDecimal: string;
  stateChoices: EppiStateChoice[];
}

export interface EvpiResult {
  evpi: number;
  evpiDecimal: string;
  evpiRatioPercent: number;
}

export interface NetEmvResult {
  emvStar: number;
  studyCost: number;
  netEmv: number;
  netEmvDecimal: string;
  isStudyEconomicallyJustified: boolean | null;
  studySavingsOrLossVsEvpi: number;
}

export interface DecisionRecommendation {
  optimalAlternativeName: string;
  studyVerdict: 'no_study' | 'buy_study' | 'reject_study';
  summaryAr: string;
  summaryEn: string;
  justificationAr: string;
  justificationEn: string;
}

export interface DecisionEngineOptions {
  currency?: string;
  lang?: 'ar' | 'en';
  t?: ChkTranslator;
  stopPreCheckOnFirstCritical?: boolean;
}

export interface DecisionEngineOutput {
  success: boolean;
  currency: string;
  preValidation: DecisionChkMiddlewareResult;
  postValidation: DecisionChkMiddlewareResult | null;
  results: {
    emvList: AlternativeEmvItem[];
    optimal: OptimalAlternativeResult;
    eppi: EppiResult;
    evpi: EvpiResult;
    netEmv: NetEmvResult;
  } | null;
  recommendation: DecisionRecommendation | null;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * الدوال الرياضية المستقلة لكل معادلة (Standalone Pure Equation Functions)
 * ═══════════════════════════════════════════════════════════════════════════ */

function assertValidMatrixAndProbs(
  payoffMatrix: number[][],
  probabilities: number[]
): void {
  if (!Array.isArray(payoffMatrix) || payoffMatrix.length === 0) {
    throw new Error('payoffMatrix must be a non-empty 2D array.');
  }
  if (!Array.isArray(probabilities) || probabilities.length === 0) {
    throw new Error('probabilities must be a non-empty numeric array.');
  }

  let probSum = new Decimal(0);
  for (let i = 0; i < probabilities.length; i++) {
    const p = probabilities[i];
    if (typeof p !== 'number' || !Number.isFinite(p) || p < 0 || p > 1) {
      throw new Error(`Invalid probability at index ${i}: ${p}`);
    }
    probSum = probSum.plus(p);
  }
  if (probSum.minus(1).abs().gt(0.001)) {
    throw new Error(`Probability sum ${probSum.toFixed(4)} violates 1.000 (±0.001).`);
  }

  for (let j = 0; j < payoffMatrix.length; j++) {
    const row = payoffMatrix[j];
    if (!Array.isArray(row) || row.length !== probabilities.length) {
      throw new Error(`payoffMatrix row ${j} length mismatch with probabilities.`);
    }
    for (let i = 0; i < row.length; i++) {
      if (typeof row[i] !== 'number' || !Number.isFinite(row[i])) {
        throw new Error(`Non-finite payoff cell at [${j}][${i}].`);
      }
    }
  }
}

/**
 * حساب القيمة المتوقعة النقدية EMV لكل بديل
 * EMV_j = Σ_i (P_i × V_ji)
 */
export const calculateEMV = (
  payoffMatrix: number[][],
  probabilities: number[]
): number[] => {
  assertValidMatrixAndProbs(payoffMatrix, probabilities);

  return payoffMatrix.map((row) => {
    let total = new Decimal(0);
    for (let i = 0; i < probabilities.length; i++) {
      total = total.plus(new Decimal(probabilities[i]).times(new Decimal(row[i])));
    }
    return total.toDecimalPlaces(2).toNumber();
  });
};

export interface AlternativeRankingItem {
  index: number;
  name: string;
  emv: number;
}

export interface AlternativeEfficiencyMetric {
  alternativeIndex: number;
  emv: number;
  percentageOfOptimal: number;
  worstCase: number;
  bestCase: number;
  range: number;
}

/**
 * إيجاد البديل الأمثل وأعلى قيمة نقدية متوقعة EMV* مع الترتيب الكامل للبدائل
 * EMV* = max_j(EMV_j)
 */
export const findOptimalDecision = (
  emvValues: number[],
  alternativeNames: string[] = []
): {
  maxEMV: number;
  maxIndex: number;
  optimalAlternative: string;
  allRankings: AlternativeRankingItem[];
  recommendation: string;
} => {
  if (!Array.isArray(emvValues) || emvValues.length === 0) {
    throw new Error('emvValues must contain at least one numeric EMV.');
  }

  let bestDec = new Decimal(emvValues[0]);
  let maxIndex = 0;

  for (let j = 1; j < emvValues.length; j++) {
    const cur = new Decimal(emvValues[j]);
    if (cur.gt(bestDec)) {
      bestDec = cur;
      maxIndex = j;
    }
  }

  const maxEMV = bestDec.toDecimalPlaces(2).toNumber();
  const optimalAlternative =
    alternativeNames[maxIndex] || `Alternative ${maxIndex + 1}`;
  const allRankings: AlternativeRankingItem[] = emvValues
    .map((val, idx) => ({
      index: idx,
      name: alternativeNames[idx] || `Alternative ${idx + 1}`,
      emv: new Decimal(val).toDecimalPlaces(4).toNumber(),
    }))
    .sort((a, b) => b.emv - a.emv);

  return {
    maxEMV,
    maxIndex,
    optimalAlternative,
    allRankings,
    recommendation: `البديل رقم ${maxIndex + 1} (${optimalAlternative}) يحقق أعلى قيمة نقدية متوقعة EMV* = ${maxEMV.toLocaleString('en-US')}.`,
  };
};

/**
 * حساب مؤشرات الكفاءة والمخاطرة لكل بديل (النسبة إلى الأمثل، أسوأ حالة، أفضل حالة، والمدى)
 */
export const calculateEfficiencyMetrics = (
  emvValues: number[],
  payoffMatrix: number[][],
  maxEMV: number
): AlternativeEfficiencyMetric[] => {
  const maxDec = new Decimal(maxEMV);
  const absMaxDec = maxDec.abs();

  return emvValues.map((val, idx) => {
    const row = payoffMatrix[idx] ?? [];
    const emvDec = new Decimal(val);
    const worst = row.length > 0 ? Math.min(...row) : val;
    const best = row.length > 0 ? Math.max(...row) : val;
    const worstDec = new Decimal(worst);
    const bestDec = new Decimal(best);
    const rangeDec = bestDec.minus(worstDec);
    const pctDec = absMaxDec.gt(1e-9)
      ? emvDec.div(absMaxDec).times(100)
      : new Decimal(0);

    return {
      alternativeIndex: idx,
      emv: emvDec.toDecimalPlaces(4).toNumber(),
      percentageOfOptimal: pctDec.toDecimalPlaces(2).toNumber(),
      worstCase: worstDec.toDecimalPlaces(4).toNumber(),
      bestCase: bestDec.toDecimalPlaces(4).toNumber(),
      range: rangeDec.toDecimalPlaces(4).toNumber(),
    };
  });
};

/**
 * حساب العائد المتوقع مع المعلومات المثالية (EPPI)
 * EPPI = Σ_i (P_i × max_j(V_ji))
 */
export const calculateEPPI = (
  payoffMatrix: number[][],
  probabilities: number[]
): number => {
  assertValidMatrixAndProbs(payoffMatrix, probabilities);

  let eppiDec = new Decimal(0);
  for (let i = 0; i < probabilities.length; i++) {
    let maxStatePayoff = new Decimal(payoffMatrix[0][i]);
    for (let j = 1; j < payoffMatrix.length; j++) {
      const candidate = new Decimal(payoffMatrix[j][i]);
      if (candidate.gt(maxStatePayoff)) {
        maxStatePayoff = candidate;
      }
    }
    eppiDec = eppiDec.plus(new Decimal(probabilities[i]).times(maxStatePayoff));
  }

  return eppiDec.toDecimalPlaces(2).toNumber();
};

/**
 * حساب القيمة المتوقعة للمعلومات المثالية (EVPI) مع التحقق من اللا سلبية
 * EVPI = EPPI - EMV* ≥ 0
 */
export const calculateEVPI = (eppi: number, emvStar: number): number => {
  if (!Number.isFinite(eppi) || !Number.isFinite(emvStar)) {
    throw new Error('eppi and emvStar must be finite numbers.');
  }
  const evpiDec = new Decimal(eppi).minus(new Decimal(emvStar)).toDecimalPlaces(2);
  if (evpiDec.lt(-1e-6)) {
    throw new Error(`Invalid negative EVPI (${evpiDec.toFixed(2)}): EPPI cannot be below EMV*.`);
  }
  return evpiDec.lt(0) ? 0 : evpiDec.toNumber();
};

/**
 * حساب صافي القيمة المتوقعة بعد تكلفة الدراسة
 * Net EMV = EMV* - C_study
 */
export const calculateNetEMV = (emvStar: number, studyCost = 0): number => {
  if (!Number.isFinite(emvStar)) {
    throw new Error('emvStar must be a finite number.');
  }
  const safeCost = Number.isFinite(studyCost) ? studyCost : 0;
  return new Decimal(emvStar).minus(new Decimal(safeCost)).toDecimalPlaces(2).toNumber();
};

/**
 * توليد التوصية النصية النهائية المفصلة مع شرح البديل الأمثل و EVPI والجدوى العملية
 */
export const generateRecommendation = (results: {
  optimalName?: string;
  maxIndex?: number;
  emvStar: number;
  eppi: number;
  evpi: number;
  studyCost?: number;
  netEmv?: number;
  currency?: string;
  lang?: 'ar' | 'en';
}): string => {
  const {
    optimalName,
    maxIndex = 0,
    emvStar,
    eppi,
    evpi,
    studyCost = 0,
    netEmv = calculateNetEMV(emvStar, studyCost),
    currency = 'USD',
    lang = 'ar',
  } = results;

  const altLabel =
    optimalName || (lang === 'ar' ? `البديل #${maxIndex + 1}` : `Alternative #${maxIndex + 1}`);
  const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

  if (lang === 'en') {
    const studyAdvice =
      studyCost <= 0
        ? `Do not spend more than EVPI (${fmt(evpi)} ${currency}) on any external feasibility study.`
        : studyCost <= evpi
        ? `At C_study = ${fmt(studyCost)} ${currency} (≤ EVPI), commissioning the study is justified (Net EMV = ${fmt(netEmv)} ${currency}).`
        : `Reject the study at C_study = ${fmt(studyCost)} ${currency} because it exceeds EVPI (${fmt(evpi)} ${currency}); Net EMV drops to ${fmt(netEmv)} ${currency}.`;

    return `Optimal Choice: "${altLabel}" with EMV* = ${fmt(emvStar)} ${currency} (EPPI = ${fmt(eppi)} ${currency}, EVPI = ${fmt(evpi)} ${currency}). ${studyAdvice}`;
  }

  const studyAdviceAr =
    studyCost <= 0
      ? `يمثل EVPI (${fmt(evpi)} ${currency}) الحد الأقصى المبرر لدفعه مقابل دراسة جدوى تزيل عدم اليقين.`
      : studyCost <= evpi
      ? `تكلفة الدراسة (${fmt(studyCost)} ${currency}) ≤ EVPI، لذا يُنصح بتنفيذ الدراسة (صافي القيمة Net EMV = ${fmt(netEmv)} ${currency}).`
      : `يُنصح بعدم شراء الدراسة بتكلفة ${fmt(studyCost)} ${currency} لأنها تتجاوز سقف EVPI (${fmt(evpi)} ${currency})، ويصبح صافي القيمة ${fmt(netEmv)} ${currency}.`;

  return `التوصية النهائية: اختيار «${altLabel}» بأعلى قيمة متوقعة EMV* = ${fmt(emvStar)} ${currency} (العائد مع المعلومات التامة EPPI = ${fmt(eppi)} ${currency}، وقيمة المعلومات EVPI = ${fmt(evpi)} ${currency}). ${studyAdviceAr}`;
};

/* ═══════════════════════════════════════════════════════════════════════════
 * الدوال التفصيلية المهيكلة وخط أنابيب المحرك المتكامل مع CHK Sheet
 * ═══════════════════════════════════════════════════════════════════════════ */

export function computeDetailedEMV(
  probabilities: number[],
  payoffMatrix: number[][],
  alternativeNames: string[] = [],
  upfrontCosts: number[] = []
): AlternativeEmvItem[] {
  return payoffMatrix.map((row, altIdx) => {
    const upfront = new Decimal(upfrontCosts[altIdx] ?? 0);
    let total = new Decimal(0);

    for (let stateIdx = 0; stateIdx < probabilities.length; stateIdx++) {
      const p = new Decimal(probabilities[stateIdx] ?? 0);
      const netOutcome = new Decimal(row[stateIdx] ?? 0).minus(upfront);
      total = total.plus(p.times(netOutcome));
    }

    const rounded = total.toDecimalPlaces(2);
    return {
      index: altIdx,
      name: alternativeNames[altIdx] || `Alternative ${altIdx + 1}`,
      emv: rounded.toNumber(),
      emvDecimal: rounded.toFixed(2),
      upfrontCost: upfront.toNumber(),
      isOptimal: false,
    };
  });
}

export function findOptimalAlternative(
  emvItems: AlternativeEmvItem[]
): OptimalAlternativeResult {
  if (emvItems.length === 0) {
    return {
      emvStar: 0,
      emvStarDecimal: '0.00',
      optimalIndex: -1,
      optimalName: '',
      tiedIndices: [],
      tiedNames: [],
      hasTie: false,
    };
  }

  let bestDec = new Decimal(emvItems[0].emvDecimal);
  for (let i = 1; i < emvItems.length; i++) {
    const cur = new Decimal(emvItems[i].emvDecimal);
    if (cur.gt(bestDec)) {
      bestDec = cur;
    }
  }

  const tiedIndices: number[] = [];
  const tiedNames: string[] = [];
  emvItems.forEach((item, idx) => {
    const diff = new Decimal(item.emvDecimal).minus(bestDec).abs();
    if (diff.lte(1e-6)) {
      item.isOptimal = true;
      tiedIndices.push(idx);
      tiedNames.push(item.name);
    }
  });

  const primaryIdx = tiedIndices[0] ?? 0;
  return {
    emvStar: bestDec.toDecimalPlaces(2).toNumber(),
    emvStarDecimal: bestDec.toDecimalPlaces(2).toFixed(2),
    optimalIndex: primaryIdx,
    optimalName: emvItems[primaryIdx]?.name ?? '',
    tiedIndices,
    tiedNames,
    hasTie: tiedIndices.length > 1,
  };
}

export function computeDetailedEPPI(
  probabilities: number[],
  payoffMatrix: number[][],
  stateNames: string[] = [],
  alternativeNames: string[] = [],
  upfrontCosts: number[] = []
): EppiResult {
  let eppiDec = new Decimal(0);
  const stateChoices: EppiStateChoice[] = [];

  for (let stateIdx = 0; stateIdx < probabilities.length; stateIdx++) {
    const probDec = new Decimal(probabilities[stateIdx] ?? 0);
    let bestAltIdx = 0;
    let bestPayoffDec = new Decimal(payoffMatrix[0]?.[stateIdx] ?? 0).minus(
      upfrontCosts[0] ?? 0
    );

    for (let altIdx = 1; altIdx < payoffMatrix.length; altIdx++) {
      const candidate = new Decimal(payoffMatrix[altIdx]?.[stateIdx] ?? 0).minus(
        upfrontCosts[altIdx] ?? 0
      );
      if (candidate.gt(bestPayoffDec)) {
        bestPayoffDec = candidate;
        bestAltIdx = altIdx;
      }
    }

    const weighted = probDec.times(bestPayoffDec);
    eppiDec = eppiDec.plus(weighted);

    stateChoices.push({
      stateIndex: stateIdx,
      stateName: stateNames[stateIdx] || `State ${stateIdx + 1}`,
      probability: probDec.toNumber(),
      bestAlternativeIndex: bestAltIdx,
      bestAlternativeName:
        alternativeNames[bestAltIdx] || `Alternative ${bestAltIdx + 1}`,
      bestPayoff: bestPayoffDec.toDecimalPlaces(2).toNumber(),
      weightedContribution: weighted.toDecimalPlaces(2).toNumber(),
    });
  }

  const roundedEppi = eppiDec.toDecimalPlaces(2);
  return {
    eppi: roundedEppi.toNumber(),
    eppiDecimal: roundedEppi.toFixed(2),
    stateChoices,
  };
}

export function computeDetailedEVPI(eppi: number, emvStar: number): EvpiResult {
  const eppiDec = new Decimal(eppi);
  const emvStarDec = new Decimal(emvStar);
  const evpiDec = eppiDec.minus(emvStarDec).toDecimalPlaces(2);

  const absEmv = emvStarDec.abs();
  const ratioPercent = absEmv.gt(1e-9)
    ? evpiDec.div(absEmv).times(100).toDecimalPlaces(1).toNumber()
    : 0;

  return {
    evpi: evpiDec.toNumber(),
    evpiDecimal: evpiDec.toFixed(2),
    evpiRatioPercent: ratioPercent,
  };
}

export function computeDetailedNetEMV(
  emvStar: number,
  studyCost = 0,
  evpi?: number
): NetEmvResult {
  const emvDec = new Decimal(emvStar);
  const costDec = new Decimal(Number.isFinite(studyCost) ? studyCost : 0);
  const netDec = emvDec.minus(costDec).toDecimalPlaces(2);

  let isStudyEconomicallyJustified: boolean | null = null;
  let studySavingsOrLossVsEvpi = 0;

  if (typeof evpi === 'number' && Number.isFinite(evpi) && costDec.gt(0)) {
    const evpiDec = new Decimal(evpi);
    isStudyEconomicallyJustified = costDec.lte(evpiDec);
    studySavingsOrLossVsEvpi = evpiDec.minus(costDec).toDecimalPlaces(2).toNumber();
  }

  return {
    emvStar: emvDec.toDecimalPlaces(2).toNumber(),
    studyCost: costDec.toDecimalPlaces(2).toNumber(),
    netEmv: netDec.toNumber(),
    netEmvDecimal: netDec.toFixed(2),
    isStudyEconomicallyJustified,
    studySavingsOrLossVsEvpi,
  };
}

export function buildDetailedRecommendation(params: {
  optimal: OptimalAlternativeResult;
  eppi: EppiResult;
  evpi: EvpiResult;
  netEmv: NetEmvResult;
  currency: string;
}): DecisionRecommendation {
  const { optimal, eppi, evpi, netEmv, currency } = params;
  const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

  const studyVerdict: DecisionRecommendation['studyVerdict'] =
    netEmv.studyCost <= 0
      ? 'no_study'
      : netEmv.isStudyEconomicallyJustified
      ? 'buy_study'
      : 'reject_study';

  const tieNoteAr = optimal.hasTie
    ? ` (يوجد تعادل مع: ${optimal.tiedNames.join('، ')})`
    : '';
  const tieNoteEn = optimal.hasTie
    ? ` (tied with: ${optimal.tiedNames.join(', ')})`
    : '';

  const studyAr =
    studyVerdict === 'no_study'
      ? `الحد الأقصى المجدي لتكلفة أي دراسة معلومات هو EVPI = ${fmt(evpi.evpi)} ${currency}.`
      : studyVerdict === 'buy_study'
      ? `تكلفة الدراسة (${fmt(netEmv.studyCost)} ${currency}) ≤ EVPI (${fmt(evpi.evpi)} ${currency})؛ شراء الدراسة مبرر اقتصادياً بهامش ${fmt(netEmv.studySavingsOrLossVsEvpi)} ${currency}، وصافي القيمة المتوقعة Net EMV = ${fmt(netEmv.netEmv)} ${currency}.`
      : `تحذير اقتصادي: تكلفة الدراسة (${fmt(netEmv.studyCost)} ${currency}) تتجاوز EVPI (${fmt(evpi.evpi)} ${currency}) بمقدار ${fmt(Math.abs(netEmv.studySavingsOrLossVsEvpi))} ${currency}؛ لا يُنصح بشراء الدراسة بهذه التكلفة (Net EMV = ${fmt(netEmv.netEmv)} ${currency}).`;

  const studyEn =
    studyVerdict === 'no_study'
      ? `The strict upper budget ceiling for any market study is EVPI = ${fmt(evpi.evpi)} ${currency}.`
      : studyVerdict === 'buy_study'
      ? `Study cost (${fmt(netEmv.studyCost)} ${currency}) ≤ EVPI (${fmt(evpi.evpi)} ${currency}); purchasing the study is economically justified (margin: +${fmt(netEmv.studySavingsOrLossVsEvpi)} ${currency}), yielding Net EMV = ${fmt(netEmv.netEmv)} ${currency}.`
      : `Economic Alert: Study cost (${fmt(netEmv.studyCost)} ${currency}) exceeds EVPI (${fmt(evpi.evpi)} ${currency}) by ${fmt(Math.abs(netEmv.studySavingsOrLossVsEvpi))} ${currency}; reject this study fee (Net EMV = ${fmt(netEmv.netEmv)} ${currency}).`;

  return {
    optimalAlternativeName: optimal.optimalName,
    studyVerdict,
    summaryAr: `التوصية الاستراتيجية: اختيار «${optimal.optimalName}»${tieNoteAr} بأعلى عائد متوقع EMV* = ${fmt(optimal.emvStar)} ${currency}.`,
    summaryEn: `Strategic Recommendation: Select "${optimal.optimalName}"${tieNoteEn} with maximum EMV* = ${fmt(optimal.emvStar)} ${currency}.`,
    justificationAr: `يحقق البديل المختار EMV* = ${fmt(optimal.emvStar)} ${currency} مقارنةً بعائد المعلومات التامة EPPI = ${fmt(eppi.eppi)} ${currency}. ${studyAr}`,
    justificationEn: `This alternative achieves EMV* = ${fmt(optimal.emvStar)} ${currency} versus perfect foresight EPPI = ${fmt(eppi.eppi)} ${currency}. ${studyEn}`,
  };
}

/**
 * المحرك الهندسي المتكامل لتحليل شجرة القرارات (Processing Engine):
 * 1) التحقق المسبق عبر CHK Sheet (CHK-01 .. CHK-06) — يتوقف فور أي خطأ Critical
 * 2) تنفيذ المعادلات بدقة Decimal.js (EMV, EMV*, EPPI, EVPI, Net EMV)
 * 3) التحقق البعدي عبر CHK Sheet شاملاً CHK-07 وتوليد التوصية النهائية
 */
export function solveDecisionTreeEngine(
  input: DecisionEngineInput,
  options: DecisionEngineOptions = {}
): DecisionEngineOutput {
  const currency = (input.currency || options.currency || 'SAR').trim().toUpperCase();
  const currencies =
    input.currencies && input.currencies.length > 0 ? input.currencies : [currency];
  const lang = options.lang ?? 'ar';
  const studyCost = input.studyCost ?? 0;
  const alternativesCount = input.numAlternatives ?? input.alternativeNames.length;
  const statesCount = input.numStates ?? input.stateNames.length;
  const normalizedPayoffMatrix =
    input.payoffOrientation === 'state-by-alt' && input.payoffMatrix.length > 0
      ? Array.from({ length: input.payoffMatrix[0]?.length ?? 0 }, (_, altIdx) =>
          input.payoffMatrix.map((stateRow) => stateRow[altIdx])
        )
      : input.payoffMatrix;

  const preValidation = runDecisionTreeChkMiddleware(
    {
      probabilities: input.probabilities,
      stateLabels: input.stateNames,
      nodeLabel: input.decisionLabel,
      alternativesCount,
      statesCount,
      payoffs: normalizedPayoffMatrix,
      currencies,
      studyCost,
      upfrontCosts: input.upfrontCosts ?? [],
      calculationsReady: false,
      emvStar: 0,
      eppi: 0,
      evpi: 0,
    },
    {
      stopOnFirstCritical: options.stopPreCheckOnFirstCritical ?? true,
      lang,
      t: options.t,
    }
  );

  if (!preValidation.criticalPassed) {
    return {
      success: false,
      currency,
      preValidation,
      postValidation: null,
      results: null,
      recommendation: null,
    };
  }

  const emvList = computeDetailedEMV(
    input.probabilities,
    normalizedPayoffMatrix,
    input.alternativeNames,
    input.upfrontCosts ?? []
  );
  const optimal = findOptimalAlternative(emvList);
  const eppi = computeDetailedEPPI(
    input.probabilities,
    normalizedPayoffMatrix,
    input.stateNames,
    input.alternativeNames,
    input.upfrontCosts ?? []
  );
  const evpi = computeDetailedEVPI(eppi.eppi, optimal.emvStar);
  const netEmv = computeDetailedNetEMV(optimal.emvStar, studyCost, evpi.evpi);

  const postValidation = runDecisionTreeChkMiddleware(
    {
      probabilities: input.probabilities,
      stateLabels: input.stateNames,
      nodeLabel: input.decisionLabel,
      alternativesCount,
      statesCount,
      payoffs: normalizedPayoffMatrix,
      currencies,
      studyCost,
      upfrontCosts: input.upfrontCosts ?? [],
      calculationsReady: true,
      emvStar: optimal.emvStar,
      eppi: eppi.eppi,
      evpi: evpi.evpi,
    },
    {
      stopOnFirstCritical: false,
      lang,
      t: options.t,
    }
  );

  if (!postValidation.criticalPassed) {
    return {
      success: false,
      currency,
      preValidation,
      postValidation,
      results: null,
      recommendation: null,
    };
  }

  const recommendation = buildDetailedRecommendation({
    optimal,
    eppi,
    evpi,
    netEmv,
    currency,
  });

  return {
    success: true,
    currency,
    preValidation,
    postValidation,
    results: {
      emvList,
      optimal,
      eppi,
      evpi,
      netEmv,
    },
    recommendation,
  };
}

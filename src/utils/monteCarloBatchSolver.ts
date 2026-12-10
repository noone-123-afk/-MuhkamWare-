import Decimal from 'decimal.js';

export type BatchDistributionType = 'normal' | 'triangular' | 'uniform';

export interface StochasticVarSpec {
  distribution: BatchDistributionType;
  mean: number;
  stdDev: number;
  min: number;
  mode: number;
  max: number;
}

export interface MonteCarloBatchInput {
  demand: StochasticVarSpec;
  leadTime: StochasticVarSpec;
  batchQty: number;
  reorderPoint: number;
  holdingCostAnnual: number;
  stockoutCostPerUnit: number;
  batches: 1000 | 5000 | 10000;
  seedMode: 'fixed' | 'live';
  runNonce?: number;
}

export interface BatchHistogramBin {
  index: number;
  min: number;
  max: number;
  mid: number;
  label: string;
  count: number;
  pct: number;
  isStockoutZone: boolean;
  containsRop: boolean;
}

export interface MonteCarloBatchTrialRow {
  cycle: number;
  leadTimeDays: number;
  avgDailyDemand: number;
  leadTimeDemand: number;
  shortageUnits: number;
  stockout: boolean;
}

export interface MonteCarloBatchValidation {
  valid: boolean;
  issuesAr: string[];
  issuesEn: string[];
}

export interface MonteCarloBatchResult {
  validation: MonteCarloBatchValidation;
  batches: number;
  seedUsed: number;
  demandTheoMean: number;
  demandTheoStd: number;
  leadTimeTheoMean: number;
  leadTimeTheoStd: number;
  theoreticalMeanDL: number;
  theoreticalStdDL: number;
  analyticalSafetyStock95: number;
  analyticalRop95: number;
  simMeanDL: number;
  simStdDL: number;
  simMeanLeadTime: number;
  simStdLeadTime: number;
  simMinDL: number;
  simMaxDL: number;
  p5DL: number;
  p50DL: number;
  p95DL: number;
  p99DL: number;
  demandVarianceSharePct: number;
  leadTimeVarianceSharePct: number;
  stockoutCount: number;
  cycleServiceLevelPct: number;
  stockoutProbPct: number;
  fillRatePct: number;
  expectedShortageUnits: number;
  expectedLeftoverUnits: number;
  recommendedSafetyStock95: number;
  recommendedRop95: number;
  expectedCycleStockoutCost: number;
  annualizedTotalRiskCost: number;
  histogram: BatchHistogramBin[];
  sampleTrials: MonteCarloBatchTrialRow[];
}

export const DEFAULT_MC_BATCH_INPUT: MonteCarloBatchInput = {
  demand: {
    distribution: 'normal',
    mean: 120,
    stdDev: 22,
    min: 75,
    mode: 118,
    max: 170,
  },
  leadTime: {
    distribution: 'triangular',
    mean: 6.5,
    stdDev: 1.5,
    min: 4,
    mode: 6,
    max: 10,
  },
  batchQty: 1800,
  reorderPoint: 980,
  holdingCostAnnual: 14,
  stockoutCostPerUnit: 35,
  batches: 5000,
  seedMode: 'fixed',
  runNonce: 0,
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normSInv(p: number): number {
  const clamped = Math.min(1 - 1e-12, Math.max(1e-12, p));
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];

  const plow = 0.02425;
  const phigh = 1 - plow;
  let q: number;
  let r: number;

  if (clamped < plow) {
    q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (clamped <= phigh) {
    q = clamped - 0.5;
    r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  q = Math.sqrt(-2 * Math.log(1 - clamped));
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

function roundDec(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toNumber();
}

export function getSpecMoments(spec: StochasticVarSpec): { mean: number; stdDev: number } {
  if (spec.distribution === 'normal') {
    return {
      mean: Math.max(0, spec.mean),
      stdDev: Math.max(0, spec.stdDev),
    };
  }
  if (spec.distribution === 'uniform') {
    const a = spec.min;
    const b = spec.max;
    const mean = (a + b) / 2;
    const stdDev = Math.max(0, (b - a) / Math.sqrt(12));
    return { mean, stdDev };
  }
  const a = spec.min;
  const m = spec.mode;
  const b = spec.max;
  const mean = (a + m + b) / 3;
  const varRaw = (a * a + b * b + m * m - a * b - a * m - b * m) / 18;
  return {
    mean,
    stdDev: Math.sqrt(Math.max(0, varRaw)),
  };
}

function sampleFromSpec(
  spec: StochasticVarSpec,
  rand: () => number,
  minFloor: number
): number {
  const u = Math.min(1 - 1e-12, Math.max(1e-12, rand()));
  let val = 0;

  if (spec.distribution === 'normal') {
    val = spec.mean + spec.stdDev * normSInv(u);
  } else if (spec.distribution === 'uniform') {
    val = spec.min + u * (spec.max - spec.min);
  } else {
    const span = Math.max(1e-9, spec.max - spec.min);
    const fc = Math.min(1, Math.max(0, (spec.mode - spec.min) / span));
    if (u < fc) {
      val = spec.min + Math.sqrt(u * span * Math.max(0, spec.mode - spec.min));
    } else {
      val = spec.max - Math.sqrt((1 - u) * span * Math.max(0, spec.max - spec.mode));
    }
  }

  return Math.max(minFloor, val);
}

export function validateBatchInput(input: MonteCarloBatchInput): MonteCarloBatchValidation {
  const issuesAr: string[] = [];
  const issuesEn: string[] = [];

  const checkSpec = (
    spec: StochasticVarSpec,
    nameAr: string,
    nameEn: string,
    strictPositiveMin: boolean
  ) => {
    if (spec.distribution === 'normal') {
      if (!Number.isFinite(spec.mean) || (strictPositiveMin ? spec.mean <= 0 : spec.mean < 0)) {
        issuesAr.push(`متوسط ${nameAr} غير صالح أو سالب.`);
        issuesEn.push(`${nameEn} mean must be finite and ${strictPositiveMin ? '> 0' : '>= 0'}.`);
      }
      if (!Number.isFinite(spec.stdDev) || spec.stdDev < 0) {
        issuesAr.push(`الانحراف المعياري لـ ${nameAr} يجب أن يكون ≥ 0.`);
        issuesEn.push(`${nameEn} standard deviation must be >= 0.`);
      }
    } else if (spec.distribution === 'uniform') {
      if (!Number.isFinite(spec.min) || !Number.isFinite(spec.max)) {
        issuesAr.push(`حدود التوزيع المنتظم لـ ${nameAr} غير مكتملة.`);
        issuesEn.push(`${nameEn} uniform bounds must be finite.`);
      } else if ((strictPositiveMin ? spec.min <= 0 : spec.min < 0) || spec.max <= spec.min) {
        issuesAr.push(`في التوزيع المنتظم لـ ${nameAr} يجب أن يكون الحد الأعلى > الحد الأدنى (${strictPositiveMin ? '> 0' : '≥ 0'}).`);
        issuesEn.push(`${nameEn} uniform distribution requires Max > Min ${strictPositiveMin ? '> 0' : '>= 0'}.`);
      }
    } else {
      if (
        !Number.isFinite(spec.min) ||
        !Number.isFinite(spec.mode) ||
        !Number.isFinite(spec.max)
      ) {
        issuesAr.push(`قيم التوزيع المثلثي لـ ${nameAr} غير مكتملة.`);
        issuesEn.push(`${nameEn} triangular parameters must be finite.`);
      } else if (
        (strictPositiveMin ? spec.min <= 0 : spec.min < 0) ||
        spec.mode < spec.min ||
        spec.mode > spec.max ||
        spec.max <= spec.min
      ) {
        issuesAr.push(`التوزيع المثلثي لـ ${nameAr} يتطلب Min ≤ Mode ≤ Max مع Max > Min.`);
        issuesEn.push(`${nameEn} triangular requires Min <= Mode <= Max with Max > Min.`);
      }
    }
  };

  checkSpec(input.demand, 'الطلب اليومي', 'Daily Demand', false);
  checkSpec(input.leadTime, 'زمن التوريد', 'Lead Time', true);

  if (!Number.isFinite(input.batchQty) || input.batchQty <= 0) {
    issuesAr.push('كمية الدفعة (Q) يجب أن تكون أكبر من صفر.');
    issuesEn.push('Order Batch Quantity (Q) must be > 0.');
  }
  if (!Number.isFinite(input.reorderPoint) || input.reorderPoint < 0) {
    issuesAr.push('نقطة إعادة الطلب (ROP) يجب أن تكون ≥ 0.');
    issuesEn.push('Reorder Point (ROP) must be >= 0.');
  }
  if (!Number.isFinite(input.holdingCostAnnual) || input.holdingCostAnnual < 0) {
    issuesAr.push('تكلفة الاحتفاظ السنوية (H) يجب أن تكون ≥ 0.');
    issuesEn.push('Annual holding cost (H) must be >= 0.');
  }
  if (!Number.isFinite(input.stockoutCostPerUnit) || input.stockoutCostPerUnit < 0) {
    issuesAr.push('تكلفة نفاد المخزون للوحدة (B) يجب أن تكون ≥ 0.');
    issuesEn.push('Stockout penalty cost per unit (B) must be >= 0.');
  }

  return {
    valid: issuesEn.length === 0,
    issuesAr,
    issuesEn,
  };
}

function percentileFromSorted(sorted: Float64Array, p: number): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const idx = Math.min(n - 1, Math.max(0, p * (n - 1)));
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  const frac = idx - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

export function runMonteCarloBatchSimulation(
  input: MonteCarloBatchInput
): MonteCarloBatchResult {
  const validation = validateBatchInput(input);
  const demandMoments = getSpecMoments(input.demand);
  const leadMoments = getSpecMoments(input.leadTime);

  const theoreticalMeanDL = demandMoments.mean * leadMoments.mean;
  const demandVarComponent = leadMoments.mean * demandMoments.stdDev * demandMoments.stdDev;
  const leadVarComponent =
    demandMoments.mean * demandMoments.mean * leadMoments.stdDev * leadMoments.stdDev;
  const totalVar = demandVarComponent + leadVarComponent;
  const theoreticalStdDL = Math.sqrt(Math.max(0, totalVar));

  const demandVarianceSharePct =
    totalVar > 1e-12 ? roundDec((demandVarComponent / totalVar) * 100, 1) : 50;
  const leadTimeVarianceSharePct = roundDec(100 - demandVarianceSharePct, 1);

  const z95 = 1.6448536269514722;
  const analyticalSafetyStock95 = roundDec(z95 * theoreticalStdDL, 1);
  const analyticalRop95 = roundDec(theoreticalMeanDL + analyticalSafetyStock95, 1);

  const baseSeed =
    input.seedMode === 'fixed'
      ? 0x4d4b5721 + (input.runNonce || 0) * 1337
      : ((Date.now() ^ ((input.runNonce || 1) * 2654435761)) >>> 0) || 199507;

  if (!validation.valid) {
    return {
      validation,
      batches: input.batches,
      seedUsed: baseSeed,
      demandTheoMean: roundDec(demandMoments.mean, 2),
      demandTheoStd: roundDec(demandMoments.stdDev, 2),
      leadTimeTheoMean: roundDec(leadMoments.mean, 2),
      leadTimeTheoStd: roundDec(leadMoments.stdDev, 2),
      theoreticalMeanDL: roundDec(theoreticalMeanDL, 1),
      theoreticalStdDL: roundDec(theoreticalStdDL, 1),
      analyticalSafetyStock95,
      analyticalRop95,
      simMeanDL: 0,
      simStdDL: 0,
      simMeanLeadTime: 0,
      simStdLeadTime: 0,
      simMinDL: 0,
      simMaxDL: 0,
      p5DL: 0,
      p50DL: 0,
      p95DL: 0,
      p99DL: 0,
      demandVarianceSharePct,
      leadTimeVarianceSharePct,
      stockoutCount: 0,
      cycleServiceLevelPct: 0,
      stockoutProbPct: 0,
      fillRatePct: 0,
      expectedShortageUnits: 0,
      expectedLeftoverUnits: 0,
      recommendedSafetyStock95: 0,
      recommendedRop95: 0,
      expectedCycleStockoutCost: 0,
      annualizedTotalRiskCost: 0,
      histogram: [],
      sampleTrials: [],
    };
  }

  const rand = mulberry32(baseSeed);
  const n = input.batches;
  const dlSamples = new Float64Array(n);
  const ltSamples = new Float64Array(n);
  const sampleTrials: MonteCarloBatchTrialRow[] = [];

  let sumDL = 0;
  let sumDLSq = 0;
  let sumLT = 0;
  let sumLTSq = 0;
  let stockoutCount = 0;
  let sumShortage = 0;
  let sumLeftover = 0;
  let minDL = Number.POSITIVE_INFINITY;
  let maxDL = Number.NEGATIVE_INFINITY;

  for (let i = 0; i < n; i++) {
    const lt = sampleFromSpec(input.leadTime, rand, 0.25);
    const fullDays = Math.floor(lt);
    const fracDay = lt - fullDays;

    let dl = 0;
    for (let d = 0; d < fullDays; d++) {
      dl += sampleFromSpec(input.demand, rand, 0);
    }

    if (fracDay > 1e-6) {
      const fracDraw = sampleFromSpec(input.demand, rand, 0);
      // Scale conditional variance linearly by fractional day duration while keeping mean exact
      const scaledFracDemand = Math.max(
        0,
        fracDay * demandMoments.mean + Math.sqrt(fracDay) * (fracDraw - demandMoments.mean)
      );
      dl += scaledFracDemand;
    }

    dlSamples[i] = dl;
    ltSamples[i] = lt;

    sumDL += dl;
    sumDLSq += dl * dl;
    sumLT += lt;
    sumLTSq += lt * lt;

    if (dl < minDL) minDL = dl;
    if (dl > maxDL) maxDL = dl;

    const shortage = Math.max(0, dl - input.reorderPoint);
    const leftover = Math.max(0, input.reorderPoint - dl);
    const isStockout = dl > input.reorderPoint;

    if (isStockout) stockoutCount++;
    sumShortage += shortage;
    sumLeftover += leftover;

    if (i < 25) {
      sampleTrials.push({
        cycle: i + 1,
        leadTimeDays: roundDec(lt, 2),
        avgDailyDemand: roundDec(dl / Math.max(0.25, lt), 1),
        leadTimeDemand: roundDec(dl, 1),
        shortageUnits: roundDec(shortage, 1),
        stockout: isStockout,
      });
    }
  }

  const simMeanDL = sumDL / n;
  const simVarDL = Math.max(0, sumDLSq / n - simMeanDL * simMeanDL);
  const simStdDL = Math.sqrt(simVarDL);

  const simMeanLT = sumLT / n;
  const simVarLT = Math.max(0, sumLTSq / n - simMeanLT * simMeanLT);
  const simStdLT = Math.sqrt(simVarLT);

  const sortedDL = Float64Array.from(dlSamples).sort();
  const p5DL = percentileFromSorted(sortedDL, 0.05);
  const p50DL = percentileFromSorted(sortedDL, 0.5);
  const p95DL = percentileFromSorted(sortedDL, 0.95);
  const p99DL = percentileFromSorted(sortedDL, 0.99);

  const stockoutProbPct = roundDec((stockoutCount / n) * 100, 2);
  const cycleServiceLevelPct = roundDec(100 - stockoutProbPct, 2);
  const expectedShortageUnits = sumShortage / n;
  const expectedLeftoverUnits = sumLeftover / n;
  const fillRatePct = roundDec(
    Math.max(0, 1 - expectedShortageUnits / Math.max(1, input.batchQty)) * 100,
    2
  );

  const recommendedSafetyStock95 = roundDec(Math.max(0, p95DL - simMeanDL), 1);
  const recommendedRop95 = roundDec(p95DL, 1);

  const expectedCycleStockoutCost = roundDec(
    expectedShortageUnits * input.stockoutCostPerUnit,
    2
  );
  const annualDemand = demandMoments.mean * 365;
  const cyclesPerYear = annualDemand / Math.max(1, input.batchQty);
  const annualizedTotalRiskCost = roundDec(
    (input.batchQty / 2 + expectedLeftoverUnits) * input.holdingCostAnnual +
      cyclesPerYear * expectedShortageUnits * input.stockoutCostPerUnit,
    2
  );

  // Build 16 histogram bins spanning [minDL, maxDL]
  const binCount = 16;
  const span = Math.max(1, maxDL - minDL);
  const binWidth = span / binCount;
  const counts = new Array<number>(binCount).fill(0);

  for (let i = 0; i < n; i++) {
    const rawIdx = Math.floor((dlSamples[i] - minDL) / binWidth);
    const idx = Math.min(binCount - 1, Math.max(0, rawIdx));
    counts[idx]++;
  }

  const histogram: BatchHistogramBin[] = counts.map((count, index) => {
    const bMin = minDL + index * binWidth;
    const bMax = minDL + (index + 1) * binWidth;
    const mid = (bMin + bMax) / 2;
    return {
      index,
      min: roundDec(bMin, 0),
      max: roundDec(bMax, 0),
      mid: roundDec(mid, 1),
      label: `${Math.round(bMin)}–${Math.round(bMax)}`,
      count,
      pct: roundDec((count / n) * 100, 1),
      isStockoutZone: mid > input.reorderPoint,
      containsRop: input.reorderPoint >= bMin && input.reorderPoint <= bMax,
    };
  });

  return {
    validation,
    batches: n,
    seedUsed: baseSeed,
    demandTheoMean: roundDec(demandMoments.mean, 2),
    demandTheoStd: roundDec(demandMoments.stdDev, 2),
    leadTimeTheoMean: roundDec(leadMoments.mean, 2),
    leadTimeTheoStd: roundDec(leadMoments.stdDev, 2),
    theoreticalMeanDL: roundDec(theoreticalMeanDL, 1),
    theoreticalStdDL: roundDec(theoreticalStdDL, 1),
    analyticalSafetyStock95,
    analyticalRop95,
    simMeanDL: roundDec(simMeanDL, 1),
    simStdDL: roundDec(simStdDL, 1),
    simMeanLeadTime: roundDec(simMeanLT, 2),
    simStdLeadTime: roundDec(simStdLT, 2),
    simMinDL: roundDec(minDL, 1),
    simMaxDL: roundDec(maxDL, 1),
    p5DL: roundDec(p5DL, 1),
    p50DL: roundDec(p50DL, 1),
    p95DL: roundDec(p95DL, 1),
    p99DL: roundDec(p99DL, 1),
    demandVarianceSharePct,
    leadTimeVarianceSharePct,
    stockoutCount,
    cycleServiceLevelPct,
    stockoutProbPct,
    fillRatePct,
    expectedShortageUnits: roundDec(expectedShortageUnits, 2),
    expectedLeftoverUnits: roundDec(expectedLeftoverUnits, 1),
    recommendedSafetyStock95,
    recommendedRop95,
    expectedCycleStockoutCost,
    annualizedTotalRiskCost,
    histogram,
    sampleTrials,
  };
}

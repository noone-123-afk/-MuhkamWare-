export type DistributionType = 'normal' | 'triangular' | 'uniform';

export interface MonteCarloVariableSpec {
  distribution: DistributionType;
  // Normal: mean, sd (truncated >= 0)
  mean: number;
  sd: number;
  // Triangular / Uniform: min, mode, max
  min: number;
  mode: number;
  max: number;
}

export interface MonteCarloInput {
  demand: MonteCarloVariableSpec;
  price: MonteCarloVariableSpec;
  varCost: MonteCarloVariableSpec;
  fixedCost: number;
  trials: 1000 | 5000;
  profitThreshold: number;
  seedMode: 'fixed' | 'live';
  seedValue?: number;
}

export interface MonteCarloTrialRow {
  trial: number;
  uDemand: number;
  uPrice: number;
  uVarCost: number;
  demand: number;
  price: number;
  varCost: number;
  profit: number;
}

export interface HistogramBin {
  label: string;
  min: number;
  max: number;
  count: number;
  isNegative: boolean;
}

export interface SensitivityFactor {
  key: 'demand' | 'price' | 'varCost';
  correlation: number;
  absCorrelation: number;
}

export interface MonteCarloResult {
  valid: boolean;
  errorCode?: 'INVALID_PARAMETERS';
  deterministicProfitAtMeans: number;
  meanProfit: number;
  stdDev: number;
  standardError: number;
  ci95Low: number;
  ci95High: number;
  probProfitPositive: number;
  probLoss: number;
  probAboveThreshold: number;
  median: number;
  p5: number;
  p95: number;
  minProfit: number;
  maxProfit: number;
  histogram: HistogramBin[];
  sensitivity: SensitivityFactor[];
  sampleTrials: MonteCarloTrialRow[]; // first 1000 or all
}

export const DEFAULT_MONTE_CARLO: MonteCarloInput = {
  demand: {
    distribution: 'normal',
    mean: 5000,
    sd: 1200,
    min: 3000,
    mode: 5000,
    max: 7000,
  },
  price: {
    distribution: 'triangular',
    mean: 20,
    sd: 1.5,
    min: 18,
    mode: 20,
    max: 24,
  },
  varCost: {
    distribution: 'triangular',
    mean: 11,
    sd: 1.0,
    min: 9,
    mode: 11,
    max: 14,
  },
  fixedCost: 40000,
  trials: 1000,
  profitThreshold: 10000,
  seedMode: 'fixed',
  seedValue: 20261127,
};

// Mulberry32 deterministic PRNG for reproducible Common Random Numbers
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Acklam inverse standard normal CDF approximation (error < 1.15e-9)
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
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let q: number;
  let r: number;
  if (clamped < pLow) {
    q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  } else if (clamped <= pHigh) {
    q = clamped - 0.5;
    r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  } else {
    q = Math.sqrt(-2 * Math.log(1 - clamped));
    return (
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
}

function sampleVariable(u: number, spec: MonteCarloVariableSpec): number {
  if (spec.distribution === 'normal') {
    if (spec.sd === 0) return Math.max(0, spec.mean);
    return Math.max(0, spec.mean + spec.sd * normSInv(u));
  }
  if (spec.distribution === 'uniform') {
    return spec.min + u * (spec.max - spec.min);
  }
  // Triangular
  const { min, mode, max } = spec;
  if (max <= min) return min;
  const fc = (mode - min) / (max - min);
  if (u < fc) {
    return min + Math.sqrt(u * (max - min) * (mode - min));
  }
  return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
}

function expectedMean(spec: MonteCarloVariableSpec): number {
  if (spec.distribution === 'normal') return Math.max(0, spec.mean);
  if (spec.distribution === 'uniform') return (spec.min + spec.max) / 2;
  return (spec.min + spec.mode + spec.max) / 3;
}

function validateVar(v: MonteCarloVariableSpec): boolean {
  if (v.distribution === 'normal') {
    return Number.isFinite(v.mean) && v.mean >= 0 && Number.isFinite(v.sd) && v.sd >= 0;
  }
  if (v.distribution === 'uniform') {
    return Number.isFinite(v.min) && Number.isFinite(v.max) && v.max >= v.min;
  }
  return (
    Number.isFinite(v.min) &&
    Number.isFinite(v.mode) &&
    Number.isFinite(v.max) &&
    v.min <= v.mode &&
    v.mode <= v.max
  );
}

function percentileInc(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = p * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function pearsonCorr(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const denom = Math.sqrt(dx2 * dy2);
  return denom < 1e-12 ? 0 : num / denom;
}

export function runMonteCarloSimulation(input: MonteCarloInput): MonteCarloResult {
  if (
    !validateVar(input.demand) ||
    !validateVar(input.price) ||
    !validateVar(input.varCost) ||
    !Number.isFinite(input.fixedCost) ||
    input.fixedCost < 0
  ) {
    return {
      valid: false,
      errorCode: 'INVALID_PARAMETERS',
      deterministicProfitAtMeans: 0,
      meanProfit: 0,
      stdDev: 0,
      standardError: 0,
      ci95Low: 0,
      ci95High: 0,
      probProfitPositive: 0,
      probLoss: 0,
      probAboveThreshold: 0,
      median: 0,
      p5: 0,
      p95: 0,
      minProfit: 0,
      maxProfit: 0,
      histogram: [],
      sensitivity: [],
      sampleTrials: [],
    };
  }

  const rng =
    input.seedMode === 'fixed'
      ? mulberry32(input.seedValue ?? 20261127)
      : () => Math.random();

  const N = input.trials;
  const trials: MonteCarloTrialRow[] = [];
  const demands: number[] = [];
  const prices: number[] = [];
  const varCosts: number[] = [];
  const profits: number[] = [];

  for (let i = 0; i < N; i++) {
    const u1 = Math.max(1e-9, Math.min(1 - 1e-9, rng()));
    const u2 = Math.max(1e-9, Math.min(1 - 1e-9, rng()));
    const u3 = Math.max(1e-9, Math.min(1 - 1e-9, rng()));

    const d = sampleVariable(u1, input.demand);
    const p = sampleVariable(u2, input.price);
    const vc = sampleVariable(u3, input.varCost);
    const profit = d * (p - vc) - input.fixedCost;

    demands.push(d);
    prices.push(p);
    varCosts.push(vc);
    profits.push(profit);

    trials.push({
      trial: i + 1,
      uDemand: u1,
      uPrice: u2,
      uVarCost: u3,
      demand: d,
      price: p,
      varCost: vc,
      profit,
    });
  }

  const deterministicProfitAtMeans =
    expectedMean(input.demand) *
      (expectedMean(input.price) - expectedMean(input.varCost)) -
    input.fixedCost;

  const meanProfit = profits.reduce((a, b) => a + b, 0) / N;
  const variance =
    N > 1
      ? profits.reduce((s, val) => s + (val - meanProfit) ** 2, 0) / (N - 1)
      : 0;
  const stdDev = Math.sqrt(variance);
  const standardError = stdDev / Math.sqrt(N);
  const ci95Low = meanProfit - 1.96 * standardError;
  const ci95High = meanProfit + 1.96 * standardError;

  const positiveCount = profits.filter((v) => v > 0).length;
  const probProfitPositive = positiveCount / N;
  const probLoss = 1 - probProfitPositive;
  const probAboveThreshold =
    profits.filter((v) => v > input.profitThreshold).length / N;

  const sorted = profits.slice().sort((a, b) => a - b);
  const median = percentileInc(sorted, 0.5);
  const p5 = percentileInc(sorted, 0.05);
  const p95 = percentileInc(sorted, 0.95);
  const minProfit = sorted[0];
  const maxProfit = sorted[sorted.length - 1];

  // Build clean 12-bin histogram
  const binCount = 12;
  const span = Math.max(1, maxProfit - minProfit);
  const step = Math.ceil(span / binCount / 500) * 500 || span / binCount;
  const startEdge = Math.floor(minProfit / step) * step;
  const histogram: HistogramBin[] = [];
  for (let b = 0; b < binCount; b++) {
    const bMin = startEdge + b * step;
    const bMax = bMin + step;
    const count = profits.filter((v) =>
      b === binCount - 1 ? v >= bMin : v >= bMin && v < bMax
    ).length;
    histogram.push({
      label: `${Math.round(bMin / 1000)}k`,
      min: bMin,
      max: bMax,
      count,
      isNegative: bMax <= 0,
    });
  }

  const sensitivity: SensitivityFactor[] = (
    [
      { key: 'demand' as const, correlation: pearsonCorr(demands, profits) },
      { key: 'price' as const, correlation: pearsonCorr(prices, profits) },
      { key: 'varCost' as const, correlation: pearsonCorr(varCosts, profits) },
    ] as const
  )
    .map((s) => ({ ...s, absCorrelation: Math.abs(s.correlation) }))
    .sort((a, b) => b.absCorrelation - a.absCorrelation);

  return {
    valid: true,
    deterministicProfitAtMeans,
    meanProfit,
    stdDev,
    standardError,
    ci95Low,
    ci95High,
    probProfitPositive,
    probLoss,
    probAboveThreshold,
    median,
    p5,
    p95,
    minProfit,
    maxProfit,
    histogram,
    sensitivity,
    sampleTrials: trials,
  };
}

import Decimal from 'decimal.js';
import {
  buildTreeFromMatrix,
  type DecisionTreeAnalysis,
  type DecisionTreeNode,
  evaluateDecisionTree,
  type PayoffMatrixInput,
} from './decisionTreeSolver';
import { type ChkRuleResult, type ChkSuiteReport } from './chkEngine';

export type StochasticDistributionType = 'normal' | 'triangular' | 'pert' | 'uniform';

export interface MonteCarloBatchConfig {
  id: string;
  nameAr: string;
  nameEn: string;
  trials: number;
  seed: number;
  distribution: StochasticDistributionType;
  /** Payoff & branch cash-flow spread/volatility (%) — e.g., 15 means ±15% (Normal σ = 15%, Triangular/PERT/Uniform half-width = 15%) */
  payoffVolatilityPct: number;
  /** Dirichlet concentration κ for chance-node probabilities (higher = tighter certainty around base P_i) */
  probabilityConcentrationK: number;
  /** Optional study cost volatility (%) around C_study */
  studyCostVolatilityPct: number;
  /** If true, even exact-0 payoffs receive fallback volatility based on problem payoff scale */
  perturbZeroPayoffs?: boolean;
}

export interface MonteCarloAlternativeBatchStats {
  label: string;
  deterministicEmv: number;
  meanEmv: number;
  stdDevEmv: number;
  p5: number;
  p50: number;
  p95: number;
  winRatePct: number;
  probBelowThresholdPct: number;
}

export interface StochasticDriverCorrelation {
  id: string;
  label: string;
  category: 'probability' | 'payoff' | 'studyCost';
  spearmanWithEmvStar: number;
  spearmanWithEvpi: number;
}

export interface MonteCarloBatchScenarioSummary {
  batchId: string;
  nameAr: string;
  nameEn: string;
  distribution: StochasticDistributionType;
  trials: number;
  seed: number;
  payoffVolatilityPct: number;
  probabilityConcentrationK: number;
  studyCostVolatilityPct: number;
  deterministicWinner: string;
  deterministicEmvStar: number;
  deterministicEvpi: number;
  emvStarMean: number;
  emvStarStdDev: number;
  emvStarP5: number;
  emvStarP50: number;
  emvStarP95: number;
  netEmvMean: number;
  netEmvP5: number;
  netEmvP50: number;
  netEmvP95: number;
  probNetEmvBelowThresholdPct: number;
  eppiMean: number;
  evpiMean: number;
  evpiP5: number;
  evpiP50: number;
  evpiP95: number;
  policySwitchRatePct: number;
  invalidEvpiCount: number;
  nonFiniteTrialCount: number;
  alternativeStats: MonteCarloAlternativeBatchStats[];
  topDrivers: StochasticDriverCorrelation[];
  emvStarSamples: number[];
  evpiSamples: number[];
}

export interface MonteCarloBatchRunnerInput {
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  customTree: DecisionTreeNode;
  studyCost: number;
  targetThreshold: number;
  batches: MonteCarloBatchConfig[];
}

export interface MonteCarloBatchRunnerOutput {
  valid: boolean;
  baselineAnalysis: DecisionTreeAnalysis;
  batches: MonteCarloBatchScenarioSummary[];
  chkReport: ChkSuiteReport;
  executionMs: number;
}

export const DEFAULT_MONTE_CARLO_BATCHES: MonteCarloBatchConfig[] = [
  {
    id: 'batch-calm',
    nameAr: 'دفعة 1: استقرار نسبي (تقلب منخفض)',
    nameEn: 'Batch 1: Low Volatility Regime',
    trials: 1000,
    seed: 104729,
    distribution: 'pert',
    payoffVolatilityPct: 10,
    probabilityConcentrationK: 50,
    studyCostVolatilityPct: 5,
    perturbZeroPayoffs: false,
  },
  {
    id: 'batch-moderate',
    nameAr: 'دفعة 2: عدم يقين سوقي متوسط',
    nameEn: 'Batch 2: Moderate Market Uncertainty',
    trials: 1000,
    seed: 204733,
    distribution: 'triangular',
    payoffVolatilityPct: 20,
    probabilityConcentrationK: 18,
    studyCostVolatilityPct: 10,
    perturbZeroPayoffs: false,
  },
  {
    id: 'batch-stress',
    nameAr: 'دفعة 3: صدمة عالية واضطراب احتمالي',
    nameEn: 'Batch 3: High Stress & Regime Shift',
    trials: 1000,
    seed: 304741,
    distribution: 'normal',
    payoffVolatilityPct: 35,
    probabilityConcentrationK: 6,
    studyCostVolatilityPct: 15,
    perturbZeroPayoffs: false,
  },
];

function createMulberry32(seed: number): () => number {
  let a = (Math.floor(seed) || 1) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rand: () => number): number {
  const u1 = Math.max(1e-12, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Marsaglia & Tsang (2000) Gamma(alpha, 1) sampler for Dirichlet simplex draws.
 */
function sampleGamma(alpha: number, rand: () => number): number {
  if (!Number.isFinite(alpha) || alpha <= 0) return 0;
  if (alpha < 1) {
    const u = Math.max(1e-12, rand());
    return sampleGamma(alpha + 1, rand) * Math.pow(u, 1 / alpha);
  }
  const d = alpha - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (let iter = 0; iter < 128; iter++) {
    let x = 0;
    let v = 0;
    do {
      x = sampleStandardNormal(rand);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.max(1e-12, rand());
    if (u < 1 - 0.0331 * x * x * x * x) {
      return d * v;
    }
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) {
      return d * v;
    }
  }
  return alpha;
}

/**
 * Samples a valid probability vector on the simplex (ΣP_i = 1.0, 0 ≤ P_i ≤ 1)
 * around baseProbs with Dirichlet concentration κ.
 */
export function sampleDirichletSimplex(
  baseProbs: number[],
  concentrationK: number,
  rand: () => number
): number[] {
  if (baseProbs.length === 0) return [];
  if (baseProbs.length === 1) return [1];
  if (!Number.isFinite(concentrationK) || concentrationK >= 1e7) {
    return [...baseProbs];
  }

  const safeK = Math.max(0.25, concentrationK);
  const draws = baseProbs.map((p) => {
    const clampedP = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
    if (clampedP <= 0) return 0;
    return sampleGamma(Math.max(1e-4, clampedP * safeK), rand);
  });

  const sum = draws.reduce((acc, v) => acc + v, 0);
  if (!Number.isFinite(sum) || sum <= 1e-12) {
    return [...baseProbs];
  }

  const normalized = draws.map((d) => d / sum);
  // Guarantee exact simplex sum without negative drift
  let partial = 0;
  for (let i = 0; i < normalized.length - 1; i++) {
    normalized[i] = Number(normalized[i].toFixed(6));
    partial += normalized[i];
  }
  normalized[normalized.length - 1] = Math.max(0, Number((1 - partial).toFixed(6)));
  return normalized;
}

/**
 * Samples a scalar value under Normal, Triangular, Beta-PERT, or Uniform uncertainty.
 */
export function sampleStochasticScalar(
  baseValue: number,
  spreadFraction: number,
  distribution: StochasticDistributionType,
  rand: () => number,
  fallbackScale = 0
): number {
  if (!Number.isFinite(baseValue)) return 0;
  if (!Number.isFinite(spreadFraction) || spreadFraction <= 0) return baseValue;

  const anchor = Math.abs(baseValue) > 1e-9 ? Math.abs(baseValue) : fallbackScale;
  if (anchor <= 0) return baseValue;
  const halfWidth = anchor * spreadFraction;

  if (distribution === 'normal') {
    return baseValue + halfWidth * sampleStandardNormal(rand);
  }
  if (distribution === 'uniform') {
    return baseValue - halfWidth + 2 * halfWidth * rand();
  }
  if (distribution === 'triangular') {
    const u = rand();
    // Symmetric triangular on [base - halfWidth, base + halfWidth]
    return u < 0.5
      ? baseValue - halfWidth + halfWidth * Math.sqrt(2 * u)
      : baseValue + halfWidth - halfWidth * Math.sqrt(2 * (1 - u));
  }

  // Symmetric Beta-PERT: Beta(3, 3) mapped to [base - halfWidth, base + halfWidth]
  const g1 = sampleGamma(3, rand);
  const g2 = sampleGamma(3, rand);
  const betaDraw = g1 + g2 > 0 ? g1 / (g1 + g2) : 0.5;
  return baseValue - halfWidth + 2 * halfWidth * betaDraw;
}

function computePercentile(sorted: number[], pct: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.floor((pct / 100) * (sorted.length - 1)))
  );
  return sorted[idx];
}

function computeMeanAndStdDev(values: number[]): { mean: number; stdDev: number } {
  if (values.length === 0) return { mean: 0, stdDev: 0 };
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance =
    values.reduce((s, v) => s + (v - mean) * (v - mean), 0) / values.length;
  return {
    mean: Number(mean.toFixed(2)),
    stdDev: Number(Math.sqrt(Math.max(0, variance)).toFixed(2)),
  };
}

function rankArray(values: number[]): number[] {
  const indexed = values.map((v, i) => ({ v, i }));
  indexed.sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(values.length);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) {
      j++;
    }
    const avgRank = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) {
      ranks[indexed[k].i] = avgRank;
    }
    i = j + 1;
  }
  return ranks;
}

function computeSpearmanCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 3) return 0;
  const rx = rankArray(x);
  const ry = rankArray(y);
  let meanX = 0;
  let meanY = 0;
  for (let i = 0; i < n; i++) {
    meanX += rx[i];
    meanY += ry[i];
  }
  meanX /= n;
  meanY /= n;

  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = rx[i] - meanX;
    const dy = ry[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  if (den <= 1e-12) return 0;
  return Number((num / den).toFixed(3));
}

function cloneAndPerturbTree(
  node: DecisionTreeNode,
  spreadFraction: number,
  distribution: StochasticDistributionType,
  concentrationK: number,
  fallbackScale: number,
  rand: () => number,
  trackedInputs: Map<string, { label: string; category: 'probability' | 'payoff' | 'studyCost'; value: number }>
): DecisionTreeNode {
  const nextCashFlow =
    Math.abs(node.branchCashFlow) > 1e-9 || fallbackScale > 0
      ? sampleStochasticScalar(
          node.branchCashFlow,
          spreadFraction,
          distribution,
          rand,
          fallbackScale
        )
      : node.branchCashFlow;

  const isLeaf = node.type === 'terminal' || node.children.length === 0;
  const nextPayoff =
    isLeaf && (Math.abs(node.payoff) > 1e-9 || fallbackScale > 0)
      ? sampleStochasticScalar(
          node.payoff,
          spreadFraction,
          distribution,
          rand,
          fallbackScale
        )
      : node.payoff;

  if (isLeaf && !trackedInputs.has(`leaf-${node.id}`)) {
    trackedInputs.set(`leaf-${node.id}`, {
      label: node.label,
      category: 'payoff',
      value: nextPayoff,
    });
  }

  let nextChildren = node.children.map((ch) =>
    cloneAndPerturbTree(
      ch,
      spreadFraction,
      distribution,
      concentrationK,
      fallbackScale,
      rand,
      trackedInputs
    )
  );

  if (node.type === 'chance' && nextChildren.length > 0) {
    const baseProbs = nextChildren.map((ch) => ch.probability);
    const sampledProbs = sampleDirichletSimplex(baseProbs, concentrationK, rand);
    nextChildren = nextChildren.map((ch, idx) => {
      const probVal = sampledProbs[idx] ?? ch.probability;
      const key = `prob-${node.id}-${idx}`;
      if (!trackedInputs.has(key)) {
        trackedInputs.set(key, {
          label: `P(${node.label}: ${ch.label})`,
          category: 'probability',
          value: probVal,
        });
      }
      return {
        ...ch,
        probability: probVal,
      };
    });
  }

  return {
    ...node,
    branchCashFlow: nextCashFlow,
    payoff: nextPayoff,
    children: nextChildren,
  };
}

function runSingleBatch(
  input: MonteCarloBatchRunnerInput,
  batch: MonteCarloBatchConfig,
  baselineAnalysis: DecisionTreeAnalysis
): MonteCarloBatchScenarioSummary {
  const safeTrials = Math.max(100, Math.min(10000, Math.round(batch.trials)));
  const rand = createMulberry32(batch.seed);
  const payoffSpread = Math.max(0, batch.payoffVolatilityPct) / 100;
  const studySpread = Math.max(0, batch.studyCostVolatilityPct) / 100;
  const safeStudyBase = Math.max(0, Number.isFinite(input.studyCost) ? input.studyCost : 0);

  // Estimate non-zero payoff scale if user requests zero-payoff perturbation
  let fallbackScale = 0;
  if (batch.perturbZeroPayoffs) {
    const span = Math.abs(
      baselineAnalysis.maxTerminalTotal - baselineAnalysis.minTerminalTotal
    );
    fallbackScale = span > 0 ? span * 0.25 : 10000;
  }

  const rootChildrenLabels = (baselineAnalysis.evaluatedRoot?.children ?? []).map((c) => c.label);
  const deterministicEmvs = (baselineAnalysis.evaluatedRoot?.children ?? []).map(
    (c) => c.totalFromParent
  );
  const altEmvBuckets: number[][] = rootChildrenLabels.map(() => []);
  const altWins = new Array<number>(rootChildrenLabels.length).fill(0);

  const emvStarSamples: number[] = [];
  const netEmvSamples: number[] = [];
  const eppiSamples: number[] = [];
  const evpiSamples: number[] = [];
  const trackedSeries = new Map<
    string,
    { label: string; category: 'probability' | 'payoff' | 'studyCost'; values: number[] }
  >();

  let policySwitchCount = 0;
  let invalidEvpiCount = 0;
  let nonFiniteTrialCount = 0;

  for (let t = 0; t < safeTrials; t++) {
    let trialAnalysis: DecisionTreeAnalysis;
    const trialInputValues = new Map<
      string,
      { label: string; category: 'probability' | 'payoff' | 'studyCost'; value: number }
    >();

    if (input.builderMode === 'matrix') {
      const baseProbs = input.matrix.states.map((s) => s.probability);
      const sampledProbs = sampleDirichletSimplex(
        baseProbs,
        batch.probabilityConcentrationK,
        rand
      );

      sampledProbs.forEach((p, sIdx) => {
        trialInputValues.set(`state-prob-${sIdx}`, {
          label: `P(${input.matrix.states[sIdx]?.name ?? sIdx + 1})`,
          category: 'probability',
          value: p,
        });
      });

      const sampledPayoffs = input.matrix.payoffs.map((row, aIdx) =>
        row.map((val, sIdx) => {
          const sampledVal =
            Math.abs(val) > 1e-9 || fallbackScale > 0
              ? sampleStochasticScalar(
                  val,
                  payoffSpread,
                  batch.distribution,
                  rand,
                  fallbackScale
                )
              : val;
          trialInputValues.set(`payoff-${aIdx}-${sIdx}`, {
            label: `${input.matrix.alternatives[aIdx]?.name ?? aIdx + 1} × ${input.matrix.states[sIdx]?.name ?? sIdx + 1}`,
            category: 'payoff',
            value: sampledVal,
          });
          return sampledVal;
        })
      );

      const sampledAlternatives = input.matrix.alternatives.map((alt) => ({
        ...alt,
        upfrontCost:
          alt.upfrontCost > 0
            ? Math.max(
                0,
                sampleStochasticScalar(
                  alt.upfrontCost,
                  payoffSpread,
                  batch.distribution,
                  rand,
                  0
                )
              )
            : alt.upfrontCost,
      }));

      const trialMatrix: PayoffMatrixInput = {
        decisionLabel: input.matrix.decisionLabel,
        alternatives: sampledAlternatives,
        states: input.matrix.states.map((st, sIdx) => ({
          ...st,
          probability: sampledProbs[sIdx] ?? st.probability,
        })),
        payoffs: sampledPayoffs,
      };

      trialAnalysis = evaluateDecisionTree(buildTreeFromMatrix(trialMatrix));
    } else {
      const perturbedTree = cloneAndPerturbTree(
        input.customTree,
        payoffSpread,
        batch.distribution,
        batch.probabilityConcentrationK,
        fallbackScale,
        rand,
        trialInputValues
      );
      trialAnalysis = evaluateDecisionTree(perturbedTree);
    }

    const trialStudyCost =
      safeStudyBase > 0 && studySpread > 0
        ? Math.max(
            0,
            sampleStochasticScalar(
              safeStudyBase,
              studySpread,
              batch.distribution,
              rand,
              0
            )
          )
        : safeStudyBase;

    if (safeStudyBase > 0 && studySpread > 0) {
      trialInputValues.set('study-cost', {
        label: 'C_study',
        category: 'studyCost',
        value: trialStudyCost,
      });
    }

    if (
      !trialAnalysis.valid ||
      !Number.isFinite(trialAnalysis.emvStar) ||
      !Number.isFinite(trialAnalysis.evpi)
    ) {
      nonFiniteTrialCount++;
      continue;
    }

    if (trialAnalysis.evpi < -1e-6) {
      invalidEvpiCount++;
    }

    const netEmv = trialAnalysis.emvStar - trialStudyCost;
    emvStarSamples.push(Number(trialAnalysis.emvStar.toFixed(2)));
    netEmvSamples.push(Number(netEmv.toFixed(2)));
    eppiSamples.push(Number(trialAnalysis.eppi.toFixed(2)));
    evpiSamples.push(Number(Math.max(0, trialAnalysis.evpi).toFixed(2)));

    if (
      trialAnalysis.bestRootDecisionLabel !== baselineAnalysis.bestRootDecisionLabel
    ) {
      policySwitchCount++;
    }

    let bestTrialIdx = 0;
    let bestTrialVal = -Infinity;
    (trialAnalysis.evaluatedRoot?.children ?? []).forEach((child, idx) => {
      if (idx < altEmvBuckets.length) {
        altEmvBuckets[idx].push(child.totalFromParent);
      }
      if (child.totalFromParent > bestTrialVal) {
        bestTrialVal = child.totalFromParent;
        bestTrialIdx = idx;
      }
    });
    if (bestTrialIdx < altWins.length) {
      altWins[bestTrialIdx]++;
    }

    trialInputValues.forEach((entry, key) => {
      let bucket = trackedSeries.get(key);
      if (!bucket) {
        bucket = { label: entry.label, category: entry.category, values: [] };
        trackedSeries.set(key, bucket);
      }
      bucket.values.push(entry.value);
    });
  }

  const validCount = Math.max(1, emvStarSamples.length);
  const sortedEmvStar = [...emvStarSamples].sort((a, b) => a - b);
  const sortedNetEmv = [...netEmvSamples].sort((a, b) => a - b);
  const sortedEvpi = [...evpiSamples].sort((a, b) => a - b);

  const emvStarStats = computeMeanAndStdDev(emvStarSamples);
  const netEmvStats = computeMeanAndStdDev(netEmvSamples);
  const eppiStats = computeMeanAndStdDev(eppiSamples);
  const evpiStats = computeMeanAndStdDev(evpiSamples);

  const netBelowThresh = netEmvSamples.filter((v) => v < input.targetThreshold).length;

  const alternativeStats: MonteCarloAlternativeBatchStats[] = rootChildrenLabels.map(
    (label, idx) => {
      const vals = altEmvBuckets[idx] ?? [];
      const sorted = [...vals].sort((a, b) => a - b);
      const { mean, stdDev } = computeMeanAndStdDev(vals);
      const belowCount = vals.filter((v) => v < input.targetThreshold).length;
      return {
        label,
        deterministicEmv: Number((deterministicEmvs[idx] ?? 0).toFixed(2)),
        meanEmv: mean,
        stdDevEmv: stdDev,
        p5: Number(computePercentile(sorted, 5).toFixed(2)),
        p50: Number(computePercentile(sorted, 50).toFixed(2)),
        p95: Number(computePercentile(sorted, 95).toFixed(2)),
        winRatePct: Number((((altWins[idx] ?? 0) / validCount) * 100).toFixed(1)),
        probBelowThresholdPct: Number(
          ((belowCount / Math.max(1, vals.length)) * 100).toFixed(1)
        ),
      };
    }
  );

  const topDrivers: StochasticDriverCorrelation[] = [];
  trackedSeries.forEach((entry, id) => {
    if (entry.values.length === emvStarSamples.length) {
      topDrivers.push({
        id,
        label: entry.label,
        category: entry.category,
        spearmanWithEmvStar: computeSpearmanCorrelation(entry.values, emvStarSamples),
        spearmanWithEvpi: computeSpearmanCorrelation(entry.values, evpiSamples),
      });
    }
  });

  topDrivers.sort(
    (a, b) => Math.abs(b.spearmanWithEmvStar) - Math.abs(a.spearmanWithEmvStar)
  );

  return {
    batchId: batch.id,
    nameAr: batch.nameAr,
    nameEn: batch.nameEn,
    distribution: batch.distribution,
    trials: safeTrials,
    seed: batch.seed,
    payoffVolatilityPct: batch.payoffVolatilityPct,
    probabilityConcentrationK: batch.probabilityConcentrationK,
    studyCostVolatilityPct: batch.studyCostVolatilityPct,
    deterministicWinner: baselineAnalysis.bestRootDecisionLabel,
    deterministicEmvStar: Number(baselineAnalysis.emvStar.toFixed(2)),
    deterministicEvpi: Number(baselineAnalysis.evpi.toFixed(2)),
    emvStarMean: emvStarStats.mean,
    emvStarStdDev: emvStarStats.stdDev,
    emvStarP5: Number(computePercentile(sortedEmvStar, 5).toFixed(2)),
    emvStarP50: Number(computePercentile(sortedEmvStar, 50).toFixed(2)),
    emvStarP95: Number(computePercentile(sortedEmvStar, 95).toFixed(2)),
    netEmvMean: netEmvStats.mean,
    netEmvP5: Number(computePercentile(sortedNetEmv, 5).toFixed(2)),
    netEmvP50: Number(computePercentile(sortedNetEmv, 50).toFixed(2)),
    netEmvP95: Number(computePercentile(sortedNetEmv, 95).toFixed(2)),
    probNetEmvBelowThresholdPct: Number(
      ((netBelowThresh / validCount) * 100).toFixed(1)
    ),
    eppiMean: eppiStats.mean,
    evpiMean: evpiStats.mean,
    evpiP5: Number(computePercentile(sortedEvpi, 5).toFixed(2)),
    evpiP50: Number(computePercentile(sortedEvpi, 50).toFixed(2)),
    evpiP95: Number(computePercentile(sortedEvpi, 95).toFixed(2)),
    policySwitchRatePct: Number(((policySwitchCount / validCount) * 100).toFixed(1)),
    invalidEvpiCount,
    nonFiniteTrialCount,
    alternativeStats,
    topDrivers: topDrivers.slice(0, 8),
    emvStarSamples,
    evpiSamples,
  };
}

function buildBatchRunnerChkSuite(
  input: MonteCarloBatchRunnerInput,
  baselineAnalysis: DecisionTreeAnalysis,
  batchSummaries: MonteCarloBatchScenarioSummary[]
): ChkSuiteReport {
  const trialsValid =
    input.batches.length > 0 &&
    input.batches.every(
      (b) => Number.isInteger(b.trials) && b.trials >= 100 && b.trials <= 10000
    );

  const dirichletValid =
    baselineAnalysis.valid &&
    input.batches.every(
      (b) =>
        Number.isFinite(b.probabilityConcentrationK) &&
        b.probabilityConcentrationK > 0
    );

  const volValid = input.batches.every(
    (b) =>
      Number.isFinite(b.payoffVolatilityPct) &&
      b.payoffVolatilityPct >= 0 &&
      b.payoffVolatilityPct <= 200 &&
      Number.isFinite(b.studyCostVolatilityPct) &&
      b.studyCostVolatilityPct >= 0
  );

  const totalNonFinite = batchSummaries.reduce(
    (s, b) => s + b.nonFiniteTrialCount,
    0
  );
  const totalInvalidEvpi = batchSummaries.reduce(
    (s, b) => s + b.invalidEvpiCount,
    0
  );
  const totalSimulatedTrials = batchSummaries.reduce((s, b) => s + b.trials, 0);
  const numericalValid =
    batchSummaries.length > 0 && totalNonFinite === 0 && totalInvalidEvpi === 0;

  const probCheckDecimal =
    input.builderMode === 'matrix'
      ? input.matrix.states
          .reduce((acc, s) => acc.plus(new Decimal(s.probability || 0)), new Decimal(0))
          .toDecimalPlaces(4)
          .toFixed(4)
      : baselineAnalysis.valid
      ? '1.0000'
      : 'ERR';

  const rules: ChkRuleResult[] = [
    {
      id: 'CHK-MC-01',
      standardTag: 'Monte Carlo Batch / Range',
      priority: 'Critical',
      checkType: 'Range',
      titleAr: 'نطاق الدفعات وعدد التجارب (100 ≤ N ≤ 10,000)',
      titleEn: 'Batch Count & Trial Bounds (100 ≤ N ≤ 10,000)',
      detailAr: trialsValid
        ? `اجتياز: تم تشغيل ${input.batches.length} دفعة بإجمالي ${totalSimulatedTrials.toLocaleString('en-US')} محاكاة شجرة كاملة.`
        : 'فشل: يجب ضبط عدد التجارب لكل دفعة بين 100 و 10,000 وتوفر دفعة واحدة على الأقل.',
      detailEn: trialsValid
        ? `Passed: Executed ${input.batches.length} batch(es) totaling ${totalSimulatedTrials.toLocaleString('en-US')} full decision-tree rollbacks.`
        : 'Failed: Each batch requires 100 to 10,000 trials and at least 1 active batch.',
      actionAr: trialsValid
        ? 'لا يلزم أي إجراء.'
        : 'عدّل عدد التجارب في جدول الدفعات ليكون ضمن [100, 10,000].',
      actionEn: trialsValid
        ? 'No action required.'
        : 'Adjust batch trial counts to fall within [100, 10,000].',
      measuredLabelAr: `${input.batches.length} دفعات · ${totalSimulatedTrials.toLocaleString('en-US')} تجربة`,
      measuredLabelEn: `${input.batches.length} batches · ${totalSimulatedTrials.toLocaleString('en-US')} trials`,
      status: trialsValid ? 'pass' : 'fail',
    },
    {
      id: 'CHK-MC-02',
      standardTag: 'Dirichlet Simplex / Math',
      priority: 'Critical',
      checkType: 'Mathematical',
      titleAr: 'اتساق سمبلكس ديريكليه للاحتمالات (κ > 0 و ΣP = 1.0)',
      titleEn: 'Dirichlet Probability Simplex (κ > 0 & ΣP = 1.0)',
      detailAr: dirichletValid
        ? `اجتياز: معامل التركيز κ > 0 ومجموع احتمالات الأساس يساوي ${probCheckDecimal} مما يضمن ΣP_i = 1.0 في كل محاكاة.`
        : 'فشل: تأكد من أن معامل التركيز κ > 0 وأن نموذج الشجرة الأساسي يجتاز قيد مجموع الاحتمالات.',
      detailEn: dirichletValid
        ? `Passed: Concentration κ > 0 and baseline ΣP = ${probCheckDecimal}, preserving ΣP_i = 1.0 on every stochastic draw.`
        : 'Failed: Ensure concentration κ > 0 and baseline tree satisfies probability sum constraints.',
      actionAr: dirichletValid
        ? 'لا يلزم أي إجراء.'
        : 'اضبط معامل التركيز κ ليكون موجباً (> 0) وتأكد من صحة احتمالات الأساس.',
      actionEn: dirichletValid
        ? 'No action required.'
        : 'Set concentration κ > 0 and verify baseline probabilities.',
      measuredLabelAr: `ΣP_base = ${probCheckDecimal}`,
      measuredLabelEn: `ΣP_base = ${probCheckDecimal}`,
      status: dirichletValid ? 'pass' : 'fail',
    },
    {
      id: 'CHK-MC-03',
      standardTag: 'Volatility Bounds / Range',
      priority: 'Critical',
      checkType: 'Range',
      titleAr: 'اللا سلبية لمعاملات تذبذب العوائد والتكاليف',
      titleEn: 'Non-Negative Payoff & Cost Volatility Parameters',
      detailAr: volValid
        ? 'اجتياز: جميع نسب التذبذب للتوزيعات العشوائية موجبة أو صفر ضمن النطاق الآمن [0%, 200%].'
        : 'فشل: تم رصد نسبة تذبذب سالبة أو خارج النطاق [0%, 200%].',
      detailEn: volValid
        ? 'Passed: All stochastic spread percentages are non-negative and within [0%, 200%].'
        : 'Failed: Negative or out-of-range spread percentage detected.',
      actionAr: volValid ? 'لا يلزم أي إجراء.' : 'أدخل قيماً بين 0% و 200%.',
      actionEn: volValid ? 'No action required.' : 'Enter spread percentages between 0% and 200%.',
      measuredLabelAr: volValid ? '0% ≤ σ% ≤ 200%' : 'قيمة مخالفة',
      measuredLabelEn: volValid ? '0% ≤ σ% ≤ 200%' : 'Out of range',
      status: volValid ? 'pass' : 'fail',
    },
    {
      id: 'CHK-MC-04',
      standardTag: 'Stochastic V&V / Completeness',
      priority: 'Critical',
      checkType: 'Mathematical',
      titleAr: 'سلامة مخرجات المحاكاة وقيد EVPI ≥ 0 عبر كافة التجارب',
      titleEn: '100% Finite Rollbacks & EVPI ≥ 0 Invariant Across All Trials',
      detailAr: numericalValid
        ? `اجتياز: جميع التجارب (${totalSimulatedTrials.toLocaleString('en-US')}) أنتجت قيماً رقمية محدودة وحققت شرط EVPI ≥ 0 دون شذوذ.`
        : `فشل: تم رصد ${totalNonFinite} تجربة غير محدودة أو ${totalInvalidEvpi} مخالفة لقيد EVPI ≥ 0.`,
      detailEn: numericalValid
        ? `Passed: 100% of ${totalSimulatedTrials.toLocaleString('en-US')} trials produced finite rollbacks with EVPI ≥ 0.`
        : `Failed: Detected ${totalNonFinite} non-finite trial(s) or ${totalInvalidEvpi} EVPI < 0 violation(s).`,
      actionAr: numericalValid
        ? 'لا يلزم أي إجراء.'
        : 'راجع مدخلات الشجرة الأساسية ومستوى التشتت المحدد.',
      actionEn: numericalValid
        ? 'No action required.'
        : 'Verify baseline decision tree parameters and distribution bounds.',
      measuredLabelAr: `${totalInvalidEvpi} مخالفة EVPI · ${totalNonFinite} NaN`,
      measuredLabelEn: `${totalInvalidEvpi} EVPI err · ${totalNonFinite} NaN`,
      status: numericalValid ? 'pass' : 'fail',
    },
  ];

  const passedCount = rules.filter((r) => r.status === 'pass').length;
  return {
    allPassed: passedCount === rules.length,
    passedCount,
    totalCount: rules.length,
    rules,
  };
}

/**
 * Executes a deterministic multi-batch Monte Carlo sensitivity runner across full decision trees
 * under Dirichlet simplex probability uncertainty and Normal/Triangular/PERT/Uniform payoff distributions.
 */
export function runDecisionTreeMonteCarloBatchRunner(
  input: MonteCarloBatchRunnerInput
): MonteCarloBatchRunnerOutput {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const baselineTree =
    input.builderMode === 'matrix'
      ? buildTreeFromMatrix(input.matrix)
      : input.customTree;
  const baselineAnalysis = evaluateDecisionTree(baselineTree);

  const parametersValid =
    baselineAnalysis.valid &&
    input.batches.length > 0 &&
    input.batches.every(
      (b) =>
        Number.isInteger(b.trials) &&
        b.trials >= 100 &&
        b.trials <= 10000 &&
        Number.isFinite(b.probabilityConcentrationK) &&
        b.probabilityConcentrationK > 0 &&
        Number.isFinite(b.payoffVolatilityPct) &&
        b.payoffVolatilityPct >= 0 &&
        b.payoffVolatilityPct <= 200 &&
        Number.isFinite(b.studyCostVolatilityPct) &&
        b.studyCostVolatilityPct >= 0
    );

  const batches = parametersValid
    ? input.batches.map((b) => runSingleBatch(input, b, baselineAnalysis))
    : [];

  const chkReport = buildBatchRunnerChkSuite(input, baselineAnalysis, batches);
  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    valid: parametersValid && chkReport.allPassed,
    baselineAnalysis,
    batches,
    chkReport,
    executionMs: Number(Math.max(0.1, endTime - startTime).toFixed(1)),
  };
}

export function buildMonteCarloBatchCsv(
  output: MonteCarloBatchRunnerOutput,
  currency: string,
  isAr: boolean
): string {
  const lines: string[] = [];
  lines.push(
    [
      isAr ? 'الدفعة' : 'Batch',
      isAr ? 'التوزيع' : 'Distribution',
      isAr ? 'عدد التجارب' : 'Trials',
      isAr ? 'البذرة Seed' : 'Seed',
      isAr ? 'تذبذب العوائد %' : 'Payoff Volatility %',
      isAr ? 'تركيز الاحتمالات κ' : 'Dirichlet κ',
      isAr ? `متوسط EMV* (${currency})` : `Mean EMV* (${currency})`,
      isAr ? 'P5 (EMV*)' : 'P5 (EMV*)',
      isAr ? 'P50 (EMV*)' : 'P50 (EMV*)',
      isAr ? 'P95 (EMV*)' : 'P95 (EMV*)',
      isAr ? `متوسط Net EMV (${currency})` : `Mean Net EMV (${currency})`,
      isAr ? `متوسط EVPI (${currency})` : `Mean EVPI (${currency})`,
      isAr ? 'P95 (EVPI)' : 'P95 (EVPI)',
      isAr ? 'معدل انقلاب القرار %' : 'Policy Switch Rate %',
    ].join(',')
  );

  for (const b of output.batches) {
    lines.push(
      [
        `"${(isAr ? b.nameAr : b.nameEn).replace(/"/g, '""')}"`,
        b.distribution,
        b.trials,
        b.seed,
        b.payoffVolatilityPct,
        b.probabilityConcentrationK,
        b.emvStarMean,
        b.emvStarP5,
        b.emvStarP50,
        b.emvStarP95,
        b.netEmvMean,
        b.evpiMean,
        b.evpiP95,
        b.policySwitchRatePct,
      ].join(',')
    );
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

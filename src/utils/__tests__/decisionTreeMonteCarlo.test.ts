import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMonteCarloBatchCsv,
  DEFAULT_MONTE_CARLO_BATCHES,
  runDecisionTreeMonteCarloBatchRunner,
  sampleDirichletSimplex,
  sampleStochasticScalar,
} from '../decisionTreeMonteCarlo';
import {
  DEFAULT_MATRIX_EN,
  SEQUENTIAL_TREE_PRESET_EN,
} from '../decisionTreeSolver';

function createTestRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Decision Tree Monte Carlo Stochastic Batch Runner', () => {
  it('Dirichlet simplex preserves ΣP_i = 1.0 and 0 ≤ P_i ≤ 1 across 250 random draws', () => {
    const rng = createTestRng(9911);
    const base = [0.25, 0.45, 0.3];

    for (let i = 0; i < 250; i++) {
      const drawn = sampleDirichletSimplex(base, 8, rng);
      assert.equal(drawn.length, 3);
      const sum = drawn.reduce((s, v) => s + v, 0);
      assert.ok(Math.abs(sum - 1) <= 1e-5, `Sum drifted to ${sum}`);
      drawn.forEach((p) => {
        assert.ok(p >= 0 && p <= 1, `Probability out of bounds: ${p}`);
      });
    }
  });

  it('Bounded payoff distributions (Triangular, PERT, Uniform) stay strictly within [base - halfWidth, base + halfWidth]', () => {
    const base = 100000;
    const spread = 0.2; // ±20% -> [80,000, 120,000]
    for (const dist of ['triangular', 'pert', 'uniform'] as const) {
      const rng = createTestRng(551);
      for (let i = 0; i < 200; i++) {
        const val = sampleStochasticScalar(base, spread, dist, rng);
        assert.ok(val >= 80000 - 1e-6 && val <= 120000 + 1e-6, `${dist} out of bounds: ${val}`);
      }
    }
  });

  it('Zero-volatility batch with infinite κ converges identically to deterministic EMV*, EVPI, and 100% win rate', () => {
    const res = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'matrix',
      matrix: DEFAULT_MATRIX_EN,
      customTree: SEQUENTIAL_TREE_PRESET_EN,
      studyCost: 15000,
      targetThreshold: 0,
      batches: [
        {
          id: 'det-check',
          nameAr: 'تحقق حتمي',
          nameEn: 'Deterministic Check',
          trials: 200,
          seed: 777,
          distribution: 'pert',
          payoffVolatilityPct: 0,
          probabilityConcentrationK: 1e9,
          studyCostVolatilityPct: 0,
        },
      ],
    });

    assert.equal(res.valid, true);
    assert.equal(res.chkReport.allPassed, true);
    assert.equal(res.batches.length, 1);

    const b = res.batches[0];
    assert.equal(b.emvStarMean, Number(res.baselineAnalysis.emvStar.toFixed(2)));
    assert.equal(b.evpiMean, Number(res.baselineAnalysis.evpi.toFixed(2)));
    assert.equal(b.policySwitchRatePct, 0);
    assert.equal(b.netEmvMean, Number((res.baselineAnalysis.emvStar - 15000).toFixed(2)));
  });

  it('Runs multi-batch matrix sensitivity suite deterministically, computes Spearman drivers, and passes CHK-MC-01..04', () => {
    const runA = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'matrix',
      matrix: DEFAULT_MATRIX_EN,
      customTree: SEQUENTIAL_TREE_PRESET_EN,
      studyCost: 10000,
      targetThreshold: 0,
      batches: DEFAULT_MONTE_CARLO_BATCHES,
    });

    const runB = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'matrix',
      matrix: DEFAULT_MATRIX_EN,
      customTree: SEQUENTIAL_TREE_PRESET_EN,
      studyCost: 10000,
      targetThreshold: 0,
      batches: DEFAULT_MONTE_CARLO_BATCHES,
    });

    assert.equal(runA.valid, true);
    assert.equal(runA.chkReport.allPassed, true);
    assert.equal(runA.batches.length, 3);
    // Reproducibility check under identical seeds
    assert.deepEqual(runA.batches[1].emvStarSamples, runB.batches[1].emvStarSamples);
    // Stress batch (batch 2) must show strictly higher EMV* dispersion than calm batch (batch 0)
    assert.ok(runA.batches[2].emvStarStdDev > runA.batches[0].emvStarStdDev);
    assert.ok(runA.batches[1].topDrivers.length >= 2);
    assert.equal(runA.batches[2].invalidEvpiCount, 0);

    const csv = buildMonteCarloBatchCsv(runA, 'USD', false);
    assert.match(csv, /Batch 1: Low Volatility Regime/);
    assert.match(csv, /Policy Switch Rate %/);
  });

  it('Supports multi-stage recursive custom decision trees under stochastic uncertainty', () => {
    const res = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'tree',
      matrix: DEFAULT_MATRIX_EN,
      customTree: SEQUENTIAL_TREE_PRESET_EN,
      studyCost: 5000,
      targetThreshold: 0,
      batches: [
        {
          ...DEFAULT_MONTE_CARLO_BATCHES[1],
          trials: 300,
        },
      ],
    });

    assert.equal(res.valid, true);
    assert.equal(res.chkReport.allPassed, true);
    assert.equal(res.batches[0].nonFiniteTrialCount, 0);
    assert.equal(res.batches[0].invalidEvpiCount, 0);
    assert.ok(res.batches[0].alternativeStats.length >= 2);
  });

  it('Halts and flags CHK-MC failures on invalid trials or non-positive concentration κ', () => {
    const res = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'matrix',
      matrix: DEFAULT_MATRIX_EN,
      customTree: SEQUENTIAL_TREE_PRESET_EN,
      studyCost: 0,
      targetThreshold: 0,
      batches: [
        {
          ...DEFAULT_MONTE_CARLO_BATCHES[0],
          trials: 20, // invalid (< 100)
          probabilityConcentrationK: 0, // invalid (<= 0)
          payoffVolatilityPct: -5, // invalid (< 0)
        },
      ],
    });

    assert.equal(res.valid, false);
    assert.equal(res.chkReport.allPassed, false);
    const failedIds = res.chkReport.rules
      .filter((r) => r.status === 'fail')
      .map((r) => r.id);
    assert.ok(failedIds.includes('CHK-MC-01'));
    assert.ok(failedIds.includes('CHK-MC-02'));
    assert.ok(failedIds.includes('CHK-MC-03'));
  });
});

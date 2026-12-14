import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTreeFromMatrix,
  computeAlternativeRiskAndUtilityMetrics,
  computeMatrixProbabilitySensitivity,
  evaluateDecisionTree,
  SEQUENTIAL_TREE_PRESET_EN,
  type PayoffMatrixInput,
} from '../decisionTreeSolver';
import { runDecisionTreeChkMiddleware } from '../decisionTreeChk';
import {
  DEFAULT_MONTE_CARLO_BATCHES,
  runDecisionTreeMonteCarloBatchRunner,
} from '../decisionTreeMonteCarlo';
import {
  buildAuditedDecisionTreePdf,
  exportAuditedDecisionTreePdfBytes,
  sanitizePdfText,
} from '../decisionTreePdfAuditExport';

const SAMPLE_MATRIX_EN: PayoffMatrixInput = {
  decisionLabel: 'Strategic Plant Capacity Expansion',
  alternatives: [
    { name: 'Expand Plant', upfrontCost: 0 },
    { name: 'New Production Line', upfrontCost: 0 },
    { name: 'Status Quo', upfrontCost: 0 },
  ],
  states: [
    { name: 'Strong Boom', probability: 0.3 },
    { name: 'Moderate Growth', probability: 0.5 },
    { name: 'Recession', probability: 0.2 },
  ],
  payoffs: [
    [500000, 200000, -100000],
    [400000, 300000, 0],
    [300000, 250000, 50000],
  ],
};

describe('Decision Tree Audited PDF Verification Report (jsPDF)', () => {
  it('generates a valid multi-section %PDF- document with KPIs, CHK-01..07, Payoff Matrix, Risk, Sensitivity, and Monte Carlo Batch sections', () => {
    const studyCost = 50000;
    const tree = buildTreeFromMatrix(SAMPLE_MATRIX_EN);
    const analysis = evaluateDecisionTree(tree);
    assert.equal(analysis.valid, true);

    const chkMiddleware = runDecisionTreeChkMiddleware(
      {
        nodeLabel: SAMPLE_MATRIX_EN.decisionLabel,
        probabilities: SAMPLE_MATRIX_EN.states.map((s) => s.probability),
        stateLabels: SAMPLE_MATRIX_EN.states.map((s) => s.name),
        alternativesCount: SAMPLE_MATRIX_EN.alternatives.length,
        statesCount: SAMPLE_MATRIX_EN.states.length,
        payoffs: SAMPLE_MATRIX_EN.payoffs,
        currencies: ['USD'],
        studyCost,
        upfrontCosts: SAMPLE_MATRIX_EN.alternatives.map((a) => a.upfrontCost),
        calculationsReady: analysis.valid,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
      },
      { lang: 'en', stopOnFirstCritical: false }
    );
    assert.equal(chkMiddleware.criticalPassed, true);

    const riskSummary = computeAlternativeRiskAndUtilityMetrics(analysis, 100000);
    const sensitivityPoints = computeMatrixProbabilitySensitivity(SAMPLE_MATRIX_EN, 10, 0);
    const mcBatchResult = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'matrix',
      matrix: SAMPLE_MATRIX_EN,
      customTree: tree,
      studyCost,
      targetThreshold: 150000,
      batches: DEFAULT_MONTE_CARLO_BATCHES.map((b) => ({ ...b, trials: 150 })),
    });
    assert.equal(mcBatchResult.valid, true);

    const built = buildAuditedDecisionTreePdf({
      lang: 'en',
      builderMode: 'matrix',
      matrix: SAMPLE_MATRIX_EN,
      tree,
      analysis,
      chkMiddleware,
      alternativeRiskMetrics: riskSummary.alternatives,
      sensitivityPoints,
      monteCarloBatchResult: mcBatchResult,
      studyCost,
      currency: 'USD',
    });

    assert.ok(built.bytes.byteLength > 3000);
    const header = new TextDecoder().decode(built.bytes.slice(0, 5));
    assert.equal(header, '%PDF-');
    assert.ok(built.pageCount >= 1);
    assert.ok(built.sectionsIncluded.includes('Executive_KPIs'));
    assert.ok(built.sectionsIncluded.includes('CHK_Verification_Audit'));
    assert.ok(built.sectionsIncluded.includes('Payoff_Matrix'));
    assert.ok(built.sectionsIncluded.includes('Risk_And_Efficiency'));
    assert.ok(built.sectionsIncluded.includes('Sensitivity_Sweep'));
    assert.ok(built.sectionsIncluded.includes('Monte_Carlo_Batch_Audit'));
    assert.match(built.filename, /^MuhkamWare_DecisionTree_Audited_Report_\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  it('produces an audited HALT diagnostics PDF when CHK-01 fails and supports sequential multi-stage trees', () => {
    const brokenMatrix: PayoffMatrixInput = {
      ...SAMPLE_MATRIX_EN,
      states: [
        { name: 'Strong Boom', probability: 0.6 },
        { name: 'Moderate Growth', probability: 0.6 },
        { name: 'Recession', probability: 0.2 },
      ],
    };
    const brokenTree = buildTreeFromMatrix(brokenMatrix);
    const brokenAnalysis = evaluateDecisionTree(brokenTree);
    assert.equal(brokenAnalysis.valid, false);

    const chkHalt = runDecisionTreeChkMiddleware(
      {
        nodeLabel: brokenMatrix.decisionLabel,
        probabilities: brokenMatrix.states.map((s) => s.probability),
        stateLabels: brokenMatrix.states.map((s) => s.name),
        alternativesCount: brokenMatrix.alternatives.length,
        statesCount: brokenMatrix.states.length,
        payoffs: brokenMatrix.payoffs,
        currencies: ['USD'],
        studyCost: 0,
        upfrontCosts: [0, 0, 0],
        calculationsReady: false,
        emvStar: 0,
        eppi: 0,
        evpi: 0,
      },
      { lang: 'en', stopOnFirstCritical: false }
    );
    assert.equal(chkHalt.criticalPassed, false);

    const haltBytes = exportAuditedDecisionTreePdfBytes({
      lang: 'en',
      builderMode: 'matrix',
      matrix: brokenMatrix,
      tree: brokenTree,
      analysis: brokenAnalysis,
      chkMiddleware: chkHalt,
      studyCost: 0,
      currency: 'USD',
    });
    assert.equal(new TextDecoder().decode(haltBytes.slice(0, 5)), '%PDF-');

    const seqAnalysis = evaluateDecisionTree(SEQUENTIAL_TREE_PRESET_EN);
    const seqChk = runDecisionTreeChkMiddleware(
      {
        nodeLabel: SEQUENTIAL_TREE_PRESET_EN.label,
        probabilities: [0.6, 0.4],
        alternativesCount: SEQUENTIAL_TREE_PRESET_EN.children.length,
        statesCount: 2,
        payoffs: [[100000, 20000]],
        allowAsymmetricRows: true,
        currencies: ['USD'],
        studyCost: 0,
        upfrontCosts: [],
        calculationsReady: seqAnalysis.valid,
        emvStar: seqAnalysis.emvStar,
        eppi: seqAnalysis.eppi,
        evpi: seqAnalysis.evpi,
      },
      { lang: 'en', stopOnFirstCritical: false }
    );
    const seqBuilt = buildAuditedDecisionTreePdf({
      lang: 'en',
      builderMode: 'tree',
      matrix: SAMPLE_MATRIX_EN,
      tree: SEQUENTIAL_TREE_PRESET_EN,
      analysis: seqAnalysis,
      chkMiddleware: seqChk,
      studyCost: 0,
      currency: 'USD',
    });
    assert.ok(seqBuilt.sectionsIncluded.includes('Tree_Rollback'));
  });

  it('sanitizes Arabic labels safely for Helvetica WinAnsi PDF rendering without mojibake', () => {
    assert.equal(sanitizePdfText('Expand Plant', 'Alt 1'), 'Expand Plant');
    assert.equal(sanitizePdfText('توسيع المصنع', 'Alternative 1'), 'Alternative 1');
    assert.equal(sanitizePdfText('خيار A (50%)', 'Alternative 1'), 'A (50%)');
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  buildTreeFromMatrix,
  computeAlternativeRiskAndUtilityMetrics,
  computeMatrixProbabilitySensitivity,
  evaluateDecisionTree,
  SEQUENTIAL_TREE_PRESET_EN,
  SUPPLIER_MATRIX_EN,
  type PayoffMatrixInput,
} from '../decisionTreeSolver';
import { runDecisionTreeChkMiddleware } from '../decisionTreeChk';
import {
  buildAuditedDecisionTreeSheetJsWorkbook,
  exportAuditedDecisionTreeSheetJsBytes,
} from '../decisionTreeSheetJsExport';

const TEST_CASE_1_MATRIX: PayoffMatrixInput = {
  decisionLabel: 'Strategic Plant Investment',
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

describe('Decision Tree SheetJS Audited Workbook Export', () => {
  it('generates a valid 5-sheet EN .xlsx workbook with live formulas and CHK-01..07 audit rows', () => {
    const studyCost = 50000;
    const tree = buildTreeFromMatrix(TEST_CASE_1_MATRIX);
    const analysis = evaluateDecisionTree(tree);
    assert.equal(analysis.valid, true);
    assert.equal(analysis.emvStar, 270000);
    assert.equal(analysis.eppi, 310000);
    assert.equal(analysis.evpi, 40000);

    const chkMiddleware = runDecisionTreeChkMiddleware(
      {
        nodeLabel: TEST_CASE_1_MATRIX.decisionLabel,
        probabilities: TEST_CASE_1_MATRIX.states.map((s) => s.probability),
        stateLabels: TEST_CASE_1_MATRIX.states.map((s) => s.name),
        alternativesCount: TEST_CASE_1_MATRIX.alternatives.length,
        statesCount: TEST_CASE_1_MATRIX.states.length,
        payoffs: TEST_CASE_1_MATRIX.payoffs,
        currencies: ['USD'],
        studyCost,
        upfrontCosts: TEST_CASE_1_MATRIX.alternatives.map((a) => a.upfrontCost),
        calculationsReady: analysis.valid,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
      },
      { lang: 'en', stopOnFirstCritical: false }
    );
    assert.equal(chkMiddleware.criticalPassed, true);

    const riskSummary = computeAlternativeRiskAndUtilityMetrics(analysis, 100000);
    const sensitivityPoints = computeMatrixProbabilitySensitivity(TEST_CASE_1_MATRIX, 0);

    const bytes = exportAuditedDecisionTreeSheetJsBytes({
      lang: 'en',
      builderMode: 'matrix',
      matrix: TEST_CASE_1_MATRIX,
      tree,
      analysis,
      chkMiddleware,
      alternativeRiskMetrics: riskSummary.alternatives,
      sensitivityPoints,
      studyCost,
      currency: 'USD',
    });

    assert.ok(bytes.byteLength > 2000, 'Expected non-trivial XLSX binary size');

    // Round-trip parse using SheetJS
    const wb = XLSX.read(bytes, { type: 'array', cellFormula: true });
    assert.deepEqual(wb.SheetNames, [
      'Executive_Summary',
      'Payoff_Matrix',
      'CHK_Verification',
      'Tree_Rollback',
      'Sensitivity_Sweep',
    ]);

    const wsSummary = wb.Sheets.Executive_Summary;
    assert.equal(wsSummary.B4.v, 'PASS');
    assert.ok(String(wsSummary.B4.f).includes('CHK_Verification'));
    assert.equal(wsSummary.B5.v, 'New Production Line');
    assert.equal(wsSummary.B6.v, 270000);
    assert.ok(String(wsSummary.B6.f).includes('Payoff_Matrix'));
    assert.equal(wsSummary.B7.v, 50000);
    assert.equal(wsSummary.B8.v, 220000);
    assert.equal(wsSummary.B8.f, 'B6-B7');
    assert.equal(wsSummary.B9.v, 310000);
    assert.ok(String(wsSummary.B9.f).startsWith('SUMPRODUCT('));
    assert.equal(wsSummary.B10.v, 40000);
    assert.equal(wsSummary.B10.f, 'B9-B6');

    const wsPayoff = wb.Sheets.Payoff_Matrix;
    assert.equal(wsPayoff.F4.f, 'SUM(C4:E4)');
    assert.equal(wsPayoff.F5.v, 230000);
    assert.equal(wsPayoff.F6.v, 270000);
    assert.equal(wsPayoff.F7.v, 225000);
    assert.ok(String(wsPayoff.F6.f).startsWith('SUMPRODUCT(C6:E6'));
    assert.equal(wsPayoff.F8.f, 'MAX(F5:F7)');

    const wsChk = wb.Sheets.CHK_Verification;
    const chkRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wsChk, {
      header: 1,
    }) as unknown as unknown[][];
    const codes = chkRows
      .slice(3, 10)
      .map((row) => String(row[0] ?? ''));
    assert.deepEqual(codes, [
      'CHK-01',
      'CHK-02',
      'CHK-03',
      'CHK-04',
      'CHK-05',
      'CHK-06',
      'CHK-07',
    ]);
    assert.equal(wsChk.B12.f, 'COUNTIF(E4:E10,"PASS")');
    assert.equal(wsChk.B12.v, 7);
    assert.equal(wsChk.D12.f, 'COUNTIFS(D4:D10,"Critical",E4:E10,"FAIL")');
    assert.equal(wsChk.D12.v, 0);
  });

  it('accounts for upfront costs in Payoff_Matrix per-state EPPI MAX formulas', () => {
    const tree = buildTreeFromMatrix(SUPPLIER_MATRIX_EN);
    const analysis = evaluateDecisionTree(tree);
    assert.equal(analysis.valid, true);

    const chkMiddleware = runDecisionTreeChkMiddleware(
      {
        nodeLabel: SUPPLIER_MATRIX_EN.decisionLabel,
        probabilities: SUPPLIER_MATRIX_EN.states.map((s) => s.probability),
        stateLabels: SUPPLIER_MATRIX_EN.states.map((s) => s.name),
        alternativesCount: SUPPLIER_MATRIX_EN.alternatives.length,
        statesCount: SUPPLIER_MATRIX_EN.states.length,
        payoffs: SUPPLIER_MATRIX_EN.payoffs,
        currencies: ['USD'],
        studyCost: 0,
        upfrontCosts: SUPPLIER_MATRIX_EN.alternatives.map((a) => a.upfrontCost),
        calculationsReady: analysis.valid,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
      },
      { lang: 'en', stopOnFirstCritical: false }
    );

    const bytes = exportAuditedDecisionTreeSheetJsBytes({
      lang: 'en',
      builderMode: 'matrix',
      matrix: SUPPLIER_MATRIX_EN,
      tree,
      analysis,
      chkMiddleware,
      studyCost: 0,
      currency: 'USD',
    });

    const wb = XLSX.read(bytes, { type: 'array', cellFormula: true });
    const wsPayoff = wb.Sheets.Payoff_Matrix;
    assert.equal(wsPayoff.C8.f, 'MAX(C5-B5,C6-B6,C7-B7)');
    assert.equal(wsPayoff.C8.v, 395000);
    assert.equal(wb.Sheets.Executive_Summary.B9.v, analysis.eppi);
  });

  it('exports localized Arabic RTL sheet names and HALT audit diagnostics when CHK-01 fails', () => {
    const invalidMatrix: PayoffMatrixInput = {
      ...TEST_CASE_1_MATRIX,
      decisionLabel: 'قرار غير متوازن الاحتمالات',
      states: [
        { name: 'رواج قوي', probability: 0.4 },
        { name: 'رواج معتدل', probability: 0.2 },
        { name: 'ركود', probability: 0.2 },
      ],
    };

    const tree = buildTreeFromMatrix(invalidMatrix);
    const analysis = evaluateDecisionTree(tree);
    assert.equal(analysis.valid, false);

    const chkMiddleware = runDecisionTreeChkMiddleware(
      {
        nodeLabel: invalidMatrix.decisionLabel,
        probabilities: invalidMatrix.states.map((s) => s.probability),
        stateLabels: invalidMatrix.states.map((s) => s.name),
        alternativesCount: invalidMatrix.alternatives.length,
        statesCount: invalidMatrix.states.length,
        payoffs: invalidMatrix.payoffs,
        currencies: ['SAR'],
        studyCost: 10000,
        upfrontCosts: [0, 0, 0],
        calculationsReady: false,
        emvStar: 0,
        eppi: 0,
        evpi: 0,
      },
      { lang: 'ar', stopOnFirstCritical: false }
    );
    assert.equal(chkMiddleware.criticalPassed, false);

    const inMemWb = buildAuditedDecisionTreeSheetJsWorkbook({
      lang: 'ar',
      builderMode: 'matrix',
      matrix: invalidMatrix,
      tree,
      analysis,
      chkMiddleware,
      studyCost: 10000,
      currency: 'SAR',
    });

    const arSummary = inMemWb.Sheets['الملخص_التنفيذي'] as XLSX.WorkSheet & {
      '!views'?: Array<{ rightToLeft: boolean }>;
    };
    assert.equal(arSummary['!views']?.[0]?.rightToLeft, true);

    const bytes = exportAuditedDecisionTreeSheetJsBytes({
      lang: 'ar',
      builderMode: 'matrix',
      matrix: invalidMatrix,
      tree,
      analysis,
      chkMiddleware,
      studyCost: 10000,
      currency: 'SAR',
    });

    const parsed = XLSX.read(bytes, { type: 'array', cellFormula: true });
    assert.deepEqual(parsed.SheetNames, [
      'الملخص_التنفيذي',
      'مصفوفة_العوائد',
      'ورقة_الفحص_CHK',
      'تفكيك_الشجرة',
      'حساسية_الاحتمال',
    ]);

    assert.equal(parsed.Sheets['الملخص_التنفيذي'].B4.v, 'HALT');
    const chkSheet = parsed.Sheets['ورقة_الفحص_CHK'];
    assert.equal(chkSheet.A4.v, 'CHK-01');
    assert.equal(chkSheet.E4.v, 'FAIL');
    assert.equal(chkSheet.D12.v, 1);
  });

  it('exports multi-stage custom decision trees with complete Tree_Rollback hierarchy', () => {
    const analysis = evaluateDecisionTree(SEQUENTIAL_TREE_PRESET_EN);
    assert.equal(analysis.valid, true);

    const chkMiddleware = runDecisionTreeChkMiddleware(
      {
        nodeLabel: SEQUENTIAL_TREE_PRESET_EN.label,
        probabilities: [0.65, 0.35],
        stateLabels: ['Favorable Study', 'Unfavorable Study'],
        alternativesCount: SEQUENTIAL_TREE_PRESET_EN.children.length,
        statesCount: 2,
        payoffs: [
          [450000, 120000],
          [380000, 95000],
        ],
        currencies: ['USD'],
        studyCost: 20000,
        calculationsReady: analysis.valid,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
      },
      { lang: 'en', stopOnFirstCritical: false }
    );

    const bytes = exportAuditedDecisionTreeSheetJsBytes({
      lang: 'en',
      builderMode: 'tree',
      matrix: TEST_CASE_1_MATRIX,
      tree: SEQUENTIAL_TREE_PRESET_EN,
      analysis,
      chkMiddleware,
      studyCost: 20000,
      currency: 'USD',
    });

    const wb = XLSX.read(bytes, { type: 'array', cellFormula: true });
    const rollbackRows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets.Tree_Rollback, {
      header: 1,
    });
    assert.ok(rollbackRows.length > 6, 'Expected multi-stage rollback rows in Tree_Rollback');
    assert.equal(wb.Sheets.Executive_Summary.B6.v, analysis.emvStar);
    assert.equal(wb.Sheets.Executive_Summary.B8.f, 'B6-B7');
  });
});

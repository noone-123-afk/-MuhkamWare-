import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import {
  buildTreeFromMatrix,
  computeMatrixProbabilitySensitivity,
  computeRegretOpportunityLoss,
  computeUncertaintyCriteria,
  DEFAULT_MATRIX_EN,
  evaluateDecisionTree,
  PHARMA_EXPANSION_MATRIX_EN,
  SUPPLIER_MATRIX_EN,
  type PayoffMatrixInput,
} from '../decisionTreeSolver';
import {
  buildDecisionTreeWorkbook,
  DECISION_TREE_EXCEL_FILENAME,
  DECISION_TREE_EXCEL_SHEETS,
} from '../decisionTreeExcel';
import {
  BREAK_EVEN_EXCEL_FILENAME,
  BREAK_EVEN_EXCEL_SHEETS,
  buildBreakEvenWorkbook,
  buildDecisionTreeAdvancedWorkbook,
  buildPayoffTableAnalyzerWorkbook,
  buildQueuingMM1Workbook,
  DECISION_TREE_ADVANCED_EXCEL_FILENAME,
  PAYOFF_ANALYZER_EXCEL_FILENAME,
  PAYOFF_ANALYZER_SHEETS,
  QUEUING_MM1_EXCEL_FILENAME,
  QUEUING_MM1_EXCEL_SHEETS,
} from '../unit1ExcelHub';
import { solveProductMix } from '../productMixSolver';
import { solveMM1 } from '../queueingSolver';

describe('Unit 1 Decision Tree Regret Matrix & MuhkamWare_Decision_Tree_Model.xlsx', () => {
  it('computes Opportunity Loss / Regret Matrix, Minimax Regret, and proves Min(EOL) === EVPI', () => {
    const regret = computeRegretOpportunityLoss(DEFAULT_MATRIX_EN);
    assert.equal(regret.valid, true);
    assert.equal(regret.stateLabels.length, 2);
    assert.equal(regret.rows.length, 3);

    // High Demand (0.6): Max=500k -> Regrets: [0, 200k, 350k]
    // Low Demand (0.4): Max=100k -> Regrets: [300k, 50k, 0]
    assert.deepEqual(regret.rows[0].regrets, [0, 300000]); // Expand EOL = 0.4 * 300k = 120k
    assert.deepEqual(regret.rows[1].regrets, [200000, 50000]); // Outsource EOL = 0.6*200k + 0.4*50k = 140k
    assert.deepEqual(regret.rows[2].regrets, [350000, 0]); // Status Quo EOL = 0.6*350k = 210k

    assert.equal(regret.rows[0].eol, 120000);
    assert.equal(regret.rows[1].eol, 140000);
    assert.equal(regret.rows[2].eol, 210000);

    // Expand has Min EOL = 120,000 == EVPI
    assert.equal(regret.minEol, 120000);
    assert.equal(regret.evpi, 120000);
    assert.equal(regret.evpiParityDiff, 0);
    assert.equal(regret.rows[0].isMinEol, true);

    // Minimax Regret picks Outsource (maxRegret = 200k < 300k < 350k)
    assert.equal(regret.minimaxRegret, 200000);
    assert.equal(regret.rows[1].isMinimaxRegret, true);
  });

  it('proves Min(EOL) === EVPI when alternatives have upfront costs', () => {
    const regret = computeRegretOpportunityLoss(SUPPLIER_MATRIX_EN);
    assert.equal(regret.valid, true);
    assert.ok(regret.evpiParityDiff <= 1e-4);
    assert.equal(regret.minEol, regret.evpi);
  });

  it('computes Uncertainty Criteria (Maximax, Maximin, Laplace, Hurwicz) & EMV/EVPI for Pharma Case Study', () => {
    const uncert = computeUncertaintyCriteria(PHARMA_EXPANSION_MATRIX_EN, 0.6);
    assert.equal(uncert.valid, true);
    assert.equal(uncert.maximax.altIndex, 0);
    assert.equal(uncert.maximax.value, 700000);
    assert.equal(uncert.maximin.altIndex, 2);
    assert.equal(uncert.maximin.value, 150000);
    assert.equal(uncert.laplace.altIndex, 1);
    assert.equal(uncert.laplace.value, 260000);
    assert.equal(uncert.hurwicz.altIndex, 0);
    assert.equal(uncert.hurwicz.value, 308000);

    const regret = computeRegretOpportunityLoss(PHARMA_EXPANSION_MATRIX_EN);
    assert.equal(regret.valid, true);
    assert.equal(regret.emvStar, 353500);
    assert.equal(regret.eppi, 450000);
    assert.equal(regret.evpi, 96500);
    assert.equal(regret.minEol, 96500);
  });

  it('exports MuhkamWare_Decision_Tree_Model.xlsx with exact 4 audited partially protected sheets', async () => {
    assert.equal(DECISION_TREE_EXCEL_FILENAME, 'MuhkamWare_Decision_Tree_Model.xlsx');
    assert.deepEqual(
      [...DECISION_TREE_EXCEL_SHEETS],
      ['Inputs', 'Calculations', 'Sensitivity Analysis', 'CHK']
    );

    const tree = buildTreeFromMatrix(DEFAULT_MATRIX_EN);
    const analysis = evaluateDecisionTree(tree);
    assert.equal(analysis.valid, true);
    const sensitivityPoints = computeMatrixProbabilitySensitivity(DEFAULT_MATRIX_EN, 20, 0);

    const bytes = await buildDecisionTreeWorkbook({
      lang: 'ar',
      builderMode: 'matrix',
      matrix: DEFAULT_MATRIX_EN,
      tree,
      analysis,
      sensitivityPoints,
      sensitivityTargetLabel: DEFAULT_MATRIX_EN.states[0].name,
      currency: 'SAR',
      studyCost: 25000,
    });

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(bytes.buffer as ArrayBuffer);

    // Exact 4 sheets
    assert.deepEqual(
      wb.worksheets.map((ws) => ws.name),
      ['Inputs', 'Calculations', 'Sensitivity Analysis', 'CHK']
    );

    const wsInputs = wb.getWorksheet('Inputs')!;
    const wsCalc = wb.getWorksheet('Calculations')!;
    const wsSens = wb.getWorksheet('Sensitivity Analysis')!;
    const wsChk = wb.getWorksheet('CHK')!;

    // Partial Sheet Protection active on all 4 sheets
    for (const ws of [wsInputs, wsCalc, wsSens, wsChk]) {
      assert.equal(Boolean((ws as unknown as { sheetProtection?: { sheet?: boolean } }).sheetProtection?.sheet), true);
    }

    // Blue input cells unlocked on Inputs
    assert.equal(wsInputs.getCell('C5').protection?.locked, false);
    assert.equal(wsInputs.getCell('C6').protection?.locked, false);
    assert.equal(wsInputs.getCell('B10').protection?.locked, false); // studyCost

    // Formula cells locked by default in OOXML & contain native Excel formulas
    assert.notEqual(wsInputs.getCell('E5').protection?.locked, false);
    assert.ok(String((wsInputs.getCell('E5').value as { formula?: string })?.formula).includes('SUM(C5:D5)'));

    const calcEmvFormula = String((wsCalc.getCell('C4').value as { formula?: string })?.formula);
    assert.ok(calcEmvFormula.includes('SUMPRODUCT('));

    // Sensitivity Analysis has -10% and +10% live shift formula rows
    const sensMinus10Formula = String((wsSens.getCell('B6').value as { formula?: string })?.formula);
    const sensPlus10Formula = String((wsSens.getCell('B10').value as { formula?: string })?.formula);
    assert.ok(sensMinus10Formula.includes('-0.1'));
    assert.ok(sensPlus10Formula.includes('0.1'));

    // CHK Sheet verifies SUM=1, ISNUMBER, and EVPI/EOL Parity -> PASS
    assert.equal(wsChk.getCell('A4').value, 'CHK-01');
    assert.equal(wsChk.getCell('A6').value, 'CHK-03');
    const chk03Formula = String((wsChk.getCell('D6').value as { formula?: string })?.formula);
    assert.ok(chk03Formula.includes('ISNUMBER('));
    assert.equal((wsChk.getCell('D4').value as { result?: string })?.result, 'PASS');
    assert.equal((wsChk.getCell('D6').value as { result?: string })?.result, 'PASS');
    assert.equal((wsChk.getCell('D7').value as { result?: string })?.result, 'PASS');
    assert.equal((wsChk.getCell('D9').value as { result?: string })?.result, 'PASS');
  });

  it('flags FAIL in CHK-01 and CHK-GATE when matrix probabilities do not sum to 100%', async () => {
    const brokenMatrix: PayoffMatrixInput = {
      ...DEFAULT_MATRIX_EN,
      states: [
        { name: 'High Demand', probability: 0.7 },
        { name: 'Low Demand', probability: 0.5 },
      ],
    };
    const tree = buildTreeFromMatrix(brokenMatrix);
    const analysis = evaluateDecisionTree(tree);
    assert.equal(analysis.valid, false);

    const bytes = await buildDecisionTreeWorkbook({
      lang: 'en',
      builderMode: 'matrix',
      matrix: brokenMatrix,
      tree,
      analysis,
      sensitivityPoints: [],
      currency: 'USD',
      studyCost: 0,
    });

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(bytes.buffer as ArrayBuffer);
    const wsChk = wb.getWorksheet('CHK')!;
    assert.equal((wsChk.getCell('D4').value as { result?: string })?.result, 'FAIL');
    assert.equal((wsChk.getCell('D9').value as { result?: string })?.result, 'FAIL');
  });

  it('exports Payoff_Table_Analyzer.xlsx with Maximax/Maximin/Laplace/Hurwicz & Sensitivity & CHK PASS', async () => {
    assert.equal(PAYOFF_ANALYZER_EXCEL_FILENAME, 'Payoff_Table_Analyzer.xlsx');
    assert.equal(DECISION_TREE_ADVANCED_EXCEL_FILENAME, 'Decision_Tree_Advanced.xlsx');

    const bytes = await buildPayoffTableAnalyzerWorkbook({
      lang: 'en',
      matrix: PHARMA_EXPANSION_MATRIX_EN,
      hurwiczAlpha: 0.6,
      currency: 'USD',
      studyCost: 40000,
    });

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(bytes.buffer as ArrayBuffer);
    assert.deepEqual(
      wb.worksheets.map((w) => w.name),
      [...PAYOFF_ANALYZER_SHEETS]
    );

    const wsInputs = wb.getWorksheet('Inputs')!;
    const wsUncert = wb.getWorksheet('Uncertainty_Decision')!;
    const wsSens = wb.getWorksheet('Sensitivity')!;
    const wsChk = wb.getWorksheet('CHK')!;

    for (const ws of [wsInputs, wsUncert, wsSens, wsChk]) {
      assert.equal(Boolean((ws as unknown as { sheetProtection?: { sheet?: boolean } }).sheetProtection?.sheet), true);
    }

    assert.equal(wsInputs.getCell('C5').protection?.locked, false);
    assert.equal(wsInputs.getCell('B10').protection?.locked, false); // Hurwicz alpha
    assert.ok(String((wsUncert.getCell('E4').value as { formula?: string })?.formula).includes('MAX('));
    assert.ok(String((wsUncert.getCell('F4').value as { formula?: string })?.formula).includes('MIN('));
    assert.ok(String((wsUncert.getCell('G4').value as { formula?: string })?.formula).includes('AVERAGE('));
    assert.ok(String((wsUncert.getCell('I4').value as { formula?: string })?.formula).includes('SUMPRODUCT('));
    assert.ok(String((wsSens.getCell('B4').value as { formula?: string })?.formula).includes('-0.3'));
    assert.equal((wsChk.getCell('D9').value as { result?: string })?.result, 'PASS');

    // Also ensure Decision_Tree_Advanced.xlsx builds cleanly on Pharma matrix
    const pharmaTree = buildTreeFromMatrix(PHARMA_EXPANSION_MATRIX_EN);
    const pharmaAnalysis = evaluateDecisionTree(pharmaTree);
    const advBytes = await buildDecisionTreeAdvancedWorkbook({
      lang: 'ar',
      builderMode: 'matrix',
      matrix: PHARMA_EXPANSION_MATRIX_EN,
      tree: pharmaTree,
      analysis: pharmaAnalysis,
      sensitivityPoints: computeMatrixProbabilitySensitivity(PHARMA_EXPANSION_MATRIX_EN, 20, 0),
      currency: 'SAR',
      studyCost: 40000,
    });
    const wbAdv = new ExcelJS.Workbook();
    await wbAdv.xlsx.load(advBytes.buffer as ArrayBuffer);
    assert.equal(wbAdv.worksheets.length, 4);
  });

  it('exports MuhkamWare_BreakEven_Model.xlsx with live CVP formulas, Chart Data, and CHK PASS/FAIL gates', async () => {
    assert.equal(BREAK_EVEN_EXCEL_FILENAME, 'MuhkamWare_BreakEven_Model.xlsx');

    const okBytes = await buildBreakEvenWorkbook({
      lang: 'ar',
      input: {
        fixedCosts: 24000,
        variableCostPerUnit: 18,
        sellingPricePerUnit: 30,
        expectedUnits: 2800,
        targetProfit: 12000,
      },
      currency: 'JOD',
    });

    const wbOk = new ExcelJS.Workbook();
    await wbOk.xlsx.load(okBytes.buffer as ArrayBuffer);
    assert.deepEqual(
      wbOk.worksheets.map((w) => w.name),
      [...BREAK_EVEN_EXCEL_SHEETS]
    );

    const wsMain = wbOk.getWorksheet('Break-Even Analysis')!;
    const wsChart = wbOk.getWorksheet('Chart Data')!;
    const wsChk = wbOk.getWorksheet('CHK')!;

    for (const ws of [wsMain, wsChart, wsChk]) {
      assert.equal(Boolean((ws as unknown as { sheetProtection?: { sheet?: boolean } }).sheetProtection?.sheet), true);
    }

    assert.equal(wsMain.getCell('B5').protection?.locked, false);
    assert.equal(wsMain.getCell('B7').protection?.locked, false);
    assert.notEqual(wsMain.getCell('B14').protection?.locked, false);
    assert.equal((wsMain.getCell('B12').value as { formula?: string })?.formula, 'B7-B6');
    assert.equal((wsMain.getCell('B14').value as { result?: number })?.result, 2000);
    assert.equal((wsMain.getCell('B16').value as { result?: number })?.result, 60000);
    assert.ok(String((wsChart.getCell('D4').value as { formula?: string })?.formula).includes('$B$7'));
    assert.equal((wsChk.getCell('D9').value as { result?: string })?.result, 'PASS');

    // Negative contribution margin P <= VC must trigger FAIL in CHK-BE-02 and CHK-GATE
    const failBytes = await buildBreakEvenWorkbook({
      lang: 'en',
      input: {
        fixedCosts: 24000,
        variableCostPerUnit: 35,
        sellingPricePerUnit: 30,
        expectedUnits: 2800,
        targetProfit: 12000,
      },
      currency: 'USD',
    });
    const wbFail = new ExcelJS.Workbook();
    await wbFail.xlsx.load(failBytes.buffer as ArrayBuffer);
    const wsChkFail = wbFail.getWorksheet('CHK')!;
    assert.equal((wsChkFail.getCell('D5').value as { result?: string })?.result, 'FAIL');
    assert.equal((wsChkFail.getCell('D9').value as { result?: string })?.result, 'FAIL');
  });

  it('solves Unit 1 2x2 Linear Programming preset (X1*=40, X2*=20, Z*=2200) and M/M/1 + instability guard', () => {
    const lp = solveProductMix({
      products: [
        { name: 'P1', profit: 40, minQty: 0, maxQty: 1_000_000 },
        { name: 'P2', profit: 30, minQty: 0, maxQty: 1_000_000 },
      ],
      resources: [
        { name: 'Raw Materials', available: 100 },
        { name: 'Labor Hours', available: 80 },
      ],
      usage: [
        [2, 1],
        [1, 2],
      ],
      mode: 'continuous',
    });
    assert.equal(lp.feasible, true);
    assert.deepEqual(lp.quantities, [40, 20]);
    assert.equal(lp.totalProfit, 2200);

    const qOk = solveMM1({ lambda: 10, mu: 12 });
    assert.equal(qOk.valid, true);
    assert.equal(qOk.stable, true);
    assert.ok(Math.abs(qOk.rho - 10 / 12) < 1e-6);
    assert.ok(Math.abs(qOk.L - 5) < 1e-6);
    assert.ok(Math.abs(qOk.W_hours - 0.5) < 1e-6);
    assert.ok(Math.abs(qOk.Lq - 100 / 24) < 1e-6);

    const qCollapse = solveMM1({ lambda: 12, mu: 10 });
    assert.equal(qCollapse.valid, true);
    assert.equal(qCollapse.stable, false);
  });

  it('exports MuhkamWare_Queuing_Model.xlsx with live M/M/1 formulas, Sensitivity_Analysis, and CHK gate', async () => {
    assert.equal(QUEUING_MM1_EXCEL_FILENAME, 'MuhkamWare_Queuing_Model.xlsx');

    const okBytes = await buildQueuingMM1Workbook({
      lang: 'ar',
      input: { lambda: 10, mu: 12 },
    });
    const wbOk = new ExcelJS.Workbook();
    await wbOk.xlsx.load(okBytes.buffer as ArrayBuffer);
    assert.deepEqual(
      wbOk.worksheets.map((w) => w.name),
      [...QUEUING_MM1_EXCEL_SHEETS]
    );

    const ws1 = wbOk.getWorksheet('M_M_1_Calculator')!;
    const ws2 = wbOk.getWorksheet('Sensitivity_Analysis')!;
    const wsChk = wbOk.getWorksheet('CHK')!;

    for (const ws of [ws1, ws2, wsChk]) {
      assert.equal(Boolean((ws as unknown as { sheetProtection?: { sheet?: boolean } }).sheetProtection?.sheet), true);
    }

    assert.equal(ws1.getCell('B3').protection?.locked, false);
    assert.equal(ws1.getCell('B4').protection?.locked, false);
    assert.notEqual(ws1.getCell('B6').protection?.locked, false);
    assert.equal((ws1.getCell('B6').value as { formula?: string })?.formula, 'IF(B4>0,B3/B4,0)');
    assert.ok(String((ws1.getCell('B7').value as { formula?: string })?.formula).includes('B3/(B4-B3)'));
    assert.ok(String((ws2.getCell('B4').value as { formula?: string })?.formula).includes('M_M_1_Calculator!$B$3/A4'));
    assert.equal((wsChk.getCell('D9').value as { result?: string })?.result, 'PASS');

    // Unstable system (λ >= μ) must trigger FAIL in CHK-Q-02 and CHK-GATE
    const failBytes = await buildQueuingMM1Workbook({
      lang: 'en',
      input: { lambda: 14, mu: 12 },
    });
    const wbFail = new ExcelJS.Workbook();
    await wbFail.xlsx.load(failBytes.buffer as ArrayBuffer);
    const wsChkFail = wbFail.getWorksheet('CHK')!;
    assert.equal((wsChkFail.getCell('D5').value as { result?: string })?.result, 'FAIL');
    assert.equal((wsChkFail.getCell('D9').value as { result?: string })?.result, 'FAIL');
  });
});


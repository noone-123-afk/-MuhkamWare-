import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import {
  computeRegretOpportunityLoss,
  type DecisionTreeAnalysis,
  type DecisionTreeNode,
  type EvaluatedNode,
  type PayoffMatrixInput,
  type ProbabilitySensitivityPoint,
} from './decisionTreeSolver';

export interface DecisionTreeWorkbookOptions {
  lang: AppLang;
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  tree: DecisionTreeNode;
  analysis: DecisionTreeAnalysis;
  sensitivityPoints: ProbabilitySensitivityPoint[];
  sensitivityTargetLabel?: string;
  currency?: string;
  studyCost?: number;
}

export const DECISION_TREE_EXCEL_FILENAME = 'MuhkamWare_Decision_Tree_Model.xlsx';

export const DECISION_TREE_EXCEL_SHEETS = [
  'Inputs',
  'Calculations',
  'Sensitivity Analysis',
  'CHK',
] as const;

const NAVY = '122D4A';
const NAVY_SUB = '25466B';
const GOLD_BG = 'FFF3CD';
const INPUT_BG = 'EEF4FB'; // Soft sky blue editable assumption fill
const INPUT_FG = '0B5394'; // Classic financial-model blue input font
const FORMULA_FG = '122D4A';
const HEADER_BG = 'F4F2EC';
const BORDER_HEX = 'D5D0C5';
const GOOD_BG = 'E6F4EA';
const GOOD_FG = '137333';
const BAD_BG = 'FCE8E6';
const BAD_FG = 'C5221F';
const SUBTLE_BG = 'FAF9F6';

const thinBorder = {
  top: { style: 'thin' as const, color: { argb: BORDER_HEX } },
  left: { style: 'thin' as const, color: { argb: BORDER_HEX } },
  bottom: { style: 'thin' as const, color: { argb: BORDER_HEX } },
  right: { style: 'thin' as const, color: { argb: BORDER_HEX } },
};

function quoteSheet(name: string): string {
  return /[^A-Za-z0-9_]/.test(name) ? `'${name}'` : name;
}

function colLetter(colIdx1Based: number): string {
  let n = colIdx1Based;
  let str = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    str = String.fromCharCode(65 + rem) + str;
    n = Math.floor((n - 1) / 26);
  }
  return str;
}

interface FlatTreeRow {
  depth: number;
  node: EvaluatedNode;
  parentLabel: string;
  isOptimalPath: boolean;
}

function flattenEvaluatedTree(
  node: EvaluatedNode,
  depth: number,
  parentLabel: string,
  isOptimalPath: boolean,
  out: FlatTreeRow[]
) {
  out.push({ depth, node, parentLabel, isOptimalPath });
  for (const ch of node.children) {
    const childOptimal =
      isOptimalPath && (node.type !== 'decision' || node.optimalChildId === ch.id);
    flattenEvaluatedTree(ch, depth + 1, node.label, childOptimal, out);
  }
}

export async function buildDecisionTreeWorkbook(
  opts: DecisionTreeWorkbookOptions
): Promise<Uint8Array> {
  const {
    lang,
    builderMode,
    matrix,
    analysis,
    sensitivityPoints,
    sensitivityTargetLabel,
  } = opts;
  const isAr = lang === 'ar';
  const currencyLabel = opts.currency || (isAr ? 'SAR' : 'USD');
  const studyCost = Math.max(0, Number.isFinite(opts.studyCost) ? Number(opts.studyCost) : 0);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'MuhkamWare (مُحْكَمْوِير)';
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  const fontName = isAr ? 'Tahoma' : 'Calibri';
  const makeSheet = (title: string) => {
    const ws = wb.addWorksheet(title, {
      views: [{ rightToLeft: isAr }],
    });
    ws.properties.defaultRowHeight = 22;
    return ws;
  };

  const numS = matrix.states.length;
  const numA = matrix.alternatives.length;
  const lastStateCol = colLetter(2 + numS);
  const qInputs = quoteSheet('Inputs');
  const qCalc = quoteSheet('Calculations');
  const qSens = quoteSheet('Sensitivity Analysis');
  const qChk = quoteSheet('CHK');

  const probSum = matrix.states.reduce((s, st) => s + st.probability, 0);
  const regretAnalysis = computeRegretOpportunityLoss(matrix);

  // =========================================================
  // SHEET 1: Inputs (Unlocked Blue Assumption Cells)
  // =========================================================
  const wsInputs = makeSheet('Inputs');
  wsInputs.columns = [
    { width: 32 },
    { width: 18 },
    ...Array.from({ length: Math.max(2, numS) }, () => ({ width: 20 })),
    { width: 20 },
  ];

  const probSumColIdx = 3 + numS;
  const probSumColL = colLetter(probSumColIdx);

  wsInputs.mergeCells(`A1:${probSumColL}1`);
  wsInputs.getCell('A1').value = isAr
    ? `مُحْكَمْوِير — مدخلات شجرة القرارات وحالات الطبيعة (${currencyLabel}) | ${matrix.decisionLabel}`
    : `MuhkamWare — Decision Tree Model Inputs & Payoff Matrix (${currencyLabel}) | ${matrix.decisionLabel}`;
  wsInputs.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsInputs.getRow(1).height = 32;

  wsInputs.mergeCells(`A2:${probSumColL}2`);
  wsInputs.getCell('A2').value = isAr
    ? 'تعليمات الحماية الجزئية: الخلايا الزرقاء الفاتحة (#EEF4FB) مفتوحة لتعديل الاحتمالات والتكاليف والعوائد؛ جميع أوراق المعادلات محمية بكلمة مرور (MuhkamWare2026).'
    : 'Partial Sheet Protection: Light-blue cells (#EEF4FB) are unlocked for editing probabilities, costs, and payoffs; formula sheets are locked (MuhkamWare2026).';
  wsInputs.getCell('A2').font = { name: fontName, size: 9, italic: true, color: { argb: NAVY_SUB } };
  wsInputs.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBTLE_BG } };
  wsInputs.getRow(2).height = 24;

  // Row 4: Table Headers
  wsInputs.getCell('A4').value = isAr ? 'البديل الاستراتيجي (Alternative)' : 'Decision Alternative';
  wsInputs.getCell('B4').value = isAr ? `التكلفة الأولية (${currencyLabel})` : `Upfront Cost (${currencyLabel})`;
  matrix.states.forEach((st, j) => {
    wsInputs.getCell(4, 3 + j).value = st.name;
  });
  wsInputs.getCell(4, probSumColIdx).value = isAr ? 'فحص المجموع / صافي العائد' : 'Sum Check / Notes';

  for (let col = 1; col <= probSumColIdx; col++) {
    const c = wsInputs.getCell(4, col);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  }

  // Row 5: Probabilities (Unlocked Blue Inputs + Data Validation [0,1])
  wsInputs.getCell('A5').value = isAr ? 'احتمال حالة الطبيعة P(S_j)' : 'State Probability P(S_j)';
  wsInputs.getCell('A5').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A5').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell('A5').border = thinBorder;

  wsInputs.getCell('B5').value = '—';
  wsInputs.getCell('B5').alignment = { horizontal: 'center' };
  wsInputs.getCell('B5').border = thinBorder;

  matrix.states.forEach((st, j) => {
    const c = wsInputs.getCell(5, 3 + j);
    c.value = st.probability;
    c.numFmt = '0.0%';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
    c.protection = { locked: false };
    c.dataValidation = {
      type: 'decimal',
      operator: 'between',
      allowBlank: false,
      showInputMessage: true,
      promptTitle: isAr ? 'احتمال الحالة [0..1]' : 'Probability [0..1]',
      prompt: isAr
        ? 'أدخل احتمالاً بين 0.00 و 1.00 بحيث يساوي المجموع 100%.'
        : 'Enter probability between 0.00 and 1.00 so row sums to 100%.',
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'CHK-02',
      error: isAr
        ? 'الاحتمال يجب أن يكون بين 0 و 1.'
        : 'Probability must be between 0 and 1.',
      formulae: [0, 1],
    };
  });

  const cInputsProbSum = wsInputs.getCell(5, probSumColIdx);
  cInputsProbSum.value = {
    formula: `SUM(C5:${lastStateCol}5)`,
    result: Number(probSum.toFixed(6)),
  };
  cInputsProbSum.numFmt = '0.0%';
  cInputsProbSum.font = {
    name: fontName,
    size: 10,
    bold: true,
    color: { argb: Math.abs(probSum - 1) <= 1e-6 ? GOOD_FG : BAD_FG },
  };
  cInputsProbSum.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: Math.abs(probSum - 1) <= 1e-6 ? GOOD_BG : BAD_BG },
  };
  cInputsProbSum.border = thinBorder;
  cInputsProbSum.alignment = { horizontal: 'center' };
  cInputsProbSum.protection = { locked: true };

  // Rows 6..(6+numA-1): Alternatives & Gross Payoffs
  const altStartRow = 6;
  const altEndRow = altStartRow + numA - 1;

  matrix.alternatives.forEach((alt, i) => {
    const r = altStartRow + i;
    const cAltName = wsInputs.getCell(r, 1);
    cAltName.value = alt.name;
    cAltName.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    cAltName.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cAltName.border = thinBorder;
    cAltName.protection = { locked: false };

    const cCost = wsInputs.getCell(r, 2);
    cCost.value = Math.abs(alt.upfrontCost);
    cCost.numFmt = '#,##0.00';
    cCost.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    cCost.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cCost.border = thinBorder;
    cCost.alignment = { horizontal: 'center' };
    cCost.protection = { locked: false };

    matrix.states.forEach((_, j) => {
      const payoff = matrix.payoffs[i]?.[j] ?? 0;
      const c = wsInputs.getCell(r, 3 + j);
      c.value = payoff;
      c.numFmt = '#,##0.00';
      c.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
      c.protection = { locked: false };
    });

    const cNote = wsInputs.getCell(r, probSumColIdx);
    cNote.value = {
      formula: `=${qCalc}!C${4 + i}`,
      result: Number(
        (
          matrix.states.reduce((acc, st, j) => acc + st.probability * (matrix.payoffs[i]?.[j] ?? 0), 0) -
          Math.abs(alt.upfrontCost)
        ).toFixed(2)
      ),
    };
    cNote.numFmt = '#,##0.00';
    cNote.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_FG } };
    cNote.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cNote.border = thinBorder;
    cNote.alignment = { horizontal: 'center' };
    cNote.protection = { locked: true };
  });

  // Model Parameters Section (Study Cost & Currency)
  const studyCostRow = altEndRow + 2;
  wsInputs.getCell(studyCostRow, 1).value = isAr
    ? `تكلفة دراسة الجدوى / السوق C_study (${currencyLabel})`
    : `Market / Feasibility Study Cost C_study (${currencyLabel})`;
  wsInputs.getCell(studyCostRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(studyCostRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(studyCostRow, 1).border = thinBorder;

  const cStudy = wsInputs.getCell(studyCostRow, 2);
  cStudy.value = studyCost;
  cStudy.numFmt = '#,##0.00';
  cStudy.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
  cStudy.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  cStudy.border = thinBorder;
  cStudy.alignment = { horizontal: 'center' };
  cStudy.protection = { locked: false };

  wsInputs.getCell(studyCostRow + 1, 1).value = isAr ? 'العملة المعتمدة' : 'Currency Unit';
  wsInputs.getCell(studyCostRow + 1, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(studyCostRow + 1, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(studyCostRow + 1, 1).border = thinBorder;
  wsInputs.getCell(studyCostRow + 1, 2).value = currencyLabel;
  wsInputs.getCell(studyCostRow + 1, 2).alignment = { horizontal: 'center' };
  wsInputs.getCell(studyCostRow + 1, 2).border = thinBorder;
  wsInputs.getCell(studyCostRow + 1, 2).protection = { locked: false };

  // Quick Sheet Links inside Inputs
  const navStartRow = studyCostRow + 3;
  wsInputs.getCell(navStartRow, 1).value = isAr ? 'الانتقال السريع بين الأوراق' : 'Workbook Navigation';
  wsInputs.getCell(navStartRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  [
    { sheet: 'Calculations', label: isAr ? '→ ورقة الحسابات (Calculations)' : '→ Calculations' },
    { sheet: 'Sensitivity Analysis', label: isAr ? '→ تحليل الحساسية (Sensitivity)' : '→ Sensitivity Analysis' },
    { sheet: 'CHK', label: isAr ? '→ ورقة الفحص (CHK)' : '→ CHK Audit' },
  ].forEach((lnk, idx) => {
    const c = wsInputs.getCell(navStartRow, 2 + idx);
    c.value = { formula: `HYPERLINK("#${quoteSheet(lnk.sheet)}!A1","${lnk.label}")`, result: lnk.label };
    c.font = { name: fontName, size: 9, bold: true, underline: true, color: { argb: NAVY_SUB } };
  });

  // =========================================================
  // SHEET 2: Calculations (Protected Native Excel Formulas)
  // =========================================================
  const wsCalc = makeSheet('Calculations');
  wsCalc.columns = [
    { width: 32 },
    { width: 18 },
    { width: 20 },
    { width: 20 },
    { width: 18 },
    { width: 18 },
    { width: 22 },
  ];

  wsCalc.mergeCells('A1:G1');
  wsCalc.getCell('A1').value = isAr
    ? `الحسابات الهندسية التلقائية: EMV*، EPPI، EVPI، ومصفوفة ندامة الفرصة الضائعة (EOL)`
    : `Automated Engineering Calculations: EMV*, EPPI, EVPI & Opportunity Loss Matrix (EOL)`;
  wsCalc.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsCalc.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsCalc.getRow(1).height = 32;

  // Section A: EMV & Risk Table (Rows 3..3+numA)
  wsCalc.mergeCells('A2:G2');
  wsCalc.getCell('A2').value = isAr
    ? '1) تقييم البدائل: القيمة النقدية المتوقعة (EMV) ومقاييس التشتت والمخاطرة'
    : '1) Alternative Evaluation: Expected Monetary Value (EMV) & Dispersion Risk Metrics';
  wsCalc.getCell('A2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY_SUB } };

  [
    isAr ? 'البديل الاستراتيجي' : 'Alternative',
    isAr ? 'التكلفة الأولية' : 'Upfront Cost',
    isAr ? 'القيمة المتوقعة (EMV)' : 'EMV',
    isAr ? 'التباين (σ²)' : 'Variance (σ²)',
    isAr ? 'الانحراف (σ)' : 'Std. Dev (σ)',
    isAr ? 'معامل الاختلاف CV%' : 'CV (%)',
    isAr ? 'الرتبة / الحالة' : 'Decision Status',
  ].forEach((h, idx) => {
    const c = wsCalc.getCell(3, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  const calcAltStart = 4;
  const calcAltEnd = calcAltStart + numA - 1;
  const altEmvs: number[] = [];

  matrix.alternatives.forEach((alt, i) => {
    const inRow = altStartRow + i;
    const r = calcAltStart + i;

    let grossMean = 0;
    let grossSqMean = 0;
    matrix.states.forEach((st, j) => {
      const pVal = matrix.payoffs[i]?.[j] ?? 0;
      grossMean += st.probability * pVal;
      grossSqMean += st.probability * pVal * pVal;
    });
    const emv = grossMean - Math.abs(alt.upfrontCost);
    altEmvs.push(emv);
    const varianceVal = Math.max(0, grossSqMean - grossMean * grossMean);
    const stdDevVal = Math.sqrt(varianceVal);
    const cvRatio = Math.abs(emv) < 1e-6 ? 0 : stdDevVal / Math.abs(emv);

    wsCalc.getCell(r, 1).value = { formula: `${qInputs}!A${inRow}`, result: alt.name };
    wsCalc.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsCalc.getCell(r, 1).border = thinBorder;

    wsCalc.getCell(r, 2).value = { formula: `${qInputs}!B${inRow}`, result: Math.abs(alt.upfrontCost) };
    wsCalc.getCell(r, 2).numFmt = '#,##0.00';
    wsCalc.getCell(r, 2).border = thinBorder;
    wsCalc.getCell(r, 2).alignment = { horizontal: 'center' };

    const cEmv = wsCalc.getCell(r, 3);
    cEmv.value = {
      formula: `SUMPRODUCT(${qInputs}!C${inRow}:${lastStateCol}${inRow},${qInputs}!$C$5:$${lastStateCol}$5)-B${r}`,
      result: Number(emv.toFixed(2)),
    };
    cEmv.numFmt = '#,##0.00';
    cEmv.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_FG } };
    cEmv.border = thinBorder;
    cEmv.alignment = { horizontal: 'center' };

    const cVar = wsCalc.getCell(r, 4);
    cVar.value = {
      formula: `MAX(0,SUMPRODUCT(${qInputs}!C${inRow}:${lastStateCol}${inRow},${qInputs}!C${inRow}:${lastStateCol}${inRow},${qInputs}!$C$5:$${lastStateCol}$5)-(C${r}+B${r})^2)`,
      result: Number(varianceVal.toFixed(2)),
    };
    cVar.numFmt = '#,##0';
    cVar.border = thinBorder;
    cVar.alignment = { horizontal: 'center' };

    const cStd = wsCalc.getCell(r, 5);
    cStd.value = { formula: `SQRT(D${r})`, result: Number(stdDevVal.toFixed(2)) };
    cStd.numFmt = '#,##0.00';
    cStd.border = thinBorder;
    cStd.alignment = { horizontal: 'center' };

    const cCv = wsCalc.getCell(r, 6);
    cCv.value = {
      formula: `IF(ABS(C${r})<0.000001,0,E${r}/ABS(C${r}))`,
      result: Number(cvRatio.toFixed(4)),
    };
    cCv.numFmt = '0.0%';
    cCv.border = thinBorder;
    cCv.alignment = { horizontal: 'center' };

    const isBest = emv === Math.max(...altEmvs);
    const cRank = wsCalc.getCell(r, 7);
    cRank.value = {
      formula: `IF(C${r}=MAX($C$${calcAltStart}:$C$${calcAltEnd}),"${
        isAr ? 'الأمثل (Optimal)' : 'OPTIMAL'
      }","—")`,
      result: isBest ? (isAr ? 'الأمثل (Optimal)' : 'OPTIMAL') : '—',
    };
    cRank.font = {
      name: fontName,
      size: 10,
      bold: isBest,
      color: { argb: isBest ? GOOD_FG : '64748B' },
    };
    cRank.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isBest ? GOOD_BG : 'FFFFFF' },
    };
    cRank.border = thinBorder;
    cRank.alignment = { horizontal: 'center' };
  });

  // Section B: Best Net Payoff per State of Nature (for EPPI & Regret)
  const bestRowHeader = calcAltEnd + 2;
  wsCalc.getCell(bestRowHeader, 1).value = isAr
    ? 'أفضل عائد صافي لكل حالة طبيعة Max_i(Payoff - Cost)'
    : 'Best Net Payoff per State Max_i(Payoff - Cost)';
  wsCalc.getCell(bestRowHeader, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsCalc.getCell(bestRowHeader, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsCalc.getCell(bestRowHeader, 1).border = thinBorder;

  const bestNetValues: number[] = [];
  let matrixEppi = 0;
  matrix.states.forEach((st, j) => {
    const colL = colLetter(3 + j);
    const maxTerms = matrix.alternatives.map((_, i) => {
      const ir = altStartRow + i;
      return `${qInputs}!${colL}${ir}-${qInputs}!$B$${ir}`;
    });
    const bestNet = Math.max(
      ...matrix.alternatives.map((alt, i) => (matrix.payoffs[i]?.[j] ?? 0) - Math.abs(alt.upfrontCost))
    );
    bestNetValues.push(bestNet);
    matrixEppi += st.probability * bestNet;

    const c = wsCalc.getCell(bestRowHeader, 2 + j);
    c.value = {
      formula: `MAX(${maxTerms.join(',')})`,
      result: Number(bestNet.toFixed(2)),
    };
    c.numFmt = '#,##0.00';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOOD_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const lastBestStateCol = colLetter(1 + numS);
  const matrixEmvStar = Math.max(...altEmvs);
  const matrixEvpi = Math.max(0, matrixEppi - matrixEmvStar);
  const netEmvVal = matrixEmvStar - studyCost;

  // Section C: Executive KPIs (EPPI / EMV* / EVPI / Net EMV)
  const kpiStartRow = bestRowHeader + 2;
  const kpiOptDecisionRow = kpiStartRow;
  const kpiEmvStarRow = kpiStartRow + 1;
  const kpiNetEmvRow = kpiStartRow + 2;
  const kpiEppiRow = kpiStartRow + 3;
  const kpiEvpiRow = kpiStartRow + 4;
  const kpiEvpiPctRow = kpiStartRow + 5;

  const isMatrixMode = builderMode === 'matrix';
  const kpiItems: [number, string, string | number | { formula: string; result: string | number }, string, boolean][] = [
    [
      kpiOptDecisionRow,
      isAr ? 'القرار الاستراتيجي الأمثل (EMV*)' : 'Optimal Strategic Decision (EMV*)',
      isMatrixMode
        ? {
            formula: `INDEX(A${calcAltStart}:A${calcAltEnd},MATCH(C${kpiEmvStarRow},C${calcAltStart}:C${calcAltEnd},0))`,
            result: analysis.bestRootDecisionLabel,
          }
        : analysis.bestRootDecisionLabel,
      '@',
      false,
    ],
    [
      kpiEmvStarRow,
      isAr ? `أعلى قيمة نقدية متوقعة (EMV* — ${currencyLabel})` : `Best Expected Monetary Value (EMV* — ${currencyLabel})`,
      isMatrixMode
        ? { formula: `MAX(C${calcAltStart}:C${calcAltEnd})`, result: Number(matrixEmvStar.toFixed(2)) }
        : analysis.emvStar,
      '#,##0.00',
      false,
    ],
    [
      kpiNetEmvRow,
      isAr ? 'صافي القيمة المتوقعة بعد تكلفة الدراسة (Net EMV)' : 'Net EMV After Study Cost (EMV* - C_study)',
      { formula: `C${kpiEmvStarRow}-${qInputs}!B${studyCostRow}`, result: Number(netEmvVal.toFixed(2)) },
      '#,##0.00',
      false,
    ],
    [
      kpiEppiRow,
      isAr ? 'العائد المتوقع مع المعلومات الكاملة (EPPI)' : 'Expected Payoff with Perfect Information (EPPI)',
      isMatrixMode
        ? {
            formula: `SUMPRODUCT(B${bestRowHeader}:${lastBestStateCol}${bestRowHeader},${qInputs}!C5:${lastStateCol}5)`,
            result: Number(matrixEppi.toFixed(2)),
          }
        : analysis.eppi,
      '#,##0.00',
      false,
    ],
    [
      kpiEvpiRow,
      isAr ? 'قيمة المعلومات الكاملة (EVPI = EPPI - EMV*)' : 'Expected Value of Perfect Info (EVPI = EPPI - EMV*)',
      { formula: `MAX(0,C${kpiEppiRow}-C${kpiEmvStarRow})`, result: Number(matrixEvpi.toFixed(2)) },
      '#,##0.00',
      true,
    ],
    [
      kpiEvpiPctRow,
      isAr ? 'نسبة EVPI إلى EMV*' : 'EVPI % of EMV*',
      {
        formula: `IF(ABS(C${kpiEmvStarRow})>0,C${kpiEvpiRow}/ABS(C${kpiEmvStarRow}),0)`,
        result: Math.abs(matrixEmvStar) > 1e-6 ? Number((matrixEvpi / Math.abs(matrixEmvStar)).toFixed(4)) : 0,
      },
      '0.0%',
      false,
    ],
  ];

  kpiItems.forEach(([rowIdx, label, val, fmt, highlight]) => {
    wsCalc.mergeCells(`A${rowIdx}:B${rowIdx}`);
    const lc = wsCalc.getCell(rowIdx, 1);
    lc.value = label;
    lc.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    lc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    lc.border = thinBorder;

    const vc = wsCalc.getCell(rowIdx, 3);
    vc.value = val;
    vc.numFmt = fmt;
    vc.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
    vc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: highlight ? GOLD_BG : 'FFFFFF' } };
    vc.border = thinBorder;
    vc.alignment = { horizontal: 'center' };
  });

  // Section D: Opportunity Loss / Regret Matrix (EOL & Minimax Regret)
  const regretTitleRow = kpiEvpiPctRow + 2;
  wsCalc.mergeCells(`A${regretTitleRow}:G${regretTitleRow}`);
  wsCalc.getCell(regretTitleRow, 1).value = isAr
    ? '2) مصفوفة ندامة الفرصة الضائعة (Opportunity Loss / Regret Matrix) وتطابق Min(EOL) = EVPI'
    : '2) Opportunity Loss / Regret Matrix & Identity Proof (Min EOL = EVPI)';
  wsCalc.getCell(regretTitleRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY_SUB } };

  const regHeaderRow = regretTitleRow + 1;
  const eolColIdx = 2 + numS;
  const maxRegColIdx = 3 + numS;
  const eolColL = colLetter(eolColIdx);
  const maxRegColL = colLetter(maxRegColIdx);

  wsCalc.getCell(regHeaderRow, 1).value = isAr ? 'البديل' : 'Alternative';
  matrix.states.forEach((st, j) => {
    wsCalc.getCell(regHeaderRow, 2 + j).value = isAr ? `ندامة: ${st.name}` : `Regret: ${st.name}`;
  });
  wsCalc.getCell(regHeaderRow, eolColIdx).value = isAr ? 'الندامة المتوقعة (EOL)' : 'Expected Opp. Loss (EOL)';
  wsCalc.getCell(regHeaderRow, maxRegColIdx).value = isAr ? 'أقصى ندامة (Minimax)' : 'Max Regret (Minimax)';

  for (let col = 1; col <= maxRegColIdx; col++) {
    const c = wsCalc.getCell(regHeaderRow, col);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  }

  const regStartRow = regHeaderRow + 1;
  const regEndRow = regStartRow + numA - 1;
  const eolLastStateCol = colLetter(1 + numS);

  matrix.alternatives.forEach((alt, i) => {
    const r = regStartRow + i;
    const inRow = altStartRow + i;
    const rData = regretAnalysis.rows[i];

    wsCalc.getCell(r, 1).value = { formula: `${qInputs}!A${inRow}`, result: alt.name };
    wsCalc.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsCalc.getCell(r, 1).border = thinBorder;

    matrix.states.forEach((_, j) => {
      const stateInCol = colLetter(3 + j);
      const bestStateCol = colLetter(2 + j);
      const c = wsCalc.getCell(r, 2 + j);
      c.value = {
        formula: `MAX(0,${bestStateCol}$${bestRowHeader}-(${qInputs}!${stateInCol}${inRow}-${qInputs}!$B$${inRow}))`,
        result: rData ? rData.regrets[j] : 0,
      };
      c.numFmt = '#,##0.00';
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
    });

    const cEol = wsCalc.getCell(r, eolColIdx);
    cEol.value = {
      formula: `SUMPRODUCT(B${r}:${eolLastStateCol}${r},${qInputs}!$C$5:$${lastStateCol}$5)`,
      result: rData ? rData.eol : 0,
    };
    cEol.numFmt = '#,##0.00';
    cEol.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: rData?.isMinEol ? GOOD_FG : NAVY },
    };
    cEol.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: rData?.isMinEol ? GOOD_BG : 'FFFFFF' },
    };
    cEol.border = thinBorder;
    cEol.alignment = { horizontal: 'center' };

    const cMaxReg = wsCalc.getCell(r, maxRegColIdx);
    cMaxReg.value = {
      formula: `MAX(B${r}:${eolLastStateCol}${r})`,
      result: rData ? rData.maxRegret : 0,
    };
    cMaxReg.numFmt = '#,##0.00';
    cMaxReg.font = {
      name: fontName,
      size: 10,
      bold: Boolean(rData?.isMinimaxRegret),
      color: { argb: rData?.isMinimaxRegret ? NAVY_SUB : '3B4E62' },
    };
    cMaxReg.border = thinBorder;
    cMaxReg.alignment = { horizontal: 'center' };
  });

  // Min(EOL) and EVPI Parity Verification Row inside Calculations
  const parityRow = regEndRow + 1;
  wsCalc.getCell(parityRow, 1).value = isAr
    ? 'أقل ندامة متوقعة (Min EOL = EVPI)'
    : 'Minimum EOL (= EVPI Parity Check)';
  wsCalc.getCell(parityRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsCalc.getCell(parityRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
  wsCalc.getCell(parityRow, 1).border = thinBorder;

  const cMinEol = wsCalc.getCell(parityRow, eolColIdx);
  cMinEol.value = {
    formula: `MIN(${eolColL}${regStartRow}:${eolColL}${regEndRow})`,
    result: regretAnalysis.valid ? regretAnalysis.minEol : Number(matrixEvpi.toFixed(2)),
  };
  cMinEol.numFmt = '#,##0.00';
  cMinEol.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
  cMinEol.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOOD_BG } };
  cMinEol.border = thinBorder;
  cMinEol.alignment = { horizontal: 'center' };

  const cMinimax = wsCalc.getCell(parityRow, maxRegColIdx);
  cMinimax.value = {
    formula: `MIN(${maxRegColL}${regStartRow}:${maxRegColL}${regEndRow})`,
    result: regretAnalysis.valid ? regretAnalysis.minimaxRegret : 0,
  };
  cMinimax.numFmt = '#,##0.00';
  cMinimax.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  cMinimax.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  cMinimax.border = thinBorder;
  cMinimax.alignment = { horizontal: 'center' };

  const parityDiffRow = parityRow + 1;
  wsCalc.getCell(parityDiffRow, 1).value = isAr
    ? 'فرق التطابق الرياضي |Min(EOL) - EVPI|'
    : 'Mathematical Parity |Min(EOL) - EVPI|';
  wsCalc.getCell(parityDiffRow, 1).font = { name: fontName, size: 9, bold: true, color: { argb: NAVY_SUB } };
  wsCalc.getCell(parityDiffRow, 1).border = thinBorder;
  const cParityDiff = wsCalc.getCell(parityDiffRow, eolColIdx);
  cParityDiff.value = {
    formula: `ABS(${eolColL}${parityRow}-C${kpiEvpiRow})`,
    result: regretAnalysis.valid ? regretAnalysis.evpiParityDiff : 0,
  };
  cParityDiff.numFmt = '0.0000';
  cParityDiff.border = thinBorder;
  cParityDiff.alignment = { horizontal: 'center' };

  // Section E: Full Recursive Decision Tree Rollback Table (Backward Induction)
  const treeSectionTitleRow = parityDiffRow + 2;
  wsCalc.mergeCells(`A${treeSectionTitleRow}:G${treeSectionTitleRow}`);
  wsCalc.getCell(treeSectionTitleRow, 1).value = isAr
    ? '3) تفكيك شجرة القرارات وحساب الارتداد العكسي (Backward Induction Tree Rollback)'
    : '3) Decision Tree Structural Rollback Table (Backward Induction)';
  wsCalc.getCell(treeSectionTitleRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY_SUB } };

  const treeHeaderRow = treeSectionTitleRow + 1;
  [
    isAr ? 'المستوى / نوع العقدة' : 'Level / Node Type',
    isAr ? 'العقدة الأب' : 'Parent Node',
    isAr ? 'اسم العقدة / الفرع' : 'Node / Branch Label',
    isAr ? 'الاحتمال' : 'Probability',
    isAr ? 'تدفق الفرع' : 'Branch Cash Flow',
    isAr ? 'القيمة المتوقعة (EV)' : 'Rollback EV',
    isAr ? 'المسار الأمثل؟' : 'Optimal Path?',
  ].forEach((h, idx) => {
    const c = wsCalc.getCell(treeHeaderRow, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const flatRows: FlatTreeRow[] = [];
  if (analysis.evaluatedRoot) {
    flattenEvaluatedTree(analysis.evaluatedRoot, 0, '—', true, flatRows);
  }
  flatRows.forEach((fr, idx) => {
    const r = treeHeaderRow + 1 + idx;
    const typeLabel =
      fr.node.type === 'decision'
        ? isAr
          ? `L${fr.depth} □ قرار`
          : `L${fr.depth} □ Decision`
        : fr.node.type === 'chance'
        ? isAr
          ? `L${fr.depth} ○ فرصة`
          : `L${fr.depth} ○ Chance`
        : isAr
        ? `L${fr.depth} ◁ نهاية`
        : `L${fr.depth} ◁ Terminal`;

    wsCalc.getCell(r, 1).value = typeLabel;
    wsCalc.getCell(r, 1).border = thinBorder;
    wsCalc.getCell(r, 2).value = fr.parentLabel;
    wsCalc.getCell(r, 2).border = thinBorder;
    wsCalc.getCell(r, 3).value = `${'  '.repeat(fr.depth)}${fr.node.label}`;
    wsCalc.getCell(r, 3).font = { name: fontName, size: 10, bold: fr.isOptimalPath, color: { argb: NAVY } };
    wsCalc.getCell(r, 3).border = thinBorder;
    wsCalc.getCell(r, 4).value = fr.depth === 0 ? 1 : fr.node.probability;
    wsCalc.getCell(r, 4).numFmt = '0.0%';
    wsCalc.getCell(r, 4).border = thinBorder;
    wsCalc.getCell(r, 4).alignment = { horizontal: 'center' };
    wsCalc.getCell(r, 5).value = fr.node.branchCashFlow;
    wsCalc.getCell(r, 5).numFmt = '#,##0.00';
    wsCalc.getCell(r, 5).border = thinBorder;
    wsCalc.getCell(r, 5).alignment = { horizontal: 'center' };
    wsCalc.getCell(r, 6).value = fr.node.ev;
    wsCalc.getCell(r, 6).numFmt = '#,##0.00';
    wsCalc.getCell(r, 6).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsCalc.getCell(r, 6).border = thinBorder;
    wsCalc.getCell(r, 6).alignment = { horizontal: 'center' };

    const optC = wsCalc.getCell(r, 7);
    optC.value = fr.isOptimalPath ? (isAr ? 'مسار أمثل' : 'Optimal') : '—';
    optC.font = { name: fontName, size: 9, bold: fr.isOptimalPath, color: { argb: fr.isOptimalPath ? GOOD_FG : '94A3B8' } };
    optC.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fr.isOptimalPath ? GOOD_BG : 'FFFFFF' } };
    optC.border = thinBorder;
    optC.alignment = { horizontal: 'center' };
  });

  // =========================================================
  // SHEET 3: Sensitivity Analysis (-10% / Base / +10% Formula Scenarios + 0..100% Sweep)
  // =========================================================
  const wsSens = makeSheet('Sensitivity Analysis');
  const sensTargetName =
    sensitivityTargetLabel || matrix.states[0]?.name || (isAr ? 'الحالة الأولى' : 'State 1');

  const sensCols = 1 + numS + numA + 4;
  wsSens.columns = [
    { width: 22 },
    ...Array.from({ length: numS }, () => ({ width: 14 })),
    ...Array.from({ length: numA }, () => ({ width: 18 })),
    { width: 18 },
    { width: 26 },
    { width: 16 },
    { width: 16 },
  ];

  const sensLastColL = colLetter(sensCols);
  wsSens.mergeCells(`A1:${sensLastColL}1`);
  wsSens.getCell('A1').value = isAr
    ? `تحليل الحساسية الديناميكي: تأثير تغيّر احتمال "${sensTargetName}" (±10% ونطاق 0%–100%) على EMV والقرار الأمثل`
    : `Dynamic Sensitivity Analysis: Impact of ±10% Shifts in P(${sensTargetName}) & 0%–100% Sweep`;
  wsSens.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsSens.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsSens.getRow(1).height = 32;

  wsSens.mergeCells(`A2:${sensLastColL}2`);
  wsSens.getCell('A2').value = isAr
    ? 'جدول المعادلات الحية (±10% من الاحتمال الأساسي): يعيد حساب احتمال باقي الحالات وقيم EMV لكل بديل آلياً عند تغيير المدخلات.'
    : 'Live Formula Table (±10% Shift from Base Probability): Automatically rescales complementary state probabilities and recalculates all EMVs.';
  wsSens.getCell('A2').font = { name: fontName, size: 9, italic: true, color: { argb: NAVY_SUB } };

  // Dynamic Scenario Table Header Row 4
  wsSens.getCell(4, 1).value = isAr ? 'السيناريو (انزياح الاحتمال)' : 'Shift Scenario (ΔP)';
  matrix.states.forEach((st, j) => {
    wsSens.getCell(4, 2 + j).value = `P(${st.name})`;
  });
  matrix.alternatives.forEach((alt, i) => {
    wsSens.getCell(4, 2 + numS + i).value = `EMV: ${alt.name}`;
  });
  const sensEmvStarColIdx = 2 + numS + numA;
  const sensOptColIdx = sensEmvStarColIdx + 1;
  const sensDeltaColIdx = sensEmvStarColIdx + 2;
  const sensSwitchColIdx = sensEmvStarColIdx + 3;

  wsSens.getCell(4, sensEmvStarColIdx).value = 'EMV*';
  wsSens.getCell(4, sensOptColIdx).value = isAr ? 'القرار الأمثل' : 'Optimal Decision';
  wsSens.getCell(4, sensDeltaColIdx).value = isAr ? 'Δ EMV* عن الأساس' : 'Δ EMV* vs Base';
  wsSens.getCell(4, sensSwitchColIdx).value = isAr ? 'تبدّل القرار؟' : 'Decision Shift?';

  for (let col = 1; col <= sensCols; col++) {
    const c = wsSens.getCell(4, col);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  }

  const shiftScenarios = [
    { delta: -0.2, labelAr: 'انخفاض حاد (-20%)', labelEn: 'Downside (-20%)' },
    { delta: -0.1, labelAr: 'سيناريو متشائم (-10%)', labelEn: 'Pessimistic (-10%)' },
    { delta: -0.05, labelAr: 'انخفاض طفيف (-5%)', labelEn: 'Mild Down (-5%)' },
    { delta: 0, labelAr: 'الأساس (Base 0%)', labelEn: 'Base Case (0%)' },
    { delta: 0.05, labelAr: 'تحسّن طفيف (+5%)', labelEn: 'Mild Up (+5%)' },
    { delta: 0.1, labelAr: 'سيناريو متفائل (+10%)', labelEn: 'Optimistic (+10%)' },
    { delta: 0.2, labelAr: 'ارتفاع قوي (+20%)', labelEn: 'Upside (+20%)' },
  ];

  const baseSensRow = 5 + 3; // index 3 is Base Case (0%) -> row 8
  const sensProbStartL = colLetter(2);
  const sensProbEndL = colLetter(1 + numS);
  const sensAltStartL = colLetter(2 + numS);
  const sensAltEndL = colLetter(1 + numS + numA);
  const sensEmvStarL = colLetter(sensEmvStarColIdx);
  const sensOptL = colLetter(sensOptColIdx);

  const baseP0 = matrix.states[0]?.probability ?? 0.5;
  const otherBaseSum = matrix.states.slice(1).reduce((s, st) => s + Math.max(0, st.probability), 0);

  shiftScenarios.forEach((sc, idx) => {
    const r = 5 + idx;
    const isBase = sc.delta === 0;
    const isTenPct = Math.abs(sc.delta) === 0.1;

    const cLbl = wsSens.getCell(r, 1);
    cLbl.value = isAr ? sc.labelAr : sc.labelEn;
    cLbl.font = { name: fontName, size: 10, bold: isBase || isTenPct, color: { argb: NAVY } };
    cLbl.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isBase ? GOLD_BG : isTenPct ? SUBTLE_BG : 'FFFFFF' },
    };
    cLbl.border = thinBorder;

    const p0Shifted = Math.max(0, Math.min(1, baseP0 + sc.delta));
    const remShifted = 1 - p0Shifted;
    const scenarioProbs = matrix.states.map((st, j) => {
      if (j === 0) return p0Shifted;
      if (otherBaseSum > 1e-9) return (Math.max(0, st.probability) / otherBaseSum) * remShifted;
      return remShifted / Math.max(1, numS - 1);
    });

    // State probabilities in row r (live formulas referencing Inputs row 5)
    matrix.states.forEach((_, j) => {
      const c = wsSens.getCell(r, 2 + j);
      const inStateCol = colLetter(3 + j);
      if (j === 0) {
        c.value = {
          formula: `MAX(0,MIN(1,${qInputs}!$C$5+(${sc.delta})))`,
          result: Number(scenarioProbs[0].toFixed(4)),
        };
      } else if (numS === 2) {
        c.value = {
          formula: `1-B${r}`,
          result: Number(scenarioProbs[j].toFixed(4)),
        };
      } else {
        c.value = {
          formula: `IF(SUM(${qInputs}!$D$5:$${lastStateCol}$5)>0.000001,(${qInputs}!$${inStateCol}$5/SUM(${qInputs}!$D$5:$${lastStateCol}$5))*(1-B${r}),(1-B${r})/${Math.max(1, numS - 1)})`,
          result: Number(scenarioProbs[j].toFixed(4)),
        };
      }
      c.numFmt = '0.0%';
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
    });

    // Alternative EMVs in row r
    const scAltEmvs = matrix.alternatives.map((alt, i) => {
      const gross = matrix.payoffs[i].reduce((s, val, j) => s + val * scenarioProbs[j], 0);
      return Number((gross - Math.abs(alt.upfrontCost)).toFixed(2));
    });

    matrix.alternatives.forEach((_, i) => {
      const inRow = altStartRow + i;
      const c = wsSens.getCell(r, 2 + numS + i);
      c.value = {
        formula: `SUMPRODUCT(${qInputs}!$C$${inRow}:$${lastStateCol}$${inRow},${sensProbStartL}${r}:${sensProbEndL}${r})-${qInputs}!$B$${inRow}`,
        result: scAltEmvs[i],
      };
      c.numFmt = '#,##0.00';
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
    });

    const maxScEmv = Math.max(...scAltEmvs);
    const bestScIdx = scAltEmvs.indexOf(maxScEmv);
    const bestScName = matrix.alternatives[bestScIdx]?.name ?? analysis.bestRootDecisionLabel;

    const cEmvS = wsSens.getCell(r, sensEmvStarColIdx);
    cEmvS.value = {
      formula: `MAX(${sensAltStartL}${r}:${sensAltEndL}${r})`,
      result: maxScEmv,
    };
    cEmvS.numFmt = '#,##0.00';
    cEmvS.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
    cEmvS.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isBase ? GOLD_BG : 'FFFFFF' } };
    cEmvS.border = thinBorder;
    cEmvS.alignment = { horizontal: 'center' };

    const cOptS = wsSens.getCell(r, sensOptColIdx);
    cOptS.value = {
      formula: `INDEX(${qInputs}!$A$${altStartRow}:$A$${altEndRow},MATCH(${sensEmvStarL}${r},${sensAltStartL}${r}:${sensAltEndL}${r},0))`,
      result: bestScName,
    };
    cOptS.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cOptS.border = thinBorder;

    const deltaVsBase = Number((maxScEmv - matrixEmvStar).toFixed(2));
    const cDelta = wsSens.getCell(r, sensDeltaColIdx);
    cDelta.value = {
      formula: `${sensEmvStarL}${r}-$${sensEmvStarL}$${baseSensRow}`,
      result: deltaVsBase,
    };
    cDelta.numFmt = '+#,##0.00;-#,##0.00;0.00';
    cDelta.border = thinBorder;
    cDelta.alignment = { horizontal: 'center' };

    const shiftedFlag = bestScName !== analysis.bestRootDecisionLabel;
    const cSwitch = wsSens.getCell(r, sensSwitchColIdx);
    cSwitch.value = {
      formula: `IF(${sensOptL}${r}<>$${sensOptL}$${baseSensRow},"${
        isAr ? 'تبدّل القرار!' : 'SHIFTED!'
      }","${isAr ? 'مستقر' : 'Stable'}")`,
      result: shiftedFlag ? (isAr ? 'تبدّل القرار!' : 'SHIFTED!') : isAr ? 'مستقر' : 'Stable',
    };
    cSwitch.font = {
      name: fontName,
      size: 9,
      bold: shiftedFlag,
      color: { argb: shiftedFlag ? BAD_FG : GOOD_FG },
    };
    cSwitch.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: shiftedFlag ? BAD_BG : GOOD_BG },
    };
    cSwitch.border = thinBorder;
    cSwitch.alignment = { horizontal: 'center' };
  });

  // Full 0% -> 100% Sweep Reference Table starting row 14
  const sweepTitleRow = 5 + shiftScenarios.length + 2;
  wsSens.mergeCells(`A${sweepTitleRow}:E${sweepTitleRow}`);
  wsSens.getCell(sweepTitleRow, 1).value = isAr
    ? `مسح الحساسية الكامل لاحتمال "${sensTargetName}" من 0% إلى 100%`
    : `Full 0% → 100% Probability Sweep for "${sensTargetName}"`;
  wsSens.getCell(sweepTitleRow, 1).font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };

  const sweepHdrRow = sweepTitleRow + 1;
  [
    isAr ? `احتمال (${sensTargetName})` : `P(${sensTargetName})`,
    isAr ? 'القرار الأمثل' : 'Optimal Alternative',
    'EMV*',
    'EPPI',
    'EVPI',
  ].forEach((h, idx) => {
    const c = wsSens.getCell(sweepHdrRow, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  sensitivityPoints.forEach((pt, idx) => {
    const r = sweepHdrRow + 1 + idx;
    wsSens.getCell(r, 1).value = pt.p0;
    wsSens.getCell(r, 1).numFmt = '0%';
    wsSens.getCell(r, 1).border = thinBorder;
    wsSens.getCell(r, 1).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 2).value = pt.bestAltLabel;
    wsSens.getCell(r, 2).border = thinBorder;

    wsSens.getCell(r, 3).value = pt.emvStar;
    wsSens.getCell(r, 3).numFmt = '#,##0.00';
    wsSens.getCell(r, 3).border = thinBorder;

    wsSens.getCell(r, 4).value = pt.eppi;
    wsSens.getCell(r, 4).numFmt = '#,##0.00';
    wsSens.getCell(r, 4).border = thinBorder;

    wsSens.getCell(r, 5).value = pt.evpi;
    wsSens.getCell(r, 5).numFmt = '#,##0.00';
    wsSens.getCell(r, 5).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsSens.getCell(r, 5).border = thinBorder;
  });

  // =========================================================
  // SHEET 4: CHK (Automated Audit Verification Gates)
  // =========================================================
  const wsChk = makeSheet('CHK');
  wsChk.columns = [{ width: 14 }, { width: 34 }, { width: 18 }, { width: 18 }, { width: 48 }];

  wsChk.mergeCells('A1:E1');
  wsChk.getCell('A1').value = isAr
    ? 'مُحْكَمْوِير — ورقة الفحص الآلي والتدقيق (CHK Verification Sheet)'
    : 'MuhkamWare — Automated Audit Verification Gates (CHK Sheet)';
  wsChk.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsChk.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChk.getRow(1).height = 32;

  [
    isAr ? 'رمز الفحص' : 'Rule ID',
    isAr ? 'وصف القاعدة الهندسية' : 'Audit Rule Description',
    isAr ? 'القيمة المقاسة' : 'Measured Value',
    isAr ? 'الحالة' : 'Status',
    isAr ? 'المعيار والتفسير الهندسي' : 'Engineering Standard & Verification Rule',
  ].forEach((h, idx) => {
    const c = wsChk.getCell(3, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const expectedNumericCellsCount = numS + numA + numA * numS + 1;
  const probMinOk = matrix.states.every((s) => Number.isFinite(s.probability) && s.probability >= 0 && s.probability <= 1);
  const allNumericOk =
    matrix.states.every((s) => Number.isFinite(s.probability)) &&
    matrix.alternatives.every((a) => Number.isFinite(a.upfrontCost)) &&
    matrix.payoffs.flat().every((v) => Number.isFinite(v)) &&
    Number.isFinite(studyCost);
  const parityOk = regretAnalysis.valid ? regretAnalysis.evpiParityDiff <= 0.01 : matrixEvpi >= 0;

  const chkRules = [
    {
      id: 'CHK-01',
      title: isAr ? 'مجموع الاحتمالات = 100% (1.00)' : 'Probability Sum = 100% (1.00)',
      measuredFormula: `SUM(${qInputs}!C5:${lastStateCol}5)`,
      measuredResult: Number(probSum.toFixed(4)),
      measuredFmt: '0.00%',
      statusFormula: `IF(ABS(SUM(${qInputs}!C5:${lastStateCol}5)-1)<=0.0001,"PASS","FAIL")`,
      statusResult: Math.abs(probSum - 1) <= 1e-4 ? 'PASS' : 'FAIL',
      ok: Math.abs(probSum - 1) <= 1e-4,
      note: isAr
        ? 'يجب أن يساوي مجموع احتمالات حالات الطبيعة 1.00 (100%).'
        : 'All mutually exclusive states of nature must sum strictly to 1.00 (100%).',
    },
    {
      id: 'CHK-02',
      title: isAr ? 'نطاق الاحتمالات [0.00 .. 1.00]' : 'Probability Bounds [0.00 .. 1.00]',
      measuredFormula: `MIN(${qInputs}!C5:${lastStateCol}5)`,
      measuredResult: Math.min(...matrix.states.map((s) => s.probability)),
      measuredFmt: '0.00%',
      statusFormula: `IF(AND(MIN(${qInputs}!C5:${lastStateCol}5)>=0,MAX(${qInputs}!C5:${lastStateCol}5)<=1),"PASS","FAIL")`,
      statusResult: probMinOk ? 'PASS' : 'FAIL',
      ok: probMinOk,
      note: isAr
        ? 'يُمنع وجود احتمالات سالبة أو أكبر من 100%.'
        : 'No negative probability or value exceeding 100% is mathematically valid.',
    },
    {
      id: 'CHK-03',
      title: isAr ? 'اكتمال المدخلات الرقمية (ISNUMBER)' : 'Numeric Inputs Completeness (ISNUMBER)',
      measuredFormula: `COUNT(${qInputs}!C5:${lastStateCol}5,${qInputs}!B${altStartRow}:${lastStateCol}${altEndRow},${qInputs}!B${studyCostRow})`,
      measuredResult: expectedNumericCellsCount,
      measuredFmt: '#,##0',
      statusFormula: `IF(AND(ISNUMBER(${qInputs}!B${studyCostRow}),COUNT(${qInputs}!C5:${lastStateCol}5)=${numS},COUNT(${qInputs}!B${altStartRow}:${lastStateCol}${altEndRow})=${numA + numA * numS}),"PASS","FAIL")`,
      statusResult: allNumericOk ? 'PASS' : 'FAIL',
      ok: allNumericOk,
      note: isAr
        ? `يتحقق من أن جميع الخلايا الرقمية (${expectedNumericCellsCount} خلية) تحتوي أرقاماً صالحة (ISNUMBER & COUNT).`
        : `Verifies all ${expectedNumericCellsCount} probability, cost, and payoff input cells are valid numbers (ISNUMBER & COUNT).`,
    },
    {
      id: 'CHK-04',
      title: isAr ? 'عدم سالبية EVPI وتطابق Min(EOL) = EVPI' : 'EVPI >= 0 & Min(EOL) = EVPI Parity',
      measuredFormula: `${qCalc}!${eolColL}${parityDiffRow}`,
      measuredResult: regretAnalysis.valid ? regretAnalysis.evpiParityDiff : 0,
      measuredFmt: '0.0000',
      statusFormula: `IF(AND(${qCalc}!C${kpiEvpiRow}>=-0.001,${qCalc}!${eolColL}${parityDiffRow}<=0.01),"PASS","FAIL")`,
      statusResult: matrixEvpi >= -0.001 && parityOk ? 'PASS' : 'FAIL',
      ok: matrixEvpi >= -0.001 && parityOk,
      note: isAr
        ? 'قاعدة ذهبية: الحد الأدنى لندامة الفرصة الضائعة Min(EOL) يجب أن يطابق EVPI تماماً.'
        : 'Mathematical identity gate: Minimum Expected Opportunity Loss (Min EOL) must equal EVPI.',
    },
  ];

  chkRules.forEach((rule, idx) => {
    const r = 4 + idx;
    wsChk.getCell(r, 1).value = rule.id;
    wsChk.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChk.getCell(r, 1).alignment = { horizontal: 'center' };
    wsChk.getCell(r, 1).border = thinBorder;

    wsChk.getCell(r, 2).value = rule.title;
    wsChk.getCell(r, 2).font = { name: fontName, size: 10, color: { argb: NAVY } };
    wsChk.getCell(r, 2).border = thinBorder;

    const cm = wsChk.getCell(r, 3);
    cm.value = { formula: rule.measuredFormula, result: rule.measuredResult };
    cm.numFmt = rule.measuredFmt;
    cm.border = thinBorder;
    cm.alignment = { horizontal: 'center' };

    const cs = wsChk.getCell(r, 4);
    cs.value = { formula: rule.statusFormula, result: rule.statusResult };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: rule.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rule.ok ? GOOD_BG : BAD_BG } };
    cs.border = thinBorder;
    cs.alignment = { horizontal: 'center' };

    wsChk.getCell(r, 5).value = rule.note;
    wsChk.getCell(r, 5).border = thinBorder;
  });

  // Overall Gate Row
  const overallRow = 4 + chkRules.length + 1;
  wsChk.getCell(overallRow, 1).value = 'CHK-GATE';
  wsChk.getCell(overallRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(overallRow, 1).border = thinBorder;
  wsChk.getCell(overallRow, 1).alignment = { horizontal: 'center' };

  wsChk.getCell(overallRow, 2).value = isAr ? 'قرار الاعتماد النهائي للنموذج' : 'Overall Model Audit Gate';
  wsChk.getCell(overallRow, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(overallRow, 2).border = thinBorder;

  const allOk = chkRules.every((r) => r.ok);
  const cGateCount = wsChk.getCell(overallRow, 3);
  cGateCount.value = {
    formula: `COUNTIF(D4:D${3 + chkRules.length},"PASS")`,
    result: chkRules.filter((r) => r.ok).length,
  };
  cGateCount.numFmt = '0" / 4"';
  cGateCount.alignment = { horizontal: 'center' };
  cGateCount.border = thinBorder;

  const cGateStatus = wsChk.getCell(overallRow, 4);
  cGateStatus.value = {
    formula: `IF(COUNTIF(D4:D${3 + chkRules.length},"FAIL")=0,"PASS","FAIL")`,
    result: allOk ? 'PASS' : 'FAIL',
  };
  cGateStatus.font = { name: fontName, size: 11, bold: true, color: { argb: allOk ? GOOD_FG : BAD_FG } };
  cGateStatus.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: allOk ? GOOD_BG : BAD_BG } };
  cGateStatus.alignment = { horizontal: 'center' };
  cGateStatus.border = thinBorder;

  wsChk.getCell(overallRow, 5).value = isAr
    ? 'يجب أن تجتاز جميع القواعد الأربعة (PASS) قبل اعتماد النموذج إدارياً.'
    : 'All 4 CHK audit rules must read PASS prior to executive sign-off.';
  wsChk.getCell(overallRow, 5).border = thinBorder;

  // Quick Back Link to Inputs
  const backLinkRow = overallRow + 2;
  wsChk.getCell(backLinkRow, 1).value = {
    formula: `HYPERLINK("#${qInputs}!A1","${isAr ? '← العودة للمدخلات (Inputs)' : '← Back to Inputs'}")`,
    result: isAr ? '← العودة للمدخلات (Inputs)' : '← Back to Inputs',
  };
  wsChk.getCell(backLinkRow, 1).font = { name: fontName, size: 9, bold: true, underline: true, color: { argb: NAVY_SUB } };

  // Reference check to suppress unused var lint if needed
  void qSens;
  void qChk;

  // Apply Partial Sheet Protection across all 4 sheets (formulas locked, only blue input cells editable)
  const protectOpts = {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    formatRows: true,
  };
  await wsInputs.protect('MuhkamWare2026', protectOpts);
  await wsCalc.protect('MuhkamWare2026', protectOpts);
  await wsSens.protect('MuhkamWare2026', protectOpts);
  await wsChk.protect('MuhkamWare2026', protectOpts);

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadDecisionTreeWorkbook(
  opts: DecisionTreeWorkbookOptions
): Promise<void> {
  const bytes = await buildDecisionTreeWorkbook(opts);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = DECISION_TREE_EXCEL_FILENAME;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

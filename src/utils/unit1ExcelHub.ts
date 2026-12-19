import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import {
  computeRegretOpportunityLoss,
  computeUncertaintyCriteria,
  type PayoffMatrixInput,
} from './decisionTreeSolver';
import {
  buildDecisionTreeWorkbook,
  type DecisionTreeWorkbookOptions,
} from './decisionTreeExcel';
import { evaluateBreakEvenAnalysis, type BreakEvenInput } from './breakEvenEngine';
import { solveMM1, type MM1Input } from './queueingSolver';

export const PAYOFF_ANALYZER_EXCEL_FILENAME = 'Payoff_Table_Analyzer.xlsx';
export const DECISION_TREE_ADVANCED_EXCEL_FILENAME = 'Decision_Tree_Advanced.xlsx';
export const BREAK_EVEN_EXCEL_FILENAME = 'MuhkamWare_BreakEven_Model.xlsx';
export const QUEUING_MM1_EXCEL_FILENAME = 'MuhkamWare_Queuing_Model.xlsx';

export const PAYOFF_ANALYZER_SHEETS = [
  'Inputs',
  'Uncertainty_Decision',
  'Sensitivity',
  'CHK',
] as const;

export const BREAK_EVEN_EXCEL_SHEETS = [
  'Break-Even Analysis',
  'Chart Data',
  'CHK',
] as const;

export const QUEUING_MM1_EXCEL_SHEETS = [
  'M_M_1_Calculator',
  'Sensitivity_Analysis',
  'CHK',
] as const;

const NAVY = '122D4A';
const NAVY_SUB = '25466B';
const GOLD_BG = 'FFF3CD';
const INPUT_BG = 'EEF4FB';
const INPUT_FG = '0B5394';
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

function triggerXlsxDownload(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =========================================================================
// 1. Decision_Tree_Advanced.xlsx
// =========================================================================

export async function buildDecisionTreeAdvancedWorkbook(
  opts: DecisionTreeWorkbookOptions
): Promise<Uint8Array> {
  return buildDecisionTreeWorkbook(opts);
}

export async function downloadDecisionTreeAdvancedWorkbook(
  opts: DecisionTreeWorkbookOptions
): Promise<void> {
  const bytes = await buildDecisionTreeAdvancedWorkbook(opts);
  triggerXlsxDownload(bytes, DECISION_TREE_ADVANCED_EXCEL_FILENAME);
}

// =========================================================================
// 2. Payoff_Table_Analyzer.xlsx
//    Sheets: Inputs | Uncertainty_Decision | Sensitivity | CHK
// =========================================================================

export interface PayoffAnalyzerWorkbookOptions {
  lang: AppLang;
  matrix: PayoffMatrixInput;
  hurwiczAlpha?: number;
  currency?: string;
  studyCost?: number;
}

export async function buildPayoffTableAnalyzerWorkbook(
  opts: PayoffAnalyzerWorkbookOptions
): Promise<Uint8Array> {
  const { lang, matrix } = opts;
  const isAr = lang === 'ar';
  const alpha = Number.isFinite(opts.hurwiczAlpha)
    ? Math.min(1, Math.max(0, Number(opts.hurwiczAlpha)))
    : 0.6;
  const currency = opts.currency || (isAr ? 'SAR' : 'USD');
  const studyCost = Math.max(0, Number.isFinite(opts.studyCost) ? Number(opts.studyCost) : 0);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'MuhkamWare (مُحْكَمْوِير)';
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  const fontName = isAr ? 'Tahoma' : 'Calibri';
  const makeSheet = (title: string) => {
    const ws = wb.addWorksheet(title, { views: [{ rightToLeft: isAr }] });
    ws.properties.defaultRowHeight = 22;
    return ws;
  };

  const numS = matrix.states.length;
  const numA = matrix.alternatives.length;
  const lastStateCol = colLetter(2 + numS);
  const probSumColIdx = 3 + numS;
  const probSumColL = colLetter(probSumColIdx);

  const qInputs = quoteSheet('Inputs');
  const qUncert = quoteSheet('Uncertainty_Decision');

  const probSum = matrix.states.reduce((s, st) => s + st.probability, 0);
  const regretAnalysis = computeRegretOpportunityLoss(matrix);
  const uncertaintyAnalysis = computeUncertaintyCriteria(matrix, alpha);

  // -----------------------------------------------------------------------
  // SHEET 1: Inputs (Probabilities, Costs, Gross Payoffs, Hurwicz Alpha)
  // -----------------------------------------------------------------------
  const wsInputs = makeSheet('Inputs');
  wsInputs.columns = [
    { width: 34 },
    { width: 18 },
    ...Array.from({ length: Math.max(2, numS) }, () => ({ width: 20 })),
    { width: 20 },
  ];

  wsInputs.mergeCells(`A1:${probSumColL}1`);
  wsInputs.getCell('A1').value = isAr
    ? `مُحْكَمْوِير — محلل مصفوفة العوائد ومعايير عدم التأكد (${currency}) | ${matrix.decisionLabel}`
    : `MuhkamWare — Payoff Table & Uncertainty Decision Analyzer (${currency}) | ${matrix.decisionLabel}`;
  wsInputs.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsInputs.getRow(1).height = 32;

  wsInputs.mergeCells(`A2:${probSumColL}2`);
  wsInputs.getCell('A2').value = isAr
    ? 'الخلايا الزرقاء الفاتحة (#EEF4FB) مفتوحة لتعديل الاحتمالات والتكاليف والعوائد ومعامل التفاؤل (α)؛ أوراق التحليل محمية (MuhkamWare2026).'
    : 'Light-blue cells (#EEF4FB) are unlocked for editing probabilities, costs, payoffs, and Hurwicz α; calculation sheets are locked (MuhkamWare2026).';
  wsInputs.getCell('A2').font = { name: fontName, size: 9, italic: true, color: { argb: NAVY_SUB } };
  wsInputs.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBTLE_BG } };

  // Headers Row 4
  wsInputs.getCell('A4').value = isAr ? 'البديل (Alternative)' : 'Alternative';
  wsInputs.getCell('B4').value = isAr ? `التكلفة الأولية (${currency})` : `Upfront Cost (${currency})`;
  matrix.states.forEach((st, j) => {
    wsInputs.getCell(4, 3 + j).value = st.name;
  });
  wsInputs.getCell(4, probSumColIdx).value = isAr ? 'فحص المجموع / الحالة' : 'Sum Check / Note';

  for (let cIdx = 1; cIdx <= probSumColIdx; cIdx++) {
    const c = wsInputs.getCell(4, cIdx);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  }

  // Row 5: State Probabilities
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
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'CHK-01',
      error: isAr ? 'الاحتمال يجب أن يكون بين 0 و 1.' : 'Probability must be between 0 and 1.',
      formulae: [0, 1],
    };
  });

  const cProbSum = wsInputs.getCell(5, probSumColIdx);
  cProbSum.value = { formula: `SUM(C5:${lastStateCol}5)`, result: Number(probSum.toFixed(6)) };
  cProbSum.numFmt = '0.0%';
  cProbSum.font = {
    name: fontName,
    size: 10,
    bold: true,
    color: { argb: Math.abs(probSum - 1) <= 1e-4 ? GOOD_FG : BAD_FG },
  };
  cProbSum.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: Math.abs(probSum - 1) <= 1e-4 ? GOOD_BG : BAD_BG },
  };
  cProbSum.border = thinBorder;
  cProbSum.alignment = { horizontal: 'center' };

  // Rows 6..(6+numA-1): Alternatives
  const altStartRow = 6;
  const altEndRow = altStartRow + numA - 1;

  matrix.alternatives.forEach((alt, i) => {
    const r = altStartRow + i;
    const cName = wsInputs.getCell(r, 1);
    cName.value = alt.name;
    cName.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    cName.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cName.border = thinBorder;
    cName.protection = { locked: false };

    const cCost = wsInputs.getCell(r, 2);
    cCost.value = alt.upfrontCost;
    cCost.numFmt = '#,##0.00';
    cCost.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    cCost.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cCost.border = thinBorder;
    cCost.alignment = { horizontal: 'center' };
    cCost.protection = { locked: false };

    matrix.states.forEach((_, j) => {
      const cPay = wsInputs.getCell(r, 3 + j);
      cPay.value = matrix.payoffs[i]?.[j] ?? 0;
      cPay.numFmt = '#,##0.00';
      cPay.font = { name: fontName, size: 10, color: { argb: INPUT_FG } };
      cPay.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      cPay.border = thinBorder;
      cPay.alignment = { horizontal: 'center' };
      cPay.protection = { locked: false };
    });

    const cNote = wsInputs.getCell(r, probSumColIdx);
    cNote.value = {
      formula: `AVERAGE(C${r}:${lastStateCol}${r})-ABS(B${r})`,
      result: Number(
        (
          matrix.states.reduce((s, _, j) => s + (matrix.payoffs[i]?.[j] ?? 0), 0) /
            Math.max(1, numS) -
          Math.abs(alt.upfrontCost)
        ).toFixed(2)
      ),
    };
    cNote.numFmt = '#,##0.00';
    cNote.border = thinBorder;
    cNote.alignment = { horizontal: 'center' };
  });

  // Parameters Row: Hurwicz Alpha + Study Cost
  const paramHeaderRow = altEndRow + 2;
  wsInputs.getCell(paramHeaderRow, 1).value = isAr
    ? 'معامل التفاؤل هورويكز (Hurwicz α ∈ [0, 1])'
    : 'Hurwicz Realism Index (α ∈ [0, 1])';
  wsInputs.getCell(paramHeaderRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(paramHeaderRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(paramHeaderRow, 1).border = thinBorder;

  const cAlpha = wsInputs.getCell(paramHeaderRow, 2);
  cAlpha.value = alpha;
  cAlpha.numFmt = '0.00';
  cAlpha.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
  cAlpha.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  cAlpha.border = thinBorder;
  cAlpha.alignment = { horizontal: 'center' };
  cAlpha.protection = { locked: false };
  cAlpha.dataValidation = {
    type: 'decimal',
    operator: 'between',
    allowBlank: false,
    showErrorMessage: true,
    errorStyle: 'stop',
    errorTitle: 'Hurwicz α',
    error: isAr ? 'قيمة α يجب أن تكون بين 0 و 1.' : 'Alpha must be between 0 and 1.',
    formulae: [0, 1],
  };

  const studyRow = paramHeaderRow + 1;
  wsInputs.getCell(studyRow, 1).value = isAr
    ? `تكلفة دراسة الجدوى / الاستشارة (${currency})`
    : `Feasibility Study Cost (${currency})`;
  wsInputs.getCell(studyRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(studyRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(studyRow, 1).border = thinBorder;

  const cStudy = wsInputs.getCell(studyRow, 2);
  cStudy.value = studyCost;
  cStudy.numFmt = '#,##0.00';
  cStudy.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
  cStudy.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  cStudy.border = thinBorder;
  cStudy.alignment = { horizontal: 'center' };
  cStudy.protection = { locked: false };

  // -----------------------------------------------------------------------
  // SHEET 2: Uncertainty_Decision (Net Payoffs, Maximax, Maximin, Laplace, Hurwicz, EMV, EVPI, Regret)
  // -----------------------------------------------------------------------
  const wsUncert = makeSheet('Uncertainty_Decision');
  const netStartCol = 2;
  const maximaxColIdx = 2 + numS;
  const maximinColIdx = maximaxColIdx + 1;
  const laplaceColIdx = maximaxColIdx + 2;
  const hurwiczColIdx = maximaxColIdx + 3;
  const emvColIdx = maximaxColIdx + 4;
  const eolColIdx = maximaxColIdx + 5;
  const maxRegColIdx = maximaxColIdx + 6;
  const totalUncertCols = maxRegColIdx;

  wsUncert.columns = [
    { width: 30 },
    ...Array.from({ length: numS }, () => ({ width: 16 })),
    { width: 16 }, // Maximax
    { width: 16 }, // Maximin
    { width: 16 }, // Laplace
    { width: 17 }, // Hurwicz
    { width: 17 }, // EMV
    { width: 16 }, // EOL
    { width: 17 }, // Max Regret
  ];

  const lastUncertL = colLetter(totalUncertCols);
  wsUncert.mergeCells(`A1:${lastUncertL}1`);
  wsUncert.getCell('A1').value = isAr
    ? `مصفوفة صافي العوائد ومعايير اتخاذ القرار (عدم التأكد والمخاطرة) — ${currency}`
    : `Net Payoffs, Uncertainty Criteria (Maximax/Maximin/Laplace/Hurwicz) & EMV/EVPI — ${currency}`;
  wsUncert.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsUncert.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsUncert.getRow(1).height = 30;

  wsUncert.getCell(3, 1).value = isAr ? 'البديل' : 'Alternative';
  matrix.states.forEach((st, j) => {
    wsUncert.getCell(3, netStartCol + j).value = `${st.name} (Net)`;
  });
  wsUncert.getCell(3, maximaxColIdx).value = 'Maximax (Max)';
  wsUncert.getCell(3, maximinColIdx).value = 'Maximin (Min)';
  wsUncert.getCell(3, laplaceColIdx).value = 'Laplace (Avg)';
  wsUncert.getCell(3, hurwiczColIdx).value = {
    formula: `"Hurwicz (α="&TEXT(${qInputs}!$B$${paramHeaderRow},"0.00")&")"`,
    result: `Hurwicz (α=${alpha.toFixed(2)})`,
  };
  wsUncert.getCell(3, emvColIdx).value = 'EMV';
  wsUncert.getCell(3, eolColIdx).value = 'EOL';
  wsUncert.getCell(3, maxRegColIdx).value = 'Max Regret';

  for (let cIdx = 1; cIdx <= totalUncertCols; cIdx++) {
    const c = wsUncert.getCell(3, cIdx);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  }

  const netFirstL = colLetter(netStartCol);
  const netLastL = colLetter(netStartCol + numS - 1);
  const bestNetRow = 4 + numA;

  // Populate net payoff rows first (rows 4 .. 4+numA-1)
  matrix.alternatives.forEach((alt, i) => {
    const r = 4 + i;
    const inR = altStartRow + i;
    const uncertRow = uncertaintyAnalysis.rows[i];
    const regRow = regretAnalysis.rows[i];

    wsUncert.getCell(r, 1).value = { formula: `${qInputs}!A${inR}`, result: alt.name };
    wsUncert.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsUncert.getCell(r, 1).border = thinBorder;

    matrix.states.forEach((_, j) => {
      const colL = colLetter(3 + j);
      const cNet = wsUncert.getCell(r, netStartCol + j);
      cNet.value = {
        formula: `${qInputs}!${colL}${inR}-ABS(${qInputs}!$B$${inR})`,
        result: uncertRow?.netPayoffs[j] ?? 0,
      };
      cNet.numFmt = '#,##0.00';
      cNet.border = thinBorder;
      cNet.alignment = { horizontal: 'center' };
    });

    const cMaximax = wsUncert.getCell(r, maximaxColIdx);
    cMaximax.value = {
      formula: `MAX(${netFirstL}${r}:${netLastL}${r})`,
      result: uncertRow?.maxPayoff ?? 0,
    };
    cMaximax.numFmt = '#,##0.00';
    cMaximax.border = thinBorder;
    cMaximax.alignment = { horizontal: 'center' };

    const cMaximin = wsUncert.getCell(r, maximinColIdx);
    cMaximin.value = {
      formula: `MIN(${netFirstL}${r}:${netLastL}${r})`,
      result: uncertRow?.minPayoff ?? 0,
    };
    cMaximin.numFmt = '#,##0.00';
    cMaximin.border = thinBorder;
    cMaximin.alignment = { horizontal: 'center' };

    const cLaplace = wsUncert.getCell(r, laplaceColIdx);
    cLaplace.value = {
      formula: `AVERAGE(${netFirstL}${r}:${netLastL}${r})`,
      result: uncertRow?.laplaceAvg ?? 0,
    };
    cLaplace.numFmt = '#,##0.00';
    cLaplace.border = thinBorder;
    cLaplace.alignment = { horizontal: 'center' };

    const maxL = colLetter(maximaxColIdx);
    const minL = colLetter(maximinColIdx);
    const cHur = wsUncert.getCell(r, hurwiczColIdx);
    cHur.value = {
      formula: `${qInputs}!$B$${paramHeaderRow}*${maxL}${r}+(1-${qInputs}!$B$${paramHeaderRow})*${minL}${r}`,
      result: uncertRow?.hurwiczValue ?? 0,
    };
    cHur.numFmt = '#,##0.00';
    cHur.border = thinBorder;
    cHur.alignment = { horizontal: 'center' };

    const cEmv = wsUncert.getCell(r, emvColIdx);
    cEmv.value = {
      formula: `SUMPRODUCT(${netFirstL}${r}:${netLastL}${r},${qInputs}!$C$5:$${lastStateCol}$5)`,
      result: regRow?.emv ?? 0,
    };
    cEmv.numFmt = '#,##0.00';
    cEmv.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_FG } };
    cEmv.border = thinBorder;
    cEmv.alignment = { horizontal: 'center' };

    // Explicit Regret / EOL without CSE array formula:
    const eolTerms = matrix.states.map((_, j) => {
      const nL = colLetter(netStartCol + j);
      const pL = colLetter(3 + j);
      return `${qInputs}!$${pL}$5*(${nL}$${bestNetRow}-${nL}${r})`;
    });
    const cEol = wsUncert.getCell(r, eolColIdx);
    cEol.value = { formula: eolTerms.join('+'), result: regRow?.eol ?? 0 };
    cEol.numFmt = '#,##0.00';
    cEol.border = thinBorder;
    cEol.alignment = { horizontal: 'center' };

    const regTerms = matrix.states.map((_, j) => {
      const nL = colLetter(netStartCol + j);
      return `${nL}$${bestNetRow}-${nL}${r}`;
    });
    const cMaxReg = wsUncert.getCell(r, maxRegColIdx);
    cMaxReg.value = {
      formula: regTerms.length > 1 ? `MAX(${regTerms.join(',')})` : regTerms[0],
      result: regRow?.maxRegret ?? 0,
    };
    cMaxReg.numFmt = '#,##0.00';
    cMaxReg.border = thinBorder;
    cMaxReg.alignment = { horizontal: 'center' };
  });

  // Row bestNetRow: Best Net Payoff per State
  wsUncert.getCell(bestNetRow, 1).value = isAr
    ? 'أفضل صافي عائد في كل حالة Max_i(Net)'
    : 'Best Net Payoff per State Max_i(Net)';
  wsUncert.getCell(bestNetRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsUncert.getCell(bestNetRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
  wsUncert.getCell(bestNetRow, 1).border = thinBorder;

  matrix.states.forEach((_, j) => {
    const colL = colLetter(netStartCol + j);
    const c = wsUncert.getCell(bestNetRow, netStartCol + j);
    c.value = {
      formula: `MAX(${colL}4:${colL}${3 + numA})`,
      result: regretAnalysis.bestNetPerState[j] ?? 0,
    };
    c.numFmt = '#,##0.00';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  // Summary Decision Matrix starting at bestNetRow + 2
  const sumHdrRow = bestNetRow + 2;
  wsUncert.getCell(sumHdrRow, 1).value = isAr ? 'معيار اتخاذ القرار' : 'Decision Criterion';
  wsUncert.getCell(sumHdrRow, 2).value = isAr ? 'القيمة المثلى' : 'Optimal Value';
  wsUncert.getCell(sumHdrRow, 3).value = isAr ? 'البديل الموصى به' : 'Recommended Alternative';
  wsUncert.getCell(sumHdrRow, 4).value = isAr ? 'التصنيف السلوكي / الإداري' : 'Risk Posture / Scope';
  for (let cIdx = 1; cIdx <= 4; cIdx++) {
    const c = wsUncert.getCell(sumHdrRow, cIdx);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }

  const emvL = colLetter(emvColIdx);
  const eolL = colLetter(eolColIdx);
  const maxRegL = colLetter(maxRegColIdx);
  const maxL = colLetter(maximaxColIdx);
  const minL = colLetter(maximinColIdx);
  const lapL = colLetter(laplaceColIdx);
  const hurL = colLetter(hurwiczColIdx);
  const altEndUncertR = 3 + numA;

  const criteriaSummary = [
    {
      name: isAr ? 'Maximax (المتفائل)' : 'Maximax (Optimistic)',
      valFormula: `MAX(${maxL}4:${maxL}${altEndUncertR})`,
      valResult: uncertaintyAnalysis.maximax.value,
      altFormula: `INDEX($A$4:$A$${altEndUncertR},MATCH(MAX(${maxL}4:${maxL}${altEndUncertR}),${maxL}4:${maxL}${altEndUncertR},0))`,
      altResult: uncertaintyAnalysis.maximax.altLabel,
      note: isAr ? 'عدم تأكد · أقصى ربح ممكن' : 'Uncertainty · Highest upside',
    },
    {
      name: isAr ? 'Maximin (المتحفظ / والد)' : 'Maximin (Conservative Wald)',
      valFormula: `MAX(${minL}4:${minL}${altEndUncertR})`,
      valResult: uncertaintyAnalysis.maximin.value,
      altFormula: `INDEX($A$4:$A$${altEndUncertR},MATCH(MAX(${minL}4:${minL}${altEndUncertR}),${minL}4:${minL}${altEndUncertR},0))`,
      altResult: uncertaintyAnalysis.maximin.altLabel,
      note: isAr ? 'عدم تأكد · تعظيم أسوأ نتيجة' : 'Uncertainty · Protect worst case',
    },
    {
      name: isAr ? 'Laplace (تساوي الاحتمالات)' : 'Laplace (Equal Likelihood)',
      valFormula: `MAX(${lapL}4:${lapL}${altEndUncertR})`,
      valResult: uncertaintyAnalysis.laplace.value,
      altFormula: `INDEX($A$4:$A$${altEndUncertR},MATCH(MAX(${lapL}4:${lapL}${altEndUncertR}),${lapL}4:${lapL}${altEndUncertR},0))`,
      altResult: uncertaintyAnalysis.laplace.altLabel,
      note: isAr ? 'عدم تأكد · متوسط حسابي متساوٍ' : 'Uncertainty · Uniform state weights',
    },
    {
      name: isAr ? 'Hurwicz (الواقعية α)' : 'Hurwicz (Realism Index α)',
      valFormula: `MAX(${hurL}4:${hurL}${altEndUncertR})`,
      valResult: uncertaintyAnalysis.hurwicz.value,
      altFormula: `INDEX($A$4:$A$${altEndUncertR},MATCH(MAX(${hurL}4:${hurL}${altEndUncertR}),${hurL}4:${hurL}${altEndUncertR},0))`,
      altResult: uncertaintyAnalysis.hurwicz.altLabel,
      note: isAr ? 'عدم تأكد · مزيج α*Max + (1-α)*Min' : 'Uncertainty · α*Max + (1-α)*Min',
    },
    {
      name: isAr ? 'Minimax Regret (تقليل الندم)' : 'Minimax Regret',
      valFormula: `MIN(${maxRegL}4:${maxRegL}${altEndUncertR})`,
      valResult: regretAnalysis.minimaxRegret,
      altFormula: `INDEX($A$4:$A$${altEndUncertR},MATCH(MIN(${maxRegL}4:${maxRegL}${altEndUncertR}),${maxRegL}4:${maxRegL}${altEndUncertR},0))`,
      altResult: regretAnalysis.minimaxRegretAltLabel,
      note: isAr ? 'عدم تأكد · تقليص أقصى فرصة ضائعة' : 'Uncertainty · Minimize max regret',
    },
    {
      name: isAr ? 'القيمة النقدية المتوقعة (EMV*)' : 'Expected Monetary Value (EMV*)',
      valFormula: `MAX(${emvL}4:${emvL}${altEndUncertR})`,
      valResult: regretAnalysis.emvStar,
      altFormula: `INDEX($A$4:$A$${altEndUncertR},MATCH(MAX(${emvL}4:${emvL}${altEndUncertR}),${emvL}4:${emvL}${altEndUncertR},0))`,
      altResult: regretAnalysis.minEolAltLabel,
      note: isAr ? 'تحت المخاطرة · باحتمالات السوق' : 'Under Risk · Probability-weighted',
    },
    {
      name: isAr ? 'العائد مع معلومات كاملة (EPPI)' : 'Expected Payoff w/ Perfect Info (EPPI)',
      valFormula: `SUMPRODUCT(${netFirstL}${bestNetRow}:${netLastL}${bestNetRow},${qInputs}!$C$5:$${lastStateCol}$5)`,
      valResult: regretAnalysis.eppi,
      altFormula: `"Perfect Foresight"`,
      altResult: 'Perfect Foresight',
      note: isAr ? 'تحت المخاطرة · سقف العائد المثالي' : 'Under Risk · Clairvoyance ceiling',
    },
    {
      name: isAr ? 'قيمة المعلومات الكاملة (EVPI)' : 'Expected Value of Perfect Info (EVPI)',
      valFormula: `B${sumHdrRow + 7}-B${sumHdrRow + 6}`,
      valResult: regretAnalysis.evpi,
      altFormula: `IF(B${sumHdrRow + 8}>=${qInputs}!B${studyRow},"Study Feasible","Skip Study")`,
      altResult: regretAnalysis.evpi >= studyCost ? 'Study Feasible' : 'Skip Study',
      note: isAr ? 'أقصى ميزانية لدراسة الجدوى (تساوي Min EOL)' : 'Max study budget (= Min EOL)',
    },
  ];

  criteriaSummary.forEach((item, idx) => {
    const r = sumHdrRow + 1 + idx;
    const isHighlight = idx >= 5;
    wsUncert.getCell(r, 1).value = item.name;
    wsUncert.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsUncert.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isHighlight ? GOLD_BG : 'FFFFFF' } };
    wsUncert.getCell(r, 1).border = thinBorder;

    const cVal = wsUncert.getCell(r, 2);
    cVal.value = { formula: item.valFormula, result: item.valResult };
    cVal.numFmt = '#,##0.00';
    cVal.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
    cVal.border = thinBorder;
    cVal.alignment = { horizontal: 'center' };

    const cAlt = wsUncert.getCell(r, 3);
    cAlt.value = { formula: item.altFormula, result: item.altResult };
    cAlt.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cAlt.border = thinBorder;
    cAlt.alignment = { horizontal: 'center' };

    wsUncert.getCell(r, 4).value = item.note;
    wsUncert.getCell(r, 4).border = thinBorder;
  });

  const minEolSummaryRow = sumHdrRow + 1 + criteriaSummary.length + 1;
  wsUncert.getCell(minEolSummaryRow, 1).value = isAr ? 'أقل ندامة متوقعة (Min EOL)' : 'Minimum Expected Opportunity Loss';
  wsUncert.getCell(minEolSummaryRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsUncert.getCell(minEolSummaryRow, 1).border = thinBorder;
  const cMinEol = wsUncert.getCell(minEolSummaryRow, 2);
  cMinEol.value = {
    formula: `MIN(${eolL}4:${eolL}${altEndUncertR})`,
    result: regretAnalysis.minEol,
  };
  cMinEol.numFmt = '#,##0.00';
  cMinEol.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
  cMinEol.border = thinBorder;
  cMinEol.alignment = { horizontal: 'center' };

  const evpiSummaryRow = sumHdrRow + 8;

  // -----------------------------------------------------------------------
  // SHEET 3: Sensitivity (±10%, ±20%, ±30% Probability Shifts)
  // -----------------------------------------------------------------------
  const wsSens = makeSheet('Sensitivity');
  const sensCols = 1 + numS + numA + 2;
  wsSens.columns = [
    { width: 24 },
    ...Array.from({ length: numS }, () => ({ width: 14 })),
    ...Array.from({ length: numA }, () => ({ width: 18 })),
    { width: 18 },
    { width: 24 },
  ];
  const sensLastL = colLetter(sensCols);
  wsSens.mergeCells(`A1:${sensLastL}1`);
  wsSens.getCell('A1').value = isAr
    ? `تحليل حساسية الاحتمالات (±10% / ±20% / ±30%) على الحالة "${matrix.states[0]?.name ?? 'S1'}"`
    : `Probability Sensitivity (±10% / ±20% / ±30%) on "${matrix.states[0]?.name ?? 'S1'}"`;
  wsSens.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsSens.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsSens.getRow(1).height = 30;

  wsSens.getCell(3, 1).value = isAr ? 'السيناريو (ΔP)' : 'Shift Scenario (ΔP)';
  matrix.states.forEach((st, j) => {
    wsSens.getCell(3, 2 + j).value = `P(${st.name})`;
  });
  matrix.alternatives.forEach((alt, i) => {
    wsSens.getCell(3, 2 + numS + i).value = `EMV: ${alt.name}`;
  });
  const sensEmvStarIdx = 2 + numS + numA;
  const sensOptIdx = sensEmvStarIdx + 1;
  wsSens.getCell(3, sensEmvStarIdx).value = 'EMV*';
  wsSens.getCell(3, sensOptIdx).value = isAr ? 'القرار الأمثل' : 'Optimal Choice';
  for (let cIdx = 1; cIdx <= sensCols; cIdx++) {
    const c = wsSens.getCell(3, cIdx);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  }

  const sensDeltas = [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3];
  const baseP0 = matrix.states[0]?.probability ?? 0.5;
  const otherSum = matrix.states.slice(1).reduce((s, st) => s + Math.max(0, st.probability), 0);
  const sensProbStartL = colLetter(2);
  const sensProbEndL = colLetter(1 + numS);
  const sensAltStartL = colLetter(2 + numS);
  const sensAltEndL = colLetter(1 + numS + numA);

  sensDeltas.forEach((delta, idx) => {
    const r = 4 + idx;
    const isBase = delta === 0;
    wsSens.getCell(r, 1).value = isBase
      ? isAr
        ? 'الأساس (0%)'
        : 'Base Case (0%)'
      : `${delta > 0 ? '+' : ''}${Math.round(delta * 100)}%`;
    wsSens.getCell(r, 1).font = { name: fontName, size: 10, bold: isBase, color: { argb: NAVY } };
    wsSens.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isBase ? GOLD_BG : 'FFFFFF' } };
    wsSens.getCell(r, 1).border = thinBorder;
    wsSens.getCell(r, 1).alignment = { horizontal: 'center' };

    const p0Shifted = Math.max(0, Math.min(1, baseP0 + delta));
    const rem = 1 - p0Shifted;
    const scProbs = matrix.states.map((st, j) => {
      if (j === 0) return p0Shifted;
      if (otherSum > 1e-9) return (Math.max(0, st.probability) / otherSum) * rem;
      return rem / Math.max(1, numS - 1);
    });

    matrix.states.forEach((_, j) => {
      const c = wsSens.getCell(r, 2 + j);
      const inCol = colLetter(3 + j);
      if (j === 0) {
        c.value = { formula: `MAX(0,MIN(1,${qInputs}!$C$5+(${delta})))`, result: Number(scProbs[0].toFixed(4)) };
      } else if (numS === 2) {
        c.value = { formula: `1-B${r}`, result: Number(scProbs[j].toFixed(4)) };
      } else {
        c.value = {
          formula: `IF(SUM(${qInputs}!$D$5:$${lastStateCol}$5)>0.000001,(${qInputs}!$${inCol}$5/SUM(${qInputs}!$D$5:$${lastStateCol}$5))*(1-B${r}),(1-B${r})/${Math.max(1, numS - 1)})`,
          result: Number(scProbs[j].toFixed(4)),
        };
      }
      c.numFmt = '0.0%';
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
    });

    const altVals = matrix.alternatives.map((alt, i) => {
      const uncR = 4 + i;
      const emvVal = scProbs.reduce(
        (s, p, j) => s + p * ((matrix.payoffs[i]?.[j] ?? 0) - Math.abs(alt.upfrontCost)),
        0
      );
      const cAltEmv = wsSens.getCell(r, 2 + numS + i);
      cAltEmv.value = {
        formula: `SUMPRODUCT(${sensProbStartL}${r}:${sensProbEndL}${r},${qUncert}!$${netFirstL}$${uncR}:$${netLastL}$${uncR})`,
        result: Number(emvVal.toFixed(2)),
      };
      cAltEmv.numFmt = '#,##0.00';
      cAltEmv.border = thinBorder;
      cAltEmv.alignment = { horizontal: 'center' };
      return emvVal;
    });

    const bestVal = Math.max(...altVals);
    const bestIdx = altVals.indexOf(bestVal);
    const cStar = wsSens.getCell(r, sensEmvStarIdx);
    cStar.value = {
      formula: `MAX(${sensAltStartL}${r}:${sensAltEndL}${r})`,
      result: Number(bestVal.toFixed(2)),
    };
    cStar.numFmt = '#,##0.00';
    cStar.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
    cStar.border = thinBorder;
    cStar.alignment = { horizontal: 'center' };

    const cOpt = wsSens.getCell(r, sensOptIdx);
    cOpt.value = {
      formula: `INDEX(${qUncert}!$A$4:$A$${altEndUncertR},MATCH(${colLetter(sensEmvStarIdx)}${r},${sensAltStartL}${r}:${sensAltEndL}${r},0))`,
      result: matrix.alternatives[bestIdx]?.name ?? '',
    };
    cOpt.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cOpt.border = thinBorder;
    cOpt.alignment = { horizontal: 'center' };
  });

  // -----------------------------------------------------------------------
  // SHEET 4: CHK Audit Gate
  // -----------------------------------------------------------------------
  const wsChk = makeSheet('CHK');
  wsChk.columns = [{ width: 14 }, { width: 38 }, { width: 20 }, { width: 14 }, { width: 42 }];
  wsChk.mergeCells('A1:E1');
  wsChk.getCell('A1').value = isAr
    ? 'مُحْكَمْوِير — بوابة التحقق الهندسي لمحلل المصفوفات (CHK)'
    : 'MuhkamWare — Payoff Analyzer Engineering Audit Gate (CHK)';
  wsChk.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsChk.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChk.getRow(1).height = 30;

  [
    isAr ? 'الرمز' : 'Code',
    isAr ? 'قاعدة التحقق' : 'Audit Rule',
    isAr ? 'القياس' : 'Measured',
    isAr ? 'الحالة' : 'Status',
    isAr ? 'ملاحظات' : 'Notes',
  ].forEach((h, i) => {
    const c = wsChk.getCell(3, i + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const probOk = Math.abs(probSum - 1) <= 0.001;
  const alphaOk = alpha >= 0 && alpha <= 1;
  const parityOk = regretAnalysis.valid && regretAnalysis.evpiParityDiff <= 0.01;
  const payoffNumericOk = matrix.payoffs.flat().every((v) => Number.isFinite(v));

  const chkRows = [
    {
      id: 'CHK-01',
      title: isAr ? 'مجموع الاحتمالات = 100%' : 'State Probability Sum = 100%',
      measuredFormula: `${qInputs}!${probSumColL}5`,
      measuredResult: Number(probSum.toFixed(4)),
      measuredFmt: '0.0%',
      statusFormula: `IF(AND(ISNUMBER(${qInputs}!${probSumColL}5),ABS(${qInputs}!${probSumColL}5-1)<=0.001),"PASS","FAIL")`,
      ok: probOk,
      note: isAr ? 'التكامل الاحتمالي الكامل.' : 'Mutual exclusivity & exhaustive probabilities.',
    },
    {
      id: 'CHK-02',
      title: isAr ? 'نطاق معامل هورويكز α ∈ [0, 1]' : 'Hurwicz Alpha Range α ∈ [0, 1]',
      measuredFormula: `${qInputs}!B${paramHeaderRow}`,
      measuredResult: alpha,
      measuredFmt: '0.00',
      statusFormula: `IF(AND(ISNUMBER(${qInputs}!B${paramHeaderRow}),${qInputs}!B${paramHeaderRow}>=0,${qInputs}!B${paramHeaderRow}<=1),"PASS","FAIL")`,
      ok: alphaOk,
      note: isAr ? 'مؤشر الواقعية بين التفاؤل والتحفظ.' : 'Valid realism index between 0 and 1.',
    },
    {
      id: 'CHK-03',
      title: isAr ? 'اكتمال وصلاحية القيم الرقمية للعوائد' : 'Numeric Completeness of Payoff Matrix',
      measuredFormula: `COUNT(${qInputs}!C6:${lastStateCol}${altEndRow})`,
      measuredResult: numA * numS,
      measuredFmt: '0',
      statusFormula: `IF(COUNT(${qInputs}!C6:${lastStateCol}${altEndRow})=${numA * numS},"PASS","FAIL")`,
      ok: payoffNumericOk,
      note: isAr ? 'خلو مصفوفة العوائد من النصوص أو القيم الناقصة.' : 'All payoff cells contain numeric entries.',
    },
    {
      id: 'CHK-04',
      title: isAr ? 'تطابق Min(EOL) = EVPI' : 'Identity Check: Min(EOL) === EVPI',
      measuredFormula: `ABS(${qUncert}!B${minEolSummaryRow}-${qUncert}!B${evpiSummaryRow})`,
      measuredResult: regretAnalysis.valid ? regretAnalysis.evpiParityDiff : 0,
      measuredFmt: '#,##0.00',
      statusFormula: `IF(ABS(${qUncert}!B${minEolSummaryRow}-${qUncert}!B${evpiSummaryRow})<=0.01,"PASS","FAIL")`,
      ok: parityOk,
      note: isAr ? 'تحقق التطابق الرياضي بين الندم وقيمة المعلومات.' : 'Mathematical duality proof.',
    },
  ];

  chkRows.forEach((rule, idx) => {
    const r = 4 + idx;
    wsChk.getCell(r, 1).value = rule.id;
    wsChk.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChk.getCell(r, 1).border = thinBorder;
    wsChk.getCell(r, 1).alignment = { horizontal: 'center' };

    wsChk.getCell(r, 2).value = rule.title;
    wsChk.getCell(r, 2).border = thinBorder;

    const cm = wsChk.getCell(r, 3);
    cm.value = { formula: rule.measuredFormula, result: rule.measuredResult };
    cm.numFmt = rule.measuredFmt;
    cm.border = thinBorder;
    cm.alignment = { horizontal: 'center' };

    const cs = wsChk.getCell(r, 4);
    cs.value = { formula: rule.statusFormula, result: rule.ok ? 'PASS' : 'FAIL' };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: rule.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rule.ok ? GOOD_BG : BAD_BG } };
    cs.border = thinBorder;
    cs.alignment = { horizontal: 'center' };

    wsChk.getCell(r, 5).value = rule.note;
    wsChk.getCell(r, 5).border = thinBorder;
  });

  const gateRow = 9;
  const allOk = chkRows.every((c) => c.ok);
  wsChk.getCell(gateRow, 1).value = 'CHK-GATE';
  wsChk.getCell(gateRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(gateRow, 1).border = thinBorder;
  wsChk.getCell(gateRow, 1).alignment = { horizontal: 'center' };
  wsChk.getCell(gateRow, 2).value = isAr ? 'قرار الاعتماد النهائي' : 'Overall Audit Gate';
  wsChk.getCell(gateRow, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(gateRow, 2).border = thinBorder;
  wsChk.getCell(gateRow, 3).value = {
    formula: 'COUNTIF(D4:D7,"PASS")',
    result: chkRows.filter((c) => c.ok).length,
  };
  wsChk.getCell(gateRow, 3).numFmt = '0" / 4"';
  wsChk.getCell(gateRow, 3).border = thinBorder;
  wsChk.getCell(gateRow, 3).alignment = { horizontal: 'center' };
  const cGate = wsChk.getCell(gateRow, 4);
  cGate.value = { formula: 'IF(COUNTIF(D4:D7,"FAIL")=0,"PASS","FAIL")', result: allOk ? 'PASS' : 'FAIL' };
  cGate.font = { name: fontName, size: 11, bold: true, color: { argb: allOk ? GOOD_FG : BAD_FG } };
  cGate.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: allOk ? GOOD_BG : BAD_BG } };
  cGate.border = thinBorder;
  cGate.alignment = { horizontal: 'center' };
  wsChk.getCell(gateRow, 5).value = isAr ? 'يتطلب اجتياز القواعد الأربع.' : 'Requires 4/4 PASS.';
  wsChk.getCell(gateRow, 5).border = thinBorder;

  const protectOpts = {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    formatRows: true,
  };
  await wsInputs.protect('MuhkamWare2026', protectOpts);
  await wsUncert.protect('MuhkamWare2026', protectOpts);
  await wsSens.protect('MuhkamWare2026', protectOpts);
  await wsChk.protect('MuhkamWare2026', protectOpts);

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadPayoffTableAnalyzerWorkbook(
  opts: PayoffAnalyzerWorkbookOptions
): Promise<void> {
  const bytes = await buildPayoffTableAnalyzerWorkbook(opts);
  triggerXlsxDownload(bytes, PAYOFF_ANALYZER_EXCEL_FILENAME);
}

// =========================================================================
// 3. MuhkamWare_BreakEven_Model.xlsx
//    Sheets: Break-Even Analysis | Chart Data | CHK
// =========================================================================

export interface BreakEvenWorkbookOptions {
  lang: AppLang;
  input: BreakEvenInput;
  currency?: string;
}

export async function buildBreakEvenWorkbook(
  opts: BreakEvenWorkbookOptions
): Promise<Uint8Array> {
  const { lang, input } = opts;
  const isAr = lang === 'ar';
  const currency = opts.currency || 'SAR';
  const evalRes = evaluateBreakEvenAnalysis(input);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'MuhkamWare (مُحْكَمْوِير)';
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  const fontName = isAr ? 'Tahoma' : 'Calibri';
  const makeSheet = (title: string) => {
    const ws = wb.addWorksheet(title, { views: [{ rightToLeft: isAr }] });
    ws.properties.defaultRowHeight = 22;
    return ws;
  };

  const qMain = quoteSheet('Break-Even Analysis');
  const qChart = quoteSheet('Chart Data');

  // -----------------------------------------------------------------------
  // SHEET 1: Break-Even Analysis
  // -----------------------------------------------------------------------
  const wsMain = makeSheet('Break-Even Analysis');
  wsMain.columns = [
    { width: 38 },
    { width: 22 },
    { width: 16 },
    { width: 42 },
  ];

  wsMain.mergeCells('A1:D1');
  wsMain.getCell('A1').value = isAr
    ? `مُحْكَمْوِير — نموذج تحليل نقطة التعادل والتكلفة والحجم والربح (${currency})`
    : `MuhkamWare — Break-Even & CVP Engineering Model (${currency})`;
  wsMain.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsMain.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsMain.getRow(1).height = 32;

  wsMain.mergeCells('A2:D2');
  wsMain.getCell('A2').value = isAr
    ? 'الخلايا الزرقاء (#EEF4FB) مفتوحة لتغيير FC / VC / P / Q؛ خلايا المعادلات والمخرجات محمية بكلمة مرور (MuhkamWare2026).'
    : 'Light-blue input cells (#EEF4FB) are editable (FC, VC, P, Q, Target Profit); all formulas and CHK gates are protected (MuhkamWare2026).';
  wsMain.getCell('A2').font = { name: fontName, size: 9, italic: true, color: { argb: NAVY_SUB } };
  wsMain.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBTLE_BG } };

  // Section 1: Inputs (Rows 4..9)
  wsMain.getCell('A4').value = isAr ? '1. المدخلات الأساسية (Inputs)' : '1. Core CVP Inputs';
  wsMain.getCell('B4').value = isAr ? 'القيمة' : 'Value';
  wsMain.getCell('C4').value = isAr ? 'الوحدة' : 'Unit';
  wsMain.getCell('D4').value = isAr ? 'الشرح الهندسي' : 'Engineering Definition';
  for (let c = 1; c <= 4; c++) {
    const cell = wsMain.getCell(4, c);
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center' };
  }

  const inputRows = [
    {
      row: 5,
      label: isAr ? 'التكاليف الثابتة الإجمالية (FC)' : 'Total Fixed Costs (FC)',
      val: input.fixedCosts,
      fmt: '#,##0.00',
      unit: currency,
      note: isAr ? 'الإيجارات والرواتب الثابتة والإهلاك.' : 'Overhead, rent, depreciation independent of volume.',
      min: 0,
    },
    {
      row: 6,
      label: isAr ? 'التكلفة المتغيرة للوحدة (VC)' : 'Variable Cost per Unit (VC)',
      val: input.variableCostPerUnit,
      fmt: '#,##0.00',
      unit: `${currency}/u`,
      note: isAr ? 'تكلفة المواد والطاقة والتغليف لكل وحدة.' : 'Direct materials, unit energy, and packaging cost.',
      min: 0,
    },
    {
      row: 7,
      label: isAr ? 'سعر البيع للوحدة (P)' : 'Selling Price per Unit (P)',
      val: input.sellingPricePerUnit,
      fmt: '#,##0.00',
      unit: `${currency}/u`,
      note: isAr ? 'يجب أن يكون أكبر تماماً من VC.' : 'Must strictly exceed variable cost (P > VC).',
      min: 0.01,
    },
    {
      row: 8,
      label: isAr ? 'حجم المبيعات المتوقع (Q)' : 'Expected Sales Volume (Q)',
      val: input.expectedUnits,
      fmt: '#,##0',
      unit: isAr ? 'وحدة' : 'Units',
      note: isAr ? 'الكمية المخطط إنتاجها وبيعها في الفترة.' : 'Planned production and sales units per period.',
      min: 0,
    },
    {
      row: 9,
      label: isAr ? 'الربح التشغيلي المستهدف (Target Profit)' : 'Target Operating Profit',
      val: input.targetProfit ?? 0,
      fmt: '#,##0.00',
      unit: currency,
      note: isAr ? 'الربح المطلوب لحساب كمية المبيعات اللازمة.' : 'Desired operating income before tax.',
      min: 0,
    },
  ];

  inputRows.forEach((item) => {
    wsMain.getCell(item.row, 1).value = item.label;
    wsMain.getCell(item.row, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsMain.getCell(item.row, 1).border = thinBorder;

    const cv = wsMain.getCell(item.row, 2);
    cv.value = item.val;
    cv.numFmt = item.fmt;
    cv.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    cv.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cv.border = thinBorder;
    cv.alignment = { horizontal: 'center' };
    cv.protection = { locked: false };
    cv.dataValidation = {
      type: 'decimal',
      operator: 'greaterThanOrEqual',
      allowBlank: false,
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'CHK-BE',
      error: isAr ? 'يرجى إدخال رقم صالح غير سالب.' : 'Enter a valid non-negative value.',
      formulae: [item.min],
    };

    wsMain.getCell(item.row, 3).value = item.unit;
    wsMain.getCell(item.row, 3).border = thinBorder;
    wsMain.getCell(item.row, 3).alignment = { horizontal: 'center' };

    wsMain.getCell(item.row, 4).value = item.note;
    wsMain.getCell(item.row, 4).border = thinBorder;
  });

  // Section 2: Native CVP Formula Outputs (Rows 11..21)
  wsMain.getCell('A11').value = isAr ? '2. المخرجات والحسابات التلقائية' : '2. Automated CVP Calculations';
  wsMain.getCell('B11').value = isAr ? 'النتيجة' : 'Computed Value';
  wsMain.getCell('C11').value = isAr ? 'الوحدة' : 'Unit';
  wsMain.getCell('D11').value = isAr ? 'المعادلة الرياضية' : 'Formula Logic';
  for (let c = 1; c <= 4; c++) {
    const cell = wsMain.getCell(11, c);
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center' };
  }

  const r = evalRes.results;
  const outputRows = [
    {
      row: 12,
      label: isAr ? 'هامش المساهمة للوحدة (CM = P - VC)' : 'Unit Contribution Margin (CM)',
      formula: 'B7-B6',
      result: input.sellingPricePerUnit - input.variableCostPerUnit,
      fmt: '#,##0.00',
      unit: `${currency}/u`,
      note: 'CM = P − VC',
      highlight: false,
    },
    {
      row: 13,
      label: isAr ? 'نسبة هامش المساهمة (CMR %)' : 'Contribution Margin Ratio (CMR %)',
      formula: 'IF(B7>0,B12/B7,0)',
      result: r ? r.contributionMarginRatio : 0,
      fmt: '0.0%',
      unit: '%',
      note: 'CMR = CM / P',
      highlight: false,
    },
    {
      row: 14,
      label: isAr ? 'نقطة التعادل بالوحدات (دقيق)' : 'Break-Even Units (Exact)',
      formula: 'IF(B12>0,B5/B12,0)',
      result: r ? r.breakEvenUnits : 0,
      fmt: '#,##0.00',
      unit: isAr ? 'وحدة' : 'Units',
      note: 'BEP Units = FC / (P − VC)',
      highlight: true,
    },
    {
      row: 15,
      label: isAr ? 'نقطة التعادل بالوحدات (مقرب للأعلى)' : 'Break-Even Units (Rounded Up)',
      formula: 'IF(B12>0,ROUNDUP(B14,0),0)',
      result: r ? r.breakEvenUnitsCeil : 0,
      fmt: '#,##0',
      unit: isAr ? 'وحدة' : 'Units',
      note: 'Ceiling of BEP Units',
      highlight: true,
    },
    {
      row: 16,
      label: isAr ? 'قيمة مبيعات التعادل (BEP Value)' : 'Break-Even Revenue (BEP Value)',
      formula: 'B14*B7',
      result: r ? r.breakEvenRevenue : 0,
      fmt: '#,##0.00',
      unit: currency,
      note: 'BEP Value = BEP Units × P',
      highlight: true,
    },
    {
      row: 17,
      label: isAr ? 'إجمالي الإيرادات المتوقعة (TR)' : 'Expected Total Revenue (TR)',
      formula: 'B8*B7',
      result: r ? r.totalRevenueAtExpected : input.expectedUnits * input.sellingPricePerUnit,
      fmt: '#,##0.00',
      unit: currency,
      note: 'TR = Q × P',
      highlight: false,
    },
    {
      row: 18,
      label: isAr ? 'إجمالي التكاليف عند Q (TC)' : 'Expected Total Cost (TC)',
      formula: 'B5+B8*B6',
      result: r ? r.totalCostAtExpected : input.fixedCosts + input.expectedUnits * input.variableCostPerUnit,
      fmt: '#,##0.00',
      unit: currency,
      note: 'TC = FC + Q × VC',
      highlight: false,
    },
    {
      row: 19,
      label: isAr ? 'صافي الربح التشغيلي عند Q (EBIT)' : 'Operating Profit at Q',
      formula: 'B17-B18',
      result: r ? r.operatingProfitAtExpected : 0,
      fmt: '#,##0.00',
      unit: currency,
      note: 'Profit = TR − TC',
      highlight: true,
    },
    {
      row: 20,
      label: isAr ? 'هامش الأمان بالوحدات (MOS Units)' : 'Margin of Safety (Units)',
      formula: 'B8-B14',
      result: r ? r.marginOfSafetyUnits : 0,
      fmt: '#,##0.00',
      unit: isAr ? 'وحدة' : 'Units',
      note: 'MOS = Q − BEP Units',
      highlight: false,
    },
    {
      row: 21,
      label: isAr ? 'نسبة هامش الأمان (MOS %)' : 'Margin of Safety Ratio (MOS %)',
      formula: 'IF(B8>0,B20/B8,0)',
      result: r ? r.marginOfSafetyPercent / 100 : 0,
      fmt: '0.0%',
      unit: '%',
      note: 'MOS% = (Q − BEP) / Q',
      highlight: true,
    },
    {
      row: 22,
      label: isAr ? 'الوحدات المطلوبة للربح المستهدف' : 'Units Required for Target Profit',
      formula: 'IF(B12>0,(B5+B9)/B12,0)',
      result: r && r.unitsForTargetProfit !== null ? r.unitsForTargetProfit : 0,
      fmt: '#,##0',
      unit: isAr ? 'وحدة' : 'Units',
      note: 'Q_target = (FC + Target) / CM',
      highlight: false,
    },
  ];

  outputRows.forEach((out) => {
    wsMain.getCell(out.row, 1).value = out.label;
    wsMain.getCell(out.row, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsMain.getCell(out.row, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: out.highlight ? GOLD_BG : 'FFFFFF' } };
    wsMain.getCell(out.row, 1).border = thinBorder;

    const cv = wsMain.getCell(out.row, 2);
    cv.value = { formula: out.formula, result: out.result };
    cv.numFmt = out.fmt;
    cv.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_FG } };
    cv.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: out.highlight ? GOLD_BG : 'FFFFFF' } };
    cv.border = thinBorder;
    cv.alignment = { horizontal: 'center' };

    wsMain.getCell(out.row, 3).value = out.unit;
    wsMain.getCell(out.row, 3).border = thinBorder;
    wsMain.getCell(out.row, 3).alignment = { horizontal: 'center' };

    wsMain.getCell(out.row, 4).value = out.note;
    wsMain.getCell(out.row, 4).border = thinBorder;
  });

  // -----------------------------------------------------------------------
  // SHEET 2: Chart Data (0..maxUnits CVP schedule via live Excel formulas)
  // -----------------------------------------------------------------------
  const wsChart = makeSheet('Chart Data');
  wsChart.columns = [
    { width: 16 },
    { width: 18 },
    { width: 18 },
    { width: 20 },
    { width: 18 },
  ];
  wsChart.mergeCells('A1:E1');
  wsChart.getCell('A1').value = isAr
    ? `جدول بيانات منحنى التعادل (الإيرادات مقابل التكاليف) — ${currency}`
    : `Break-Even Curve Data Schedule (Revenue vs. Total Cost) — ${currency}`;
  wsChart.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsChart.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChart.getRow(1).height = 30;

  [
    isAr ? 'الوحدات (Units)' : 'Units',
    isAr ? 'التكاليف الثابتة (FC)' : 'Fixed Cost (FC)',
    isAr ? 'التكاليف الكلية (TC)' : 'Total Cost (TC)',
    isAr ? 'الإيرادات الكلية (TR)' : 'Total Revenue (TR)',
    isAr ? 'الربح / الخسارة' : 'Operating Profit',
  ].forEach((h, i) => {
    const c = wsChart.getCell(3, i + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const maxUnitsEst = Math.max(
    10,
    Math.ceil(Math.max((r?.breakEvenUnits ?? 100) * 2, input.expectedUnits * 1.3))
  );
  const steps = 10;
  for (let idx = 0; idx <= steps; idx++) {
    const rowNum = 4 + idx;
    const frac = idx / steps;
    const uEst = Math.round(maxUnitsEst * frac);
    const fcEst = input.fixedCosts;
    const tcEst = input.fixedCosts + uEst * input.variableCostPerUnit;
    const trEst = uEst * input.sellingPricePerUnit;

    const cU = wsChart.getCell(rowNum, 1);
    cU.value = {
      formula: `ROUND(MAX(10,CEILING(MAX(${qMain}!$B$14*2,${qMain}!$B$8*1.3),1))*${idx}/${steps},0)`,
      result: uEst,
    };
    cU.numFmt = '#,##0';
    cU.border = thinBorder;
    cU.alignment = { horizontal: 'center' };

    const cFc = wsChart.getCell(rowNum, 2);
    cFc.value = { formula: `${qMain}!$B$5`, result: fcEst };
    cFc.numFmt = '#,##0.00';
    cFc.border = thinBorder;
    cFc.alignment = { horizontal: 'center' };

    const cTc = wsChart.getCell(rowNum, 3);
    cTc.value = { formula: `${qMain}!$B$5+A${rowNum}*${qMain}!$B$6`, result: tcEst };
    cTc.numFmt = '#,##0.00';
    cTc.border = thinBorder;
    cTc.alignment = { horizontal: 'center' };

    const cTr = wsChart.getCell(rowNum, 4);
    cTr.value = { formula: `A${rowNum}*${qMain}!$B$7`, result: trEst };
    cTr.numFmt = '#,##0.00';
    cTr.border = thinBorder;
    cTr.alignment = { horizontal: 'center' };

    const cPr = wsChart.getCell(rowNum, 5);
    cPr.value = { formula: `D${rowNum}-C${rowNum}`, result: trEst - tcEst };
    cPr.numFmt = '#,##0.00';
    cPr.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: trEst - tcEst >= 0 ? GOOD_FG : BAD_FG },
    };
    cPr.border = thinBorder;
    cPr.alignment = { horizontal: 'center' };
  }

  // -----------------------------------------------------------------------
  // SHEET 3: CHK Audit Sheet
  // -----------------------------------------------------------------------
  const wsChk = makeSheet('CHK');
  wsChk.columns = [{ width: 14 }, { width: 38 }, { width: 20 }, { width: 14 }, { width: 42 }];
  wsChk.mergeCells('A1:E1');
  wsChk.getCell('A1').value = isAr
    ? 'مُحْكَمْوِير — بوابة التحقق الهندسي لنقطة التعادل (CHK)'
    : 'MuhkamWare — Break-Even Audit Gate (CHK)';
  wsChk.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsChk.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChk.getRow(1).height = 30;

  [
    isAr ? 'الرمز' : 'Code',
    isAr ? 'قاعدة التحقق' : 'Audit Rule',
    isAr ? 'القيمة' : 'Measured',
    isAr ? 'الحالة' : 'Status',
    isAr ? 'الملاحظة' : 'Notes',
  ].forEach((h, i) => {
    const c = wsChk.getCell(3, i + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const beChk1 =
    Number.isFinite(input.fixedCosts) &&
    input.fixedCosts >= 0 &&
    Number.isFinite(input.variableCostPerUnit) &&
    input.variableCostPerUnit >= 0 &&
    Number.isFinite(input.sellingPricePerUnit) &&
    input.sellingPricePerUnit > 0;
  const beChk2 = beChk1 && input.sellingPricePerUnit > input.variableCostPerUnit;
  const beChk3 = Number.isFinite(input.expectedUnits) && input.expectedUnits >= 0;
  const mosFraction = r ? r.marginOfSafetyPercent / 100 : 0;
  const beChk4 = beChk2 && mosFraction >= 0;

  const beRules = [
    {
      id: 'CHK-BE-01',
      title: isAr ? 'صلاحية التكاليف وسعر البيع (FC, VC ≥ 0, P > 0)' : 'Valid Costs & Positive Price (P > 0)',
      measuredFormula: `${qMain}!B7`,
      measuredResult: input.sellingPricePerUnit,
      fmt: '#,##0.00',
      statusFormula: `IF(AND(ISNUMBER(${qMain}!B5),ISNUMBER(${qMain}!B6),ISNUMBER(${qMain}!B7),${qMain}!B5>=0,${qMain}!B6>=0,${qMain}!B7>0),"PASS","FAIL")`,
      ok: beChk1,
      note: isAr ? 'التكاليف غير سالبة وسعر البيع موجب.' : 'Costs >= 0 and Selling Price > 0.',
    },
    {
      id: 'CHK-BE-02',
      title: isAr ? 'إيجابية هامش المساهمة (P > VC)' : 'Positive Contribution Margin (P > VC)',
      measuredFormula: `${qMain}!B12`,
      measuredResult: input.sellingPricePerUnit - input.variableCostPerUnit,
      fmt: '#,##0.00',
      statusFormula: `IF(AND(ISNUMBER(${qMain}!B12),${qMain}!B12>0),"PASS","FAIL")`,
      ok: beChk2,
      note: isAr ? 'بدون CM > 0 لا يمكن تغطية التكاليف الثابتة.' : 'Break-even unreachable unless P > VC.',
    },
    {
      id: 'CHK-BE-03',
      title: isAr ? 'اكتمال وصلاحية الحجم Q وبيانات الرسم' : 'Volume Q & Chart Schedule Completeness',
      measuredFormula: `COUNT(${qChart}!A4:D14)`,
      measuredResult: 44,
      fmt: '0',
      statusFormula: `IF(AND(ISNUMBER(${qMain}!B8),${qMain}!B8>=0,COUNT(${qChart}!A4:D14)=44),"PASS","FAIL")`,
      ok: beChk3,
      note: isAr ? 'كل صفوف جدول المنحنى رقمية وصالحة.' : 'All 11 chart schedule rows verified.',
    },
    {
      id: 'CHK-BE-04',
      title: isAr ? 'سلامة الربحية وتغطية التعادل (Q ≥ BEP)' : 'Operating Profit Coverage (Q ≥ BEP)',
      measuredFormula: `${qMain}!B21`,
      measuredResult: mosFraction,
      fmt: '0.0%',
      statusFormula: `IF(AND(ISNUMBER(${qMain}!B21),${qMain}!B21>=0),"PASS","FAIL")`,
      ok: beChk4,
      note: isAr ? 'هامش الأمان غير سالب يضمن عدم التشغيل بخسارة.' : 'Non-negative Margin of Safety prevents operating loss.',
    },
  ];

  beRules.forEach((rule, idx) => {
    const rowNum = 4 + idx;
    wsChk.getCell(rowNum, 1).value = rule.id;
    wsChk.getCell(rowNum, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChk.getCell(rowNum, 1).border = thinBorder;
    wsChk.getCell(rowNum, 1).alignment = { horizontal: 'center' };

    wsChk.getCell(rowNum, 2).value = rule.title;
    wsChk.getCell(rowNum, 2).border = thinBorder;

    const cm = wsChk.getCell(rowNum, 3);
    cm.value = { formula: rule.measuredFormula, result: rule.measuredResult };
    cm.numFmt = rule.fmt;
    cm.border = thinBorder;
    cm.alignment = { horizontal: 'center' };

    const cs = wsChk.getCell(rowNum, 4);
    cs.value = { formula: rule.statusFormula, result: rule.ok ? 'PASS' : 'FAIL' };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: rule.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rule.ok ? GOOD_BG : BAD_BG } };
    cs.border = thinBorder;
    cs.alignment = { horizontal: 'center' };

    wsChk.getCell(rowNum, 5).value = rule.note;
    wsChk.getCell(rowNum, 5).border = thinBorder;
  });

  const allBeOk = beChk1 && beChk2 && beChk3 && beChk4;
  wsChk.getCell(9, 1).value = 'CHK-GATE';
  wsChk.getCell(9, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(9, 1).border = thinBorder;
  wsChk.getCell(9, 1).alignment = { horizontal: 'center' };
  wsChk.getCell(9, 2).value = isAr ? 'الاعتماد النهائي لنموذج التعادل' : 'Break-Even Model Gate';
  wsChk.getCell(9, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(9, 2).border = thinBorder;
  wsChk.getCell(9, 3).value = {
    formula: 'COUNTIF(D4:D7,"PASS")',
    result: beRules.filter((x) => x.ok).length,
  };
  wsChk.getCell(9, 3).numFmt = '0" / 4"';
  wsChk.getCell(9, 3).border = thinBorder;
  wsChk.getCell(9, 3).alignment = { horizontal: 'center' };
  const cBeGate = wsChk.getCell(9, 4);
  cBeGate.value = { formula: 'IF(COUNTIF(D4:D7,"FAIL")=0,"PASS","FAIL")', result: allBeOk ? 'PASS' : 'FAIL' };
  cBeGate.font = { name: fontName, size: 11, bold: true, color: { argb: allBeOk ? GOOD_FG : BAD_FG } };
  cBeGate.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: allBeOk ? GOOD_BG : BAD_BG } };
  cBeGate.border = thinBorder;
  cBeGate.alignment = { horizontal: 'center' };
  wsChk.getCell(9, 5).value = isAr ? 'الاعتماد الكامل عند 4/4 PASS.' : 'Full sign-off at 4/4 PASS.';
  wsChk.getCell(9, 5).border = thinBorder;

  const protectOpts = {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    formatRows: true,
  };
  await wsMain.protect('MuhkamWare2026', protectOpts);
  await wsChart.protect('MuhkamWare2026', protectOpts);
  await wsChk.protect('MuhkamWare2026', protectOpts);

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadBreakEvenWorkbook(
  opts: BreakEvenWorkbookOptions
): Promise<void> {
  const bytes = await buildBreakEvenWorkbook(opts);
  triggerXlsxDownload(bytes, BREAK_EVEN_EXCEL_FILENAME);
}

// =========================================================================
// 4. MuhkamWare_Queuing_Model.xlsx (M/M/1 & Sensitivity_Analysis & CHK)
// =========================================================================

export interface QueuingMM1WorkbookOptions {
  lang: AppLang;
  input: MM1Input;
}

export async function buildQueuingMM1Workbook(
  opts: QueuingMM1WorkbookOptions
): Promise<Uint8Array> {
  const { lang, input } = opts;
  const isAr = lang === 'ar';
  const mm1 = solveMM1(input);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'MuhkamWare (مُحْكَمْوِير)';
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  const fontName = isAr ? 'Tahoma' : 'Calibri';
  const makeSheet = (title: string) => {
    const ws = wb.addWorksheet(title, { views: [{ rightToLeft: isAr }] });
    ws.properties.defaultRowHeight = 22;
    return ws;
  };

  const qCalc = quoteSheet('M_M_1_Calculator');
  const qSens = quoteSheet('Sensitivity_Analysis');

  // -----------------------------------------------------------------------
  // SHEET 1: M_M_1_Calculator
  // -----------------------------------------------------------------------
  const ws1 = makeSheet('M_M_1_Calculator');
  ws1.columns = [{ width: 34 }, { width: 22 }, { width: 28 }];

  ws1.mergeCells('A1:C1');
  ws1.getCell('A1').value = isAr
    ? 'نموذج نظرية الطوابير (M/M/1) - مُحْكَمْوِير'
    : 'MuhkamWare — M/M/1 Queuing Theory Model';
  ws1.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  ws1.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  ws1.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
  ws1.getRow(1).height = 32;

  ws1.mergeCells('A2:C2');
  ws1.getCell('A2').value = isAr
    ? 'الخلايا الزرقاء (#EEF4FB) مفتوحة لتغيير λ و μ؛ جميع المؤشرات والتحذيرات تتحدث تلقائياً (كلمة فك الحماية: MuhkamWare2026).'
    : 'Blue input cells (#EEF4FB) are editable (λ, μ); performance metrics and stability checks auto-update (MuhkamWare2026).';
  ws1.getCell('A2').font = { name: fontName, size: 9, italic: true, color: { argb: NAVY_SUB } };
  ws1.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBTLE_BG } };

  const inDefs = [
    {
      row: 3,
      label: isAr ? 'معدل الوصول (λ — عميل/ساعة)' : 'Arrival Rate (λ — cust/hr)',
      val: input.lambda,
      note: isAr ? 'متوسط عدد الواصلين في الساعة' : 'Mean arrivals per hour',
      min: 0,
    },
    {
      row: 4,
      label: isAr ? 'معدل الخدمة (μ — عميل/ساعة)' : 'Service Rate (μ — cust/hr)',
      val: input.mu,
      note: isAr ? 'الطاقة الاستيعابية للخادم الواحد' : 'Mean service completions per hour',
      min: 0.01,
    },
  ];

  inDefs.forEach((item) => {
    const lbl = ws1.getCell(item.row, 1);
    lbl.value = item.label;
    lbl.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    lbl.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    lbl.border = thinBorder;

    const valCell = ws1.getCell(item.row, 2);
    valCell.value = item.val;
    valCell.numFmt = '0.00';
    valCell.font = { name: fontName, size: 11, bold: true, color: { argb: INPUT_FG } };
    valCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    valCell.border = thinBorder;
    valCell.alignment = { horizontal: 'center' };
    valCell.protection = { locked: false };
    valCell.dataValidation = {
      type: 'decimal',
      operator: 'greaterThanOrEqual',
      allowBlank: false,
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'CHK-Q',
      error: isAr ? 'أدخل قيمة رقمية صالحة.' : 'Enter a valid positive rate.',
      formulae: [item.min],
    };

    const noteCell = ws1.getCell(item.row, 3);
    noteCell.value = item.note;
    noteCell.font = { name: fontName, size: 9, color: { argb: '5A6B7C' } };
    noteCell.border = thinBorder;
  });

  // Metrics header Row 5
  ws1.getCell('A5').value = isAr ? 'مؤشرات الأداء (M/M/1)' : 'Performance Metrics (M/M/1)';
  ws1.getCell('B5').value = isAr ? 'القيمة المحسوبة' : 'Computed Output';
  ws1.getCell('C5').value = isAr ? 'الملاحظة والمعادلة' : 'Formula & Notes';
  for (let c = 1; c <= 3; c++) {
    const cell = ws1.getCell(5, c);
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: 'FFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY_SUB } };
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center' };
  }

  const metricRows = [
    {
      row: 6,
      label: isAr ? 'استخدام المخدم (ρ)' : 'Server Utilization (ρ)',
      formula: 'IF(B4>0,B3/B4,0)',
      result: mm1.valid ? mm1.rho : 0,
      fmt: '0.00%',
      note: isAr ? 'يجب أن يكون < 100% (λ < μ)' : 'Must remain < 100% (λ < μ)',
      highlight: true,
    },
    {
      row: 7,
      label: isAr ? 'متوسط عدد العملاء في النظام (L)' : 'Customers in System (L)',
      formula: 'IF(B3>=B4,"∞",B3/(B4-B3))',
      result: mm1.stable ? mm1.L : '∞',
      fmt: '0.0000',
      note: 'L = λ / (μ − λ)',
      highlight: false,
    },
    {
      row: 8,
      label: isAr ? 'متوسط الزمن في النظام W (ساعة)' : 'Time in System W (hr)',
      formula: 'IF(B3>=B4,"∞",1/(B4-B3))',
      result: mm1.stable ? mm1.W_hours : '∞',
      fmt: '0.0000',
      note: 'W = 1 / (μ − λ)',
      highlight: false,
    },
    {
      row: 9,
      label: isAr ? 'متوسط الزمن في النظام W (دقيقة)' : 'Time in System W (min)',
      formula: 'IF(B3>=B4,"∞",60/(B4-B3))',
      result: mm1.stable ? mm1.W_minutes : '∞',
      fmt: '0.00',
      note: 'W_min = W × 60',
      highlight: false,
    },
    {
      row: 10,
      label: isAr ? 'طول طابور الانتظار (Lq)' : 'Avg Queue Length (Lq)',
      formula: 'IF(B3>=B4,"∞",(B3^2)/(B4*(B4-B3)))',
      result: mm1.stable ? mm1.Lq : '∞',
      fmt: '0.0000',
      note: 'Lq = λ² / (μ·(μ − λ))',
      highlight: true,
    },
    {
      row: 11,
      label: isAr ? 'زمن انتظار الطابور Wq (ساعة)' : 'Queue Wait Time Wq (hr)',
      formula: 'IF(B3>=B4,"∞",B3/(B4*(B4-B3)))',
      result: mm1.stable ? mm1.Wq_hours : '∞',
      fmt: '0.0000',
      note: 'Wq = λ / (μ·(μ − λ))',
      highlight: false,
    },
    {
      row: 12,
      label: isAr ? 'زمن انتظار الطابور Wq (دقيقة)' : 'Queue Wait Time Wq (min)',
      formula: 'IF(B3>=B4,"∞",(B3/(B4*(B4-B3)))*60)',
      result: mm1.stable ? mm1.Wq_minutes : '∞',
      fmt: '0.00',
      note: 'Wq_min = Wq × 60',
      highlight: true,
    },
  ];

  metricRows.forEach((m) => {
    const c1 = ws1.getCell(m.row, 1);
    c1.value = m.label;
    c1.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: m.highlight ? GOLD_BG : 'FFFFFF' } };
    c1.border = thinBorder;

    const c2 = ws1.getCell(m.row, 2);
    c2.value = { formula: m.formula, result: m.result };
    c2.numFmt = m.fmt;
    c2.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_FG } };
    c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: m.highlight ? GOLD_BG : GOOD_BG } };
    c2.border = thinBorder;
    c2.alignment = { horizontal: 'center' };

    const c3 = ws1.getCell(m.row, 3);
    c3.value = m.note;
    c3.font = { name: fontName, size: 9, color: { argb: '5A6B7C' } };
    c3.border = thinBorder;
  });

  // Stability status row 14
  ws1.getCell('A14').value = isAr ? 'حالة النظام:' : 'System Stability:';
  ws1.getCell('A14').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  ws1.getCell('A14').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  ws1.getCell('A14').border = thinBorder;

  const statusCell = ws1.getCell('B14');
  const stableText = isAr ? '✅ نظام مستقر' : '✅ System Stable';
  const unstableText = isAr ? '⚠️ نظام غير مستقر' : '⚠️ System Unstable';
  statusCell.value = {
    formula: `IF(B3>=B4,"${unstableText}","${stableText}")`,
    result: mm1.stable ? stableText : unstableText,
  };
  statusCell.font = {
    name: fontName,
    size: 10,
    bold: true,
    color: { argb: mm1.stable ? GOOD_FG : BAD_FG },
  };
  statusCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: mm1.stable ? GOOD_BG : BAD_BG },
  };
  statusCell.border = thinBorder;
  statusCell.alignment = { horizontal: 'center' };

  ws1.getCell('C14').value = isAr
    ? 'شرط الاستقرار: λ < μ'
    : 'Stability rule: λ < μ';
  ws1.getCell('C14').border = thinBorder;

  // -----------------------------------------------------------------------
  // SHEET 2: Sensitivity_Analysis
  // -----------------------------------------------------------------------
  const ws2 = makeSheet('Sensitivity_Analysis');
  ws2.columns = [
    { width: 20 },
    { width: 18 },
    { width: 22 },
    { width: 20 },
    { width: 20 },
    { width: 22 },
    { width: 20 },
  ];

  ws2.mergeCells('A1:G1');
  ws2.getCell('A1').value = isAr
    ? 'محاكاة تأثير زيادة معدل الخدمة (μ) على أداء النظام'
    : 'Service Rate (μ) Sensitivity Analysis — M/M/1';
  ws2.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  ws2.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  ws2.getRow(1).height = 30;

  [
    isAr ? 'معدل الخدمة (μ)' : 'Service Rate (μ)',
    isAr ? 'الاستخدام (ρ)' : 'Utilization (ρ)',
    isAr ? 'الزمن بالنظام W (ساعة)' : 'Time in System W (hr)',
    isAr ? 'الزمن بالنظام W (دقيقة)' : 'Time in System W (min)',
    isAr ? 'طول الطابور (Lq)' : 'Queue Length (Lq)',
    isAr ? 'انتظار الطابور Wq (دقيقة)' : 'Queue Wait Wq (min)',
    isAr ? 'حالة الاستقرار' : 'Stability Status',
  ].forEach((h, idx) => {
    const c = ws2.getCell(3, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  const lam = input.lambda > 0 ? input.lambda : 10;
  const muGrid =
    Math.abs(lam - 10) < 1e-6
      ? [10, 11, 12, 15, 20, 25]
      : [
          Number(lam.toFixed(2)),
          Number((lam * 1.1).toFixed(2)),
          Number((lam * 1.2).toFixed(2)),
          Number((lam * 1.5).toFixed(2)),
          Number((lam * 2).toFixed(2)),
          Number((lam * 2.5).toFixed(2)),
        ];

  muGrid.forEach((muVal, idx) => {
    const r = 4 + idx;
    const scRes = solveMM1({ lambda: lam, mu: muVal });
    const rowStable = scRes.valid && scRes.stable;

    const cMu = ws2.getCell(r, 1);
    cMu.value = muVal;
    cMu.numFmt = '0.00';
    cMu.font = { name: fontName, size: 10, bold: true, color: { argb: INPUT_FG } };
    cMu.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cMu.border = thinBorder;
    cMu.alignment = { horizontal: 'center' };
    cMu.protection = { locked: false };

    const cRho = ws2.getCell(r, 2);
    cRho.value = { formula: `IF(A${r}>0,${qCalc}!$B$3/A${r},0)`, result: scRes.rho };
    cRho.numFmt = '0.0%';
    cRho.border = thinBorder;
    cRho.alignment = { horizontal: 'center' };

    const cW = ws2.getCell(r, 3);
    cW.value = {
      formula: `IF(A${r}<=${qCalc}!$B$3,"∞",1/(A${r}-${qCalc}!$B$3))`,
      result: rowStable ? scRes.W_hours : '∞',
    };
    cW.numFmt = '0.0000';
    cW.border = thinBorder;
    cW.alignment = { horizontal: 'center' };

    const cWmin = ws2.getCell(r, 4);
    cWmin.value = {
      formula: `IF(A${r}<=${qCalc}!$B$3,"∞",60/(A${r}-${qCalc}!$B$3))`,
      result: rowStable ? scRes.W_minutes : '∞',
    };
    cWmin.numFmt = '0.00';
    cWmin.border = thinBorder;
    cWmin.alignment = { horizontal: 'center' };

    const cLq = ws2.getCell(r, 5);
    cLq.value = {
      formula: `IF(A${r}<=${qCalc}!$B$3,"∞",(${qCalc}!$B$3^2)/(A${r}*(A${r}-${qCalc}!$B$3)))`,
      result: rowStable ? scRes.Lq : '∞',
    };
    cLq.numFmt = '0.0000';
    cLq.border = thinBorder;
    cLq.alignment = { horizontal: 'center' };

    const cWqMin = ws2.getCell(r, 6);
    cWqMin.value = {
      formula: `IF(A${r}<=${qCalc}!$B$3,"∞",(${qCalc}!$B$3/(A${r}*(A${r}-${qCalc}!$B$3)))*60)`,
      result: rowStable ? scRes.Wq_minutes : '∞',
    };
    cWqMin.numFmt = '0.00';
    cWqMin.border = thinBorder;
    cWqMin.alignment = { horizontal: 'center' };

    const cSt = ws2.getCell(r, 7);
    const stLbl = rowStable
      ? isAr
        ? 'مستقر'
        : 'Stable'
      : isAr
      ? 'غير مستقر'
      : 'Unstable';
    cSt.value = {
      formula: `IF(A${r}<=${qCalc}!$B$3,"${isAr ? 'غير مستقر' : 'Unstable'}","${isAr ? 'مستقر' : 'Stable'}")`,
      result: stLbl,
    };
    cSt.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: rowStable ? GOOD_FG : BAD_FG },
    };
    cSt.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: rowStable ? GOOD_BG : BAD_BG },
    };
    cSt.border = thinBorder;
    cSt.alignment = { horizontal: 'center' };
  });

  // -----------------------------------------------------------------------
  // SHEET 3: CHK Audit Sheet
  // -----------------------------------------------------------------------
  const wsChk = makeSheet('CHK');
  wsChk.columns = [{ width: 14 }, { width: 38 }, { width: 20 }, { width: 14 }, { width: 42 }];
  wsChk.mergeCells('A1:E1');
  wsChk.getCell('A1').value = isAr
    ? 'مُحْكَمْوِير — بوابة التحقق لنموذج الطوابير (CHK)'
    : 'MuhkamWare — M/M/1 Queuing Audit Gate (CHK)';
  wsChk.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsChk.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChk.getRow(1).height = 30;

  [
    isAr ? 'الرمز' : 'Code',
    isAr ? 'قاعدة التحقق' : 'Audit Rule',
    isAr ? 'القياس' : 'Measured',
    isAr ? 'الحالة' : 'Status',
    isAr ? 'الملاحظة' : 'Notes',
  ].forEach((h, i) => {
    const c = wsChk.getCell(3, i + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const qChk1 = mm1.valid;
  const qChk2 = mm1.valid && mm1.stable;
  const littleDiff = mm1.stable ? Math.abs(mm1.L - input.lambda * mm1.W_hours) : 0;
  const qChk3 = mm1.stable && littleDiff <= 1e-4;
  const qChk4 = muGrid.length === 6;

  const qRules = [
    {
      id: 'CHK-Q-01',
      title: isAr ? 'صلاحية مدخلات الوصول والخدمة (λ ≥ 0, μ > 0)' : 'Valid Arrival & Service Rates',
      measuredFormula: `${qCalc}!B4`,
      measuredResult: input.mu,
      fmt: '0.00',
      statusFormula: `IF(AND(ISNUMBER(${qCalc}!B3),ISNUMBER(${qCalc}!B4),${qCalc}!B3>=0,${qCalc}!B4>0),"PASS","FAIL")`,
      ok: qChk1,
      note: isAr ? 'قيم رقمية موجبة صالحة للحساب.' : 'Non-negative λ and strictly positive μ.',
    },
    {
      id: 'CHK-Q-02',
      title: isAr ? 'شرط استقرار النظام (ρ = λ/μ < 100%)' : 'Queue Stability Condition (ρ < 100%)',
      measuredFormula: `${qCalc}!B6`,
      measuredResult: mm1.valid ? mm1.rho : 0,
      fmt: '0.0%',
      statusFormula: `IF(AND(ISNUMBER(${qCalc}!B6),${qCalc}!B6<1),"PASS","FAIL")`,
      ok: qChk2,
      note: isAr ? 'إذا كان λ >= μ يتضخم الطابور إلى ما لا نهاية.' : 'Prevents infinite queue buildup.',
    },
    {
      id: 'CHK-Q-03',
      title: isAr ? 'تطابق قانون ليتل (L = λ × W)' : "Little's Law Identity (L = λ · W)",
      measuredFormula: `IF(${qCalc}!B3>=${qCalc}!B4,999,ABS(${qCalc}!B7-(${qCalc}!B3*${qCalc}!B8)))`,
      measuredResult: qChk2 ? littleDiff : 999,
      fmt: '0.0000',
      statusFormula: `IF(AND(${qCalc}!B3<${qCalc}!B4,ABS(${qCalc}!B7-(${qCalc}!B3*${qCalc}!B8))<=0.0001),"PASS","FAIL")`,
      ok: qChk3,
      note: isAr ? 'الفرق الصفري يثبت صحة المعادلات.' : 'Zero residual proves exact analytical consistency.',
    },
    {
      id: 'CHK-Q-04',
      title: isAr ? 'اكتمال جدول حساسية معدل الخدمة' : 'Sensitivity Table Completeness',
      measuredFormula: `COUNT(${qSens}!A4:A9)`,
      measuredResult: 6,
      fmt: '0',
      statusFormula: `IF(COUNT(${qSens}!A4:A9)=6,"PASS","FAIL")`,
      ok: qChk4,
      note: isAr ? 'جميع سيناريوهات معدل الخدمة مكتملة.' : 'All 6 sensitivity tiers populated.',
    },
  ];

  qRules.forEach((rule, idx) => {
    const rowNum = 4 + idx;
    wsChk.getCell(rowNum, 1).value = rule.id;
    wsChk.getCell(rowNum, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChk.getCell(rowNum, 1).border = thinBorder;
    wsChk.getCell(rowNum, 1).alignment = { horizontal: 'center' };

    wsChk.getCell(rowNum, 2).value = rule.title;
    wsChk.getCell(rowNum, 2).border = thinBorder;

    const cm = wsChk.getCell(rowNum, 3);
    cm.value = { formula: rule.measuredFormula, result: rule.measuredResult };
    cm.numFmt = rule.fmt;
    cm.border = thinBorder;
    cm.alignment = { horizontal: 'center' };

    const cs = wsChk.getCell(rowNum, 4);
    cs.value = { formula: rule.statusFormula, result: rule.ok ? 'PASS' : 'FAIL' };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: rule.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rule.ok ? GOOD_BG : BAD_BG } };
    cs.border = thinBorder;
    cs.alignment = { horizontal: 'center' };

    wsChk.getCell(rowNum, 5).value = rule.note;
    wsChk.getCell(rowNum, 5).border = thinBorder;
  });

  const allQOk = qChk1 && qChk2 && qChk3 && qChk4;
  wsChk.getCell(9, 1).value = 'CHK-GATE';
  wsChk.getCell(9, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(9, 1).border = thinBorder;
  wsChk.getCell(9, 1).alignment = { horizontal: 'center' };
  wsChk.getCell(9, 2).value = isAr ? 'الاعتماد النهائي لنموذج الطوابير' : 'Queuing Model Gate';
  wsChk.getCell(9, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsChk.getCell(9, 2).border = thinBorder;
  wsChk.getCell(9, 3).value = {
    formula: 'COUNTIF(D4:D7,"PASS")',
    result: qRules.filter((x) => x.ok).length,
  };
  wsChk.getCell(9, 3).numFmt = '0" / 4"';
  wsChk.getCell(9, 3).border = thinBorder;
  wsChk.getCell(9, 3).alignment = { horizontal: 'center' };
  const cQGate = wsChk.getCell(9, 4);
  cQGate.value = { formula: 'IF(COUNTIF(D4:D7,"FAIL")=0,"PASS","FAIL")', result: allQOk ? 'PASS' : 'FAIL' };
  cQGate.font = { name: fontName, size: 11, bold: true, color: { argb: allQOk ? GOOD_FG : BAD_FG } };
  cQGate.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: allQOk ? GOOD_BG : BAD_BG } };
  cQGate.border = thinBorder;
  cQGate.alignment = { horizontal: 'center' };
  wsChk.getCell(9, 5).value = isAr ? 'يتطلب استقرار النظام (λ < μ).' : 'Requires stable queue (λ < μ).';
  wsChk.getCell(9, 5).border = thinBorder;

  const protectOpts = {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    formatRows: true,
  };
  await ws1.protect('MuhkamWare2026', protectOpts);
  await ws2.protect('MuhkamWare2026', protectOpts);
  await wsChk.protect('MuhkamWare2026', protectOpts);

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadQueuingMM1Workbook(
  opts: QueuingMM1WorkbookOptions
): Promise<void> {
  const bytes = await buildQueuingMM1Workbook(opts);
  triggerXlsxDownload(bytes, QUEUING_MM1_EXCEL_FILENAME);
}

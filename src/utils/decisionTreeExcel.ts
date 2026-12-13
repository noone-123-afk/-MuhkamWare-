import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import type {
  DecisionTreeAnalysis,
  DecisionTreeNode,
  EvaluatedNode,
  PayoffMatrixInput,
  ProbabilitySensitivityPoint,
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
}

const SHEET_NAMES = {
  ar: {
    start: 'ابدأ هنا',
    inputs: 'المدخلات والاحتمالات',
    tree: 'هيكل الشجرة',
    evpi: 'تحليل EVPI والنتائج',
    sensitivity: 'حساسية الاحتمال',
    checks: 'الفحص',
  },
  en: {
    start: 'Start_Here',
    inputs: 'Inputs_Payoffs',
    tree: 'Decision_Tree',
    evpi: 'EVPI_Results',
    sensitivity: 'Prob_Sensitivity',
    checks: 'Checks',
  },
} as const;

const NAVY = '122D4A';
const NAVY_SUB = '25466B';
const GOLD_BG = 'FFF3CD';
const INPUT_BG = 'FFFFEB3B'; // Unit 6 Yellow functional input background
const FORMULA_BLUE = 'FF0000FF'; // Unit 6 Blue font for protected formula cells
const HEADER_BG = 'F4F2EC';
const BORDER_HEX = 'D5D0C5';
const GOOD_BG = 'E6F4EA';
const GOOD_FG = '137333';
const BAD_BG = 'FCE8E6';
const BAD_FG = 'C5221F';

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
  const names = SHEET_NAMES[lang];

  const qStart = quoteSheet(names.start);
  const qInputs = quoteSheet(names.inputs);
  const qEvpi = quoteSheet(names.evpi);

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

  // =========================================================
  // 1. Start_Here / ابدأ هنا
  // =========================================================
  const wsStart = makeSheet(names.start);
  wsStart.columns = [{ width: 30 }, { width: 90 }];

  wsStart.mergeCells('A1:B1');
  wsStart.getCell('A1').value = isAr
    ? 'مُحْكَمْوِير (MuhkamWare) — أداة شجرة القرارات وقيمة المعلومات التامة (EVPI)'
    : 'MuhkamWare — Decision Tree & Expected Value of Perfect Information (EVPI)';
  wsStart.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsStart.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsStart.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsStart.getRow(1).height = 34;

  const startRows: [string, string][] = isAr
    ? [
        ['فكرة النموذج', 'تقييم القرارات الاستراتيجية تحت عدم اليقين عبر حساب القيمة النقدية المتوقعة (EMV*)، مقاييس المخاطرة (σ², σ, CV%)، المنفعة المتوقعة (EU)، و EVPI = EPPI - EMV*.'],
        ['هيكل الأوراق (6 أوراق)', '1) ابدأ هنا (ورقة المعادلات) · 2) المدخلات والاحتمالات · 3) هيكل الشجرة · 4) تحليل EVPI والنتائج · 5) حساسية الاحتمال · 6) الفحص'],
        ['معادلات القرار والمخاطرة', 'EMV = Σ(P_i × X_i) = SUMPRODUCT(العوائد, الاحتمالات) - التكلفة | σ² = Σ[P_i(X_i − EMV)²] | σ = √σ² | CV = (σ / |EMV|) × 100% | EVPI = EPPI − EMV*.'],
        ['المنفعة والتعادل الاحتمالي', 'دالة المنفعة الأسية: U(X) = 1 − e^(−X/R) حيث R معامل تحمل المخاطرة | نقطة التعادل: p* = (F_ب − F_أ) / [(S_أ − F_أ) − (S_ب − F_ب)].'],
        ['شرح المتغيرات والتلوين الوظيفي', 'P_i: احتمال السيناريو [0,1] · X_i: العائد المالي. الخلايا الصفراء (FFFFEB3B) مفتوحة للمدخلات، وخلايا المعادلات بالخط الأزرق محمية بكلمة مرور لمنع التعديل العرضي.'],
      ]
    : [
        ['Model Purpose', 'Evaluate strategic decisions under uncertainty using EMV*, Statistical Risk Metrics (σ², σ, CV%), Expected Utility (EU), and EVPI = EPPI - EMV*.'],
        ['Workbook Structure (6 Sheets)', '1) Start_Here (Formula Glossary) · 2) Inputs_Payoffs · 3) Decision_Tree · 4) EVPI_Results · 5) Prob_Sensitivity · 6) Checks'],
        ['Core & Risk Equations', 'EMV = Σ(P_i × X_i) | σ² = Σ[P_i(X_i − EMV)²] | σ = √σ² | CV = (σ / |EMV|) × 100% | EPPI = Σ[P_j × MAX_i(Payoff)] | EVPI = EPPI − EMV*.'],
        ['Utility & Break-Even Formulas', 'Exponential Utility: U(X) = 1 − e^(−X/R) (R = Risk Tolerance) | Break-Even: p* = (F_B − F_A) / [(S_A − F_A) − (S_B − F_B)].'],
        ['Variables & Color Legend', 'P_i: scenario probability [0,1], X_i: financial payoff. Yellow cells (FFFFEB3B) are unlocked user inputs; Blue-font formula cells are password-protected.'],
      ];

  startRows.forEach(([label, desc], i) => {
    const r = 3 + i;
    wsStart.getRow(r).height = 38;
    const c1 = wsStart.getCell(r, 1);
    const c2 = wsStart.getCell(r, 2);
    c1.value = label;
    c1.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c1.border = thinBorder;
    c1.alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left', wrapText: true };

    c2.value = desc;
    c2.font = { name: fontName, size: 10, color: { argb: '2B3E50' } };
    c2.border = thinBorder;
    c2.alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left', wrapText: true };
  });

  const navR = startRows.length + 4;
  wsStart.getCell(navR, 1).value = isAr ? 'انتقال سريع' : 'Quick Link';
  wsStart.getCell(navR, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(navR, 2).value = {
    formula: `HYPERLINK("#${qInputs}!A1","${names.inputs}")`,
    result: names.inputs,
  };
  wsStart.getCell(navR, 2).font = { name: fontName, size: 10, bold: true, underline: true, color: { argb: NAVY_SUB } };

  // =========================================================
  // 2. Inputs_Payoffs / المدخلات والاحتمالات
  // =========================================================
  const wsInputs = makeSheet(names.inputs);
  const numS = matrix.states.length;
  const numA = matrix.alternatives.length;
  const maxStateCols = Math.max(2, numS);
  wsInputs.columns = [
    { width: 28 },
    { width: 16 },
    ...Array.from({ length: maxStateCols }, () => ({ width: 18 })),
    { width: 18 },
    { width: 18 },
    { width: 16 },
    { width: 14 },
  ];

  const lastStateColLetter = colLetter(2 + numS);
  const emvColIdx = 3 + numS;
  const emvColLetter = colLetter(emvColIdx);
  const varColIdx = emvColIdx + 1;
  const varColLetter = colLetter(varColIdx);
  const stdColIdx = emvColIdx + 2;
  const stdColLetter = colLetter(stdColIdx);
  const cvColIdx = emvColIdx + 3;
  const cvColLetter = colLetter(cvColIdx);

  const currencyLabel = opts.currency || (isAr ? 'SAR' : 'USD');
  wsInputs.mergeCells(`A1:${cvColLetter}1`);
  wsInputs.getCell('A1').value = isAr
    ? `مصفوفة العوائد والاحتمالات ومؤشرات المخاطرة (${currencyLabel}) — ${matrix.decisionLabel}`
    : `Strategic Payoff Matrix, Probabilities & Risk Metrics (${currencyLabel}) — ${matrix.decisionLabel}`;
  wsInputs.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getRow(1).height = 30;

  wsInputs.getCell('A2').value = {
    formula: `HYPERLINK("#${qStart}!A1","${names.start}")`,
    result: names.start,
  };
  wsInputs.getCell('A2').font = { name: fontName, size: 9, underline: true, color: { argb: NAVY_SUB } };

  // Row 4: Headers
  wsInputs.getCell('A4').value = isAr ? 'البديل الاستراتيجي' : 'Decision Alternative';
  wsInputs.getCell('B4').value = isAr ? 'التكلفة المبدئية' : 'Upfront Cost';
  matrix.states.forEach((st, j) => {
    wsInputs.getCell(4, 3 + j).value = st.name;
  });
  wsInputs.getCell(4, emvColIdx).value = isAr ? 'القيمة المتوقعة EMV' : 'Expected Value (EMV)';
  wsInputs.getCell(4, varColIdx).value = isAr ? 'التباين (σ²)' : 'Variance (σ²)';
  wsInputs.getCell(4, stdColIdx).value = isAr ? 'الانحراف المعياري (σ)' : 'Std. Dev (σ)';
  wsInputs.getCell(4, cvColIdx).value = isAr ? 'معامل الاختلاف CV%' : 'Coeff. of Var. (CV%)';

  for (let col = 1; col <= cvColIdx; col++) {
    const c = wsInputs.getCell(4, col);
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  }

  // Row 5: Probabilities with strict Data Validation [0.00, 1.00]
  wsInputs.getCell('A5').value = isAr ? 'احتمال حدوث الحالة (P)' : 'State Probability (P)';
  wsInputs.getCell('A5').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A5').border = thinBorder;
  wsInputs.getCell('B5').value = '—';
  wsInputs.getCell('B5').alignment = { horizontal: 'center' };
  wsInputs.getCell('B5').border = thinBorder;

  const probSum = matrix.states.reduce((s, st) => s + st.probability, 0);
  matrix.states.forEach((st, j) => {
    const c = wsInputs.getCell(5, 3 + j);
    c.value = st.probability;
    c.numFmt = '0.0%';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
    c.protection = { locked: false };
    c.dataValidation = {
      type: 'decimal',
      operator: 'between',
      allowBlank: false,
      showInputMessage: true,
      promptTitle: isAr ? 'قيمة الاحتمال (CHK-02)' : 'Probability Bound (CHK-02)',
      prompt: isAr
        ? 'أدخل قيمة بين 0.00 و 1.00 (مجموع الصف يجب أن يساوي 1.00)'
        : 'Enter probability between 0.00 and 1.00 (row sum must equal 1.00)',
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: isAr ? 'خطأ (CHK-02)' : 'Error (CHK-02)',
      error: isAr
        ? 'خطأ (CHK-02): قيمة الاحتمال يجب أن تكون بين 0.00 و 1.00'
        : 'Error (CHK-02): Probability must be between 0.00 and 1.00',
      formulae: [0, 1],
    };
  });

  const cProbTotal = wsInputs.getCell(5, emvColIdx);
  cProbTotal.value = {
    formula: `SUM(C5:${lastStateColLetter}5)`,
    result: Number(probSum.toFixed(4)),
  };
  cProbTotal.numFmt = '0.0%';
  cProbTotal.font = {
    name: fontName,
    size: 10,
    bold: true,
    color: { argb: Math.abs(probSum - 1) <= 1e-6 ? GOOD_FG : BAD_FG },
  };
  cProbTotal.border = thinBorder;
  cProbTotal.alignment = { horizontal: 'center' };
  cProbTotal.protection = { locked: true };

  // Rows 6..6+numA-1: Alternatives & Payoffs
  const altStartRow = 6;
  const altEndRow = altStartRow + numA - 1;
  const altEmvs: number[] = [];

  matrix.alternatives.forEach((alt, i) => {
    const r = altStartRow + i;
    wsInputs.getCell(r, 1).value = alt.name;
    wsInputs.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsInputs.getCell(r, 1).border = thinBorder;
    wsInputs.getCell(r, 1).protection = { locked: false };

    const cCost = wsInputs.getCell(r, 2);
    cCost.value = Math.abs(alt.upfrontCost);
    cCost.numFmt = '#,##0.00';
    cCost.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cCost.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cCost.border = thinBorder;
    cCost.alignment = { horizontal: 'center' };
    cCost.protection = { locked: false };

    let emv = 0;
    let grossSqMean = 0;
    matrix.states.forEach((st, j) => {
      const payoff = matrix.payoffs[i]?.[j] ?? 0;
      emv += st.probability * payoff;
      grossSqMean += st.probability * payoff * payoff;
      const c = wsInputs.getCell(r, 3 + j);
      c.value = payoff;
      c.numFmt = '#,##0.00';
      c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
      c.protection = { locked: false };
    });
    const grossMean = emv;
    emv -= Math.abs(alt.upfrontCost);
    altEmvs.push(emv);
    const varianceVal = Math.max(0, grossSqMean - grossMean * grossMean);
    const stdDevVal = Math.sqrt(varianceVal);
    const cvRatio = Math.abs(emv) < 1e-6 ? 0 : stdDevVal / Math.abs(emv);

    const cEmv = wsInputs.getCell(r, emvColIdx);
    cEmv.value = {
      formula: `SUMPRODUCT(C${r}:${lastStateColLetter}${r},$C$5:$${lastStateColLetter}$5)-B${r}`,
      result: Number(emv.toFixed(2)),
    };
    cEmv.numFmt = '#,##0.00';
    cEmv.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_BLUE } };
    cEmv.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cEmv.border = thinBorder;
    cEmv.alignment = { horizontal: 'center' };
    cEmv.protection = { locked: true };

    const cVar = wsInputs.getCell(r, varColIdx);
    cVar.value = {
      formula: `MAX(0,SUMPRODUCT(C${r}:${lastStateColLetter}${r},C${r}:${lastStateColLetter}${r},$C$5:$${lastStateColLetter}$5)-(${emvColLetter}${r}+B${r})^2)`,
      result: Number(varianceVal.toFixed(2)),
    };
    cVar.numFmt = '#,##0';
    cVar.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_BLUE } };
    cVar.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cVar.border = thinBorder;
    cVar.alignment = { horizontal: 'center' };
    cVar.protection = { locked: true };

    const cStd = wsInputs.getCell(r, stdColIdx);
    cStd.value = {
      formula: `SQRT(${varColLetter}${r})`,
      result: Number(stdDevVal.toFixed(2)),
    };
    cStd.numFmt = '#,##0.00';
    cStd.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_BLUE } };
    cStd.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cStd.border = thinBorder;
    cStd.alignment = { horizontal: 'center' };
    cStd.protection = { locked: true };

    const cCv = wsInputs.getCell(r, cvColIdx);
    cCv.value = {
      formula: `IF(ABS(${emvColLetter}${r})<0.000001,0,${stdColLetter}${r}/ABS(${emvColLetter}${r}))`,
      result: Number(cvRatio.toFixed(4)),
    };
    cCv.numFmt = '0.0%';
    cCv.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: FORMULA_BLUE },
    };
    cCv.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: cvRatio > 0.3 ? BAD_BG : GOOD_BG },
    };
    cCv.border = thinBorder;
    cCv.alignment = { horizontal: 'center' };
    cCv.protection = { locked: true };
  });

  // Row altEndRow + 1: Best payoff under each state (MAX per column minus upfrontCost)
  const bestStateRow = altEndRow + 1;
  wsInputs.getCell(bestStateRow, 1).value = isAr
    ? 'أفضل عائد لو عُلِمت الحالة مسبقاً'
    : 'Best Net Payoff Given State';
  wsInputs.getCell(bestStateRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(bestStateRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(bestStateRow, 1).border = thinBorder;
  wsInputs.getCell(bestStateRow, 2).value = '—';
  wsInputs.getCell(bestStateRow, 2).border = thinBorder;
  wsInputs.getCell(bestStateRow, 2).alignment = { horizontal: 'center' };

  let matrixEppi = 0;
  matrix.states.forEach((st, j) => {
    const colL = colLetter(3 + j);
    const bestNet = Math.max(
      ...matrix.alternatives.map(
        (alt, i) => (matrix.payoffs[i]?.[j] ?? 0) - Math.abs(alt.upfrontCost)
      )
    );
    matrixEppi += st.probability * bestNet;
    const c = wsInputs.getCell(bestStateRow, 3 + j);
    c.value = {
      formula: `MAX(INDEX(${colL}${altStartRow}:${colL}${altEndRow}-$B$${altStartRow}:$B$${altEndRow},0))`,
      result: Number(bestNet.toFixed(2)),
    };
    c.numFmt = '#,##0.00';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: FORMULA_BLUE } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOOD_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
    c.protection = { locked: true };
  });

  const matrixEmvStar = Math.max(...altEmvs);
  const cEmvStarCell = wsInputs.getCell(bestStateRow, emvColIdx);
  cEmvStarCell.value = {
    formula: `MAX(${emvColLetter}${altStartRow}:${emvColLetter}${altEndRow})`,
    result: Number(matrixEmvStar.toFixed(2)),
  };
  cEmvStarCell.numFmt = '#,##0.00';
  cEmvStarCell.font = { name: fontName, size: 11, bold: true, color: { argb: FORMULA_BLUE } };
  cEmvStarCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
  cEmvStarCell.border = thinBorder;
  cEmvStarCell.alignment = { horizontal: 'center' };
  cEmvStarCell.protection = { locked: true };

  // Unit 6 Double Verification Row at the bottom of Inputs sheet: checks SUM(probabilities) === 1.00
  const chkBottomRow = bestStateRow + 2;
  wsInputs.getCell(chkBottomRow, 1).value = isAr
    ? 'التحقق المزدوج (CHK-01): مجموع الاحتمالات'
    : 'Double Check (CHK-01): Probability Sum';
  wsInputs.getCell(chkBottomRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(chkBottomRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(chkBottomRow, 1).border = thinBorder;

  wsInputs.mergeCells(`B${chkBottomRow}:${lastStateColLetter}${chkBottomRow}`);
  const chkMsgCell = wsInputs.getCell(chkBottomRow, 2);
  chkMsgCell.value = {
    formula: `IF(ABS(SUM(C5:${lastStateColLetter}5)-1)>0.000001,"خطأ CHK-01: مجموع الاحتمالات يجب أن يساوي 100%","CHK-01 سليم: مجموع الاحتمالات = 100%")`,
    result:
      Math.abs(probSum - 1) > 1e-6
        ? 'خطأ CHK-01: مجموع الاحتمالات يجب أن يساوي 100%'
        : 'CHK-01 سليم: مجموع الاحتمالات = 100%',
  };
  chkMsgCell.font = {
    name: fontName,
    size: 10,
    bold: true,
    color: { argb: Math.abs(probSum - 1) <= 1e-6 ? GOOD_FG : BAD_FG },
  };
  chkMsgCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: Math.abs(probSum - 1) <= 1e-6 ? GOOD_BG : BAD_BG },
  };
  chkMsgCell.border = thinBorder;
  chkMsgCell.alignment = { horizontal: 'center' };
  chkMsgCell.protection = { locked: true };

  // =========================================================
  // 3. Decision_Tree / هيكل الشجرة (Full Recursive Hierarchy)
  // =========================================================
  const wsTree = makeSheet(names.tree);
  wsTree.columns = [
    { width: 10 },
    { width: 16 },
    { width: 34 },
    { width: 28 },
    { width: 14 },
    { width: 16 },
    { width: 18 },
    { width: 16 },
  ];

  wsTree.mergeCells('A1:H1');
  wsTree.getCell('A1').value = isAr
    ? 'جدول تفكيك شجرة القرارات وحساب الارتداد العكسي (Backward Induction)'
    : 'Decision Tree Structural Rollback Table (Backward Induction)';
  wsTree.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsTree.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsTree.getRow(1).height = 30;

  [
    isAr ? 'المستوى' : 'Level',
    isAr ? 'نوع العقدة' : 'Node Type',
    isAr ? 'اسم العقدة / الفرع' : 'Node / Branch Label',
    isAr ? 'العقدة الأب' : 'Parent Node',
    isAr ? 'الاحتمال' : 'Probability',
    isAr ? 'تدفق الفرع' : 'Branch Flow',
    isAr ? 'القيمة المتوقعة EV' : 'Rollback EV',
    isAr ? 'المسار الأمثل؟' : 'Optimal Path?',
  ].forEach((h, idx) => {
    const c = wsTree.getCell(3, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  const flatRows: FlatTreeRow[] = [];
  if (analysis.evaluatedRoot) {
    flattenEvaluatedTree(analysis.evaluatedRoot, 0, '—', true, flatRows);
  }

  flatRows.forEach((fr, idx) => {
    const r = 4 + idx;
    const typeLabel =
      fr.node.type === 'decision'
        ? isAr
          ? '□ قرار (Decision)'
          : '□ Decision'
        : fr.node.type === 'chance'
        ? isAr
          ? '○ فرصة (Chance)'
          : '○ Chance'
        : isAr
        ? '◁ نهاية (Terminal)'
        : '◁ Terminal';

    wsTree.getCell(r, 1).value = fr.depth;
    wsTree.getCell(r, 1).alignment = { horizontal: 'center' };
    wsTree.getCell(r, 1).border = thinBorder;

    wsTree.getCell(r, 2).value = typeLabel;
    wsTree.getCell(r, 2).font = {
      name: fontName,
      size: 9,
      bold: fr.node.type === 'decision',
      color: { argb: fr.node.type === 'decision' ? NAVY : '4A5E73' },
    };
    wsTree.getCell(r, 2).border = thinBorder;

    wsTree.getCell(r, 3).value = `${'  '.repeat(fr.depth)}${fr.node.label}`;
    wsTree.getCell(r, 3).font = {
      name: fontName,
      size: 10,
      bold: fr.isOptimalPath,
      color: { argb: NAVY },
    };
    wsTree.getCell(r, 3).border = thinBorder;

    wsTree.getCell(r, 4).value = fr.parentLabel;
    wsTree.getCell(r, 4).border = thinBorder;

    wsTree.getCell(r, 5).value = fr.depth === 0 ? 1 : fr.node.probability;
    wsTree.getCell(r, 5).numFmt = '0.0%';
    wsTree.getCell(r, 5).border = thinBorder;
    wsTree.getCell(r, 5).alignment = { horizontal: 'center' };

    wsTree.getCell(r, 6).value = fr.node.branchCashFlow;
    wsTree.getCell(r, 6).numFmt = '#,##0.00';
    wsTree.getCell(r, 6).border = thinBorder;
    wsTree.getCell(r, 6).alignment = { horizontal: 'center' };

    wsTree.getCell(r, 7).value = fr.node.ev;
    wsTree.getCell(r, 7).numFmt = '#,##0.00';
    wsTree.getCell(r, 7).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsTree.getCell(r, 7).border = thinBorder;
    wsTree.getCell(r, 7).alignment = { horizontal: 'center' };

    const optCell = wsTree.getCell(r, 8);
    optCell.value = fr.isOptimalPath ? (isAr ? 'مسار أمثل' : 'Optimal') : '—';
    optCell.font = {
      name: fontName,
      size: 9,
      bold: fr.isOptimalPath,
      color: { argb: fr.isOptimalPath ? GOOD_FG : '94A3B8' },
    };
    optCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: fr.isOptimalPath ? GOOD_BG : 'FFFFFF' },
    };
    optCell.alignment = { horizontal: 'center' };
    optCell.border = thinBorder;
  });

  // =========================================================
  // 4. EVPI_Results / تحليل EVPI والنتائج
  // =========================================================
  const wsEvpi = makeSheet(names.evpi);
  wsEvpi.columns = [{ width: 34 }, { width: 24 }, { width: 28 }, { width: 22 }];

  wsEvpi.mergeCells('A1:D1');
  wsEvpi.getCell('A1').value = isAr
    ? 'ملخص القرار الاستراتيجي وحساب قيمة المعلومات التامة (EVPI)'
    : 'Executive Decision Summary & EVPI Valuation';
  wsEvpi.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsEvpi.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsEvpi.getRow(1).height = 30;

  const isMatrixMode = builderMode === 'matrix';
  const evpiKpis: [string, string | number | { formula: string; result: string | number }, string][] = [
    [
      isAr ? 'البديل / القرار الأمثل (بدون معلومة)' : 'Optimal Decision (Without Perfect Info)',
      isMatrixMode
        ? {
            formula: `INDEX(${qInputs}!A${altStartRow}:A${altEndRow},MATCH(${qInputs}!${emvColLetter}${bestStateRow},${qInputs}!${emvColLetter}${altStartRow}:${emvColLetter}${altEndRow},0))`,
            result: analysis.bestRootDecisionLabel,
          }
        : analysis.bestRootDecisionLabel,
      '@',
    ],
    [
      isAr ? 'أفضل قيمة نقدية متوقعة (EMV*)' : 'Best Expected Monetary Value (EMV*)',
      isMatrixMode
        ? { formula: `${qInputs}!${emvColLetter}${bestStateRow}`, result: analysis.emvStar }
        : analysis.emvStar,
      '#,##0.00',
    ],
    [
      isAr ? 'العائد المتوقع مع المعلومات التامة (EPPI)' : 'Expected Payoff with Perfect Info (EPPI)',
      isMatrixMode
        ? {
            formula: `SUMPRODUCT(${qInputs}!C${bestStateRow}:${lastStateColLetter}${bestStateRow},${qInputs}!C5:${lastStateColLetter}5)`,
            result: Number(matrixEppi.toFixed(2)),
          }
        : analysis.eppi,
      '#,##0.00',
    ],
    [
      isAr ? 'قيمة المعلومات التامة (EVPI = EPPI - EMV*)' : 'Expected Value of Perfect Info (EVPI)',
      { formula: 'B5-B4', result: analysis.evpi },
      '#,##0.00',
    ],
    [
      isAr ? 'نسبة EVPI إلى EMV*' : 'EVPI % of EMV*',
      {
        formula: 'IF(ABS(B4)>0,B6/ABS(B4),0)',
        result: analysis.evpiRatioPercent / 100,
      },
      '0.0%',
    ],
  ];

  evpiKpis.forEach(([label, val, fmt], i) => {
    const r = 3 + i;
    wsEvpi.getCell(r, 1).value = label;
    wsEvpi.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsEvpi.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsEvpi.getCell(r, 1).border = thinBorder;

    const c = wsEvpi.getCell(r, 2);
    c.value = val;
    c.numFmt = fmt;
    c.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
    if (i === 3) {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
    }
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  // Breakdown per scenario at row 10
  [
    isAr ? 'الحالة / السيناريو' : 'State / Scenario',
    isAr ? 'الاحتمال' : 'Probability',
    isAr ? 'أفضل قرار عند معرفته' : 'Optimal Choice Under Info',
    isAr ? 'العائد المحقق' : 'Conditional Payoff',
  ].forEach((h, idx) => {
    const c = wsEvpi.getCell(10, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  analysis.scenarios.slice(0, 64).forEach((sc, idx) => {
    const r = 11 + idx;
    wsEvpi.getCell(r, 1).value = sc.label;
    wsEvpi.getCell(r, 1).border = thinBorder;
    wsEvpi.getCell(r, 2).value = sc.probability;
    wsEvpi.getCell(r, 2).numFmt = '0.0%';
    wsEvpi.getCell(r, 2).border = thinBorder;
    wsEvpi.getCell(r, 2).alignment = { horizontal: 'center' };
    wsEvpi.getCell(r, 3).value = sc.bestAlternativeLabel;
    wsEvpi.getCell(r, 3).border = thinBorder;
    wsEvpi.getCell(r, 4).value = sc.bestPayoff;
    wsEvpi.getCell(r, 4).numFmt = '#,##0.00';
    wsEvpi.getCell(r, 4).border = thinBorder;
    wsEvpi.getCell(r, 4).alignment = { horizontal: 'center' };
  });

  // =========================================================
  // 5. Prob_Sensitivity / حساسية الاحتمال
  // =========================================================
  const wsSens = makeSheet(names.sensitivity);
  wsSens.columns = [{ width: 22 }, { width: 28 }, { width: 18 }, { width: 18 }, { width: 18 }];
  wsSens.mergeCells('A1:E1');
  const sensTargetName =
    sensitivityTargetLabel ||
    matrix.states[0]?.name ||
    (isAr ? 'الحالة الأولى' : 'State 1');
  wsSens.getCell('A1').value = isAr
    ? `حساسية القرار الأمثل و EVPI لتغيّر احتمال "${sensTargetName}" (0% إلى 100%)`
    : `Optimal Decision & EVPI Sensitivity to P(${sensTargetName}) (0% to 100%)`;
  wsSens.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsSens.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  [
    isAr ? `احتمال (${sensTargetName})` : `P(${sensTargetName})`,
    isAr ? 'القرار الأمثل' : 'Best Alternative',
    'EMV*',
    'EPPI',
    'EVPI',
  ].forEach((h, idx) => {
    const c = wsSens.getCell(3, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  sensitivityPoints.forEach((pt, idx) => {
    const r = 4 + idx;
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
  // 6. Checks / الفحص
  // =========================================================
  const wsChecks = makeSheet(names.checks);
  wsChecks.columns = [{ width: 10 }, { width: 34 }, { width: 24 }, { width: 44 }];
  wsChecks.mergeCells('A1:D1');
  wsChecks.getCell('A1').value = isAr ? 'فحص صحة الاحتمالات ومعادلات EVPI' : 'Probability & EVPI Audit Checks';
  wsChecks.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsChecks.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  const checks = [
    {
      num: 'CHK-01',
      title: isAr ? 'مجموع الاحتمالات = 100%' : 'Probabilities Sum to 100%',
      formula: `IF(ABS(${qInputs}!${emvColLetter}5-1)<0.001,"${
        isAr ? 'مكتمل (100%)' : 'Valid (100%)'
      }","${isAr ? 'خطأ احتمال' : 'Invalid Sum'}")`,
      result: analysis.valid ? (isAr ? 'مكتمل (100%)' : 'Valid (100%)') : isAr ? 'خطأ احتمال' : 'Invalid Sum',
      rule: isAr ? 'مجموع احتمالات كل عقدة فرصة يجب أن يساوي 100%.' : 'Each chance node branch probabilities must sum to 100%.',
      ok: analysis.valid,
    },
    {
      num: 'CHK-02',
      title: isAr ? 'عدم سالبية قيمة المعلومات (EVPI >= 0)' : 'Non-Negativity Check (EVPI >= 0)',
      formula: `IF(${qEvpi}!B6>=-0.001,"${isAr ? 'سليم' : 'Valid'}","${
        isAr ? 'خطأ حسابي' : 'Error'
      }")`,
      result: analysis.evpi >= 0 ? (isAr ? 'سليم' : 'Valid') : isAr ? 'خطأ حسابي' : 'Error',
      rule: isAr ? 'المعلومات التامة لا يمكن أن تكون قيمتها سالبة رياضياً.' : 'Perfect information value is always >= 0 by Jensen inequality.',
      ok: analysis.evpi >= 0,
    },
  ];

  checks.forEach((chk, i) => {
    const r = 4 + i;
    wsChecks.getCell(r, 1).value = chk.num;
    wsChecks.getCell(r, 1).border = thinBorder;
    wsChecks.getCell(r, 2).value = chk.title;
    wsChecks.getCell(r, 2).border = thinBorder;
    const cs = wsChecks.getCell(r, 3);
    cs.value = { formula: chk.formula, result: chk.result };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: chk.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: chk.ok ? GOOD_BG : BAD_BG } };
    cs.alignment = { horizontal: 'center' };
    cs.border = thinBorder;
    wsChecks.getCell(r, 4).value = chk.rule;
    wsChecks.getCell(r, 4).border = thinBorder;
  });

  // Protect all analytical sheets with password so formulas cannot be overwritten accidentally while leaving yellow input cells unlocked
  const protectOpts = {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    formatRows: true,
  };
  await wsInputs.protect('MuhkamWare', protectOpts);
  await wsTree.protect('MuhkamWare', protectOpts);
  await wsEvpi.protect('MuhkamWare', protectOpts);
  await wsSens.protect('MuhkamWare', protectOpts);
  await wsChecks.protect('MuhkamWare', protectOpts);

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
  a.download =
    opts.lang === 'ar'
      ? 'MuhkamWare_Decision_Tree_EVPI_AR.xlsx'
      : 'MuhkamWare_Decision_Tree_EVPI_EN.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

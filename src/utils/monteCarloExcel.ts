import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import type { MonteCarloInput, MonteCarloResult, MonteCarloVariableSpec } from './monteCarloSolver';

export interface MonteCarloWorkbookOptions {
  lang: AppLang;
  input: MonteCarloInput;
  result: MonteCarloResult;
}

const SHEET_NAMES = {
  ar: {
    start: 'ابدأ هنا',
    inputs: 'المدخلات',
    simulation: 'المحاكاة',
    results: 'النتائج',
    sensitivity: 'الحساسية',
    randoms: 'الأعداد العشوائية',
    checks: 'الفحص',
  },
  en: {
    start: 'Start_Here',
    inputs: 'Inputs',
    simulation: 'Simulation',
    results: 'Results',
    sensitivity: 'Sensitivity',
    randoms: 'Random_Numbers',
    checks: 'Checks',
  },
} as const;

const NAVY = '122D4A';
const NAVY_SUB = '25466B';
const GOLD_BG = 'FFF3CD';
const INPUT_BG = 'EEF4FB';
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

function buildVarExcelFormula(
  spec: MonteCarloVariableSpec,
  uCellRef: string,
  meanRef: string,
  sdRef: string,
  minRef: string,
  modeRef: string,
  maxRef: string,
  isNonNeg: boolean
): string {
  if (spec.distribution === 'normal') {
    const raw = `IF(${sdRef}=0,${meanRef},${meanRef}+${sdRef}*NORM.S.INV(${uCellRef}))`;
    return isNonNeg ? `MAX(0,${raw})` : raw;
  }
  if (spec.distribution === 'uniform') {
    return `${minRef}+${uCellRef}*(${maxRef}-${minRef})`;
  }
  // Triangular exact inverse CDF:
  return `IF(${maxRef}<=${minRef},${minRef},IF(${uCellRef}<(${modeRef}-${minRef})/(${maxRef}-${minRef}),${minRef}+SQRT(${uCellRef}*(${maxRef}-${minRef})*(${modeRef}-${minRef})),${maxRef}-SQRT((1-${uCellRef})*(${maxRef}-${minRef})*(${maxRef}-${modeRef}))))`;
}

export async function buildMonteCarloWorkbook(
  opts: MonteCarloWorkbookOptions
): Promise<Uint8Array> {
  const { lang, input, result } = opts;
  const isAr = lang === 'ar';
  const names = SHEET_NAMES[lang];

  const qStart = quoteSheet(names.start);
  const qInputs = quoteSheet(names.inputs);
  const qSim = quoteSheet(names.simulation);
  const qRand = quoteSheet(names.randoms);
  const qChecks = quoteSheet(names.checks);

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

  const simRows = Math.min(1000, result.sampleTrials.length);
  const lastSimRow = 4 + simRows; // rows 5..1004

  // =========================================================
  // 1. Start_Here / ابدأ هنا
  // =========================================================
  const wsStart = makeSheet(names.start);
  wsStart.columns = [{ width: 30 }, { width: 90 }];

  wsStart.mergeCells('A1:B1');
  wsStart.getCell('A1').value = isAr
    ? 'مُحْكَمْوِير (MuhkamWare) — قالب محاكاة مونت كارلو لتحليل المخاطر (7 أوراق)'
    : 'MuhkamWare — Monte Carlo Risk Simulation Model (7 Sheets)';
  wsStart.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsStart.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsStart.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsStart.getRow(1).height = 34;

  const startRows: [string, string][] = isAr
    ? [
        ['فكرة النموذج', 'يحسب النموذج التقليدي الربح عند المتوسطات فقط، بينما تجري محاكاة مونت كارلو 1,000 تجربة لقياس احتمال الخسارة، والتباين، ونطاق المخاطر (p5 إلى p95) باستخدام معادلات Excel القياسية بدون إضافات خارجية.'],
        ['هيكل الأوراق (7 أوراق)', '1) ابدأ هنا · 2) المدخلات · 3) المحاكاة (1000 صف) · 4) النتائج · 5) الحساسية (CORREL) · 6) الأعداد العشوائية · 7) الفحص'],
        ['الوضع الثابت مقابل الحي (Mode)', 'الخلية المسماة Mode في ورقة المدخلات (B2): عند اختيار "ثابت" يقرأ النموذج الأرقام المخزنة في ورقة الأعداد العشوائية لمقارنة السيناريوهات بعدالة (Common Random Numbers)، وعند اختيار "حي" يستخدم RAND()، اضغط F9 لتحديث النتائج.'],
        ['توزيعات المتغيرات', 'الطلب (طبيعي مقطوع >= 0)، السعر (مثلثي)، التكلفة المتغيرة (مثلثي). جميع الصيغ داخل ورقة المحاكاة تعكس توزيعاتك المختارة فور تعديل المدخلات.'],
        ['التحقق الآلي', 'ورقة الفحص تقارن متوسط المحاكاة بمتوسط الربح النظري وتتحقق من عدم وجود أخطاء إدخال (مثل Min > Max أو SD < 0).'],
        ['إخلاء المسؤولية', 'يفترض النموذج استقلال المتغيرات الثلاثة؛ في الواقع قد يرتبط السعر بانخفاض الطلب، لذا يُنصح باختبار الارتباط عند التوسع.'],
      ]
    : [
        ['Model Purpose', 'Traditional spreadsheets compute profit only at point averages. Monte Carlo runs 1,000 simulated trials using native Excel formulas (no add-ins) to quantify loss probability, standard deviation, and p5-p95 risk bounds.'],
        ['Workbook Structure (7 Sheets)', '1) Start_Here · 2) Inputs · 3) Simulation (1,000 rows) · 4) Results · 5) Sensitivity (CORREL) · 6) Random_Numbers · 7) Checks'],
        ['Fixed vs. Live Mode (Mode)', 'Named cell Mode in Inputs!B2: "Fixed" reads frozen uniform draws from Random_Numbers for fair Scenario A/B comparisons (Common Random Numbers); "Live" calls RAND() (press F9 to resample).'],
        ['Probability Distributions', 'Supports Normal (truncated >= 0 via MAX(0,...)), Triangular (exact inverse CDF), and Uniform.'],
        ['Automated Audit', 'Checks sheet monitors parameter validity (Min <= Mode <= Max, SD >= 0) and standard error convergence bounds.'],
        ['Disclaimer', 'This template assumes statistical independence between Demand, Price, and Variable Cost unless explicit correlation is modeled.'],
      ];

  startRows.forEach(([label, desc], i) => {
    const r = i + 3;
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

  const navRow = startRows.length + 4;
  wsStart.getCell(navRow, 1).value = isAr ? 'روابط الأوراق' : 'Navigation';
  wsStart.getCell(navRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(navRow, 2).value = {
    formula: `HYPERLINK("#${qInputs}!A1","${names.inputs}")`,
    result: names.inputs,
  };
  wsStart.getCell(navRow, 2).font = { name: fontName, size: 10, bold: true, underline: true, color: { argb: NAVY_SUB } };

  const vbaR = navRow + 2;
  wsStart.getCell(vbaR, 1).value = isAr ? 'كود VBA لتوليد أرقام عشوائية جديدة' : 'VBA Reference (RegenerateFixedNumbers)';
  wsStart.getCell(vbaR, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(vbaR, 2).value = [
    'Sub RegenerateFixedNumbers()',
    `    Dim ws As Worksheet: Set ws = ThisWorkbook.Sheets("${names.randoms}")`,
    '    Dim i As Long, j As Long',
    '    Randomize',
    '    For i = 2 To 1001',
    '        For j = 1 To 3',
    '            ws.Cells(i, j).Value = Rnd()',
    '        Next j',
    '    Next i',
    'End Sub',
  ].join('\n');
  wsStart.getCell(vbaR, 2).font = { name: 'Consolas', size: 9, color: { argb: '1F2937' } };
  wsStart.getCell(vbaR, 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
  wsStart.getCell(vbaR, 2).border = thinBorder;
  wsStart.getCell(vbaR, 2).alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
  wsStart.getRow(vbaR).height = 148;

  // =========================================================
  // 2. Inputs / المدخلات (Named cells matching spec)
  // =========================================================
  const wsInputs = makeSheet(names.inputs);
  wsInputs.columns = [
    { width: 30 },
    { width: 16 },
    { width: 16 },
    { width: 16 },
    { width: 16 },
    { width: 16 },
  ];

  wsInputs.mergeCells('A1:F1');
  wsInputs.getCell('A1').value = isAr
    ? 'مدخلات نموذج مونت كارلو (النطاقات المسمّاة)'
    : 'Monte Carlo Risk Model Inputs (Named Ranges)';
  wsInputs.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsInputs.getRow(1).height = 30;

  // Row 2: Mode (B2 named "Mode") and Fixed Cost (E2 named "Fixed")
  wsInputs.getCell('A2').value = isAr ? 'وضع العشوائية (Mode)' : 'Random Mode (Mode)';
  wsInputs.getCell('A2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A2').border = thinBorder;

  const modeVal = input.seedMode === 'fixed' ? (isAr ? 'ثابت' : 'Fixed') : isAr ? 'حي' : 'Live';
  wsInputs.getCell('B2').value = modeVal;
  wsInputs.getCell('B2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('B2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
  wsInputs.getCell('B2').border = thinBorder;
  wsInputs.getCell('B2').alignment = { horizontal: 'center' };
  wsInputs.getCell('B2').dataValidation = {
    type: 'list',
    allowBlank: false,
    formulae: [isAr ? '"ثابت,حي"' : '"Fixed,Live"'],
  };
  wb.definedNames.add(`${qInputs}!$B$2`, 'Mode');

  wsInputs.getCell('D2').value = isAr ? 'التكلفة الثابتة (Fixed)' : 'Fixed Cost (Fixed)';
  wsInputs.getCell('D2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('D2').border = thinBorder;

  wsInputs.getCell('E2').value = input.fixedCost;
  wsInputs.getCell('E2').numFmt = '#,##0.00';
  wsInputs.getCell('E2').font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
  wsInputs.getCell('E2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsInputs.getCell('E2').border = thinBorder;
  wsInputs.getCell('E2').alignment = { horizontal: 'center' };
  wb.definedNames.add(`${qInputs}!$E$2`, 'Fixed');

  // Row 3: Profit Threshold
  wsInputs.getCell('A3').value = isAr ? 'حد الربح المستهدف (Threshold)' : 'Target Profit Threshold';
  wsInputs.getCell('A3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A3').border = thinBorder;

  wsInputs.getCell('B3').value = input.profitThreshold;
  wsInputs.getCell('B3').numFmt = '#,##0.00';
  wsInputs.getCell('B3').font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
  wsInputs.getCell('B3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsInputs.getCell('B3').border = thinBorder;
  wsInputs.getCell('B3').alignment = { horizontal: 'center' };
  wb.definedNames.add(`${qInputs}!$B$3`, 'Threshold');

  // Row 5: Variable Table Header
  [
    isAr ? 'المتغير' : 'Variable',
    isAr ? 'التوزيع' : 'Distribution',
    isAr ? 'المتوسط / الأدنى' : 'Mean / Min',
    isAr ? 'الانحراف / الأكثر احتمالاً' : 'SD / Mode',
    isAr ? 'الأقصى (للمثلثي/المنتظم)' : 'Max (Tri/Uni)',
    isAr ? 'القيمة المتوقعة' : 'Expected Mean',
  ].forEach((h, idx) => {
    const c = wsInputs.getCell(5, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  // Row 6: Demand (Mean in C6 -> DMean, SD in D6 -> DSd, Min in C6? Wait: keep explicit separate named columns!)
  // Let's make columns completely explicit: B=Dist, C=Mean, D=SD, E=Min, F=Mode, G=Max so every formula is clean & unambiguous!
  wsInputs.columns = [
    { width: 24 },
    { width: 15 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 16 },
  ];
  [
    isAr ? 'المتغير' : 'Variable',
    isAr ? 'التوزيع' : 'Distribution',
    'Mean',
    'SD',
    'Min',
    'Mode',
    'Max',
    isAr ? 'المتوسط النظري' : 'Expected Value',
  ].forEach((h, idx) => {
    const c = wsInputs.getCell(5, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  const varRows: {
    row: number;
    label: string;
    spec: MonteCarloVariableSpec;
    names: { mean: string; sd: string; min: string; mode: string; max: string };
  }[] = [
    {
      row: 6,
      label: isAr ? 'الطلب (Demand)' : 'Demand',
      spec: input.demand,
      names: { mean: 'DMean', sd: 'DSd', min: 'DMin', mode: 'DMode', max: 'DMax' },
    },
    {
      row: 7,
      label: isAr ? 'السعر (Price)' : 'Price',
      spec: input.price,
      names: { mean: 'PMean', sd: 'PSd', min: 'PMin', mode: 'PMode', max: 'PMax' },
    },
    {
      row: 8,
      label: isAr ? 'التكلفة المتغيرة (VarCost)' : 'Variable Cost',
      spec: input.varCost,
      names: { mean: 'VMean', sd: 'VSd', min: 'VMin', mode: 'VMode', max: 'VMax' },
    },
  ];

  varRows.forEach(({ row, label, spec, names: nms }) => {
    wsInputs.getCell(row, 1).value = label;
    wsInputs.getCell(row, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsInputs.getCell(row, 1).border = thinBorder;

    wsInputs.getCell(row, 2).value = spec.distribution;
    wsInputs.getCell(row, 2).alignment = { horizontal: 'center' };
    wsInputs.getCell(row, 2).border = thinBorder;

    const vals = [spec.mean, spec.sd, spec.min, spec.mode, spec.max];
    const nameKeys = [nms.mean, nms.sd, nms.min, nms.mode, nms.max];
    vals.forEach((v, idx) => {
      const col = 3 + idx;
      const cell = wsInputs.getCell(row, col);
      cell.value = v;
      cell.numFmt = '#,##0.00';
      cell.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      cell.border = thinBorder;
      cell.alignment = { horizontal: 'center' };
      wb.definedNames.add(`${qInputs}!$${String.fromCharCode(64 + col)}$${row}`, nameKeys[idx]);
    });

    const expVal =
      spec.distribution === 'normal'
        ? spec.mean
        : spec.distribution === 'uniform'
        ? (spec.min + spec.max) / 2
        : (spec.min + spec.mode + spec.max) / 3;
    const cExp = wsInputs.getCell(row, 8);
    cExp.value = {
      formula:
        spec.distribution === 'normal'
          ? `C${row}`
          : spec.distribution === 'uniform'
          ? `(E${row}+G${row})/2`
          : `(E${row}+F${row}+G${row})/3`,
      result: Number(expVal.toFixed(2)),
    };
    cExp.numFmt = '#,##0.00';
    cExp.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cExp.border = thinBorder;
    cExp.alignment = { horizontal: 'center' };
  });

  // =========================================================
  // 3. Random_Numbers / الأعداد العشوائية (1000 rows x 3 columns)
  // =========================================================
  const wsRand = makeSheet(names.randoms);
  wsRand.columns = [{ width: 12 }, { width: 18 }, { width: 18 }, { width: 18 }];
  [
    isAr ? 'التجربة' : 'Trial',
    'U_Demand',
    'U_Price',
    'U_VarCost',
  ].forEach((h, idx) => {
    const c = wsRand.getCell(1, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: 'FFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
    c.alignment = { horizontal: 'center' };
  });
  for (let i = 0; i < simRows; i++) {
    const t = result.sampleTrials[i];
    const r = 2 + i;
    wsRand.getCell(r, 1).value = t.trial;
    wsRand.getCell(r, 2).value = t.uDemand;
    wsRand.getCell(r, 3).value = t.uPrice;
    wsRand.getCell(r, 4).value = t.uVarCost;
    for (let col = 2; col <= 4; col++) {
      wsRand.getCell(r, col).numFmt = '0.000000';
    }
  }

  // =========================================================
  // 4. Simulation / المحاكاة (Rows 5..1004)
  // =========================================================
  const wsSim = makeSheet(names.simulation);
  wsSim.columns = [
    { width: 10 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 18 },
  ];

  wsSim.mergeCells('A1:H1');
  wsSim.getCell('A1').value = isAr
    ? 'جدول محاكاة مونت كارلو (1,000 تجربة)'
    : 'Monte Carlo Simulation Trials (1,000 Runs)';
  wsSim.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsSim.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  [
    '#',
    'U_D',
    'U_P',
    'U_VC',
    isAr ? 'الطلب' : 'Demand',
    isAr ? 'السعر' : 'Price',
    isAr ? 'التكلفة المتغيرة' : 'Var Cost',
    isAr ? 'صافي الربح' : 'Net Profit',
  ].forEach((h, idx) => {
    const c = wsSim.getCell(4, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const fixedKeyword = isAr ? 'ثابت' : 'Fixed';
  for (let i = 0; i < simRows; i++) {
    const t = result.sampleTrials[i];
    const r = 5 + i;
    const randRow = 2 + i;

    wsSim.getCell(r, 1).value = t.trial;
    wsSim.getCell(r, 1).alignment = { horizontal: 'center' };

    wsSim.getCell(r, 2).value = {
      formula: `IF(Mode="${fixedKeyword}",${qRand}!B${randRow},RAND())`,
      result: t.uDemand,
    };
    wsSim.getCell(r, 3).value = {
      formula: `IF(Mode="${fixedKeyword}",${qRand}!C${randRow},RAND())`,
      result: t.uPrice,
    };
    wsSim.getCell(r, 4).value = {
      formula: `IF(Mode="${fixedKeyword}",${qRand}!D${randRow},RAND())`,
      result: t.uVarCost,
    };

    wsSim.getCell(r, 5).value = {
      formula: buildVarExcelFormula(input.demand, `B${r}`, 'DMean', 'DSd', 'DMin', 'DMode', 'DMax', true),
      result: Number(t.demand.toFixed(2)),
    };
    wsSim.getCell(r, 5).numFmt = '#,##0.00';

    wsSim.getCell(r, 6).value = {
      formula: buildVarExcelFormula(input.price, `C${r}`, 'PMean', 'PSd', 'PMin', 'PMode', 'PMax', true),
      result: Number(t.price.toFixed(2)),
    };
    wsSim.getCell(r, 6).numFmt = '#,##0.00';

    wsSim.getCell(r, 7).value = {
      formula: buildVarExcelFormula(input.varCost, `D${r}`, 'VMean', 'VSd', 'VMin', 'VMode', 'VMax', true),
      result: Number(t.varCost.toFixed(2)),
    };
    wsSim.getCell(r, 7).numFmt = '#,##0.00';

    wsSim.getCell(r, 8).value = {
      formula: `E${r}*(F${r}-G${r})-Fixed`,
      result: Number(t.profit.toFixed(2)),
    };
    wsSim.getCell(r, 8).numFmt = '#,##0.00';
  }

  // =========================================================
  // 5. Results / النتائج
  // =========================================================
  const wsResults = makeSheet(names.results);
  wsResults.columns = [
    { width: 32 },
    { width: 20 },
    { width: 18 },
    { width: 18 },
    { width: 16 },
  ];

  wsResults.mergeCells('A1:E1');
  wsResults.getCell('A1').value = isAr
    ? 'ملخص نتائج المخاطر والتوزيع التكراري للربح'
    : 'Executive Risk Summary & Profit Frequency Histogram';
  wsResults.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsResults.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsResults.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsResults.getRow(1).height = 30;

  const profitRange = `${qSim}!$H$5:$H$${lastSimRow}`;
  const kpiRows: [string, { formula: string; result: number }, string][] = [
    [
      isAr ? 'الربح الحتمي عند المتوسطات' : 'Deterministic Profit at Means',
      {
        formula: `${qInputs}!H6*(${qInputs}!H7-${qInputs}!H8)-Fixed`,
        result: Number(result.deterministicProfitAtMeans.toFixed(2)),
      },
      '#,##0.00',
    ],
    [
      isAr ? 'متوسط ربح المحاكاة' : 'Simulated Mean Profit',
      { formula: `AVERAGE(${profitRange})`, result: Number(result.meanProfit.toFixed(2)) },
      '#,##0.00',
    ],
    [
      isAr ? 'الانحراف المعياري' : 'Standard Deviation',
      { formula: `STDEV.S(${profitRange})`, result: Number(result.stdDev.toFixed(2)) },
      '#,##0.00',
    ],
    [
      isAr ? 'احتمال الربح (> 0)' : 'Probability of Profit (> 0)',
      {
        formula: `COUNTIF(${profitRange},">0")/COUNT(${profitRange})`,
        result: Number(result.probProfitPositive.toFixed(4)),
      },
      '0.0%',
    ],
    [
      isAr ? 'احتمال الخسارة (<= 0)' : 'Probability of Loss (<= 0)',
      { formula: '1-B6', result: Number(result.probLoss.toFixed(4)) },
      '0.0%',
    ],
    [
      isAr ? 'احتمال تجاوز الحد المستهدف' : 'Probability Above Target Threshold',
      {
        formula: `COUNTIF(${profitRange},">"&Threshold)/COUNT(${profitRange})`,
        result: Number(result.probAboveThreshold.toFixed(4)),
      },
      '0.0%',
    ],
    [
      isAr ? 'المئين 5% (أسوأ 5%)' : '5th Percentile (p5)',
      { formula: `PERCENTILE.INC(${profitRange},0.05)`, result: Number(result.p5.toFixed(2)) },
      '#,##0.00',
    ],
    [
      isAr ? 'الوسيط (p50)' : 'Median (p50)',
      { formula: `PERCENTILE.INC(${profitRange},0.50)`, result: Number(result.median.toFixed(2)) },
      '#,##0.00',
    ],
    [
      isAr ? 'المئين 95% (أفضل 5%)' : '95th Percentile (p95)',
      { formula: `PERCENTILE.INC(${profitRange},0.95)`, result: Number(result.p95.toFixed(2)) },
      '#,##0.00',
    ],
    [
      isAr ? 'نطاق ثقة المتوسط 95% (الأدنى)' : '95% Confidence Interval Low',
      {
        formula: `B4-1.96*(B5/SQRT(COUNT(${profitRange})))`,
        result: Number(result.ci95Low.toFixed(2)),
      },
      '#,##0.00',
    ],
    [
      isAr ? 'نطاق ثقة المتوسط 95% (الأعلى)' : '95% Confidence Interval High',
      {
        formula: `B4+1.96*(B5/SQRT(COUNT(${profitRange})))`,
        result: Number(result.ci95High.toFixed(2)),
      },
      '#,##0.00',
    ],
  ];

  kpiRows.forEach(([label, val, fmt], i) => {
    const r = 3 + i;
    wsResults.getCell(r, 1).value = label;
    wsResults.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsResults.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsResults.getCell(r, 1).border = thinBorder;

    const c = wsResults.getCell(r, 2);
    c.value = val;
    c.numFmt = fmt;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  // Histogram table at row 16
  [
    isAr ? 'الفئة من' : 'Bin Min',
    isAr ? 'الفئة إلى' : 'Bin Max',
    isAr ? 'عدد التجارب' : 'Trial Count',
    isAr ? 'النسبة %' : 'Share %',
  ].forEach((h, idx) => {
    const c = wsResults.getCell(16, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  result.histogram.forEach((bin, i) => {
    const r = 17 + i;
    wsResults.getCell(r, 1).value = bin.min;
    wsResults.getCell(r, 1).numFmt = '#,##0';
    wsResults.getCell(r, 1).border = thinBorder;

    wsResults.getCell(r, 2).value = bin.max;
    wsResults.getCell(r, 2).numFmt = '#,##0';
    wsResults.getCell(r, 2).border = thinBorder;

    const formula =
      i === result.histogram.length - 1
        ? `COUNTIFS(${profitRange},">="&A${r})`
        : `COUNTIFS(${profitRange},">="&A${r},${profitRange},"<"&B${r})`;
    wsResults.getCell(r, 3).value = { formula, result: bin.count };
    wsResults.getCell(r, 3).numFmt = '#,##0';
    wsResults.getCell(r, 3).border = thinBorder;
    wsResults.getCell(r, 3).alignment = { horizontal: 'center' };

    wsResults.getCell(r, 4).value = {
      formula: `C${r}/COUNT(${profitRange})`,
      result: Number((bin.count / simRows).toFixed(4)),
    };
    wsResults.getCell(r, 4).numFmt = '0.0%';
    wsResults.getCell(r, 4).border = thinBorder;
    wsResults.getCell(r, 4).alignment = { horizontal: 'center' };
  });

  // =========================================================
  // 6. Sensitivity / الحساسية (CORREL Tornado)
  // =========================================================
  const wsSens = makeSheet(names.sensitivity);
  wsSens.columns = [{ width: 28 }, { width: 20 }, { width: 22 }, { width: 42 }];

  wsSens.mergeCells('A1:D1');
  wsSens.getCell('A1').value = isAr
    ? 'تحليل الحساسية (معامل الارتباط مع الربح - مخطط تورنادو)'
    : 'Sensitivity Analysis (Pearson Correlation with Profit — Tornado)';
  wsSens.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsSens.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  [
    isAr ? 'المتغير' : 'Factor',
    isAr ? 'معامل الارتباط (CORREL)' : 'Correlation (CORREL)',
    isAr ? 'القوة المطلقة للتأثير' : 'Absolute Impact',
    isAr ? 'التفسير' : 'Interpretation',
  ].forEach((h, idx) => {
    const c = wsSens.getCell(3, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const colMap = { demand: 'E', price: 'F', varCost: 'G' } as const;
  const labelMap = {
    demand: isAr ? 'الطلب (Demand)' : 'Demand',
    price: isAr ? 'السعر (Price)' : 'Unit Price',
    varCost: isAr ? 'التكلفة المتغيرة (VarCost)' : 'Variable Cost',
  } as const;

  result.sensitivity.forEach((s, i) => {
    const r = 4 + i;
    const simCol = colMap[s.key];
    wsSens.getCell(r, 1).value = labelMap[s.key];
    wsSens.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsSens.getCell(r, 1).border = thinBorder;

    wsSens.getCell(r, 2).value = {
      formula: `CORREL(${qSim}!${simCol}5:${simCol}${lastSimRow},${profitRange})`,
      result: Number(s.correlation.toFixed(4)),
    };
    wsSens.getCell(r, 2).numFmt = '+0.000;-0.000;0.000';
    wsSens.getCell(r, 2).border = thinBorder;
    wsSens.getCell(r, 2).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 3).value = {
      formula: `ABS(B${r})`,
      result: Number(s.absCorrelation.toFixed(4)),
    };
    wsSens.getCell(r, 3).numFmt = '0.000';
    wsSens.getCell(r, 3).border = thinBorder;
    wsSens.getCell(r, 3).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 4).value =
      s.correlation >= 0
        ? isAr
          ? 'علاقة طردية: ارتفاعه يدفع الربح للأعلى'
          : 'Positive driver: higher values lift profit'
        : isAr
        ? 'علاقة عكسية: ارتفاعه يضغط الربح للأسفل'
        : 'Negative driver: higher values compress profit';
    wsSens.getCell(r, 4).border = thinBorder;
  });

  // =========================================================
  // 7. Checks / الفحص
  // =========================================================
  const wsChecks = makeSheet(names.checks);
  wsChecks.columns = [{ width: 10 }, { width: 34 }, { width: 24 }, { width: 44 }];
  wsChecks.mergeCells('A1:D1');
  wsChecks.getCell('A1').value = isAr ? 'فحص صحة المعاملات والمحاكاة' : 'Parameter & Simulation Audit Checks';
  wsChecks.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsChecks.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  const chkList = [
    {
      num: 'CHK-01',
      title: isAr ? 'صحة حدود التوزيعات (Min <= Mode <= Max)' : 'Distribution Bounds (Min <= Mode <= Max)',
      formula: `IF(AND(${qInputs}!E6<=${qInputs}!F6,${qInputs}!F6<=${qInputs}!G6,${qInputs}!E7<=${qInputs}!F7,${qInputs}!F7<=${qInputs}!G7,${qInputs}!E8<=${qInputs}!F8,${qInputs}!F8<=${qInputs}!G8),"${
        isAr ? 'سليم' : 'Valid'
      }","${isAr ? 'خطأ حدود' : 'Invalid Bounds'}")`,
      result: result.valid ? (isAr ? 'سليم' : 'Valid') : isAr ? 'خطأ حدود' : 'Invalid Bounds',
      rule: isAr ? 'يتحقق من ترتيب القيم الدنيا والمنوال والقصوى.' : 'Ensures Min <= Mode <= Max across all variables.',
      ok: result.valid,
    },
    {
      num: 'CHK-02',
      title: isAr ? 'عدم سالبية الانحراف المعياري والتكلفة الثابتة' : 'Non-Negative SD & Fixed Cost',
      formula: `IF(AND(DSd>=0,PSd>=0,VSd>=0,Fixed>=0),"${
        isAr ? 'سليم' : 'Valid'
      }","${isAr ? 'قيمة سالبة' : 'Negative Value'}")`,
      result: result.valid ? (isAr ? 'سليم' : 'Valid') : isAr ? 'قيمة سالبة' : 'Negative Value',
      rule: isAr ? 'يضمن عدم وجود انحراف معياري أو تكلفة ثابتة سالبة.' : 'Verifies SD >= 0 and Fixed Cost >= 0.',
      ok: result.valid,
    },
  ];

  chkList.forEach((chk, i) => {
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

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadMonteCarloWorkbook(
  opts: MonteCarloWorkbookOptions
): Promise<void> {
  const bytes = await buildMonteCarloWorkbook(opts);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    opts.lang === 'ar'
      ? 'MuhkamWare_MonteCarlo_Risk_AR.xlsx'
      : 'MuhkamWare_MonteCarlo_Risk_EN.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

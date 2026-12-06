import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import type { ProductMixInput, ProductMixResult } from './productMixSolver';

export interface ProductMixWorkbookOptions {
  lang: AppLang;
  input: ProductMixInput;
  result: ProductMixResult;
}

const SHEET_NAMES = {
  ar: {
    start: 'ابدأ هنا',
    inputs: 'المدخلات',
    model: 'النموذج',
    results: 'النتائج',
    sensitivity: 'الحساسية',
    checks: 'الفحص',
  },
  en: {
    start: 'Start_Here',
    inputs: 'Inputs',
    model: 'Model',
    results: 'Results',
    sensitivity: 'Sensitivity',
    checks: 'Checks',
  },
} as const;

const MAX_P = 10;
const MAX_R = 8;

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

export async function buildProductMixWorkbook(
  opts: ProductMixWorkbookOptions
): Promise<Uint8Array> {
  const { lang, input, result } = opts;
  const isAr = lang === 'ar';
  const names = SHEET_NAMES[lang];

  const qStart = quoteSheet(names.start);
  const qInputs = quoteSheet(names.inputs);
  const qModel = quoteSheet(names.model);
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

  // =========================================================
  // 1. Start_Here / ابدأ هنا
  // =========================================================
  const wsStart = makeSheet(names.start);
  wsStart.columns = [{ width: 30 }, { width: 90 }];

  wsStart.mergeCells('A1:B1');
  const startTitle = wsStart.getCell('A1');
  startTitle.value = isAr
    ? 'مُحْكَمْوِير (MuhkamWare) — قالب خلطة المنتجات وتحليل الحساسية (OptiTools_03_ProductMix_v1.0)'
    : 'MuhkamWare — Product Mix & Sensitivity Optimization Model (OptiTools_03_ProductMix_v1.0)';
  startTitle.font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  startTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  startTitle.alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsStart.getRow(1).height = 34;

  const startRows: [string, string][] = isAr
    ? [
        ['فكرة النموذج', 'تحديد الكميات المثلى من كل منتج (حتى 10 منتجات × 8 موارد) لتعظيم الربح الإجمالي، مع خيار الحل المستمر أو الصحيح وتحليل الحساسية وأسعار الظل.'],
        ['هيكل الأوراق (6 أوراق)', '1) ابدأ هنا  ·  2) المدخلات  ·  3) النموذج  ·  4) النتائج  ·  5) الحساسية  ·  6) الفحص'],
        ['خطوة 1: تعديل المدخلات', `في ورقة "${names.inputs}" عدّل أسماء المنتجات وأرباحها وحدودها، واستهلاك الموارد المتاحة. الخلية المسمّاة Mode في B2 تحدد نوع الحل ("مستمر" أو "صحيح").`],
        ['خطوة 2: تشغيل Solver (الوضع المستمر)', 'Objective: $B$20 (Max) | By Changing: $B$4:$K$4 | القيود: $L$8:$L$15 <= $M$8:$M$15 و $B$4:$K$4 >= $B$17:$K$17 و $B$4:$K$4 <= $B$18:$K$18 | Method: Simplex LP. عند التفعيل يتيح Solver استخراج تقرير Sensitivity.'],
        ['خطوة 3: الوضع الصحيح (Integer)', 'أضف قيد $B$4:$K$4 = int ثم اختر Solve واحرص على Integer Optimality (%) = 0. ملاحظة: Excel لا يصدر تقرير Sensitivity عند وجود قيد int.'],
        ['تفسير الموارد الحرجة', 'أي مورد يستهلك بنسبة 100% وسعر ظله > 0 هو عنق زجاجة (Bottleneck). توسيعه بمقدار 1 وحدة يزيد الربح بمقدار سعر ظله ضمن نطاق الزيادة المسموحة.'],
        ['إخلاء المسؤولية', 'النتائج استرشادية وتفترض خطية الاستهلاك والربحية دون خصومات كمية أو تكاليف إعداد دفعات غير مدخلة.'],
      ]
    : [
        ['Model Purpose', 'Determine optimal production quantities across up to 10 products and 8 resources to maximize total profit, supporting continuous LP and integer ILP with sensitivity analysis.'],
        ['Workbook Structure (6 Sheets)', '1) Start_Here  ·  2) Inputs  ·  3) Model  ·  4) Results  ·  5) Sensitivity  ·  6) Checks'],
        ['Step 1: Enter Data', `In "${names.inputs}", edit product names, unit profits, min/max bounds, resource capacities, and unit usage. Named cell Mode (B2) documents Continuous vs Integer mode.`],
        ['Step 2: Solver Setup (Continuous)', 'Objective: $B$20 (Max) | By Changing: $B$4:$K$4 | Constraints: $L$8:$L$15 <= $M$8:$M$15, $B$4:$K$4 >= $B$17:$K$17, $B$4:$K$4 <= $B$18:$K$18 | Method: Simplex LP (select Sensitivity Report after solve).'],
        ['Step 3: Integer Mode (ILP)', 'Add constraint $B$4:$K$4 = int and set Integer Optimality (%) = 0 in Solver Options. Note: Excel does not generate a Sensitivity Report when integer constraints are active.'],
        ['Bottleneck Interpretation', 'Any resource at 100% utilization with Shadow Price > 0 is a bottleneck; expanding capacity by +1 increases total profit by its Shadow Price within Allowable Increase.'],
        ['Disclaimer', 'Results assume linear resource usage and constant unit margins; volume discounts or setup changeover costs are outside the model scope unless added.'],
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

  const navR = startRows.length + 4;
  wsStart.getCell(navR, 1).value = isAr ? 'انتقال سريع' : 'Quick Link';
  wsStart.getCell(navR, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(navR, 2).value = {
    formula: `HYPERLINK("#${qInputs}!A1","${names.inputs}")`,
    result: names.inputs,
  };
  wsStart.getCell(navR, 2).font = {
    name: fontName,
    size: 10,
    bold: true,
    underline: true,
    color: { argb: NAVY_SUB },
  };

  const vbaR = navR + 2;
  wsStart.getCell(vbaR, 1).value = isAr ? 'كود VBA المرجعي (Mode)' : 'VBA Macro Reference (Mode)';
  wsStart.getCell(vbaR, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(vbaR, 2).value = [
    'Sub RunProductMix()',
    '    SolverReset',
    '    SolverOk SetCell:="$B$20", MaxMinVal:=1, ByChange:="$B$4:$K$4", Engine:=2',
    '    SolverAdd CellRef:="$L$8:$L$15", Relation:=1, FormulaText:="$M$8:$M$15"',
    '    SolverAdd CellRef:="$B$4:$K$4", Relation:=3, FormulaText:="$B$17:$K$17"',
    '    SolverAdd CellRef:="$B$4:$K$4", Relation:=1, FormulaText:="$B$18:$K$18"',
    '    If Range("Mode").Value = "صحيح" Or Range("Mode").Value = "Integer" Then',
    '        SolverAdd CellRef:="$B$4:$K$4", Relation:=4',
    '    End If',
    '    SolverOptions Integer:=0, AssumeNonNeg:=True',
    '    SolverSolve UserFinish:=True',
    'End Sub',
  ].join('\n');
  wsStart.getCell(vbaR, 2).font = { name: 'Consolas', size: 9, color: { argb: '1F2937' } };
  wsStart.getCell(vbaR, 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
  wsStart.getCell(vbaR, 2).border = thinBorder;
  wsStart.getCell(vbaR, 2).alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
  wsStart.getRow(vbaR).height = 175;

  // =========================================================
  // 2. Inputs / المدخلات
  // =========================================================
  const wsInputs = makeSheet(names.inputs);
  wsInputs.columns = [
    { width: 26 },
    ...Array.from({ length: MAX_P }, () => ({ width: 14 })),
    { width: 16 },
  ];

  wsInputs.mergeCells('A1:L1');
  wsInputs.getCell('A1').value = isAr
    ? 'مدخلات نموذج خلطة المنتجات (حتى 10 منتجات × 8 موارد)'
    : 'Product Mix Inputs (Up to 10 Products × 8 Resources)';
  wsInputs.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsInputs.getRow(1).height = 30;

  // Row 2: Mode selector cell (B2 named "Mode")
  wsInputs.getCell('A2').value = isAr ? 'وضع الحل (Mode)' : 'Solution Mode (Mode)';
  wsInputs.getCell('A2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A2').border = thinBorder;

  const modeLabel =
    input.mode === 'integer'
      ? isAr
        ? 'صحيح'
        : 'Integer'
      : isAr
      ? 'مستمر'
      : 'Continuous';
  wsInputs.getCell('B2').value = modeLabel;
  wsInputs.getCell('B2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('B2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
  wsInputs.getCell('B2').border = thinBorder;
  wsInputs.getCell('B2').alignment = { horizontal: 'center', vertical: 'middle' };
  wsInputs.getCell('B2').dataValidation = {
    type: 'list',
    allowBlank: false,
    formulae: [isAr ? '"مستمر,صحيح"' : '"Continuous,Integer"'],
  };
  wb.definedNames.add(`${qInputs}!$B$2`, 'Mode');

  wsInputs.mergeCells('C2:L2');
  wsInputs.getCell('C2').value = isAr
    ? 'الخلايا الفارغة للمنتجات أو الموارد الإضافية تُعامل تلقائياً كـ 0.'
    : 'Unused extra product or resource slots are treated safely as 0.';
  wsInputs.getCell('C2').font = { name: fontName, size: 9, italic: true, color: { argb: '5A6B7C' } };
  wsInputs.getCell('C2').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };

  // Row 4: Product Headers (B4:K4)
  wsInputs.getCell('A4').value = isAr ? 'البيان \\ المنتج' : 'Parameter \\ Product';
  wsInputs.getCell('A4').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell('A4').border = thinBorder;

  for (let p = 0; p < MAX_P; p++) {
    const prod = input.products[p];
    const c = wsInputs.getCell(4, 2 + p);
    c.value = prod ? prod.name : '';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', vertical: 'middle' };
  }
  wsInputs.getCell(4, 12).value = isAr ? 'المتاح من المورد' : 'Available Capacity';
  wsInputs.getCell(4, 12).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(4, 12).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(4, 12).border = thinBorder;
  wsInputs.getCell(4, 12).alignment = { horizontal: 'center', vertical: 'middle' };

  // Row 5: Unit Profit
  // Row 6: Min Qty
  // Row 7: Max Qty
  // Row 8: Current Plan Qty
  const prodRows = [
    { row: 5, label: isAr ? 'ربح الوحدة' : 'Unit Profit', key: 'profit' as const, fmt: '#,##0.00' },
    { row: 6, label: isAr ? 'الحد الأدنى للإنتاج' : 'Min Qty', key: 'minQty' as const, fmt: '#,##0' },
    { row: 7, label: isAr ? 'الحد الأقصى للإنتاج' : 'Max Qty', key: 'maxQty' as const, fmt: '#,##0' },
    { row: 8, label: isAr ? 'الخطة الحالية (للمقارنة)' : 'Current Plan Qty', key: 'currentQty' as const, fmt: '#,##0' },
  ];

  prodRows.forEach(({ row, label, key, fmt }) => {
    const ca = wsInputs.getCell(row, 1);
    ca.value = label;
    ca.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    ca.border = thinBorder;

    for (let p = 0; p < MAX_P; p++) {
      const prod = input.products[p];
      const cell = wsInputs.getCell(row, 2 + p);
      if (prod) {
        if (key === 'maxQty') {
          cell.value = prod.maxQty >= 1e6 ? 999999 : prod.maxQty;
        } else if (key === 'currentQty') {
          cell.value = prod.currentQty ?? 0;
        } else {
          cell.value = prod[key];
        }
      } else {
        cell.value = key === 'maxQty' ? 0 : 0;
      }
      cell.numFmt = fmt;
      cell.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      cell.border = thinBorder;
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    }

    const cl = wsInputs.getCell(row, 12);
    cl.value = '—';
    cl.alignment = { horizontal: 'center' };
    cl.border = thinBorder;
    cl.font = { name: fontName, size: 9, color: { argb: '94A3B8' } };
  });

  // Rows 10..17: Up to 8 Resources & usage matrix
  wsInputs.getCell('A9').value = isAr ? 'مصفوفة استهلاك الموارد' : 'Resource Usage Matrix';
  wsInputs.getCell('A9').font = { name: fontName, size: 10, bold: true, color: { argb: '9E7823' } };

  for (let r = 0; r < MAX_R; r++) {
    const rowIdx = 10 + r;
    const res = input.resources[r];
    const ca = wsInputs.getCell(rowIdx, 1);
    ca.value = res ? res.name : '';
    ca.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    ca.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    ca.border = thinBorder;

    for (let p = 0; p < MAX_P; p++) {
      const val = res && input.products[p] ? input.usage[r]?.[p] ?? 0 : 0;
      const c = wsInputs.getCell(rowIdx, 2 + p);
      c.value = val;
      c.numFmt = '#,##0.00';
      c.font = { name: fontName, size: 10, color: { argb: '0B5394' } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      c.border = thinBorder;
      c.alignment = { horizontal: 'center', vertical: 'middle' };
    }

    const cl = wsInputs.getCell(rowIdx, 12);
    cl.value = res ? res.available : 0;
    cl.numFmt = '#,##0.00';
    cl.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
    cl.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cl.border = thinBorder;
    cl.alignment = { horizontal: 'center', vertical: 'middle' };
  }

  // =========================================================
  // 3. Model / النموذج
  // =========================================================
  const wsModel = makeSheet(names.model);
  wsModel.columns = [
    { width: 26 },
    ...Array.from({ length: MAX_P }, () => ({ width: 13 })),
    { width: 16 },
    { width: 16 },
    { width: 16 },
  ];

  wsModel.mergeCells('A1:N1');
  wsModel.getCell('A1').value = isAr
    ? 'نموذج البرمجة الخطية لخلطة المنتجات (خلايا القرار والقيود ودالة الهدف)'
    : 'Product Mix Optimization Model (Decision Cells, Constraints & Objective)';
  wsModel.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsModel.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsModel.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsModel.getRow(1).height = 30;

  wsModel.getCell('A2').value = {
    formula: `HYPERLINK("#${qStart}!A1","${names.start}")`,
    result: names.start,
  };
  wsModel.getCell('A2').font = { name: fontName, size: 9, underline: true, color: { argb: NAVY_SUB } };

  // Row 3: Headers
  wsModel.getCell('A3').value = isAr ? 'المنتج' : 'Product';
  wsModel.getCell('A3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('A3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsModel.getCell('A3').border = thinBorder;

  for (let p = 0; p < MAX_P; p++) {
    const letter = colLetter(2 + p);
    const cell = wsModel.getCell(3, 2 + p);
    cell.value = {
      formula: `IF(${qInputs}!${letter}4="","-",${qInputs}!${letter}4)`,
      result: input.products[p]?.name ?? '-',
    };
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  }
  [
    { col: 12, label: isAr ? 'المستخدم' : 'Used' },
    { col: 13, label: isAr ? 'المتاح' : 'Available' },
    { col: 14, label: isAr ? 'المتبقي' : 'Remaining' },
  ].forEach(({ col, label }) => {
    const c = wsModel.getCell(3, col);
    c.value = label;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', vertical: 'middle' };
  });

  // Row 4: Decision Variables B4:K4 (Gold highlighted)
  wsModel.getCell('A4').value = isAr ? 'الكمية المنتجة (القرار)' : 'Produced Qty (Decision)';
  wsModel.getCell('A4').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('A4').border = thinBorder;

  for (let p = 0; p < MAX_P; p++) {
    const cell = wsModel.getCell(4, 2 + p);
    cell.value = p < input.products.length ? result.quantities[p] ?? 0 : 0;
    cell.numFmt = input.mode === 'integer' ? '#,##0' : '#,##0.00';
    cell.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  }

  // Row 5: Unit Profit B5:K5
  wsModel.getCell('A5').value = isAr ? 'ربح الوحدة' : 'Unit Profit';
  wsModel.getCell('A5').font = { name: fontName, size: 10, color: { argb: '475569' } };
  wsModel.getCell('A5').border = thinBorder;
  for (let p = 0; p < MAX_P; p++) {
    const letter = colLetter(2 + p);
    const cell = wsModel.getCell(5, 2 + p);
    cell.value = {
      formula: `${qInputs}!${letter}5`,
      result: input.products[p]?.profit ?? 0,
    };
    cell.numFmt = '#,##0.00';
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center' };
  }

  // Row 6: Product Profit Contribution B6:K6
  wsModel.getCell('A6').value = isAr ? 'إجمالي ربح المنتج' : 'Product Total Profit';
  wsModel.getCell('A6').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('A6').border = thinBorder;
  for (let p = 0; p < MAX_P; p++) {
    const letter = colLetter(2 + p);
    const q = result.quantities[p] ?? 0;
    const pr = input.products[p]?.profit ?? 0;
    const cell = wsModel.getCell(6, 2 + p);
    cell.value = {
      formula: `${letter}4*${letter}5`,
      result: Number((q * pr).toFixed(2)),
    };
    cell.numFmt = '#,##0.00';
    cell.border = thinBorder;
    cell.alignment = { horizontal: 'center' };
  }

  // Rows 8..15: Resource constraints (L8:L15 <= M8:M15)
  wsModel.getCell('A7').value = isAr ? 'قيود الموارد' : 'Resource Constraints';
  wsModel.getCell('A7').font = { name: fontName, size: 10, bold: true, color: { argb: '9E7823' } };

  for (let r = 0; r < MAX_R; r++) {
    const modelRow = 8 + r;
    const inRow = 10 + r;
    const res = input.resources[r];

    wsModel.getCell(modelRow, 1).value = {
      formula: `IF(${qInputs}!A${inRow}="","-",${qInputs}!A${inRow})`,
      result: res ? res.name : '-',
    };
    wsModel.getCell(modelRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsModel.getCell(modelRow, 1).border = thinBorder;

    for (let p = 0; p < MAX_P; p++) {
      const letter = colLetter(2 + p);
      const cell = wsModel.getCell(modelRow, 2 + p);
      cell.value = {
        formula: `${qInputs}!${letter}${inRow}`,
        result: res && input.products[p] ? input.usage[r]?.[p] ?? 0 : 0,
      };
      cell.numFmt = '#,##0.00';
      cell.border = thinBorder;
      cell.alignment = { horizontal: 'center' };
      cell.font = { name: fontName, size: 9, color: { argb: '475569' } };
    }

    const usedVal = result.resourceUsage[r] ?? 0;
    const availVal = res?.available ?? 0;
    const remVal = Number((availVal - usedVal).toFixed(2));

    const cUsed = wsModel.getCell(modelRow, 12);
    cUsed.value = {
      formula: `SUMPRODUCT($B$4:$K$4,B${modelRow}:K${modelRow})`,
      result: usedVal,
    };
    cUsed.numFmt = '#,##0.00';
    cUsed.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cUsed.border = thinBorder;
    cUsed.alignment = { horizontal: 'center' };

    const cAvail = wsModel.getCell(modelRow, 13);
    cAvail.value = {
      formula: `${qInputs}!L${inRow}`,
      result: availVal,
    };
    cAvail.numFmt = '#,##0.00';
    cAvail.border = thinBorder;
    cAvail.alignment = { horizontal: 'center' };

    const cRem = wsModel.getCell(modelRow, 14);
    cRem.value = {
      formula: `M${modelRow}-L${modelRow}`,
      result: remVal,
    };
    cRem.numFmt = '#,##0.00';
    cRem.border = thinBorder;
    cRem.alignment = { horizontal: 'center' };
    cRem.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: remVal >= -1e-4 ? GOOD_FG : BAD_FG },
    };
  }

  // Rows 17..18: Product Min/Max links for Solver bounds
  wsModel.getCell('A17').value = isAr ? 'الحد الأدنى للمنتج' : 'Min Qty Bound';
  wsModel.getCell('A17').font = { name: fontName, size: 9, color: { argb: '5A6B7C' } };
  wsModel.getCell('A17').border = thinBorder;

  wsModel.getCell('A18').value = isAr ? 'الحد الأقصى للمنتج' : 'Max Qty Bound';
  wsModel.getCell('A18').font = { name: fontName, size: 9, color: { argb: '5A6B7C' } };
  wsModel.getCell('A18').border = thinBorder;

  for (let p = 0; p < MAX_P; p++) {
    const letter = colLetter(2 + p);
    const prod = input.products[p];
    const cMin = wsModel.getCell(17, 2 + p);
    cMin.value = { formula: `${qInputs}!${letter}6`, result: prod?.minQty ?? 0 };
    cMin.numFmt = '#,##0';
    cMin.border = thinBorder;
    cMin.alignment = { horizontal: 'center' };

    const cMax = wsModel.getCell(18, 2 + p);
    cMax.value = {
      formula: `${qInputs}!${letter}7`,
      result: prod ? (prod.maxQty >= 1e6 ? 999999 : prod.maxQty) : 0,
    };
    cMax.numFmt = '#,##0';
    cMax.border = thinBorder;
    cMax.alignment = { horizontal: 'center' };
  }

  // Row 20: Objective Cell B20 =SUMPRODUCT(B4:K4,B5:K5)
  wsModel.getCell('A20').value = isAr ? 'دالة الهدف: إجمالي الربح' : 'Objective: Total Profit';
  wsModel.getCell('A20').font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
  wsModel.getCell('A20').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsModel.getCell('A20').border = thinBorder;

  const objCell = wsModel.getCell('B20');
  objCell.value = {
    formula: 'SUMPRODUCT(B4:K4,B5:K5)',
    result: result.totalProfit,
  };
  objCell.numFmt = '#,##0.00';
  objCell.font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  objCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  objCell.border = thinBorder;
  objCell.alignment = { horizontal: 'center', vertical: 'middle' };

  // =========================================================
  // 4. Results / النتائج
  // =========================================================
  const wsResults = makeSheet(names.results);
  wsResults.columns = [
    { width: 28 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 20 },
  ];

  wsResults.mergeCells('A1:E1');
  wsResults.getCell('A1').value = isAr
    ? 'ملخص النتائج ومقارنة الربح بالخطة الحالية'
    : 'Executive Profit Summary & Resource Utilization';
  wsResults.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsResults.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsResults.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsResults.getRow(1).height = 30;

  const currentProfitVal = result.currentPlanProfit ?? 0;
  const diffVal = Number((result.totalProfit - currentProfitVal).toFixed(2));
  const resKpis: [string, { formula: string; result: string | number }, string][] = [
    [
      isAr ? 'الربح الإجمالي الأمثل' : 'Optimal Total Profit',
      { formula: `${qModel}!B20`, result: result.totalProfit },
      '#,##0.00',
    ],
    [
      isAr ? 'ربح الخطة الحالية' : 'Current Plan Profit',
      { formula: `SUMPRODUCT(${qInputs}!B8:K8,${qInputs}!B5:K5)`, result: currentProfitVal },
      '#,##0.00',
    ],
    [
      isAr ? 'الزيادة في الربح' : 'Profit Improvement',
      { formula: 'B3-B4', result: diffVal },
      '+#,##0.00;-#,##0.00;0.00',
    ],
    [
      isAr ? 'وضع الحل' : 'Solution Mode',
      { formula: 'Mode', result: modeLabel },
      '@',
    ],
    [
      isAr ? 'حالة الفحص' : 'Validation Status',
      {
        formula: `${qChecks}!C5`,
        result: result.feasible
          ? isAr
            ? 'جميع القيود محققة'
            : 'All Constraints Satisfied'
          : isAr
          ? 'غير محقق'
          : 'Violated',
      },
      '@',
    ],
  ];

  resKpis.forEach(([label, val, fmt], i) => {
    const r = 3 + i;
    wsResults.getCell(r, 1).value = label;
    wsResults.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsResults.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsResults.getCell(r, 1).border = thinBorder;

    const c = wsResults.getCell(r, 2);
    c.value = val;
    c.numFmt = fmt;
    c.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', vertical: 'middle' };
  });

  // Resource utilization table starting row 10
  const utilHeaders = [
    isAr ? 'المورد' : 'Resource',
    isAr ? 'المستخدم' : 'Used',
    isAr ? 'المتاح' : 'Available',
    isAr ? 'المتبقي' : 'Remaining',
    isAr ? 'نسبة الاستغلال' : 'Utilization %',
  ];
  utilHeaders.forEach((h, idx) => {
    const c = wsResults.getCell(10, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  for (let r = 0; r < MAX_R; r++) {
    const rowIdx = 11 + r;
    const mRow = 8 + r;
    const res = input.resources[r];
    const used = result.resourceUsage[r] ?? 0;
    const avail = res?.available ?? 0;
    const rem = Number((avail - used).toFixed(2));
    const pct = avail > 0 ? used / avail : 0;

    wsResults.getCell(rowIdx, 1).value = {
      formula: `${qModel}!A${mRow}`,
      result: res ? res.name : '-',
    };
    wsResults.getCell(rowIdx, 1).border = thinBorder;

    wsResults.getCell(rowIdx, 2).value = { formula: `${qModel}!L${mRow}`, result: used };
    wsResults.getCell(rowIdx, 2).numFmt = '#,##0.00';
    wsResults.getCell(rowIdx, 2).border = thinBorder;
    wsResults.getCell(rowIdx, 2).alignment = { horizontal: 'center' };

    wsResults.getCell(rowIdx, 3).value = { formula: `${qModel}!M${mRow}`, result: avail };
    wsResults.getCell(rowIdx, 3).numFmt = '#,##0.00';
    wsResults.getCell(rowIdx, 3).border = thinBorder;
    wsResults.getCell(rowIdx, 3).alignment = { horizontal: 'center' };

    wsResults.getCell(rowIdx, 4).value = { formula: `${qModel}!N${mRow}`, result: rem };
    wsResults.getCell(rowIdx, 4).numFmt = '#,##0.00';
    wsResults.getCell(rowIdx, 4).border = thinBorder;
    wsResults.getCell(rowIdx, 4).alignment = { horizontal: 'center' };

    wsResults.getCell(rowIdx, 5).value = {
      formula: `IF(C${rowIdx}>0,B${rowIdx}/C${rowIdx},0)`,
      result: pct,
    };
    wsResults.getCell(rowIdx, 5).numFmt = '0.0%';
    wsResults.getCell(rowIdx, 5).border = thinBorder;
    wsResults.getCell(rowIdx, 5).alignment = { horizontal: 'center' };
  }

  // =========================================================
  // 5. Sensitivity / الحساسية
  // =========================================================
  const wsSens = makeSheet(names.sensitivity);
  wsSens.columns = [
    { width: 24 },
    { width: 16 },
    { width: 16 },
    { width: 18 },
    { width: 18 },
    { width: 42 },
  ];

  wsSens.mergeCells('A1:F1');
  wsSens.getCell('A1').value = isAr
    ? 'تحليل الحساسية والموارد الحرجة (أسعار الظل ونطاقات الاستقرار)'
    : 'Sensitivity Analysis & Bottleneck Diagnostics (Shadow Prices & Ranges)';
  wsSens.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsSens.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsSens.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsSens.getRow(1).height = 30;

  wsSens.mergeCells('A2:F2');
  wsSens.getCell('A2').value = isAr
    ? 'محسوب للوضع المستمر (Simplex LP). ملاحظة: في Excel يظهر تقرير Sensitivity Report من نافذة Solver Results بعد الحل المستمر فقط.'
    : 'Computed from Simplex LP relaxation. Note: Excel Solver exports its built-in Sensitivity Report after a Continuous LP solve only.';
  wsSens.getCell('A2').font = { name: fontName, size: 9, italic: true, color: { argb: '5A6B7C' } };

  const sensHeaders = [
    isAr ? 'المورد' : 'Resource',
    isAr ? 'السعر الظل' : 'Shadow Price',
    isAr ? 'الزيادة المسموحة' : 'Allowable Increase',
    isAr ? 'النقص المسموح' : 'Allowable Decrease',
    isAr ? 'الحالة' : 'Status',
    isAr ? 'التفسير العملي' : 'Plain-Language Interpretation',
  ];
  sensHeaders.forEach((h, idx) => {
    const c = wsSens.getCell(4, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  result.resourceSensitivity.forEach((rs, idx) => {
    const r = 5 + idx;
    wsSens.getCell(r, 1).value = rs.name;
    wsSens.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsSens.getCell(r, 1).border = thinBorder;

    wsSens.getCell(r, 2).value = rs.shadowPrice;
    wsSens.getCell(r, 2).numFmt = '#,##0.00';
    wsSens.getCell(r, 2).border = thinBorder;
    wsSens.getCell(r, 2).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 3).value =
      rs.allowableIncrease === null ? (isAr ? 'غير محدود' : 'Infinity') : rs.allowableIncrease;
    if (rs.allowableIncrease !== null) wsSens.getCell(r, 3).numFmt = '#,##0.00';
    wsSens.getCell(r, 3).border = thinBorder;
    wsSens.getCell(r, 3).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 4).value =
      rs.allowableDecrease === null ? (isAr ? 'غير محدود' : 'Infinity') : rs.allowableDecrease;
    if (rs.allowableDecrease !== null) wsSens.getCell(r, 4).numFmt = '#,##0.00';
    wsSens.getCell(r, 4).border = thinBorder;
    wsSens.getCell(r, 4).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 5).value = rs.isBottleneck
      ? isAr
        ? 'مورد حرج (100%)'
        : 'Bottleneck (100%)'
      : isAr
      ? 'به فائض'
      : 'Has Slack';
    wsSens.getCell(r, 5).font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: rs.isBottleneck ? BAD_FG : GOOD_FG },
    };
    wsSens.getCell(r, 5).border = thinBorder;
    wsSens.getCell(r, 5).alignment = { horizontal: 'center' };

    wsSens.getCell(r, 6).value = rs.isBottleneck
      ? isAr
        ? `كل وحدة إضافية من ${rs.name} ترفع الربح بمقدار ${rs.shadowPrice}`
        : `Each +1 unit of ${rs.name} increases total profit by ${rs.shadowPrice}`
      : isAr
      ? `متبقي ${rs.remaining} وحدة غير مستخدمة؛ التوسعة لا تزيد الربح حالياً`
      : `${rs.remaining} unused units remain; expansion adds 0 profit right now`;
    wsSens.getCell(r, 6).border = thinBorder;
    wsSens.getCell(r, 6).alignment = { wrapText: true };
  });

  // =========================================================
  // 6. Checks / الفحص
  // =========================================================
  const wsChecks = makeSheet(names.checks);
  wsChecks.columns = [{ width: 10 }, { width: 36 }, { width: 26 }, { width: 46 }];

  wsChecks.mergeCells('A1:D1');
  wsChecks.getCell('A1').value = isAr
    ? 'ورقة الفحص والتحقق التلقائي من القيود'
    : 'Automated Constraint & Integrity Checks';
  wsChecks.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsChecks.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChecks.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsChecks.getRow(1).height = 30;

  [
    '#',
    isAr ? 'بند الفحص' : 'Audit Check',
    isAr ? 'النتيجة' : 'Status',
    isAr ? 'الشرط الرياضي' : 'Mathematical Rule',
  ].forEach((h, idx) => {
    const c = wsChecks.getCell(4, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const checks = [
    {
      num: 'CHK-01',
      title: isAr ? 'تحقق قيود الموارد (المتبقي >= 0)' : 'Resource Capacity Limits (Remaining >= 0)',
      formula: `IF(MIN(${qModel}!N8:N15)>=-0.001,"${
        isAr ? 'جميع القيود محققة' : 'All Constraints Satisfied'
      }","${isAr ? 'تجاوز المورد المتاح' : 'Capacity Exceeded'}")`,
      result: result.feasible
        ? isAr
          ? 'جميع القيود محققة'
          : 'All Constraints Satisfied'
        : isAr
        ? 'تجاوز المورد المتاح'
        : 'Capacity Exceeded',
      rule: isAr
        ? 'يتحقق من أن استهلاك كل مورد لا يتجاوز الطاقة المتاحة.'
        : 'Verifies Used <= Available across all 8 resource slots.',
      ok: result.feasible,
    },
    {
      num: 'CHK-02',
      title: isAr ? 'تحقق حدود الإنتاج الدنيا والقصوى' : 'Product Min/Max Quantity Bounds',
      formula: `IF(AND(SUMPRODUCT(--(${qModel}!B4:K4>=${qModel}!B17:K17-0.001))=10,SUMPRODUCT(--(${qModel}!B4:K4<=${qModel}!B18:K18+0.001))=10),"${
        isAr ? 'ضمن الحدود' : 'Within Bounds'
      }","${isAr ? 'خارج الحدود' : 'Out of Bounds'}")`,
      result: result.feasible
        ? isAr
          ? 'ضمن الحدود'
          : 'Within Bounds'
        : isAr
        ? 'خارج الحدود'
        : 'Out of Bounds',
      rule: isAr
        ? 'يضمن التزام جميع الكميات بالحدين الأدنى والأقصى.'
        : 'Ensures MinQty <= Produced <= MaxQty for all products.',
      ok: result.feasible,
    },
    {
      num: 'CHK-03',
      title: isAr ? 'تطابق وضع الحل الصحيح عند اختياره' : 'Integer Check When Mode = Integer',
      formula: `IF(OR(Mode="${isAr ? 'مستمر' : 'Continuous'}",SUMPRODUCT(--(ABS(${qModel}!B4:K4-ROUND(${qModel}!B4:K4,0))<0.0001))=10),"${
        isAr ? 'مطابق للوضع' : 'Mode Valid'
      }","${isAr ? 'توجد كسور في وضع صحيح' : 'Fractional in Integer Mode'}")`,
      result: isAr ? 'مطابق للوضع' : 'Mode Valid',
      rule: isAr
        ? 'يتحقق من عدم وجود كسور عند ضبط الوضع على "صحيح".'
        : 'Verifies all quantities are integers when Mode = Integer.',
      ok: true,
    },
  ];

  checks.forEach((chk, i) => {
    const r = 5 + i;
    wsChecks.getCell(r, 1).value = chk.num;
    wsChecks.getCell(r, 1).font = { name: fontName, size: 9, bold: true, color: { argb: '9E7823' } };
    wsChecks.getCell(r, 1).alignment = { horizontal: 'center' };
    wsChecks.getCell(r, 1).border = thinBorder;

    wsChecks.getCell(r, 2).value = chk.title;
    wsChecks.getCell(r, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChecks.getCell(r, 2).border = thinBorder;

    const cs = wsChecks.getCell(r, 3);
    cs.value = { formula: chk.formula, result: chk.result };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: chk.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: chk.ok ? GOOD_BG : BAD_BG } };
    cs.alignment = { horizontal: 'center' };
    cs.border = thinBorder;

    wsChecks.getCell(r, 4).value = chk.rule;
    wsChecks.getCell(r, 4).font = { name: fontName, size: 9, color: { argb: '4A5E73' } };
    wsChecks.getCell(r, 4).border = thinBorder;
    wsChecks.getCell(r, 4).alignment = { wrapText: true };
  });

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadProductMixWorkbook(
  opts: ProductMixWorkbookOptions
): Promise<void> {
  const bytes = await buildProductMixWorkbook(opts);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    opts.lang === 'ar'
      ? 'OptiTools_03_ProductMix_AR_v1.0.xlsx'
      : 'OptiTools_03_ProductMix_EN_v1.0.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

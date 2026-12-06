import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import type { ShiftScheduleResult } from './shiftSchedulingSolver';

export interface ShiftRosterEntry {
  id: number;
  name: string;
  pattern: number; // 1..7
}

export interface ShiftWorkbookExportOptions {
  lang: AppLang;
  facilityName: string;
  need: number[];
  dayCost: number[];
  maxStaff: number | null;
  result: ShiftScheduleResult;
  roster: ShiftRosterEntry[];
}

const SHEET_NAMES = {
  ar: {
    start: 'ابدأ هنا',
    inputs: 'المدخلات',
    model: 'النموذج',
    results: 'النتائج',
    roster: 'الجدول الأسبوعي',
    checks: 'الفحص',
  },
  en: {
    start: 'Start_Here',
    inputs: 'Inputs',
    model: 'Model',
    results: 'Results',
    roster: 'Weekly_Roster',
    checks: 'Checks',
  },
} as const;

const DAYS = {
  ar: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

const PATTERN_DESCRIPTIONS = {
  ar: [
    'راحة الاثنين والثلاثاء',
    'راحة الثلاثاء والأربعاء',
    'راحة الأربعاء والخميس',
    'راحة الخميس والجمعة',
    'راحة الجمعة والسبت',
    'راحة السبت والأحد',
    'راحة الأحد والاثنين',
  ],
  en: [
    'Off Mon & Tue',
    'Off Tue & Wed',
    'Off Wed & Thu',
    'Off Thu & Fri',
    'Off Fri & Sat',
    'Off Sat & Sun',
    'Off Sun & Mon',
  ],
};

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

export async function buildShiftScheduleWorkbook(
  opts: ShiftWorkbookExportOptions
): Promise<Uint8Array> {
  const { lang, facilityName, need, dayCost, maxStaff, result, roster } = opts;
  const isAr = lang === 'ar';
  const names = SHEET_NAMES[lang];
  const days = DAYS[lang];
  const patternDesc = PATTERN_DESCRIPTIONS[lang];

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
  wsStart.columns = [{ width: 28 }, { width: 88 }];

  wsStart.mergeCells('A1:B1');
  const startBanner = wsStart.getCell('A1');
  startBanner.value = isAr
    ? 'مُحْكَمْوِير (MuhkamWare) — أداة جدولة الورديات الأسبوعية (5 أيام عمل + يومان راحة متتاليان)'
    : 'MuhkamWare — Weekly Shift Scheduling Tool (5 Days On + 2 Consecutive Days Off)';
  startBanner.font = { name: fontName, size: 14, bold: true, color: { argb: 'FFFFFF' } };
  startBanner.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  startBanner.alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsStart.getRow(1).height = 34;

  const startRows: [string, string][] = isAr
    ? [
        ['فكرة الأداة', 'تحديد أقل عدد من العاملين أو أقل تكلفة أسبوعية لتغطية الاحتياج اليومي عبر الأنماط السبعة للراحة المتتالية باستخدام البرمجة الخطية الصحيحة (Solver).'],
        ['هيكل الأوراق (6 أوراق)', '1) ابدأ هنا  ·  2) المدخلات  ·  3) النموذج  ·  4) النتائج  ·  5) الجدول الأسبوعي  ·  6) الفحص'],
        ['خطوة 1: إدخال البيانات', `انتقل إلى ورقة "${names.inputs}" وعدّل اسم المنشأة، الاحتياج اليومي (B3:H3 المسمى Need)، وتكلفة اليوم (B4:H4 المسمى DayCost). لجعل الهدف تقليل العدد فقط ضع جميع الأجور = 1.`],
        ['خطوة 2: تفعيل Solver', 'من قائمة File > Options > Add-ins > اختر Excel Add-ins ثم Go > فعّل Solver Add-in. ملاحظة: Solver متاح في Excel سطح المكتب وغير متوفر في Excel Online.'],
        ['خطوة 3: إعدادات Solver', `Objective: $L$12 (Min) | By Changing: $J$5:$J$11 | القيود: $C$13:$I$13 >= $C$14:$I$14 و $J$5:$J$11 = int | Method: Simplex LP | من Options: Integer Optimality (%) = 0.`],
        ['تنبيه تعدد الحلول المثلى', 'قد ينتج Solver توزيعاً مختلفاً بنفس العدد الأدنى أو التكلفة المثلى لأن للمسألة غالباً أكثر من حل أمثل، وجميعها صحيحة ما دامت ورقة الفحص تعرض "التغطية مكتملة".'],
        ['نسخة زر Macro (VBA)', 'في حال حفظ الملف بصيغة (.xlsm) وتفعيل مرجع Solver من Tools > References داخل محرر VBA، يمكن استخدام كود RunSolver الموثق في الأسفل لتشغيل الحل بنقرة واحدة.'],
        ['إخلاء المسؤولية', 'هذه الأداة وسيلة دعم قرار تعتمد على المدخلات ولا تشمل تلقائياً قيود قوانين العمل المحلية (ساعات العمل القصوى أو الإجازات الخاصة) ما لم يضفها المستخدم.'],
      ]
    : [
        ['Model Purpose', 'Determine the minimum headcount or minimum weekly labor cost to satisfy daily staffing demand across 7 consecutive-days-off patterns using Integer Linear Programming (Solver).'],
        ['Workbook Structure (6 Sheets)', '1) Start_Here  ·  2) Inputs  ·  3) Model  ·  4) Results  ·  5) Weekly_Roster  ·  6) Checks'],
        ['Step 1: Enter Inputs', `Open "${names.inputs}" and edit Facility Name, Daily Required Staff (B3:H3 named Need), and Daily Cost per Worker (B4:H4 named DayCost). Set all costs to 1 to minimize headcount only.`],
        ['Step 2: Enable Solver', 'Go to File > Options > Add-ins > Manage: Excel Add-ins > Go > check Solver Add-in. Note: Solver requires Desktop Microsoft Excel and is not supported in Excel Online.'],
        ['Step 3: Solver Settings', 'Objective: $L$12 (Min) | By Changing: $J$5:$J$11 | Constraints: $C$13:$I$13 >= $C$14:$I$14 and $J$5:$J$11 = int | Method: Simplex LP | In Options set Integer Optimality (%) = 0.'],
        ['Multiple Optimal Solutions', 'Solver may produce a different distribution with the exact same minimum cost or headcount because multiple optimal solutions often exist. Any solution showing "Coverage Complete" in Checks is valid.'],
        ['Optional VBA Macro', 'If you save as .xlsm and enable the Solver reference under VBA Tools > References, you can attach the documented RunSolver macro below to a button.'],
        ['Disclaimer', 'This workbook is a decision-support aid based on entered data and does not automatically enforce local labor laws unless added by the user.'],
      ];

  startRows.forEach(([label, desc], i) => {
    const r = i + 3;
    const row = wsStart.getRow(r);
    row.height = 36;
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

  // Navigation quick links row
  const navRowIdx = startRows.length + 4;
  wsStart.getCell(navRowIdx, 1).value = isAr ? 'روابط سريعة للأوراق' : 'Quick Navigation';
  wsStart.getCell(navRowIdx, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(navRowIdx, 2).value = {
    formula: `HYPERLINK("#${qInputs}!A1","${names.inputs}")`,
    result: names.inputs,
  };
  wsStart.getCell(navRowIdx, 2).font = {
    name: fontName,
    size: 10,
    bold: true,
    underline: true,
    color: { argb: NAVY_SUB },
  };

  // VBA Snippet box
  const vbaStart = navRowIdx + 2;
  wsStart.getCell(vbaStart, 1).value = isAr ? 'كود VBA المرجعي (اختياري)' : 'VBA Macro Reference (Optional)';
  wsStart.getCell(vbaStart, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(vbaStart, 2).value = [
    'Sub RunSolver()',
    '    SolverReset',
    '    SolverOk SetCell:="$L$12", MaxMinVal:=2, ByChange:="$J$5:$J$11", Engine:=2',
    '    SolverAdd CellRef:="$C$13:$I$13", Relation:=3, FormulaText:="$C$14:$I$14"',
    '    SolverAdd CellRef:="$J$5:$J$11", Relation:=4',
    '    SolverOptions Precision:=0.000001, Integer:=0, AssumeNonNeg:=True',
    '    Dim r As Integer: r = SolverSolve(UserFinish:=True)',
    '    If r <> 0 And r <> 1 And r <> 2 Then MsgBox "No feasible solution found."',
    'End Sub',
  ].join('\n');
  wsStart.getCell(vbaStart, 2).font = { name: 'Consolas', size: 9, color: { argb: '1F2937' } };
  wsStart.getCell(vbaStart, 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
  wsStart.getCell(vbaStart, 2).border = thinBorder;
  wsStart.getCell(vbaStart, 2).alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
  wsStart.getRow(vbaStart).height = 138;

  // =========================================================
  // 2. Inputs / المدخلات (Exact cells B3:H3 = Need, B4:H4 = DayCost)
  // =========================================================
  const wsInputs = makeSheet(names.inputs);
  wsInputs.columns = [
    { width: 32 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
  ];

  // Row 1: Facility Name
  wsInputs.getCell('A1').value = isAr ? 'اسم المنشأة' : 'Facility Name';
  wsInputs.getCell('A1').font = { name: fontName, size: 11, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };

  wsInputs.mergeCells('B1:D1');
  wsInputs.getCell('B1').value = facilityName.trim() || (isAr ? 'منشأة نموذجية' : 'Sample Facility');
  wsInputs.getCell('B1').font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('B1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsInputs.getCell('B1').border = thinBorder;
  wsInputs.getCell('B1').alignment = { vertical: 'middle', horizontal: 'center' };

  wsInputs.mergeCells('E1:H1');
  wsInputs.getCell('E1').value = isAr
    ? 'ضع جميع الأجور = 1 لتقليل عدد العاملين فقط'
    : 'Set all daily costs = 1 to minimize headcount only';
  wsInputs.getCell('E1').font = { name: fontName, size: 9, italic: true, color: { argb: '5A6B7C' } };
  wsInputs.getCell('E1').alignment = { vertical: 'middle', horizontal: 'center' };
  wsInputs.getRow(1).height = 28;

  // Row 2: Days Headers
  wsInputs.getCell('A2').value = isAr ? 'البند / اليوم' : 'Parameter / Day';
  wsInputs.getCell('A2').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell('A2').border = thinBorder;
  days.forEach((d, idx) => {
    const cell = wsInputs.getCell(2, idx + 2);
    cell.value = d;
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cell.border = thinBorder;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Row 3: Need (B3:H3)
  wsInputs.getCell('A3').value = isAr ? 'العاملون المطلوبون (Need)' : 'Required Staff (Need)';
  wsInputs.getCell('A3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A3').border = thinBorder;
  need.forEach((val, idx) => {
    const cell = wsInputs.getCell(3, idx + 2);
    cell.value = val;
    cell.numFmt = '#,##0';
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cell.border = thinBorder;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.dataValidation = {
      type: 'whole',
      operator: 'greaterThanOrEqual',
      formulae: [0],
      showErrorMessage: true,
      errorTitle: isAr ? 'قيمة غير صالحة' : 'Invalid Value',
      error: isAr ? 'يجب أن يكون عدد العاملين عدداً صحيحاً >= 0.' : 'Required staff must be an integer >= 0.',
    };
  });

  // Row 4: DayCost (B4:H4)
  wsInputs.getCell('A4').value = isAr ? 'تكلفة العامل لهذا اليوم (DayCost)' : 'Daily Cost per Worker (DayCost)';
  wsInputs.getCell('A4').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A4').border = thinBorder;
  dayCost.forEach((val, idx) => {
    const cell = wsInputs.getCell(4, idx + 2);
    cell.value = val;
    cell.numFmt = '#,##0.00';
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cell.border = thinBorder;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.dataValidation = {
      type: 'decimal',
      operator: 'greaterThanOrEqual',
      formulae: [0],
      showErrorMessage: true,
      errorTitle: isAr ? 'تكلفة غير صالحة' : 'Invalid Cost',
      error: isAr ? 'يجب أن تكون التكلفة >= 0.' : 'Daily cost must be >= 0.',
    };
  });

  // Row 6: Optional Max Staff Constraint
  wsInputs.getCell('A6').value = isAr ? 'الحد الأقصى للعاملين (اختياري)' : 'Max Staff Budget (Optional)';
  wsInputs.getCell('A6').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A6').border = thinBorder;
  wsInputs.getCell('B6').value = maxStaff ?? null;
  wsInputs.getCell('B6').numFmt = '#,##0';
  wsInputs.getCell('B6').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsInputs.getCell('B6').border = thinBorder;
  wsInputs.getCell('B6').alignment = { vertical: 'middle', horizontal: 'center' };

  // Define exact Excel Named Ranges: Need & DayCost
  wb.definedNames.add(`${qInputs}!$B$3:$H$3`, 'Need');
  wb.definedNames.add(`${qInputs}!$B$4:$H$4`, 'DayCost');

  // =========================================================
  // 3. Model / النموذج (Exact coordinates matching Section 4)
  // =========================================================
  const wsModel = makeSheet(names.model);
  wsModel.columns = [
    { width: 10 }, // A: Pattern #
    { width: 28 }, // B: Description
    { width: 11 }, // C: Mon
    { width: 11 }, // D: Tue
    { width: 11 }, // E: Wed
    { width: 11 }, // F: Thu
    { width: 11 }, // G: Fri
    { width: 11 }, // H: Sat
    { width: 11 }, // I: Sun
    { width: 18 }, // J: Decision Vars
    { width: 18 }, // K: Weekly Cost/Worker
    { width: 18 }, // L: Total Pattern Cost
  ];

  // Row 1: Title
  wsModel.mergeCells('A1:L1');
  wsModel.getCell('A1').value = isAr
    ? 'نموذج البرمجة الخطية الصحيحة لجدولة الورديات (5 أيام عمل + يومان راحة متتاليان)'
    : 'Integer Linear Programming Shift Scheduling Model (5 Days On + 2 Consecutive Days Off)';
  wsModel.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsModel.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsModel.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsModel.getRow(1).height = 30;

  // Row 2: Back link
  wsModel.getCell('A2').value = {
    formula: `HYPERLINK("#${quoteSheet(names.start)}!A1","${names.start}")`,
    result: names.start,
  };
  wsModel.getCell('A2').font = { name: fontName, size: 9, underline: true, color: { argb: NAVY_SUB } };

  // Row 3: Column headers
  const modelHeaders = [
    isAr ? 'النمط' : 'Pattern',
    isAr ? 'وصف النمط' : 'Pattern Description',
    ...days,
    isAr ? 'عدد العاملين (القرار)' : 'Staff Count (Decision)',
    isAr ? 'تكلفة العامل الأسبوعية' : 'Weekly Cost / Worker',
    isAr ? 'التكلفة الإجمالية للنمط' : 'Total Pattern Cost',
  ];
  modelHeaders.forEach((h, idx) => {
    const cell = wsModel.getCell(3, idx + 1);
    cell.value = h;
    cell.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    cell.border = thinBorder;
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });
  wsModel.getRow(3).height = 28;

  // Row 4: Day indices 1..7 in C4:I4
  wsModel.getCell('B4').value = isAr ? 'رقم اليوم' : 'Day Index';
  wsModel.getCell('B4').font = { name: fontName, size: 9, bold: true, color: { argb: '5A6B7C' } };
  wsModel.getCell('B4').alignment = { vertical: 'middle', horizontal: 'center' };
  for (let d = 1; d <= 7; d++) {
    const cell = wsModel.getCell(4, d + 2);
    cell.value = d;
    cell.font = { name: fontName, size: 9, bold: true, color: { argb: '5A6B7C' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = thinBorder;
  }

  // Rows 5..11: Patterns 1..7
  for (let p = 0; p < 7; p++) {
    const rowNum = 5 + p;
    const pResult = result.patterns[p];

    const cA = wsModel.getCell(rowNum, 1);
    cA.value = p + 1;
    cA.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cA.alignment = { vertical: 'middle', horizontal: 'center' };
    cA.border = thinBorder;

    const cB = wsModel.getCell(rowNum, 2);
    cB.value = patternDesc[p];
    cB.font = { name: fontName, size: 10, color: { argb: NAVY } };
    cB.alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
    cB.border = thinBorder;

    for (let d = 0; d < 7; d++) {
      const col = 3 + d;
      const colChar = colLetter(col);
      const cell = wsModel.getCell(rowNum, col);
      cell.value = {
        formula: `IF(OR(${colChar}$4=$A${rowNum},${colChar}$4=MOD($A${rowNum},7)+1),0,1)`,
        result: pResult.workDays[d],
      };
      cell.numFmt = '0';
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = thinBorder;
      cell.font = {
        name: fontName,
        size: 10,
        color: { argb: pResult.workDays[d] === 1 ? NAVY : '94A3B8' },
      };
    }

    // J: Decision cell (yellow highlight)
    const cJ = wsModel.getCell(rowNum, 10);
    cJ.value = pResult.staffCount;
    cJ.numFmt = '#,##0';
    cJ.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
    cJ.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
    cJ.border = thinBorder;
    cJ.alignment = { vertical: 'middle', horizontal: 'center' };
    cJ.dataValidation = {
      type: 'whole',
      operator: 'greaterThanOrEqual',
      formulae: [0],
      showErrorMessage: true,
      errorTitle: isAr ? 'عدد غير صالح' : 'Invalid Count',
      error: isAr ? 'عدد العاملين يجب أن يكون عدداً صحيحاً >= 0.' : 'Staff count must be integer >= 0.',
    };

    // K: Weekly worker cost =SUMPRODUCT(C5:I5,DayCost)
    const cK = wsModel.getCell(rowNum, 11);
    cK.value = {
      formula: `SUMPRODUCT(C${rowNum}:I${rowNum},DayCost)`,
      result: pResult.weeklyWorkerCost,
    };
    cK.numFmt = '#,##0.00';
    cK.font = { name: fontName, size: 10, color: { argb: NAVY } };
    cK.border = thinBorder;
    cK.alignment = { vertical: 'middle', horizontal: 'center' };

    // L: Pattern total cost =J5*K5
    const cL = wsModel.getCell(rowNum, 12);
    cL.value = {
      formula: `J${rowNum}*K${rowNum}`,
      result: pResult.patternTotalCost,
    };
    cL.numFmt = '#,##0.00';
    cL.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cL.border = thinBorder;
    cL.alignment = { vertical: 'middle', horizontal: 'center' };
  }

  // Row 12: Total Staff (J12) & Objective Cost (L12)
  wsModel.getCell('B12').value = isAr ? 'الإجمالي / دالة الهدف' : 'Total / Objective';
  wsModel.getCell('B12').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('B12').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsModel.getCell('B12').border = thinBorder;

  const cJ12 = wsModel.getCell('J12');
  cJ12.value = { formula: 'SUM(J5:J11)', result: result.totalStaff };
  cJ12.numFmt = '#,##0';
  cJ12.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
  cJ12.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  cJ12.border = thinBorder;
  cJ12.alignment = { vertical: 'middle', horizontal: 'center' };

  const cL12 = wsModel.getCell('L12');
  cL12.value = { formula: 'SUM(L5:L11)', result: result.totalWeeklyCost };
  cL12.numFmt = '#,##0.00';
  cL12.font = { name: fontName, size: 11, bold: true, color: { argb: 'FFFFFF' } };
  cL12.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  cL12.border = thinBorder;
  cL12.alignment = { vertical: 'middle', horizontal: 'center' };

  // Row 13: Actual Coverage C13:I13
  wsModel.getCell('B13').value = isAr ? 'التغطية الفعلية' : 'Actual Coverage';
  wsModel.getCell('B13').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('B13').border = thinBorder;

  // Row 14: Need C14:I14
  wsModel.getCell('B14').value = isAr ? 'الاحتياج المطلوب' : 'Required Need';
  wsModel.getCell('B14').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('B14').border = thinBorder;

  // Row 15: Surplus / Shortage C15:I15
  wsModel.getCell('B15').value = isAr ? 'الفائض / النقص' : 'Surplus / Shortage';
  wsModel.getCell('B15').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('B15').border = thinBorder;

  for (let d = 0; d < 7; d++) {
    const modelCol = 3 + d;
    const mLetter = colLetter(modelCol);
    const inLetter = colLetter(2 + d);

    const c13 = wsModel.getCell(13, modelCol);
    c13.value = {
      formula: `SUMPRODUCT($J$5:$J$11,${mLetter}5:${mLetter}11)`,
      result: result.actualCoverage[d],
    };
    c13.numFmt = '#,##0';
    c13.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c13.border = thinBorder;
    c13.alignment = { vertical: 'middle', horizontal: 'center' };

    const c14 = wsModel.getCell(14, modelCol);
    c14.value = {
      formula: `${qInputs}!${inLetter}3`,
      result: result.need[d],
    };
    c14.numFmt = '#,##0';
    c14.font = { name: fontName, size: 10, color: { argb: '475569' } };
    c14.border = thinBorder;
    c14.alignment = { vertical: 'middle', horizontal: 'center' };

    const c15 = wsModel.getCell(15, modelCol);
    c15.value = {
      formula: `${mLetter}13-${mLetter}14`,
      result: result.surplus[d],
    };
    c15.numFmt = '+#,##0;-#,##0;0';
    c15.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: result.surplus[d] >= 0 ? GOOD_FG : BAD_FG },
    };
    c15.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: result.surplus[d] >= 0 ? GOOD_BG : BAD_BG },
    };
    c15.border = thinBorder;
    c15.alignment = { vertical: 'middle', horizontal: 'center' };
  }

  // Conditional Formatting on C15:I15 for dynamic Solver re-runs
  wsModel.addConditionalFormatting({
    ref: 'C15:I15',
    rules: [
      {
        type: 'cellIs',
        priority: 1,
        operator: 'lessThan',
        formulae: [0],
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: BAD_BG } },
          font: { color: { argb: BAD_FG }, bold: true },
        },
      },
      {
        type: 'cellIs',
        priority: 2,
        operator: 'greaterThan',
        formulae: [0],
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: GOOD_BG } },
          font: { color: { argb: GOOD_FG }, bold: true },
        },
      },
      {
        type: 'cellIs',
        priority: 3,
        operator: 'equal',
        formulae: [0],
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: GOOD_BG } },
          font: { color: { argb: GOOD_FG }, bold: true },
        },
      },
    ],
  });

  // Row 17: Theoretical Lower Bound
  wsModel.getCell('B17').value = isAr ? 'الحد الأدنى النظري للعاملين' : 'Theoretical Min Staff';
  wsModel.getCell('B17').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('J17').value = {
    formula: 'ROUNDUP(SUM(Need)/5,0)',
    result: result.theoreticalLowerBound,
  };
  wsModel.getCell('J17').numFmt = '#,##0';
  wsModel.getCell('J17').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('J17').border = thinBorder;
  wsModel.getCell('J17').alignment = { vertical: 'middle', horizontal: 'center' };

  // =========================================================
  // 4. Results / النتائج
  // =========================================================
  const wsResults = makeSheet(names.results);
  wsResults.columns = [
    { width: 26 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 20 },
  ];

  wsResults.mergeCells('A1:E1');
  wsResults.getCell('A1').value = isAr
    ? 'ملخص النتائج ومقارنة الاحتياج بالتغطية'
    : 'Executive Results & Coverage Summary';
  wsResults.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsResults.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsResults.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsResults.getRow(1).height = 30;

  const kpiPairs: [string, string | { formula: string; result: string | number }, string][] = [
    [
      isAr ? 'إجمالي العاملين المطلوبين' : 'Total Scheduled Staff',
      { formula: `${qModel}!J12`, result: result.totalStaff },
      '#,##0',
    ],
    [
      isAr ? 'التكلفة الأسبوعية الإجمالية' : 'Total Weekly Cost',
      { formula: `${qModel}!L12`, result: result.totalWeeklyCost },
      '#,##0.00',
    ],
    [
      isAr ? 'الحد الأدنى النظري (أيام العمل / 5)' : 'Theoretical Minimum (Work-Days / 5)',
      { formula: `${qModel}!J17`, result: result.theoreticalLowerBound },
      '#,##0',
    ],
    [
      isAr ? 'حالة التغطية' : 'Coverage Status',
      {
        formula: `${qChecks}!C5`,
        result: result.coverageComplete
          ? isAr
            ? 'التغطية مكتملة'
            : 'Coverage Complete'
          : isAr
          ? 'يوجد نقص'
          : 'Shortage Detected',
      },
      '@',
    ],
  ];

  kpiPairs.forEach(([label, val, fmt], i) => {
    const r = 3 + i;
    wsResults.getCell(r, 1).value = label;
    wsResults.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsResults.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsResults.getCell(r, 1).border = thinBorder;

    const c2 = wsResults.getCell(r, 2);
    c2.value = val;
    c2.numFmt = fmt;
    c2.font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
    c2.border = thinBorder;
    c2.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Daily breakdown table at row 9
  const resHeaders = [
    isAr ? 'اليوم' : 'Day',
    isAr ? 'الاحتياج المطلوب' : 'Required Need',
    isAr ? 'التغطية الفعلية' : 'Actual Coverage',
    isAr ? 'الفائض / النقص' : 'Surplus / Shortage',
    isAr ? 'تكلفة اليوم الفعلية' : 'Daily Labor Cost',
  ];
  resHeaders.forEach((h, idx) => {
    const c = wsResults.getCell(9, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  days.forEach((dayName, d) => {
    const r = 10 + d;
    const mLetter = colLetter(3 + d);
    const inLetter = colLetter(2 + d);

    wsResults.getCell(r, 1).value = dayName;
    wsResults.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsResults.getCell(r, 1).border = thinBorder;

    wsResults.getCell(r, 2).value = { formula: `${qModel}!${mLetter}14`, result: result.need[d] };
    wsResults.getCell(r, 2).numFmt = '#,##0';
    wsResults.getCell(r, 2).border = thinBorder;
    wsResults.getCell(r, 2).alignment = { horizontal: 'center' };

    wsResults.getCell(r, 3).value = {
      formula: `${qModel}!${mLetter}13`,
      result: result.actualCoverage[d],
    };
    wsResults.getCell(r, 3).numFmt = '#,##0';
    wsResults.getCell(r, 3).border = thinBorder;
    wsResults.getCell(r, 3).alignment = { horizontal: 'center' };

    wsResults.getCell(r, 4).value = {
      formula: `${qModel}!${mLetter}15`,
      result: result.surplus[d],
    };
    wsResults.getCell(r, 4).numFmt = '+#,##0;-#,##0;0';
    wsResults.getCell(r, 4).border = thinBorder;
    wsResults.getCell(r, 4).alignment = { horizontal: 'center' };

    wsResults.getCell(r, 5).value = {
      formula: `${qModel}!${mLetter}13*${qInputs}!${inLetter}4`,
      result: result.actualCoverage[d] * dayCost[d],
    };
    wsResults.getCell(r, 5).numFmt = '#,##0.00';
    wsResults.getCell(r, 5).border = thinBorder;
    wsResults.getCell(r, 5).alignment = { horizontal: 'center' };
  });

  // Totals row 17 on Results
  wsResults.getCell(17, 1).value = isAr ? 'الإجمالي' : 'Total';
  wsResults.getCell(17, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsResults.getCell(17, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsResults.getCell(17, 1).border = thinBorder;

  [
    { col: 2, fmt: '#,##0', res: result.totalPersonDaysRequired },
    { col: 3, fmt: '#,##0', res: result.actualCoverage.reduce((a, b) => a + b, 0) },
    { col: 4, fmt: '+#,##0;-#,##0;0', res: result.surplus.reduce((a, b) => a + b, 0) },
    { col: 5, fmt: '#,##0.00', res: result.totalWeeklyCost },
  ].forEach(({ col, fmt, res }) => {
    const letter = colLetter(col);
    const c = wsResults.getCell(17, col);
    c.value = { formula: `SUM(${letter}10:${letter}16)`, result: res };
    c.numFmt = fmt;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  // =========================================================
  // 5. Weekly_Roster / الجدول الأسبوعي
  // =========================================================
  const wsRoster = makeSheet(names.roster);
  wsRoster.columns = [
    { width: 8 },
    { width: 26 },
    { width: 14 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 14 },
  ];

  wsRoster.mergeCells('A1:K1');
  wsRoster.getCell('A1').value = isAr
    ? 'الجدول الأسبوعي لتوزيع الموظفين على الأنماط المعتمدة'
    : 'Weekly Employee Roster by Optimal Shift Pattern';
  wsRoster.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsRoster.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsRoster.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsRoster.getRow(1).height = 30;

  wsRoster.mergeCells('A2:K2');
  wsRoster.getCell('A2').value = isAr
    ? 'عدّل أسماء الموظفين في العمود B أو رقم النمط (1-7) في العمود C، وتظهر حالة العمل أو الراحة تلقائياً.'
    : 'Edit employee names in Column B or Pattern (1-7) in Column C; daily Work/Rest statuses update automatically.';
  wsRoster.getCell('A2').font = { name: fontName, size: 9, color: { argb: '4A5E73' } };

  const rosterHeaders = [
    '#',
    isAr ? 'اسم الموظف' : 'Employee Name',
    isAr ? 'رقم النمط (1-7)' : 'Pattern (1-7)',
    ...days,
    isAr ? 'أيام العمل' : 'Work Days',
  ];
  rosterHeaders.forEach((h, idx) => {
    const c = wsRoster.getCell(4, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  const workLabel = isAr ? 'عمل' : 'Work';
  const restLabel = isAr ? 'راحة' : 'Rest';
  const totalRosterRows = Math.max(roster.length, 25);

  for (let i = 0; i < totalRosterRows; i++) {
    const r = 5 + i;
    const entry = roster[i];

    const cNum = wsRoster.getCell(r, 1);
    cNum.value = i + 1;
    cNum.font = { name: fontName, size: 9, color: { argb: '64748B' } };
    cNum.alignment = { horizontal: 'center' };
    cNum.border = thinBorder;

    const cName = wsRoster.getCell(r, 2);
    cName.value = entry ? entry.name : '';
    cName.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cName.border = thinBorder;

    const cPat = wsRoster.getCell(r, 3);
    cPat.value = entry ? entry.pattern : null;
    cPat.numFmt = '0';
    cPat.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
    cPat.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cPat.alignment = { horizontal: 'center' };
    cPat.border = thinBorder;
    cPat.dataValidation = {
      type: 'whole',
      operator: 'between',
      formulae: [1, 7],
      showErrorMessage: true,
      errorTitle: isAr ? 'نمط غير صالح' : 'Invalid Pattern',
      error: isAr ? 'أدخل رقم النمط من 1 إلى 7.' : 'Enter pattern number between 1 and 7.',
    };

    for (let d = 0; d < 7; d++) {
      const col = 4 + d;
      const cell = wsRoster.getCell(r, col);
      const isWorking = entry
        ? result.patterns[entry.pattern - 1]?.workDays[d] === 1
        : false;
      cell.value = {
        formula: `IF($C${r}="","",IF(INDEX(${qModel}!$C$5:$I$11,$C${r},${d + 1})=1,"${workLabel}","${restLabel}"))`,
        result: entry ? (isWorking ? workLabel : restLabel) : '',
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = thinBorder;
      cell.font = {
        name: fontName,
        size: 9,
        bold: isWorking,
        color: { argb: isWorking ? GOOD_FG : '94A3B8' },
      };
    }

    const cSum = wsRoster.getCell(r, 11);
    cSum.value = {
      formula: `IF($C${r}="","",COUNTIF(D${r}:J${r},"${workLabel}"))`,
      result: entry ? 5 : '',
    };
    cSum.numFmt = '0';
    cSum.alignment = { horizontal: 'center' };
    cSum.border = thinBorder;
  }

  // =========================================================
  // 6. Checks / الفحص (No IFERROR suppression!)
  // =========================================================
  const wsChecks = makeSheet(names.checks);
  wsChecks.columns = [{ width: 8 }, { width: 38 }, { width: 26 }, { width: 46 }];

  wsChecks.mergeCells('A1:D1');
  wsChecks.getCell('A1').value = isAr
    ? 'ورقة الفحص والتدقيق التلقائي للنموذج'
    : 'Automated Model Validation & Audit Checks';
  wsChecks.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsChecks.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChecks.getCell('A1').alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsChecks.getRow(1).height = 30;

  const chkHeaders = [
    '#',
    isAr ? 'بند الفحص' : 'Audit Check',
    isAr ? 'النتيجة' : 'Status',
    isAr ? 'تفصيل الشرط المحاسبي / الرياضي' : 'Rule & Condition',
  ];
  chkHeaders.forEach((h, idx) => {
    const c = wsChecks.getCell(4, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  const checksData = [
    {
      num: 'CHK-01',
      title: isAr ? 'اكتمال التغطية اليومية' : 'Daily Coverage Completeness',
      formula: `IF(MIN(${qModel}!C15:I15)>=0,"${
        isAr ? 'التغطية مكتملة' : 'Coverage Complete'
      }","${isAr ? 'يوجد نقص' : 'Shortage Detected'}")`,
      result: result.coverageComplete
        ? isAr
          ? 'التغطية مكتملة'
          : 'Coverage Complete'
        : isAr
        ? 'يوجد نقص'
        : 'Shortage Detected',
      rule: isAr
        ? 'يتحقق من أن التغطية الفعلية >= الاحتياج المطلوب لكل الأيام السبعة.'
        : 'Verifies Actual Coverage >= Required Need for all 7 days.',
      ok: result.coverageComplete,
    },
    {
      num: 'CHK-02',
      title: isAr ? 'صحة متغيرات القرار (أعداد صحيحة >= 0)' : 'Decision Variables Integrity (Integer >= 0)',
      formula: `IF(AND(COUNTIF(${qModel}!J5:J11,">=0")=7,SUMPRODUCT(--(MOD(${qModel}!J5:J11,1)=0))=7),"${
        isAr ? 'سليم' : 'Valid'
      }","${isAr ? 'خطأ إدخال' : 'Invalid'}")`,
      result: result.feasible ? (isAr ? 'سليم' : 'Valid') : isAr ? 'خطأ إدخال' : 'Invalid',
      rule: isAr
        ? 'يضمن أن خلايا القرار J5:J11 أعداد صحيحة غير سالبة.'
        : 'Ensures decision cells J5:J11 are non-negative integers.',
      ok: result.feasible,
    },
    {
      num: 'CHK-03',
      title: isAr ? 'مطابقة الحد الأدنى النظري للعاملين' : 'Theoretical Lower Bound Verification',
      formula: `IF(${qModel}!J12>=${qModel}!J17,"${
        isAr ? 'مطابق للحد النظري' : 'Meets Theoretical Bound'
      }","${isAr ? 'أقل من الحد النظري' : 'Below Bound'}")`,
      result:
        result.totalStaff >= result.theoreticalLowerBound
          ? isAr
            ? 'مطابق للحد النظري'
            : 'Meets Theoretical Bound'
          : isAr
          ? 'أقل من الحد النظري'
          : 'Below Bound',
      rule: isAr
        ? 'إجمالي العاملين يجب أن يساوي أو يفوق ROUNDUP(SUM(Need)/5, 0).'
        : 'Total scheduled staff must be >= ROUNDUP(SUM(Need)/5, 0).',
      ok: result.totalStaff >= result.theoreticalLowerBound,
    },
    {
      num: 'CHK-04',
      title: isAr ? 'التحقق من ميزانية الحد الأقصى للعاملين' : 'Max Headcount Budget Check',
      formula: `IF(${qInputs}!B6="","${
        isAr ? 'غير مفعّل' : 'Not Configured'
      }",IF(${qModel}!J12<=${qInputs}!B6,"${
        isAr ? 'ضمن الحد الأقصى' : 'Within Cap'
      }","${isAr ? 'يتجاوز الحد الأقصى' : 'Exceeds Cap'}"))`,
      result:
        maxStaff === null
          ? isAr
            ? 'غير مفعّل'
            : 'Not Configured'
          : result.totalStaff <= maxStaff
          ? isAr
            ? 'ضمن الحد الأقصى'
            : 'Within Cap'
          : isAr
          ? 'يتجاوز الحد الأقصى'
          : 'Exceeds Cap',
      rule: isAr
        ? 'يقارن J12 بالحد الأقصى الاختياري في المدخلات B6.'
        : 'Compares total staff J12 against optional cap in Inputs!B6.',
      ok: maxStaff === null || result.totalStaff <= maxStaff,
    },
  ];

  checksData.forEach((chk, i) => {
    const r = 5 + i;
    wsChecks.getCell(r, 1).value = chk.num;
    wsChecks.getCell(r, 1).font = { name: fontName, size: 9, bold: true, color: { argb: '9E7823' } };
    wsChecks.getCell(r, 1).alignment = { horizontal: 'center' };
    wsChecks.getCell(r, 1).border = thinBorder;

    wsChecks.getCell(r, 2).value = chk.title;
    wsChecks.getCell(r, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChecks.getCell(r, 2).border = thinBorder;

    const cStatus = wsChecks.getCell(r, 3);
    cStatus.value = { formula: chk.formula, result: chk.result };
    cStatus.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: chk.ok ? GOOD_FG : BAD_FG },
    };
    cStatus.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: chk.ok ? GOOD_BG : BAD_BG },
    };
    cStatus.alignment = { horizontal: 'center' };
    cStatus.border = thinBorder;

    wsChecks.getCell(r, 4).value = chk.rule;
    wsChecks.getCell(r, 4).font = { name: fontName, size: 9, color: { argb: '4A5E73' } };
    wsChecks.getCell(r, 4).border = thinBorder;
    wsChecks.getCell(r, 4).alignment = { wrapText: true };
  });

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadShiftScheduleWorkbook(
  opts: ShiftWorkbookExportOptions
): Promise<void> {
  const bytes = await buildShiftScheduleWorkbook(opts);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const filename =
    opts.lang === 'ar'
      ? 'MuhkamWare_Shift_Scheduler_AR.xlsx'
      : 'MuhkamWare_Shift_Scheduler_EN.xlsx';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

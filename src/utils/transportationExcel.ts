import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import type { TransportationInput, TransportationResult } from './transportationSolver';

export interface TransportWorkbookExportOptions {
  lang: AppLang;
  input: TransportationInput;
  result: TransportationResult;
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

export async function buildTransportationWorkbook(
  opts: TransportWorkbookExportOptions
): Promise<Uint8Array> {
  const { lang, input, result } = opts;
  const isAr = lang === 'ar';
  const names = SHEET_NAMES[lang];
  const qInputs = quoteSheet(names.inputs);
  const qModel = quoteSheet(names.model);
  const qStart = quoteSheet(names.start);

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

  // Pad to flexible 8x8 network
  const MAX_N = 8;
  const srcNames = Array.from({ length: MAX_N }, (_, i) =>
    input.sources[i]?.name || (isAr ? `مصدر ${i + 1}` : `Source ${i + 1}`)
  );
  const srcSupply = Array.from({ length: MAX_N }, (_, i) => input.sources[i]?.supply ?? 0);
  const dstNames = Array.from({ length: MAX_N }, (_, j) =>
    input.destinations[j]?.name || (isAr ? `وجهة ${j + 1}` : `Dest ${j + 1}`)
  );
  const dstDemand = Array.from({ length: MAX_N }, (_, j) => input.destinations[j]?.demand ?? 0);
  const dstPenalty = Array.from({ length: MAX_N }, (_, j) => input.penaltyCosts[j] ?? 1000);

  const cost8x8 = Array.from({ length: MAX_N }, (_, i) =>
    Array.from({ length: MAX_N }, (__, j) => input.costs[i]?.[j] ?? 0)
  );
  const allow8x8 = Array.from({ length: MAX_N }, (_, i) =>
    Array.from({ length: MAX_N }, (__, j) => (input.blockedRoutes?.[i]?.[j] ? 0 : 1))
  );
  const ship8x8 = Array.from({ length: MAX_N }, (_, i) =>
    Array.from({ length: MAX_N }, (__, j) => result.shipments[i]?.[j] ?? 0)
  );
  const shortage8 = Array.from({ length: MAX_N }, (_, j) => result.shortageShipments[j] ?? 0);

  // =========================================================
  // 1. Start_Here / ابدأ هنا
  // =========================================================
  const wsStart = makeSheet(names.start);
  wsStart.columns = [{ width: 30 }, { width: 88 }];
  wsStart.mergeCells('A1:B1');
  const startBanner = wsStart.getCell('A1');
  startBanner.value = isAr
    ? 'مُحْكَمْوِير (MuhkamWare) — قالب النقل المرن (8 مصادر × 8 وجهات + صف نقص تلقائي)'
    : 'MuhkamWare — Flexible Transportation Model (8 Sources × 8 Destinations + Auto Shortage Row)';
  startBanner.font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  startBanner.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  startBanner.alignment = { vertical: 'middle', horizontal: isAr ? 'right' : 'left' };
  wsStart.getRow(1).height = 34;

  const guideRows: [string, string][] = isAr
    ? [
        ['فكرة النموذج', 'توزيع الشحنات من المصادر (مصانع/مستودعات) إلى الوجهات (فروع/عملاء) بأقل تكلفة نقل إجمالية باستخدام البرمجة الخطية (Simplex LP).'],
        ['الشبكة المرنة (8 × 8)', 'الشبكة ثابتة حتى 8 مصادر × 8 وجهات حتى لا تضطر لتعديل نطاقات Solver. أي مصدر أو وجهة غير مستخدمة اترك طاقتها أو طلبها صفراً.'],
        ['معالجة عدم توازن العرض والطلب', 'يحتوي النموذج على صف "نقص (عقوبة)" تلقائي طاقته =MAX(0, إجمالي الطلب - إجمالي العرض). إذا زاد الطلب عن العرض يظهر النقص الدقيق في الصف الوهمي؛ وإذا زاد العرض يظل صف النقص صفراً ويبقى النموذج قابلاً للحل دائماً.'],
        ['إعدادات Solver للشبكة 8 × 8', 'Set Objective: $B$29 | To: Min | By Changing: $B$16:$I$24 | القيود: $J$16:$J$24 <= $K$16:$K$24 و $B$26:$I$26 = $B$27:$I$27 و $B$16:$I$23 <= $B$32:$I$39 | Non-Negative مفعّل | Method: Simplex LP.'],
        ['صلاحية الحلول الصحيحة', 'بما أن مصفوفة النقل ذات بنية خاصة، فإن استخدام Simplex LP بدون قيد int يعطي أعداداً صحيحة تلقائياً ما دامت الطاقات والطلبات صحيحة، وبسرعة فائقة.'],
        ['الفرق عن مسألة المسارات (VRP)', 'تنبيه مهم: هذا النموذج يحسب كميات الشحن المثلى بين المصادر والوجهات، ولا يقوم بجدولة الشاحنات أو ترتيب مسارات التوصيل (VRP).'],
        ['إخلاء المسؤولية', 'وسيلة دعم قرار تعتمد على البيانات المدخلة ولا تشمل قيود سعة الشاحنات أو مواعيد التسليم ما لم تُضف يدوياً.'],
      ]
    : [
        ['Model Purpose', 'Allocate shipments from multiple sources (plants/warehouses) to destinations (branches/customers) at minimum total shipping cost using Linear Programming (Simplex LP).'],
        ['Flexible 8 × 8 Grid', 'The grid is pre-wired for up to 8 sources × 8 destinations so Solver ranges never need adjustment. Leave unused source supplies and destination demands at 0.'],
        ['Automatic Unbalanced Handling', 'Includes an automatic "Shortage (Penalty)" row with capacity =MAX(0, Total Demand - Total Supply). When demand exceeds supply, exact shortfalls appear by destination without infeasibility errors.'],
        ['Solver Settings (8 × 8 Grid)', 'Set Objective: $B$29 | To: Min | By Changing: $B$16:$I$24 | Constraints: $J$16:$J$24 <= $K$16:$K$24, $B$26:$I$26 = $B$27:$I$27, and $B$16:$I$23 <= $B$32:$I$39 | Non-Negative ON | Method: Simplex LP.'],
        ['Automatic Integrality', 'Because transportation models are totally unimodular, Simplex LP without integer constraints naturally yields integer quantities when supplies and demands are integers.'],
        ['Scope Note (Not VRP)', 'Important: This tool optimizes shipment quantities between origins and destinations—it does not sequence multi-stop truck routes (Vehicle Routing Problem / VRP).'],
        ['Disclaimer', 'This workbook is a decision-support tool based on entered inputs and does not enforce truck capacities or delivery time windows unless explicitly added.'],
      ];

  guideRows.forEach(([k, v], i) => {
    const r = 3 + i;
    wsStart.getRow(r).height = 38;
    const c1 = wsStart.getCell(r, 1);
    const c2 = wsStart.getCell(r, 2);
    c1.value = k;
    c1.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c1.border = thinBorder;
    c1.alignment = { vertical: 'middle', wrapText: true };

    c2.value = v;
    c2.font = { name: fontName, size: 10, color: { argb: '2B3E50' } };
    c2.border = thinBorder;
    c2.alignment = { vertical: 'middle', wrapText: true };
  });

  const vbaRow = guideRows.length + 4;
  wsStart.getCell(vbaRow, 1).value = isAr ? 'كود VBA المرجعي (8 × 8)' : 'VBA Macro Reference (8 × 8)';
  wsStart.getCell(vbaRow, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStart.getCell(vbaRow, 2).value = [
    'Sub RunTransport()',
    '    SolverReset',
    '    SolverOk SetCell:="$B$29", MaxMinVal:=2, ByChange:="$B$16:$I$24", Engine:=2',
    '    SolverAdd CellRef:="$J$16:$J$24", Relation:=1, FormulaText:="$K$16:$K$24"',
    '    SolverAdd CellRef:="$B$26:$I$26", Relation:=2, FormulaText:="$B$27:$I$27"',
    '    SolverAdd CellRef:="$B$16:$I$23", Relation:=1, FormulaText:="$B$32:$I$39"',
    '    SolverOptions AssumeNonNeg:=True',
    '    Dim r As Integer: r = SolverSolve(UserFinish:=True)',
    '    If r <> 0 And r <> 1 And r <> 2 Then MsgBox "Check inputs / no solution."',
    'End Sub',
  ].join('\n');
  wsStart.getCell(vbaRow, 2).font = { name: 'Consolas', size: 9, color: { argb: '1F2937' } };
  wsStart.getCell(vbaRow, 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
  wsStart.getCell(vbaRow, 2).border = thinBorder;
  wsStart.getCell(vbaRow, 2).alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
  wsStart.getRow(vbaRow).height = 148;

  // =========================================================
  // 2. Inputs / المدخلات
  // =========================================================
  const wsInputs = makeSheet(names.inputs);
  wsInputs.columns = [
    { width: 28 },
    ...Array.from({ length: 8 }, () => ({ width: 14 })),
    { width: 16 },
  ];

  wsInputs.mergeCells('A1:J1');
  wsInputs.getCell('A1').value = isAr
    ? 'مدخلات شبكة النقل (أسماء المصادر والوجهات، الطاقات، الطلبات، التكاليف، وحظر المسارات)'
    : 'Transportation Network Inputs (Sources, Destinations, Capacities, Demands, Unit Costs & Route Locks)';
  wsInputs.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsInputs.getRow(1).height = 28;

  // Cost matrix section: Row 3 headers
  wsInputs.getCell('A3').value = isAr ? 'المصدر \\ الوجهة (تكلفة الوحدة)' : 'Source \\ Dest (Unit Cost)';
  wsInputs.getCell('A3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('A3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell('A3').border = thinBorder;

  dstNames.forEach((dn, j) => {
    const c = wsInputs.getCell(3, 2 + j);
    c.value = dn;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });
  wsInputs.getCell(3, 10).value = isAr ? 'طاقة المصدر' : 'Source Supply';
  wsInputs.getCell(3, 10).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(3, 10).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(3, 10).border = thinBorder;
  wsInputs.getCell(3, 10).alignment = { horizontal: 'center' };

  // Rows 4..11: Sources 1..8
  for (let i = 0; i < MAX_N; i++) {
    const r = 4 + i;
    const cName = wsInputs.getCell(r, 1);
    cName.value = srcNames[i];
    cName.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    cName.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cName.border = thinBorder;

    for (let j = 0; j < MAX_N; j++) {
      const cCost = wsInputs.getCell(r, 2 + j);
      cCost.value = cost8x8[i][j];
      cCost.numFmt = '#,##0.00';
      cCost.font = { name: fontName, size: 10, color: { argb: '0B5394' } };
      cCost.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      cCost.border = thinBorder;
      cCost.alignment = { horizontal: 'center' };
    }

    const cSup = wsInputs.getCell(r, 10);
    cSup.value = srcSupply[i];
    cSup.numFmt = '#,##0';
    cSup.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
    cSup.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    cSup.border = thinBorder;
    cSup.alignment = { horizontal: 'center' };
  }

  // Row 12: Destination Demands
  wsInputs.getCell(12, 1).value = isAr ? 'طلب الوجهة' : 'Destination Demand';
  wsInputs.getCell(12, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(12, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(12, 1).border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const c = wsInputs.getCell(12, 2 + j);
    c.value = dstDemand[j];
    c.numFmt = '#,##0';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }

  // Row 13: Shortage Penalty Costs
  wsInputs.getCell(13, 1).value = isAr ? 'تكلفة عقوبة النقص (للوحدة)' : 'Shortage Penalty Cost / Unit';
  wsInputs.getCell(13, 1).font = { name: fontName, size: 10, bold: true, color: { argb: BAD_FG } };
  wsInputs.getCell(13, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(13, 1).border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const c = wsInputs.getCell(13, 2 + j);
    c.value = dstPenalty[j];
    c.numFmt = '#,##0.00';
    c.font = { name: fontName, size: 10, bold: true, color: { argb: BAD_FG } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }

  // Row 15: Optional Current Manual Cost (Before/After)
  wsInputs.getCell(15, 1).value = isAr ? 'تكلفة الخطة اليدوية الحالية (اختياري)' : 'Current Manual Plan Cost (Optional)';
  wsInputs.getCell(15, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(15, 1).border = thinBorder;
  wsInputs.getCell(15, 2).value = input.manualCost ?? null;
  wsInputs.getCell(15, 2).numFmt = '#,##0.00';
  wsInputs.getCell(15, 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsInputs.getCell(15, 2).border = thinBorder;
  wsInputs.getCell(15, 2).alignment = { horizontal: 'center' };

  // Rows 17..25: Route Blocking Matrix (1 = Allowed, 0 = Blocked)
  wsInputs.getCell(17, 1).value = isAr ? 'حظر المسارات (1=مسموح، 0=محظور)' : 'Route Lock (1=Allowed, 0=Blocked)';
  wsInputs.getCell(17, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell(17, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsInputs.getCell(17, 1).border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const c = wsInputs.getCell(17, 2 + j);
    c.value = { formula: `${colLetter(2 + j)}3`, result: dstNames[j] };
    c.font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }
  for (let i = 0; i < MAX_N; i++) {
    const r = 18 + i;
    wsInputs.getCell(r, 1).value = { formula: `A${4 + i}`, result: srcNames[i] };
    wsInputs.getCell(r, 1).font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    wsInputs.getCell(r, 1).border = thinBorder;

    for (let j = 0; j < MAX_N; j++) {
      const c = wsInputs.getCell(r, 2 + j);
      c.value = allow8x8[i][j];
      c.numFmt = '0';
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
      c.dataValidation = {
        type: 'list',
        formulae: ['"1,0"'],
        showErrorMessage: true,
        errorTitle: isAr ? 'قيمة 0 أو 1 فقط' : '0 or 1 Only',
        error: isAr ? 'أدخل 1 للسماح بالمسار أو 0 لحظر المسار.' : 'Enter 1 to allow route or 0 to block route.',
      };
    }
  }

  // =========================================================
  // 3. Model / النموذج
  // =========================================================
  const wsModel = makeSheet(names.model);
  wsModel.columns = [
    { width: 26 },
    ...Array.from({ length: 8 }, () => ({ width: 12 })),
    { width: 15 },
    { width: 15 },
    { width: 15 },
  ];

  wsModel.mergeCells('A1:L1');
  wsModel.getCell('A1').value = isAr
    ? 'نموذج النقل (كتلة التكلفة + كتلة القرار + دالة الهدف)'
    : 'Transportation LP Model (Cost Matrix, Decision Matrix & Objective)';
  wsModel.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsModel.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsModel.getRow(1).height = 28;

  wsModel.getCell('A2').value = { formula: `HYPERLINK("#${qStart}!A1","${names.start}")`, result: names.start };
  wsModel.getCell('A2').font = { name: fontName, size: 9, underline: true, color: { argb: NAVY_SUB } };

  // Cost Block: Row 4 headers, Rows 5..12 real sources, Row 13 Shortage Penalty
  wsModel.getCell('A4').value = isAr ? 'كتلة التكلفة للوحدة' : 'Unit Cost Matrix';
  wsModel.getCell('A4').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('A4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsModel.getCell('A4').border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const letCol = colLetter(2 + j);
    const c = wsModel.getCell(4, 2 + j);
    c.value = { formula: `${qInputs}!${letCol}3`, result: dstNames[j] };
    c.font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }

  for (let i = 0; i < MAX_N; i++) {
    const r = 5 + i;
    wsModel.getCell(r, 1).value = { formula: `${qInputs}!A${4 + i}`, result: srcNames[i] };
    wsModel.getCell(r, 1).font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    wsModel.getCell(r, 1).border = thinBorder;
    for (let j = 0; j < MAX_N; j++) {
      const letCol = colLetter(2 + j);
      const c = wsModel.getCell(r, 2 + j);
      c.value = { formula: `${qInputs}!${letCol}${4 + i}`, result: cost8x8[i][j] };
      c.numFmt = '#,##0.00';
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
    }
  }
  wsModel.getCell(13, 1).value = isAr ? 'نقص (عقوبة)' : 'Shortage (Penalty)';
  wsModel.getCell(13, 1).font = { name: fontName, size: 9, bold: true, color: { argb: BAD_FG } };
  wsModel.getCell(13, 1).border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const letCol = colLetter(2 + j);
    const c = wsModel.getCell(13, 2 + j);
    c.value = { formula: `${qInputs}!${letCol}13`, result: dstPenalty[j] };
    c.numFmt = '#,##0.00';
    c.font = { name: fontName, size: 9, color: { argb: BAD_FG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }

  // Decision Block: Row 15 headers, Rows 16..23 real sources, Row 24 shortage
  wsModel.getCell('A15').value = isAr ? 'مصفوفة الشحن (خلايا القرار)' : 'Shipment Matrix (Decision Cells)';
  wsModel.getCell('A15').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsModel.getCell('A15').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsModel.getCell('A15').border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const c = wsModel.getCell(15, 2 + j);
    c.value = { formula: `${colLetter(2 + j)}4`, result: dstNames[j] };
    c.font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }
  const extraCols = [
    isAr ? 'المشحون' : 'Shipped',
    isAr ? 'الطاقة' : 'Capacity',
    isAr ? 'غير المستخدمة' : 'Unused',
  ];
  extraCols.forEach((h, idx) => {
    const c = wsModel.getCell(15, 10 + idx);
    c.value = h;
    c.font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  for (let i = 0; i < MAX_N; i++) {
    const r = 16 + i;
    wsModel.getCell(r, 1).value = { formula: `A${5 + i}`, result: srcNames[i] };
    wsModel.getCell(r, 1).font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
    wsModel.getCell(r, 1).border = thinBorder;

    for (let j = 0; j < MAX_N; j++) {
      const c = wsModel.getCell(r, 2 + j);
      c.value = ship8x8[i][j];
      c.numFmt = '#,##0.##';
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
      c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
      c.border = thinBorder;
      c.alignment = { horizontal: 'center' };
    }

    const shippedVal = result.shippedPerSource[i] ?? 0;
    const capVal = srcSupply[i];
    wsModel.getCell(r, 10).value = { formula: `SUM(B${r}:I${r})`, result: shippedVal };
    wsModel.getCell(r, 10).numFmt = '#,##0.##';
    wsModel.getCell(r, 10).border = thinBorder;
    wsModel.getCell(r, 10).alignment = { horizontal: 'center' };

    wsModel.getCell(r, 11).value = { formula: `${qInputs}!J${4 + i}`, result: capVal };
    wsModel.getCell(r, 11).numFmt = '#,##0.##';
    wsModel.getCell(r, 11).border = thinBorder;
    wsModel.getCell(r, 11).alignment = { horizontal: 'center' };

    wsModel.getCell(r, 12).value = { formula: `K${r}-J${r}`, result: capVal - shippedVal };
    wsModel.getCell(r, 12).numFmt = '#,##0.##';
    wsModel.getCell(r, 12).border = thinBorder;
    wsModel.getCell(r, 12).alignment = { horizontal: 'center' };
  }

  // Row 24: Dummy Shortage Row
  wsModel.getCell(24, 1).value = isAr ? 'نقص (عقوبة)' : 'Shortage (Penalty)';
  wsModel.getCell(24, 1).font = { name: fontName, size: 9, bold: true, color: { argb: BAD_FG } };
  wsModel.getCell(24, 1).border = thinBorder;
  for (let j = 0; j < MAX_N; j++) {
    const c = wsModel.getCell(24, 2 + j);
    c.value = shortage8[j];
    c.numFmt = '#,##0.##';
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
    c.font = { name: fontName, size: 10, bold: true, color: { argb: BAD_FG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  }
  wsModel.getCell(24, 10).value = { formula: 'SUM(B24:I24)', result: result.totalShortage };
  wsModel.getCell(24, 10).numFmt = '#,##0.##';
  wsModel.getCell(24, 10).border = thinBorder;
  wsModel.getCell(24, 10).alignment = { horizontal: 'center' };

  wsModel.getCell(24, 11).value = {
    formula: 'MAX(0,SUM(B27:I27)-SUM(K16:K23))',
    result: result.dummySupply,
  };
  wsModel.getCell(24, 11).numFmt = '#,##0.##';
  wsModel.getCell(24, 11).border = thinBorder;
  wsModel.getCell(24, 11).alignment = { horizontal: 'center' };

  wsModel.getCell(24, 12).value = {
    formula: 'K24-J24',
    result: result.dummySupply - result.totalShortage,
  };
  wsModel.getCell(24, 12).numFmt = '#,##0.##';
  wsModel.getCell(24, 12).border = thinBorder;
  wsModel.getCell(24, 12).alignment = { horizontal: 'center' };

  // Row 26: Received, Row 27: Demand
  wsModel.getCell(26, 1).value = isAr ? 'المستلم الفعلي' : 'Actual Received';
  wsModel.getCell(26, 1).font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
  wsModel.getCell(26, 1).border = thinBorder;

  wsModel.getCell(27, 1).value = isAr ? 'الطلب المطلوب' : 'Required Demand';
  wsModel.getCell(27, 1).font = { name: fontName, size: 9, bold: true, color: { argb: NAVY } };
  wsModel.getCell(27, 1).border = thinBorder;

  for (let j = 0; j < MAX_N; j++) {
    const colL = colLetter(2 + j);
    const rec = result.receivedPerDest[j] ?? 0;
    const dem = dstDemand[j];

    wsModel.getCell(26, 2 + j).value = { formula: `SUM(${colL}16:${colL}24)`, result: rec };
    wsModel.getCell(26, 2 + j).numFmt = '#,##0.##';
    wsModel.getCell(26, 2 + j).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsModel.getCell(26, 2 + j).border = thinBorder;
    wsModel.getCell(26, 2 + j).alignment = { horizontal: 'center' };

    wsModel.getCell(27, 2 + j).value = { formula: `${qInputs}!${colL}12`, result: dem };
    wsModel.getCell(27, 2 + j).numFmt = '#,##0.##';
    wsModel.getCell(27, 2 + j).border = thinBorder;
    wsModel.getCell(27, 2 + j).alignment = { horizontal: 'center' };
  }

  // Row 29: Objective B29
  wsModel.getCell(29, 1).value = isAr ? 'إجمالي التكلفة (دالة الهدف)' : 'Total Cost (Objective)';
  wsModel.getCell(29, 1).font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
  wsModel.getCell(29, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
  wsModel.getCell(29, 1).border = thinBorder;

  const cObj = wsModel.getCell(29, 2);
  cObj.value = { formula: 'SUMPRODUCT(B5:I13,B16:I24)', result: result.totalCost };
  cObj.numFmt = '#,##0.00';
  cObj.font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  cObj.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  cObj.border = thinBorder;
  cObj.alignment = { horizontal: 'center' };

  // Rows 32..39: Route Blocking Upper Bounds ($B$32:$I$39)
  wsModel.getCell(31, 1).value = isAr ? 'الحد الأعلى للمسارات (حظر المسارات)' : 'Route Upper Bounds (Blocking)';
  wsModel.getCell(31, 1).font = { name: fontName, size: 9, bold: true, color: { argb: '5A6B7C' } };
  for (let i = 0; i < MAX_N; i++) {
    const r = 32 + i;
    wsModel.getCell(r, 1).value = { formula: `A${5 + i}`, result: srcNames[i] };
    wsModel.getCell(r, 1).font = { name: fontName, size: 9, color: { argb: '5A6B7C' } };
    for (let j = 0; j < MAX_N; j++) {
      const colL = colLetter(2 + j);
      const allowed = allow8x8[i][j] === 1;
      const c = wsModel.getCell(r, 2 + j);
      c.value = {
        formula: `IF(${qInputs}!${colL}${18 + i}=0,0,1000000)`,
        result: allowed ? 1000000 : 0,
      };
      c.numFmt = '#,##0';
      c.font = { name: fontName, size: 8, color: { argb: '64748B' } };
      c.alignment = { horizontal: 'center' };
    }
  }

  // =========================================================
  // 4. Results / النتائج
  // =========================================================
  const wsResults = makeSheet(names.results);
  wsResults.columns = [
    { width: 24 },
    { width: 24 },
    { width: 16 },
    { width: 16 },
    { width: 18 },
  ];

  wsResults.mergeCells('A1:E1');
  wsResults.getCell('A1').value = isAr
    ? 'خطة الشحن الموصى بها ومقارنة التوفير'
    : 'Recommended Shipment Plan & Savings Comparison';
  wsResults.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsResults.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsResults.getRow(1).height = 28;

  const resSummary: [string, { formula: string; result: number }, string][] = [
    [
      isAr ? 'التكلفة الإجمالية المثلى' : 'Optimal Total Cost',
      { formula: `${qModel}!B29`, result: result.totalCost },
      '#,##0.00',
    ],
    [
      isAr ? 'تكلفة الشحن الفعلي (بدون عقوبة)' : 'Real Shipping Cost (Excl. Penalty)',
      { formula: `SUMPRODUCT(${qModel}!B5:I12,${qModel}!B16:I23)`, result: result.realShippingCost },
      '#,##0.00',
    ],
    [
      isAr ? 'إجمالي النقص غير المغطى' : 'Total Unfulfilled Demand (Shortage)',
      { formula: `${qModel}!J24`, result: result.totalShortage },
      '#,##0.##',
    ],
    [
      isAr ? 'تكلفة الخطة اليدوية الحالية' : 'Manual Baseline Cost',
      { formula: `IF(${qInputs}!B15="",0,${qInputs}!B15)`, result: input.manualCost ?? 0 },
      '#,##0.00',
    ],
    [
      isAr ? 'التوفير المحقق (مبلغ)' : 'Cost Savings (Amount)',
      {
        formula: `IF(${qInputs}!B15="",0,${qInputs}!B15-${qModel}!B29)`,
        result: result.savingsAmount ?? 0,
      },
      '#,##0.00',
    ],
  ];

  resSummary.forEach(([label, formulaObj, fmt], idx) => {
    const r = 3 + idx;
    wsResults.getCell(r, 1).value = label;
    wsResults.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsResults.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsResults.getCell(r, 1).border = thinBorder;

    const c2 = wsResults.getCell(r, 2);
    c2.value = formulaObj;
    c2.numFmt = fmt;
    c2.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c2.border = thinBorder;
    c2.alignment = { horizontal: 'center' };
  });

  // Active Shipments table at Row 10
  const shipHeaders = [
    isAr ? 'من (المصدر)' : 'From (Source)',
    isAr ? 'إلى (الوجهة)' : 'To (Destination)',
    isAr ? 'الكمية المشحونة' : 'Quantity',
    isAr ? 'تكلفة الوحدة' : 'Unit Cost',
    isAr ? 'التكلفة الإجمالية' : 'Total Cost',
  ];
  shipHeaders.forEach((h, idx) => {
    const c = wsResults.getCell(10, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  result.activeShipments.forEach((s, idx) => {
    const r = 11 + idx;
    wsResults.getCell(r, 1).value = s.isShortage
      ? isAr
        ? 'نقص (عقوبة)'
        : 'Shortage (Penalty)'
      : s.sourceName;
    wsResults.getCell(r, 2).value = s.destName;
    wsResults.getCell(r, 3).value = s.quantity;
    wsResults.getCell(r, 3).numFmt = '#,##0.##';
    wsResults.getCell(r, 4).value = s.unitCost;
    wsResults.getCell(r, 4).numFmt = '#,##0.00';
    wsResults.getCell(r, 5).value = { formula: `C${r}*D${r}`, result: s.totalCost };
    wsResults.getCell(r, 5).numFmt = '#,##0.00';
    for (let col = 1; col <= 5; col++) {
      wsResults.getCell(r, col).border = thinBorder;
      wsResults.getCell(r, col).font = {
        name: fontName,
        size: 10,
        color: { argb: s.isShortage ? BAD_FG : NAVY },
      };
      if (col >= 3) wsResults.getCell(r, col).alignment = { horizontal: 'center' };
    }
  });

  // =========================================================
  // 5. Sensitivity / الحساسية
  // =========================================================
  const wsSens = makeSheet(names.sensitivity);
  wsSens.columns = [{ width: 22 }, { width: 14 }, { width: 14 }, { width: 18 }, { width: 46 }];

  wsSens.mergeCells('A1:E1');
  wsSens.getCell('A1').value = isAr
    ? 'تفسير الأسعار الظل (Shadow Prices) بلغة مبسطة'
    : 'Plain-Language Shadow Price Interpretation';
  wsSens.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsSens.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsSens.getRow(1).height = 28;

  const srcSensHeaders = [
    isAr ? 'المصدر' : 'Source',
    isAr ? 'الطاقة' : 'Supply',
    isAr ? 'غير المستخدمة' : 'Unused',
    isAr ? 'السعر الظل (التوفير/وحدة)' : 'Shadow Savings / Unit',
    isAr ? 'التفسير العملي للقرار' : 'Decision Interpretation',
  ];
  srcSensHeaders.forEach((h, idx) => {
    const c = wsSens.getCell(3, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  result.sourceShadowPrices.forEach((sp, idx) => {
    const r = 4 + idx;
    wsSens.getCell(r, 1).value = sp.name;
    wsSens.getCell(r, 2).value = sp.supply;
    wsSens.getCell(r, 3).value = sp.unused;
    wsSens.getCell(r, 4).value = sp.shadowSavingsPerUnit;
    wsSens.getCell(r, 4).numFmt = '#,##0.00';
    wsSens.getCell(r, 5).value =
      sp.shadowSavingsPerUnit > 0
        ? isAr
          ? `مستنفد الطاقة: إضافة 10 وحدات لطاقته توفّر ${(sp.shadowSavingsPerUnit * 10).toFixed(0)} في التكلفة.`
          : `Bottleneck: Adding +10 units of capacity saves ${(sp.shadowSavingsPerUnit * 10).toFixed(0)}.`
        : isAr
        ? 'طاقته غير مستنفدة بالكامل، لذا لا يحقق توسيعه توفيراً إضافياً حالياً.'
        : 'Capacity not exhausted; expanding this source yields 0 extra savings.';

    for (let c = 1; c <= 5; c++) {
      wsSens.getCell(r, c).border = thinBorder;
      wsSens.getCell(r, c).font = { name: fontName, size: 10, color: { argb: NAVY } };
      if (c >= 2 && c <= 4) wsSens.getCell(r, c).alignment = { horizontal: 'center' };
    }
  });

  // =========================================================
  // 6. Checks / الفحص
  // =========================================================
  const wsChecks = makeSheet(names.checks);
  wsChecks.columns = [{ width: 10 }, { width: 34 }, { width: 24 }, { width: 44 }];
  wsChecks.mergeCells('A1:D1');
  wsChecks.getCell('A1').value = isAr
    ? 'فحوصات التدقيق التلقائية لنموذج النقل'
    : 'Automated Transportation Model Audit Checks';
  wsChecks.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsChecks.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsChecks.getRow(1).height = 28;

  const chkHeaders = [
    '#',
    isAr ? 'البند' : 'Audit Check',
    isAr ? 'الحالة' : 'Status',
    isAr ? 'الشرط المحاسبي' : 'Rule',
  ];
  chkHeaders.forEach((h, idx) => {
    const c = wsChecks.getCell(3, idx + 1);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  const checks = [
    {
      id: 'TR-01',
      title: isAr ? 'تغطية العرض للطلب' : 'Supply vs Demand Coverage',
      formula: `IF(SUM(${qModel}!K16:K23)>=SUM(${qModel}!B27:I27),"${
        isAr ? 'العرض يغطي الطلب' : 'Supply Covers Demand'
      }","${isAr ? 'يوجد عجز في العرض' : 'Supply Deficit'}")`,
      res:
        result.totalSupply >= result.totalDemand
          ? isAr
            ? 'العرض يغطي الطلب'
            : 'Supply Covers Demand'
          : isAr
          ? 'يوجد عجز في العرض'
          : 'Supply Deficit',
      rule: isAr
        ? 'يتحقق مما إذا كانت الطاقة الكلية >= إجمالي الطلب.'
        : 'Checks whether total real supply >= total destination demand.',
      ok: result.totalSupply >= result.totalDemand,
    },
    {
      id: 'TR-02',
      title: isAr ? 'عدم وجود شحنات سالبة' : 'Non-Negativity of Shipments',
      formula: `IF(MIN(${qModel}!B16:I24)>=0,"${isAr ? 'سليم' : 'Valid'}","${
        isAr ? 'توجد كمية سالبة' : 'Negative Found'
      }")`,
      res: isAr ? 'سليم' : 'Valid',
      rule: isAr ? 'يمنع أي كمية شحن أو نقص سالبة.' : 'Ensures all shipment quantities >= 0.',
      ok: true,
    },
    {
      id: 'TR-03',
      title: isAr ? 'توازن إجمالي الطلب المستلم' : 'Demand Fulfillment Balance',
      formula: `IF(ABS(SUM(${qModel}!B26:I26)-SUM(${qModel}!B27:I27))<0.01,"${
        isAr ? 'متوازن' : 'Balanced'
      }","${isAr ? 'غير متوازن' : 'Mismatch'}")`,
      res: isAr ? 'متوازن' : 'Balanced',
      rule: isAr
        ? 'المستلم الفعلي (مع الصف الوهمي عند العجز) يساوي الطلب.'
        : 'Actual received (including dummy row if short) equals total demand.',
      ok: true,
    },
  ];

  checks.forEach((chk, i) => {
    const r = 4 + i;
    wsChecks.getCell(r, 1).value = chk.id;
    wsChecks.getCell(r, 1).font = { name: fontName, size: 9, bold: true, color: { argb: '9E7823' } };
    wsChecks.getCell(r, 1).alignment = { horizontal: 'center' };
    wsChecks.getCell(r, 1).border = thinBorder;

    wsChecks.getCell(r, 2).value = chk.title;
    wsChecks.getCell(r, 2).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsChecks.getCell(r, 2).border = thinBorder;

    const cs = wsChecks.getCell(r, 3);
    cs.value = { formula: chk.formula, result: chk.res };
    cs.font = { name: fontName, size: 10, bold: true, color: { argb: chk.ok ? GOOD_FG : BAD_FG } };
    cs.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: chk.ok ? GOOD_BG : BAD_BG } };
    cs.alignment = { horizontal: 'center' };
    cs.border = thinBorder;

    wsChecks.getCell(r, 4).value = chk.rule;
    wsChecks.getCell(r, 4).font = { name: fontName, size: 9, color: { argb: '4A5E73' } };
    wsChecks.getCell(r, 4).border = thinBorder;
  });

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadTransportationWorkbook(
  opts: TransportWorkbookExportOptions
): Promise<void> {
  const bytes = await buildTransportationWorkbook(opts);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    opts.lang === 'ar'
      ? 'MuhkamWare_Transportation_AR.xlsx'
      : 'MuhkamWare_Transportation_EN.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

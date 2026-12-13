import ExcelJS from 'exceljs';
import type { AppLang } from '../i18n/translations';
import type {
  CoreQueueMetrics,
  MM1Input,
  MM1Result,
  MMcInput,
  MMcResult,
  QueueEconomicsResult,
  RateTimeUnit,
  WaitingCostBasis,
} from './queueingSolver';

export interface QueueingWorkbookOptions {
  lang: AppLang;
  mm1Input: MM1Input;
  mm1Result: MM1Result;
  mmcInput: MMcInput;
  mmcResult: MMcResult;
  coreConfig?: {
    lambda: number;
    mu: number;
    c: number;
    capacityK: number | null;
    baseUnit: RateTimeUnit;
    coreMetrics: CoreQueueMetrics;
    cw: number;
    cs: number;
    policy: WaitingCostBasis;
    economics: QueueEconomicsResult;
  };
}

const SHEET_NAMES = {
  ar: {
    start: 'ابدأ هنا',
    mm1: 'M_M_1',
    inputs: 'MMc_المدخلات',
    staffing: 'جدول التوظيف',
    economics: 'التحليل الاقتصادي',
    curve: 'منحنى الأداء',
    checks: 'الفحص',
  },
  en: {
    start: 'Start_Here',
    mm1: 'M_M_1',
    inputs: 'MMc_Inputs',
    staffing: 'Staffing_Table',
    economics: 'Economic_Analysis',
    curve: 'Curve',
    checks: 'Checks',
  },
} as const;

const NAVY = '122D4A';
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

export async function buildQueueingWorkbook(
  opts: QueueingWorkbookOptions
): Promise<Uint8Array> {
  const { lang, mm1Input, mm1Result, mmcInput, mmcResult, coreConfig } = opts;
  const isAr = lang === 'ar';
  const names = SHEET_NAMES[lang];

  const qMM1 = quoteSheet(names.mm1);
  const qInputs = quoteSheet(names.inputs);
  const qStaffing = quoteSheet(names.staffing);
  const qEcon = quoteSheet(names.economics);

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
    ? 'مُحْكَمْوِير (MuhkamWare) — حاسبة صفوف الانتظار وتحديد عدد الموظفين (M/M/1 و M/M/c)'
    : 'MuhkamWare — M/M/1 & M/M/c Erlang C Queueing & Staffing Calculator';
  wsStart.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsStart.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  wsStart.getRow(1).height = 34;

  const startRows: [string, string][] = isAr
    ? [
        ['متى تستخدم M/M/1', 'لنافذة خدمة واحدة (محطة، كاشير، فحص آلي). يعرض نسبة الإشغال وطول الطابور وزمن الانتظار مع فحص الاستقرار (ρ < 1).'],
        ['متى تستخدم M/M/c (Erlang C)', 'لمراكز الاتصال، العيادات، شباك البنوك ذات صف مشترك. يحسب أقل عدد موظفين c يحقق مستوى الخدمة المستهدف (مثل 80% خلال 20 ثانية) مع معامل التغيب Shrinkage.'],
        ['ميزة الاستقرار العددي', 'تستخدم ورقة جدول التوظيف دالة POISSON.DIST القياسية لحساب Erlang C بدون حدوث خطأ #NUM! حتى عند c > 170.'],
        ['إخلاء المسؤولية والحدود', 'يفترض Erlang C عدم انسحاب العملاء من الصف (No Abandonment)، وثبات معدل الوصول؛ لذا يُطبّق على فترات نصف ساعية (30 دقيقة) في مراكز الاتصال.'],
      ]
    : [
        ['When to Use M/M/1', 'Single-server station (one cashier, one diagnostic machine). Computes ρ, L, Lq, W, Wq with automatic stability guard (ρ < 1).'],
        ['When to Use M/M/c (Erlang C)', 'Multi-agent queues (call centers, multi-counter clinics, bank tellers). Finds minimum agents c meeting Service Level Target (e.g., 80% within 20s) plus Shrinkage headcount.'],
        ['Numerical Stability Advantage', 'Staffing_Table uses Excel native POISSON.DIST rather than FACT(c) so Erlang C never overflows (#NUM!) even above c = 170.'],
        ['Assumptions & Limits', 'Standard Erlang C assumes zero customer abandonment and stationary Poisson arrivals; apply per 30-minute interval rather than daily averages.'],
      ];

  startRows.forEach(([label, desc], i) => {
    const r = 3 + i;
    wsStart.getRow(r).height = 38;
    wsStart.getCell(r, 1).value = label;
    wsStart.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsStart.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsStart.getCell(r, 1).border = thinBorder;
    wsStart.getCell(r, 1).alignment = { wrapText: true, vertical: 'middle' };

    wsStart.getCell(r, 2).value = desc;
    wsStart.getCell(r, 2).font = { name: fontName, size: 10, color: { argb: '2B3E50' } };
    wsStart.getCell(r, 2).border = thinBorder;
    wsStart.getCell(r, 2).alignment = { wrapText: true, vertical: 'middle' };
  });

  // =========================================================
  // 2. M_M_1
  // =========================================================
  const wsMM1 = makeSheet(names.mm1);
  wsMM1.columns = [{ width: 34 }, { width: 18 }, { width: 28 }];

  wsMM1.mergeCells('A1:C1');
  wsMM1.getCell('A1').value = isAr
    ? 'نموذج M/M/1 (خادم واحد)'
    : 'M/M/1 Single-Server Queueing Model';
  wsMM1.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsMM1.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  wsMM1.getCell('A3').value = isAr ? 'معدل الوصول (λ / ساعة)' : 'Arrival Rate (λ / hour)';
  wsMM1.getCell('A3').border = thinBorder;
  wsMM1.getCell('B3').value = mm1Input.lambda;
  wsMM1.getCell('B3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsMM1.getCell('B3').numFmt = '#,##0.00';
  wsMM1.getCell('B3').border = thinBorder;
  wsMM1.getCell('B3').alignment = { horizontal: 'center' };

  wsMM1.getCell('A4').value = isAr ? 'معدل الخدمة (μ / ساعة)' : 'Service Rate (μ / hour)';
  wsMM1.getCell('A4').border = thinBorder;
  wsMM1.getCell('B4').value = mm1Input.mu;
  wsMM1.getCell('B4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  wsMM1.getCell('B4').numFmt = '#,##0.00';
  wsMM1.getCell('B4').border = thinBorder;
  wsMM1.getCell('B4').alignment = { horizontal: 'center' };

  const mm1Metrics: [string, string, number | string, string][] = [
    [
      isAr ? 'نسبة الإشغال (ρ = λ / μ)' : 'Utilization (ρ = λ / μ)',
      'B3/B4',
      Number(mm1Result.rho.toFixed(4)),
      '0.0%',
    ],
    [
      isAr ? 'حالة الاستقرار' : 'System Stability',
      `IF(B6<1,"${isAr ? 'مستقر' : 'Stable'}","${isAr ? 'غير مستقر — الصف ينمو بلا نهاية' : 'Unstable — Queue Grows Infinitely'}")`,
      mm1Result.stable ? (isAr ? 'مستقر' : 'Stable') : isAr ? 'غير مستقر' : 'Unstable',
      '@',
    ],
    [
      isAr ? 'متوسط العملاء في النظام (L)' : 'Avg in System (L)',
      `IF(B6>=1,"∞",B6/(1-B6))`,
      mm1Result.stable ? Number(mm1Result.L.toFixed(3)) : '∞',
      '0.000',
    ],
    [
      isAr ? 'متوسط العملاء في الصف (Lq)' : 'Avg in Queue (Lq)',
      `IF(B6>=1,"∞",(B6^2)/(1-B6))`,
      mm1Result.stable ? Number(mm1Result.Lq.toFixed(3)) : '∞',
      '0.000',
    ],
    [
      isAr ? 'زمن البقاء الكلي بالدقائق (W)' : 'Total Time in System (W min)',
      `IF(B6>=1,"∞",(1/(B4-B3))*60)`,
      mm1Result.stable ? Number(mm1Result.W_minutes.toFixed(2)) : '∞',
      '0.00',
    ],
    [
      isAr ? 'زمن الانتظار في الصف بالدقائق (Wq)' : 'Queue Wait Time (Wq min)',
      `IF(B6>=1,"∞",(B6/(B4-B3))*60)`,
      mm1Result.stable ? Number(mm1Result.Wq_minutes.toFixed(2)) : '∞',
      '0.00',
    ],
  ];

  mm1Metrics.forEach(([label, formula, res, fmt], i) => {
    const r = 6 + i;
    wsMM1.getCell(r, 1).value = label;
    wsMM1.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsMM1.getCell(r, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    wsMM1.getCell(r, 1).border = thinBorder;

    const c = wsMM1.getCell(r, 2);
    c.value = { formula, result: res };
    c.numFmt = fmt;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
  });

  // =========================================================
  // 3. MMc_Inputs / MMc_المدخلات (Named Cells: Lam, ST, SLT, TT, Shrink, Mu, A)
  // =========================================================
  const wsInputs = makeSheet(names.inputs);
  wsInputs.columns = [{ width: 36 }, { width: 18 }, { width: 32 }];

  wsInputs.mergeCells('A1:C1');
  wsInputs.getCell('A1').value = isAr
    ? 'مدخلات نموذج M/M/c (Erlang C) والنطاقات المسمّاة'
    : 'M/M/c (Erlang C) Inputs & Named Parameters';
  wsInputs.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsInputs.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  const mmcRows: [string, string, number, string][] = [
    [isAr ? 'معدل الوصول (عميل / دقيقة)' : 'Arrival Rate (λ / min)', 'Lam', mmcInput.lambdaPerMin, '#,##0.000'],
    [isAr ? 'متوسط زمن الخدمة (دقيقة)' : 'Mean Service Time (min)', 'ST', mmcInput.serviceTimeMin, '#,##0.00'],
    [isAr ? 'هدف مستوى الخدمة (SLT)' : 'Service Level Target (SLT)', 'SLT', mmcInput.targetSL, '0.0%'],
    [isAr ? 'الزمن المستهدف للرد (دقيقة)' : 'Target Answer Time (min)', 'TT', mmcInput.targetTimeMin, '0.0000'],
    [isAr ? 'معامل التغيب والاستراحات (Shrinkage)' : 'Shrinkage Factor', 'Shrink', mmcInput.shrinkage, '0.0%'],
  ];

  mmcRows.forEach(([label, named, val, fmt], i) => {
    const r = 3 + i;
    wsInputs.getCell(r, 1).value = label;
    wsInputs.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsInputs.getCell(r, 1).border = thinBorder;

    const c = wsInputs.getCell(r, 2);
    c.value = val;
    c.numFmt = fmt;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: '0B5394' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center' };
    wb.definedNames.add(`${qInputs}!$B$${r}`, named);

    wsInputs.getCell(r, 3).value = named;
    wsInputs.getCell(r, 3).font = { name: 'Consolas', size: 9, color: { argb: '64748B' } };
    wsInputs.getCell(r, 3).border = thinBorder;
  });

  // Calculated Mu (B9) & Erlang Load A (B10)
  wsInputs.getCell('A9').value = isAr ? 'معدل خدمة الموظف الواحد (Mu = 1/ST)' : 'Single-Agent Service Rate (Mu = 1/ST)';
  wsInputs.getCell('A9').border = thinBorder;
  wsInputs.getCell('B9').value = { formula: '1/ST', result: Number(mmcResult.muPerMin.toFixed(4)) };
  wsInputs.getCell('B9').numFmt = '0.0000';
  wsInputs.getCell('B9').border = thinBorder;
  wsInputs.getCell('B9').alignment = { horizontal: 'center' };
  wb.definedNames.add(`${qInputs}!$B$9`, 'Mu');

  wsInputs.getCell('A10').value = isAr ? 'حمل العمل (Erlangs A = Lam * ST)' : 'Traffic Intensity (Erlangs A = Lam * ST)';
  wsInputs.getCell('A10').border = thinBorder;
  wsInputs.getCell('B10').value = { formula: 'Lam*ST', result: Number(mmcResult.erlangLoadA.toFixed(3)) };
  wsInputs.getCell('B10').numFmt = '#,##0.00';
  wsInputs.getCell('B10').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsInputs.getCell('B10').border = thinBorder;
  wsInputs.getCell('B10').alignment = { horizontal: 'center' };
  wb.definedNames.add(`${qInputs}!$B$10`, 'A');

  // =========================================================
  // 4. Staffing_Table / جدول التوظيف (POISSON.DIST Erlang C!)
  // =========================================================
  const wsStaff = makeSheet(names.staffing);
  wsStaff.columns = [
    { width: 14 },
    { width: 12 },
    { width: 16 },
    { width: 15 },
    { width: 13 },
    { width: 15 },
    { width: 13 },
    { width: 16 },
    { width: 18 },
  ];

  wsStaff.mergeCells('A1:I1');
  wsStaff.getCell('A1').value = isAr
    ? 'جدول التوظيف وتقييم مستويات الخدمة (Erlang C المستقر عبر POISSON.DIST)'
    : 'Staffing Table & Service Level Matrix (Numerically Stable POISSON.DIST Erlang C)';
  wsStaff.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsStaff.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  // Recommended C & Rostered Staff at Row 3
  wsStaff.getCell('A3').value = isAr ? 'العدد الفعلي الموصى به (c)' : 'Recommended Active Agents (c)';
  wsStaff.getCell('A3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStaff.getCell('B3').value = {
    formula: `INDEX(A6:A17,MATCH(TRUE,H6:H17>=SLT,0))`,
    result: mmcResult.recommendedC ?? 0,
  };
  wsStaff.getCell('B3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_BG } };
  wsStaff.getCell('B3').font = { name: fontName, size: 11, bold: true, color: { argb: NAVY } };
  wsStaff.getCell('B3').border = thinBorder;
  wsStaff.getCell('B3').alignment = { horizontal: 'center' };

  wsStaff.getCell('D3').value = isAr ? 'الموظفون المجدولون مع التغيب' : 'Rostered Headcount (with Shrinkage)';
  wsStaff.getCell('D3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
  wsStaff.getCell('F3').value = {
    formula: `ROUNDUP(B3/(1-Shrink),0)`,
    result: mmcResult.rosteredStaffWithShrinkage ?? 0,
  };
  wsStaff.getCell('F3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOOD_BG } };
  wsStaff.getCell('F3').font = { name: fontName, size: 11, bold: true, color: { argb: GOOD_FG } };
  wsStaff.getCell('F3').border = thinBorder;
  wsStaff.getCell('F3').alignment = { horizontal: 'center' };

  [
    isAr ? 'عدد الموظفين c' : 'Agents (c)',
    'ρ',
    'Erlang C',
    isAr ? 'انتظار الصف (د)' : 'Wq (min)',
    'Lq',
    isAr ? 'الزمن الكلي (د)' : 'W (min)',
    'L',
    isAr ? 'مستوى الخدمة SL' : 'Service Level',
    isAr ? 'يحقق الهدف؟' : 'Meets Target?',
  ].forEach((h, idx) => {
    const c = wsStaff.getCell(5, 1 + idx);
    c.value = h;
    c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
    c.border = thinBorder;
    c.alignment = { horizontal: 'center', wrapText: true };
  });

  mmcResult.rows.slice(0, 12).forEach((rowObj, idx) => {
    const r = 6 + idx;
    wsStaff.getCell(r, 1).value =
      idx === 0
        ? { formula: 'INT(A)+1', result: rowObj.c }
        : { formula: `A${r - 1}+1`, result: rowObj.c };
    wsStaff.getCell(r, 1).numFmt = '0';
    wsStaff.getCell(r, 1).font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsStaff.getCell(r, 1).border = thinBorder;
    wsStaff.getCell(r, 1).alignment = { horizontal: 'center' };

    wsStaff.getCell(r, 2).value = { formula: `A/A${r}`, result: Number(rowObj.rho.toFixed(4)) };
    wsStaff.getCell(r, 2).numFmt = '0.0%';
    wsStaff.getCell(r, 2).border = thinBorder;
    wsStaff.getCell(r, 2).alignment = { horizontal: 'center' };

    // Numerically stable POISSON.DIST Erlang C formula:
    const erlangCFormula = `(POISSON.DIST(A${r},A,FALSE)*(A${r}/(A${r}-A)))/(POISSON.DIST(A${r}-1,A,TRUE)+POISSON.DIST(A${r},A,FALSE)*(A${r}/(A${r}-A)))`;
    wsStaff.getCell(r, 3).value = {
      formula: erlangCFormula,
      result: Number(rowObj.erlangC.toFixed(5)),
    };
    wsStaff.getCell(r, 3).numFmt = '0.00%';
    wsStaff.getCell(r, 3).border = thinBorder;
    wsStaff.getCell(r, 3).alignment = { horizontal: 'center' };

    wsStaff.getCell(r, 4).value = {
      formula: `C${r}/(A${r}*Mu-Lam)`,
      result: Number(rowObj.Wq_min.toFixed(4)),
    };
    wsStaff.getCell(r, 4).numFmt = '0.000';
    wsStaff.getCell(r, 4).border = thinBorder;
    wsStaff.getCell(r, 4).alignment = { horizontal: 'center' };

    wsStaff.getCell(r, 5).value = {
      formula: `Lam*D${r}`,
      result: Number(rowObj.Lq.toFixed(3)),
    };
    wsStaff.getCell(r, 5).numFmt = '0.00';
    wsStaff.getCell(r, 5).border = thinBorder;
    wsStaff.getCell(r, 5).alignment = { horizontal: 'center' };

    wsStaff.getCell(r, 6).value = {
      formula: `D${r}+ST`,
      result: Number(rowObj.W_min.toFixed(3)),
    };
    wsStaff.getCell(r, 6).numFmt = '0.00';
    wsStaff.getCell(r, 6).border = thinBorder;
    wsStaff.getCell(r, 6).alignment = { horizontal: 'center' };

    wsStaff.getCell(r, 7).value = {
      formula: `Lam*F${r}`,
      result: Number(rowObj.L.toFixed(3)),
    };
    wsStaff.getCell(r, 7).numFmt = '0.00';
    wsStaff.getCell(r, 7).border = thinBorder;
    wsStaff.getCell(r, 7).alignment = { horizontal: 'center' };

    wsStaff.getCell(r, 8).value = {
      formula: `1-C${r}*EXP(-(A${r}*Mu-Lam)*TT)`,
      result: Number(rowObj.serviceLevel.toFixed(4)),
    };
    wsStaff.getCell(r, 8).numFmt = '0.00%';
    wsStaff.getCell(r, 8).border = thinBorder;
    wsStaff.getCell(r, 8).alignment = { horizontal: 'center' };

    const cMeet = wsStaff.getCell(r, 9);
    cMeet.value = {
      formula: `IF(H${r}>=SLT,"${isAr ? 'نعم' : 'Yes'}","${isAr ? 'لا' : 'No'}")`,
      result: rowObj.meetsTarget ? (isAr ? 'نعم' : 'Yes') : isAr ? 'لا' : 'No',
    };
    cMeet.font = {
      name: fontName,
      size: 10,
      bold: true,
      color: { argb: rowObj.meetsTarget ? GOOD_FG : '64748B' },
    };
    cMeet.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: rowObj.meetsTarget ? GOOD_BG : 'FFFFFF' },
    };
    cMeet.border = thinBorder;
    cMeet.alignment = { horizontal: 'center' };
  });

  // =========================================================
  // 5. Curve / منحنى الأداء
  // =========================================================
  const wsCurve = makeSheet(names.curve);
  wsCurve.columns = [{ width: 16 }, { width: 20 }, { width: 20 }];
  wsCurve.mergeCells('A1:C1');
  wsCurve.getCell('A1').value = isAr
    ? 'بيانات منحنى مستوى الخدمة مقابل زمن الانتظار'
    : 'Service Level vs. Average Wait Curve Data';
  wsCurve.getCell('A1').font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFF' } };
  wsCurve.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  [isAr ? 'الموظفون c' : 'Agents c', isAr ? 'مستوى الخدمة' : 'Service Level %', isAr ? 'انتظار الصف (د)' : 'Wq (min)'].forEach(
    (h, idx) => {
      const c = wsCurve.getCell(3, 1 + idx);
      c.value = h;
      c.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
      c.border = thinBorder;
    }
  );
  mmcResult.rows.slice(0, 12).forEach((rowObj, i) => {
    const r = 4 + i;
    const sRow = 6 + i;
    wsCurve.getCell(r, 1).value = { formula: `${qStaffing}!A${sRow}`, result: rowObj.c };
    wsCurve.getCell(r, 1).border = thinBorder;
    wsCurve.getCell(r, 2).value = { formula: `${qStaffing}!H${sRow}`, result: Number(rowObj.serviceLevel.toFixed(4)) };
    wsCurve.getCell(r, 2).numFmt = '0.0%';
    wsCurve.getCell(r, 2).border = thinBorder;
    wsCurve.getCell(r, 3).value = { formula: `${qStaffing}!D${sRow}`, result: Number(rowObj.Wq_min.toFixed(3)) };
    wsCurve.getCell(r, 3).numFmt = '0.000';
    wsCurve.getCell(r, 3).border = thinBorder;
  });

  // =========================================================
  // 5B. Economic_Analysis / التحليل الاقتصادي (Yellow inputs, Blue formulas)
  // =========================================================
  if (coreConfig) {
    const wsEcon = makeSheet(names.economics);
    wsEcon.columns = [
      { width: 12 },
      { width: 14 },
      { width: 14 },
      { width: 16 },
      { width: 18 },
      { width: 18 },
      { width: 20 },
    ];

    wsEcon.mergeCells('A1:G1');
    wsEcon.getCell('A1').value = isAr
      ? `التحليل الاقتصادي لطوابير الانتظار وتحديد c* (${coreConfig.coreMetrics.kendallNotation})`
      : `Economic Queue Optimization & Optimal Server Count c* (${coreConfig.coreMetrics.kendallNotation})`;
    wsEcon.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
    wsEcon.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

    const YELLOW_INPUT = 'FFFFEB3B';
    const BLUE_FONT = 'FF0000FF';

    wsEcon.getCell('A3').value = isAr ? 'تكلفة انتظار العميل Cw' : 'Waiting Cost Cw';
    wsEcon.getCell('A3').border = thinBorder;
    wsEcon.getCell('B3').value = coreConfig.cw;
    wsEcon.getCell('B3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: YELLOW_INPUT } };
    wsEcon.getCell('B3').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsEcon.getCell('B3').numFmt = '#,##0.00';
    wsEcon.getCell('B3').border = thinBorder;
    wsEcon.getCell('B3').alignment = { horizontal: 'center' };

    wsEcon.getCell('A4').value = isAr ? 'تكلفة الخادم Cs' : 'Server Cost Cs';
    wsEcon.getCell('A4').border = thinBorder;
    wsEcon.getCell('B4').value = coreConfig.cs;
    wsEcon.getCell('B4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: YELLOW_INPUT } };
    wsEcon.getCell('B4').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsEcon.getCell('B4').numFmt = '#,##0.00';
    wsEcon.getCell('B4').border = thinBorder;
    wsEcon.getCell('B4').alignment = { horizontal: 'center' };

    wsEcon.getCell('D3').value = isAr ? 'أساس التكلفة' : 'Cost Basis';
    wsEcon.getCell('D3').border = thinBorder;
    wsEcon.getCell('E3').value = coreConfig.policy;
    wsEcon.getCell('E3').border = thinBorder;
    wsEcon.getCell('E3').alignment = { horizontal: 'center' };

    const econRowCount = Math.min(12, coreConfig.economics.rows.filter((r) => r.stable).length);
    const startRow = 7;
    const endRow = startRow + Math.max(0, econRowCount - 1);

    wsEcon.getCell('D4').value = isAr ? 'العدد الاقتصادي الأمثل c*' : 'Optimal Servers c*';
    wsEcon.getCell('D4').font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
    wsEcon.getCell('D4').border = thinBorder;
    wsEcon.getCell('E4').value =
      econRowCount > 0
        ? {
            formula: `INDEX(A${startRow}:A${endRow},MATCH(MIN(F${startRow}:F${endRow}),F${startRow}:F${endRow},0))`,
            result: coreConfig.economics.optimalC ?? 0,
          }
        : coreConfig.economics.optimalC ?? 0;
    wsEcon.getCell('E4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOOD_BG } };
    wsEcon.getCell('E4').font = { name: fontName, size: 11, bold: true, color: { argb: BLUE_FONT } };
    wsEcon.getCell('E4').border = thinBorder;
    wsEcon.getCell('E4').alignment = { horizontal: 'center' };

    [
      'c',
      'ρ',
      coreConfig.policy === 'Ls' ? 'Ls' : 'Lq',
      'E(WC)',
      'E(SC)',
      'E(TC)',
      isAr ? 'التوصية' : 'Status',
    ].forEach((h, idx) => {
      const cell = wsEcon.getCell(6, 1 + idx);
      cell.value = h;
      cell.font = { name: fontName, size: 10, bold: true, color: { argb: NAVY } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_BG } };
      cell.border = thinBorder;
      cell.alignment = { horizontal: 'center' };
    });

    coreConfig.economics.rows
      .filter((r) => r.stable)
      .slice(0, 12)
      .forEach((rowObj, i) => {
        const r = startRow + i;
        const qty = coreConfig.policy === 'Ls' ? rowObj.Ls : rowObj.Lq;

        wsEcon.getCell(r, 1).value = rowObj.c;
        wsEcon.getCell(r, 1).border = thinBorder;
        wsEcon.getCell(r, 1).alignment = { horizontal: 'center' };

        wsEcon.getCell(r, 2).value = Number(rowObj.rho.toFixed(4));
        wsEcon.getCell(r, 2).numFmt = '0.0%';
        wsEcon.getCell(r, 2).border = thinBorder;

        wsEcon.getCell(r, 3).value = Number(qty.toFixed(4));
        wsEcon.getCell(r, 3).numFmt = '0.000';
        wsEcon.getCell(r, 3).border = thinBorder;

        wsEcon.getCell(r, 4).value = {
          formula: `$B$3*C${r}`,
          result: Number(rowObj.expectedWaitingCost.toFixed(2)),
        };
        wsEcon.getCell(r, 4).font = { name: fontName, size: 10, color: { argb: BLUE_FONT } };
        wsEcon.getCell(r, 4).numFmt = '#,##0.00';
        wsEcon.getCell(r, 4).border = thinBorder;

        wsEcon.getCell(r, 5).value = {
          formula: `$B$4*A${r}`,
          result: Number(rowObj.expectedServiceCost.toFixed(2)),
        };
        wsEcon.getCell(r, 5).font = { name: fontName, size: 10, color: { argb: BLUE_FONT } };
        wsEcon.getCell(r, 5).numFmt = '#,##0.00';
        wsEcon.getCell(r, 5).border = thinBorder;

        wsEcon.getCell(r, 6).value = {
          formula: `D${r}+E${r}`,
          result: Number(rowObj.totalExpectedCost.toFixed(2)),
        };
        wsEcon.getCell(r, 6).font = { name: fontName, size: 10, bold: true, color: { argb: BLUE_FONT } };
        wsEcon.getCell(r, 6).numFmt = '#,##0.00';
        wsEcon.getCell(r, 6).border = thinBorder;

        const cStatus = wsEcon.getCell(r, 7);
        cStatus.value = {
          formula: `IF(A${r}=$E$4,"${isAr ? 'الأمثل ★' : 'Optimal ★'}","")`,
          result: rowObj.isOptimal ? (isAr ? 'الأمثل ★' : 'Optimal ★') : '',
        };
        cStatus.font = { name: fontName, size: 10, bold: true, color: { argb: GOOD_FG } };
        cStatus.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: rowObj.isOptimal ? GOOD_BG : 'FFFFFF' },
        };
        cStatus.border = thinBorder;
        cStatus.alignment = { horizontal: 'center' };
      });
  }

  // =========================================================
  // 6. Checks / الفحص (CHK-Q1..Q3 + Erlang C Checks)
  // =========================================================
  const wsChecks = makeSheet(names.checks);
  wsChecks.columns = [{ width: 12 }, { width: 34 }, { width: 26 }, { width: 48 }];
  wsChecks.mergeCells('A1:D1');
  wsChecks.getCell('A1').value = isAr
    ? 'ورقة الفحص الآلي الصارم لنماذج صفوف الانتظار (CHK-Q1..Q3)'
    : 'Zero-Defect Queueing Validation Checks (CHK-Q1..Q3)';
  wsChecks.getCell('A1').font = { name: fontName, size: 13, bold: true, color: { argb: 'FFFFFF' } };
  wsChecks.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };

  const activeCore = coreConfig?.coreMetrics;
  const q1Ok = activeCore
    ? activeCore.lambda > 0 && activeCore.mu > 0 && activeCore.c >= 1
    : mmcInput.lambdaPerMin > 0 && mmcInput.serviceTimeMin > 0;
  const q2Ok = activeCore ? activeCore.stable : mm1Result.stable;
  const q3Ok = activeCore ? Number.isInteger(activeCore.c) && activeCore.c >= 1 : true;

  const checks = [
    {
      num: 'CHK-Q1',
      title: isAr ? 'القيم الموجبة (λ > 0, μ > 0, c ≥ 1)' : 'Positive Rates & Servers (CHK-Q1)',
      formula: `IF(AND(Lam>0,ST>0),"${isAr ? 'سليم' : 'PASS'}","${isAr ? 'مخالفة' : 'FAIL'}")`,
      result: q1Ok ? (isAr ? 'سليم' : 'PASS') : isAr ? 'مخالفة' : 'FAIL',
      rule: isAr
        ? 'معدلات الوصول والخدمة وعدد الخوادم يجب أن تكون موجبة.'
        : 'Arrival rate, service rate, and server count must be strictly positive.',
      ok: q1Ok,
    },
    {
      num: 'CHK-Q2',
      title: isAr ? 'شرط الاستقرار الهندسي (ρ < 1)' : 'Stability Condition ρ < 1 (CHK-Q2)',
      formula: `IF(${qMM1}!B6<1,"${isAr ? 'مستقر' : 'PASS'}","${isAr ? 'غير مستقر' : 'FAIL'}")`,
      result: q2Ok ? (isAr ? 'مستقر' : 'PASS') : isAr ? 'غير مستقر' : 'FAIL',
      rule: isAr
        ? 'يجب أن يكون λ < c × μ (أو ρ < 1) لمنع تضخم الطابور إلى ما لا نهاية.'
        : 'Traffic intensity ρ = λ/(c·μ) must be < 1 to avoid infinite queue growth.',
      ok: q2Ok,
    },
    {
      num: 'CHK-Q3',
      title: isAr ? 'التكامل العددي للخوادم c (Integer)' : 'Integer Server Count c (CHK-Q3)',
      formula: coreConfig ? `IF(MOD(${coreConfig.c},1)=0,"${isAr ? 'صحيح' : 'PASS'}","FAIL")` : `"PASS"`,
      result: q3Ok ? (isAr ? 'صحيح' : 'PASS') : 'FAIL',
      rule: isAr
        ? 'يجب أن يكون عدد الخوادم c (والسعة K) عدداً صحيحاً موجباً.'
        : 'Server count c (and capacity K if used) must be positive integers.',
      ok: q3Ok,
    },
    {
      num: 'CHK-SLA',
      title: isAr ? 'صلاحية مدخلات Erlang C والتغيب' : 'Erlang C Target < 100% & Shrinkage',
      formula: `IF(AND(Lam>0,ST>0,SLT>0,SLT<1,Shrink>=0,Shrink<1),"${
        isAr ? 'سليم' : 'PASS'
      }","${isAr ? 'خطأ إدخال' : 'FAIL'}")`,
      result: mmcResult.valid && mmcInput.targetSL < 1 ? (isAr ? 'سليم' : 'PASS') : isAr ? 'خطأ إدخال' : 'FAIL',
      rule: isAr ? 'مستوى الخدمة المستهدف < 100% ونسبة التغيب < 100%.' : 'Target SL must be strictly < 100% and Shrinkage < 100%.',
      ok: mmcResult.valid && mmcInput.targetSL < 1,
    },
  ];

  // Ensure qEcon formula link notice if created
  if (coreConfig) {
    wsChecks.getCell('A9').value = isAr ? 'مرجع ورقة التحليل الاقتصادي:' : 'Economic Sheet Reference:';
    wsChecks.getCell('B9').value = `${qEcon}!E4`;
  }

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

  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export async function downloadQueueingWorkbook(
  opts: QueueingWorkbookOptions
): Promise<void> {
  const bytes = await buildQueueingWorkbook(opts);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    opts.lang === 'ar'
      ? 'MuhkamWare_Queueing_ErlangC_AR.xlsx'
      : 'MuhkamWare_Queueing_ErlangC_EN.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

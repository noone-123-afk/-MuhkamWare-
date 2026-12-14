/**
 * MuhkamWare — Production, Shift Scheduling & Internal Transport Validation Layer
 * طبقة التحقق الهندسي (CHK Sheet) لأداة تخطيط وجدولة الورشيات والنقل الداخلي
 *
 * - معزولة تماماً عن واجهة المستخدم (UI-Independent Validation Logic)
 * - تعتمد على Decimal.js بدقة 20 خانة لتلافي أخطاء الفاصلة العائمة في حسابات OEE و Utilization
 */

import Decimal from 'decimal.js';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export type SchedulingChkType = 'Range' | 'Logical' | 'Mathematical' | 'Completeness';
export type SchedulingChkPriority = 'Critical' | 'Warning';
export type SchedulingChkCode =
  | 'CHK-SCH-01'
  | 'CHK-SCH-02'
  | 'CHK-SCH-03'
  | 'CHK-SCH-04'
  | 'CHK-SCH-05'
  | 'CHK-SCH-06'
  | 'CHK-SCH-07'
  | 'CHK-SCH-08'
  | 'CHK-SCH-09'
  | 'CHK-SCH-10'
  | 'CHK-SCH-11'
  | 'CHK-SCH-12';

/**
 * الصيغة الموحدة لنتيجة كل قاعدة فحص CHK
 * Unified output structure returned by every CHK rule function.
 */
export interface SchedulingChkResult {
  code: SchedulingChkCode;
  name: string;
  nameEn: string;
  isValid: boolean;
  type: SchedulingChkType;
  priority: SchedulingChkPriority;
  message: string;
  messageEn: string;
  action: string | null;
  actionEn: string | null;
  measuredAr: string;
  measuredEn: string;
  details?: Record<string, unknown>;
}

export interface TransportRouteChkInput {
  routeName?: string;
  quantity: number;
  batchCapacity: number;
  distanceMeters: number;
  loadUnloadTimeMin?: number;
}

export interface SchedulingChkInputData {
  /** الطلب اليومي المطلوب (units/shift) */
  demand: number;
  /** زمن الوردية المتاح المخطط (min) */
  shiftDuration: number;
  /** زمن الدورة المثالي/القياسي للوحدة (min/unit) */
  idealCycleTime: number;
  /** زمن الدورة الفعلي أو المجدول للوحدة (min/unit) - اختياري إذا تم تمرير runTime */
  cycleTime?: number;
  /** زمن التشغيل الفعلي الصافي للآلة (min) - اختياري */
  runTime?: number;
  /** زمن التجهيز والإعداد (min) */
  setupTime: number;
  /** زمن الأعطال والتوقفات غير المخططة (min) */
  downtime?: number;
  /** إجمالي الوحدات المنتجة (units) */
  totalProduced?: number;
  /** عدد الوحدات المعيبة (units) */
  defectiveUnits?: number;
  /** مكونات OEE المحسوبة مسبقاً أو الممررة للتحقق [0..1] */
  availability?: number;
  performance?: number;
  qualityRate?: number;
  /** مسارات النقل الداخلي (اختياري؛ إذا وُجدت تُفحص قواعد النقل) */
  transportRoutes?: TransportRouteChkInput[];
  /** سرعة وسيلة المناولة (m/min) */
  mheSpeedMPerMin?: number;
  /** معامل الازدحام والممرات (>= 1.0) */
  trafficFactor?: number;
  /** عدد معدات المناولة المتاحة (>= 1) */
  mheCount?: number;
  /** تكلفة الساعة وتكلفة المسافة */
  hourlyRate?: number;
  distanceRatePerKm?: number;
  /** احتياج الطاقم الأسبوعي لجدولة 7 أيام (اختياري) */
  weeklyNeed?: number[];
  /** الحد الأقصى المسموح للطاقم الأسبوعي (اختياري) */
  maxStaff?: number | null;
}

function isFiniteNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

/**
 * CHK-SCH-01: الطلب اليومي وزمن الوردية وزمن الدورة القياسي موجبة
 * Ensures demand > 0, shiftDuration > 0, and idealCycleTime > 0.
 *
 * @param demand الطلب اليومي المستهدف (units/shift)
 * @param shiftDuration وقت الوردية المتاح (min)
 * @param idealCycleTime زمن الدورة القياسي للوحدة (min/unit)
 */
export function checkChkSch01PositiveCoreInputs(
  demand: number,
  shiftDuration: number,
  idealCycleTime: number
): SchedulingChkResult {
  const validNums =
    isFiniteNumber(demand) &&
    isFiniteNumber(shiftDuration) &&
    isFiniteNumber(idealCycleTime);

  const isValid =
    validNums &&
    new Decimal(demand).gt(0) &&
    new Decimal(shiftDuration).gt(0) &&
    new Decimal(shiftDuration).lte(1440) &&
    new Decimal(idealCycleTime).gt(0);

  const measured = validNums
    ? `D=${demand}, T_shift=${shiftDuration}m, t_ideal=${idealCycleTime}m`
    : 'NaN';

  const exceedsDay = validNums && new Decimal(shiftDuration).gt(1440);

  return {
    code: 'CHK-SCH-01',
    name: 'إيجابية الطلب وزمن الوردية وزمن الدورة',
    nameEn: 'Positive Demand, Shift Duration & Ideal Cycle Time',
    isValid,
    type: 'Range',
    priority: 'Critical',
    message: isValid
      ? `اجتياز CHK-SCH-01: الطلب (${demand}) وزمن الوردية (${shiftDuration} د) وزمن الدورة القياسي (${idealCycleTime} د) قيم موجبة صالحة.`
      : exceedsDay
      ? `فشل CHK-SCH-01: مدة الوردية (${shiftDuration} د) تتجاوز الحد الفيزيائي لليوم الواحد (1440 دقيقة).`
      : `فشل CHK-SCH-01: يجب أن يكون الطلب وزمن الوردية وزمن الدورة القياسي قيماً موجبة أكبر من الصفر (${measured}).`,
    messageEn: isValid
      ? `CHK-SCH-01 Passed: Demand (${demand}), shift duration (${shiftDuration} min), and ideal cycle time (${idealCycleTime} min) are strictly positive.`
      : exceedsDay
      ? `CHK-SCH-01 Failed: Shift duration (${shiftDuration} min) exceeds physical 24-hour day limit (1440 min).`
      : `CHK-SCH-01 Failed: Demand, shift duration, and ideal cycle time must be strictly greater than zero (${measured}).`,
    action: isValid
      ? null
      : 'أدخل قيماً رقمية أكبر من الصفر للطلب اليومي ومدة الوردية وزمن الدورة القياسي.',
    actionEn: isValid
      ? null
      : 'Enter strictly positive values (> 0) for daily demand, shift duration, and ideal cycle time.',
    measuredAr: measured,
    measuredEn: measured,
    details: { demand, shiftDuration, idealCycleTime },
  };
}

/**
 * CHK-SCH-02: قيد السعة الزمنية (مجموع التشغيل والتجهيز والأعطال لا يتجاوز وقت الوردية)
 * Verifies SetupTime + (CycleTime * Demand) <= ShiftDuration and SetupTime + Downtime < ShiftDuration.
 *
 * @param params معلمات أزمنة الوردية والتشغيل والتجهيز
 */
export function checkChkSch02ShiftCapacity(params: {
  shiftDuration: number;
  setupTime: number;
  downtime?: number;
  cycleTime?: number;
  demand?: number;
  runTime?: number;
}): SchedulingChkResult {
  const { shiftDuration, setupTime, downtime = 0, cycleTime, demand, runTime } = params;

  const baseValid =
    isFiniteNumber(shiftDuration) &&
    new Decimal(shiftDuration).gt(0) &&
    isFiniteNumber(setupTime) &&
    new Decimal(setupTime).gte(0) &&
    isFiniteNumber(downtime) &&
    new Decimal(downtime).gte(0);

  if (!baseValid) {
    return {
      code: 'CHK-SCH-02',
      name: 'توازن زمن التشغيل والتجهيز مع مدة الوردية',
      nameEn: 'Shift Capacity & Time Budget Constraint',
      isValid: false,
      type: 'Mathematical',
      priority: 'Critical',
      message: 'فشل CHK-SCH-02: معطيات زمن الوردية أو التجهيز أو التوقف غير صالحة أو سالبة.',
      messageEn: 'CHK-SCH-02 Failed: Shift duration, setup time, or downtime contains invalid or negative values.',
      action: 'تأكد من أن زمن الوردية > 0 وأن أزمنة التجهيز والأعطال ≥ 0.',
      actionEn: 'Ensure shift duration > 0 and setup/downtime values are ≥ 0.',
      measuredAr: 'مدخلات زمنية غير صالحة',
      measuredEn: 'Invalid time inputs',
    };
  }

  const shiftDec = new Decimal(shiftDuration);
  const setupDec = new Decimal(setupTime);
  const downDec = new Decimal(downtime);

  // التحقق من توفر وقت متبقٍ للتشغيل الفعلي: Setup + Downtime < ShiftDuration
  const stoppageDec = setupDec.plus(downDec);
  const remainingForRun = shiftDec.minus(stoppageDec);

  let requiredRunDec: Decimal;
  if (isFiniteNumber(runTime)) {
    requiredRunDec = new Decimal(runTime);
  } else if (isFiniteNumber(cycleTime) && isFiniteNumber(demand)) {
    requiredRunDec = new Decimal(cycleTime).times(demand);
  } else {
    requiredRunDec = new Decimal(0);
  }

  const totalConsumedDec = setupDec.plus(downDec).plus(requiredRunDec);
  const withinBudget =
    remainingForRun.gt(0) && totalConsumedDec.lte(shiftDec.plus(new Decimal('1e-6')));

  const usedFormatted = totalConsumedDec.toDecimalPlaces(2).toNumber();
  const shiftFormatted = shiftDec.toDecimalPlaces(2).toNumber();

  return {
    code: 'CHK-SCH-02',
    name: 'توازن زمن التشغيل والتجهيز مع مدة الوردية',
    nameEn: 'Shift Capacity & Time Budget Constraint',
    isValid: withinBudget,
    type: 'Mathematical',
    priority: 'Critical',
    message: withinBudget
      ? `اجتياز CHK-SCH-02: إجمالي الزمن المطلوب (${usedFormatted} د) متوافق مع زمن الوردية المتاح (${shiftFormatted} د).`
      : remainingForRun.lte(0)
      ? `فشل CHK-SCH-02: مجموع التجهيز والأعطال (${stoppageDec.toFixed(1)} د) يستهلك أو يتجاوز كامل الوردية (${shiftFormatted} د).`
      : `فشل CHK-SCH-02: مجموع زمن التشغيل والتجهيز والأعطال (${usedFormatted} د) يتجاوز زمن الوردية (${shiftFormatted} د).`,
    messageEn: withinBudget
      ? `CHK-SCH-02 Passed: Total required time (${usedFormatted} min) fits within shift duration (${shiftFormatted} min).`
      : remainingForRun.lte(0)
      ? `CHK-SCH-02 Failed: Setup + downtime (${stoppageDec.toFixed(1)} min) exhausts shift duration (${shiftFormatted} min).`
      : `CHK-SCH-02 Failed: Required run + setup + downtime (${usedFormatted} min) exceeds shift duration (${shiftFormatted} min).`,
    action: withinBudget
      ? null
      : 'قلّل كمية الدفعة أو زمن التجهيز (SMED) أو أضف وردية/ساعات عمل إضافية لتغطية العجز الزمني.',
    actionEn: withinBudget
      ? null
      : 'Reduce demand batch, cut setup time (SMED), or add overtime/extra shift capacity.',
    measuredAr: `${usedFormatted} / ${shiftFormatted} د`,
    measuredEn: `${usedFormatted} / ${shiftFormatted} min`,
    details: {
      totalConsumedMin: usedFormatted,
      shiftDurationMin: shiftFormatted,
      remainingRunMin: remainingForRun.toDecimalPlaces(2).toNumber(),
    },
  };
}

/**
 * CHK-SCH-03: نطاق مكونات OEE وتناسق وحدات الجودة (0 <= A, P, Q <= 1 و 0 <= Defective <= Total)
 * Validates OEE component bounds [0, 1] and defective units consistency using Decimal.js.
 */
export function checkChkSch03OeeAndQualityBounds(params: {
  totalProduced?: number;
  defectiveUnits?: number;
  availability?: number;
  performance?: number;
  qualityRate?: number;
}): SchedulingChkResult {
  const {
    totalProduced,
    defectiveUnits = 0,
    availability,
    performance,
    qualityRate,
  } = params;

  const prodOk =
    totalProduced === undefined ||
    (isFiniteNumber(totalProduced) && new Decimal(totalProduced).gte(0));
  const defOk =
    isFiniteNumber(defectiveUnits) &&
    new Decimal(defectiveUnits).gte(0) &&
    (totalProduced === undefined ||
      (isFiniteNumber(totalProduced) &&
        new Decimal(defectiveUnits).lte(totalProduced)));

  const components: Array<{ label: string; value: number | undefined; maxAllowed: number }> = [
    { label: 'Availability (A)', value: availability, maxAllowed: 1 },
    { label: 'Performance (P)', value: performance, maxAllowed: 1 },
    { label: 'Quality (Q)', value: qualityRate, maxAllowed: 1 },
  ];

  const badComponents = components.filter((c) => {
    if (c.value === undefined) return false;
    if (!isFiniteNumber(c.value)) return true;
    const dec = new Decimal(c.value);
    return dec.lt(0) || dec.gt(c.maxAllowed);
  });

  const isValid = prodOk && defOk && badComponents.length === 0;

  return {
    code: 'CHK-SCH-03',
    name: 'نطاق مكونات OEE وسلامة بيانات الجودة',
    nameEn: 'OEE Component Bounds [0, 1] & Quality Consistency',
    isValid,
    type: 'Range',
    priority: 'Critical',
    message: isValid
      ? 'اجتياز CHK-SCH-03: جميع مكونات OEE ضمن [0, 1] وعدد المعيبة ≤ إجمالي الإنتاج.'
      : !defOk
      ? `فشل CHK-SCH-03: عدد الوحدات المعيبة (${defectiveUnits}) سالب أو يتجاوز إجمالي الإنتاج (${totalProduced}).`
      : `فشل CHK-SCH-03: قيم OEE خارج النطاق المنطقي [0, 1] في (${badComponents.map((b) => b.label).join(', ') || 'الإنتاج'}).`,
    messageEn: isValid
      ? 'CHK-SCH-03 Passed: All OEE components lie within [0, 1] and defective units ≤ total produced.'
      : !defOk
      ? `CHK-SCH-03 Failed: Defective units (${defectiveUnits}) is negative or exceeds total produced (${totalProduced}).`
      : `CHK-SCH-03 Failed: Out-of-bounds OEE component detected in (${badComponents.map((b) => b.label).join(', ') || 'output'}).`,
    action: isValid
      ? null
      : 'تحقق من قيم التوفر والأداء والجودة لتكون ضمن [0, 1]، وتأكد أن عدد المعيبة لا يتجاوز الإنتاج الكلي.',
    actionEn: isValid
      ? null
      : 'Ensure Availability, Performance, and Quality lie within [0, 1] and defective units ≤ total produced.',
    measuredAr: isValid ? 'OEE ∈ [0, 1]' : 'انتهاك نطاق الجودة/OEE',
    measuredEn: isValid ? 'OEE ∈ [0, 1]' : 'OEE/Quality Bound Violation',
    details: {
      totalProduced,
      defectiveUnits,
      badComponents: badComponents.map((b) => b.label),
    },
  };
}

/**
 * CHK-SCH-04: فحص معدل الاستخدام (Utilization Rate <= 100%)
 * Computes load utilization using Decimal.js and emits a Warning if > 100%.
 */
export function checkChkSch04UtilizationRate(params: {
  shiftDuration: number;
  setupTime: number;
  idealCycleTime: number;
  demand: number;
  utilizationOverride?: number;
  totalProduced?: number;
  defectiveUnits?: number;
}): SchedulingChkResult {
  const {
    shiftDuration,
    setupTime,
    idealCycleTime,
    demand,
    utilizationOverride,
    totalProduced,
    defectiveUnits = 0,
  } = params;

  let utilDec: Decimal | null = null;
  if (isFiniteNumber(utilizationOverride)) {
    utilDec = new Decimal(utilizationOverride);
  } else if (
    isFiniteNumber(shiftDuration) &&
    shiftDuration > 0 &&
    isFiniteNumber(setupTime) &&
    isFiniteNumber(idealCycleTime) &&
    isFiniteNumber(demand)
  ) {
    // U = ((D * t_ideal + T_setup) / T_shift) * 100
    utilDec = new Decimal(demand)
      .times(idealCycleTime)
      .plus(setupTime)
      .div(shiftDuration)
      .times(100);
  }

  const goodOutput =
    isFiniteNumber(totalProduced) && isFiniteNumber(defectiveUnits)
      ? new Decimal(totalProduced).minus(defectiveUnits).toNumber()
      : null;
  const hasDemandShortfall =
    goodOutput !== null && isFiniteNumber(demand) && goodOutput < demand;

  const isFiniteUtil = utilDec !== null;
  const utilWithinCap =
    isFiniteUtil &&
    utilDec!.gte(0) &&
    utilDec!.lte(new Decimal('100.0001'));
  const isValid = utilWithinCap && !hasDemandShortfall;
  const pctStr = utilDec ? utilDec.toDecimalPlaces(2).toFixed(2) : 'NaN';

  return {
    code: 'CHK-SCH-04',
    name: 'معدل استخدام السعة الإنتاجية وتغطية الطلب (U ≤ 100%)',
    nameEn: 'Capacity Utilization & Demand Coverage (U ≤ 100%)',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: !isFiniteUtil
      ? 'تحذير CHK-SCH-04: تعذّر حساب معدل الاستخدام لنقص معلمات الحمل.'
      : !utilWithinCap
      ? `تحذير CHK-SCH-04: معدل الاستخدام المخطط = ${pctStr}% يتجاوز 100%؛ يوجد اختناق أو عجز سعة.`
      : hasDemandShortfall
      ? `تحذير CHK-SCH-04: رغم بقاء الاستخدام (${pctStr}% ≤ 100%)، الإنتاج السليم (${goodOutput}) أقل من الطلب (${demand}) بسبب التالف أو التوقفات.`
      : `اجتياز CHK-SCH-04: معدل الاستخدام المخطط = ${pctStr}% ضمن حد السعة وتغطية الطلب محققة.`,
    messageEn: !isFiniteUtil
      ? 'CHK-SCH-04 Warning: Cannot compute utilization due to incomplete load inputs.'
      : !utilWithinCap
      ? `CHK-SCH-04 Warning: Planned capacity utilization (${pctStr}%) exceeds 100%, indicating an overload bottleneck.`
      : hasDemandShortfall
      ? `CHK-SCH-04 Warning: Good output (${goodOutput}) falls short of daily demand (${demand}) despite ${pctStr}% planned utilization.`
      : `CHK-SCH-04 Passed: Planned capacity utilization is ${pctStr}% (≤ 100%) with demand covered.`,
    action: isValid
      ? null
      : 'أضف ساعات عمل إضافي، فعّل آلة موازية، أو خفض نسبة المعيبة لتلبية الطلب اليومي بالكامل.',
    actionEn: isValid
      ? null
      : 'Add overtime, allocate a parallel machine, or reduce scrap rate to meet full daily demand.',
    measuredAr: `U = ${pctStr}%${hasDemandShortfall ? ` · عجز ${demand - (goodOutput ?? 0)}` : ''}`,
    measuredEn: `U = ${pctStr}%${hasDemandShortfall ? ` · Shortfall ${demand - (goodOutput ?? 0)}` : ''}`,
    details: {
      utilizationPercent: utilDec ? utilDec.toDecimalPlaces(2).toNumber() : null,
      goodOutput,
      hasDemandShortfall,
    },
  };
}

/**
 * CHK-SCH-05: سقف نسبة زمن التجهيز (Setup Ratio <= 25%)
 * Flags high changeover overhead (> 25% of shift time) per SMED Lean benchmark.
 */
export function checkChkSch05SetupRatio(
  setupTime: number,
  shiftDuration: number,
  maxRatioPercent = 25
): SchedulingChkResult {
  const valid =
    isFiniteNumber(setupTime) &&
    isFiniteNumber(shiftDuration) &&
    setupTime >= 0 &&
    shiftDuration > 0;

  const ratioDec = valid
    ? new Decimal(setupTime).div(shiftDuration).times(100)
    : null;
  const isValid = valid && ratioDec !== null && ratioDec.lte(maxRatioPercent);
  const pctStr = ratioDec ? ratioDec.toDecimalPlaces(2).toFixed(2) : 'NaN';

  return {
    code: 'CHK-SCH-05',
    name: 'كفاءة نسبة زمن التجهيز (SMED ≤ 25%)',
    nameEn: 'Setup Time Overhead Ratio (SMED ≤ 25%)',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: !valid
      ? 'تحذير CHK-SCH-05: معطيات زمن التجهيز أو الوردية غير مكتملة.'
      : isValid
      ? `اجتياز CHK-SCH-05: نسبة زمن التجهيز تساوي ${pctStr}% من الوردية (ضمن حد ≤ ${maxRatioPercent}%).`
      : `تحذير CHK-SCH-05: زمن التجهيز يستهلك ${pctStr}% من الوردية (> ${maxRatioPercent}%) ويقلص السعة الفعالة.`,
    messageEn: !valid
      ? 'CHK-SCH-05 Warning: Setup time or shift duration values are invalid.'
      : isValid
      ? `CHK-SCH-05 Passed: Setup overhead is ${pctStr}% of shift time (≤ ${maxRatioPercent}%).`
      : `CHK-SCH-05 Warning: Setup time consumes ${pctStr}% of shift duration (> ${maxRatioPercent}%), eroding effective capacity.`,
    action: isValid
      ? null
      : 'طبّق تقنية التجهيز السريع (SMED) لتحويل الإعداد الداخلي إلى خارجي أو ادمج الدفعات المتماثلة.',
    actionEn: isValid
      ? null
      : 'Apply SMED to externalize setup steps or consolidate similar production batches.',
    measuredAr: `نسبة التجهيز = ${pctStr}%`,
    measuredEn: `Setup Ratio = ${pctStr}%`,
    details: { setupRatioPercent: ratioDec ? ratioDec.toDecimalPlaces(2).toNumber() : null },
  };
}

/**
 * CHK-SCH-06: اكتمال البيانات الرقمية وعدم وجود قيم سالبة أو NaN
 * Verifies Completeness and non-negativity of numeric fields.
 */
export function checkChkSch06DataCompleteness(
  inputData: Partial<SchedulingChkInputData>
): SchedulingChkResult {
  const requiredFields: Array<{ key: keyof SchedulingChkInputData; labelAr: string; labelEn: string }> = [
    { key: 'demand', labelAr: 'الطلب اليومي', labelEn: 'Daily Demand' },
    { key: 'shiftDuration', labelAr: 'مدة الوردية', labelEn: 'Shift Duration' },
    { key: 'idealCycleTime', labelAr: 'زمن الدورة القياسي', labelEn: 'Ideal Cycle Time' },
    { key: 'setupTime', labelAr: 'زمن التجهيز', labelEn: 'Setup Time' },
  ];

  const optionalNonNegative: Array<{ key: keyof SchedulingChkInputData; labelAr: string; labelEn: string }> = [
    { key: 'downtime', labelAr: 'زمن الأعطال', labelEn: 'Downtime' },
    { key: 'cycleTime', labelAr: 'زمن الدورة الفعلي', labelEn: 'Actual Cycle Time' },
    { key: 'runTime', labelAr: 'زمن التشغيل', labelEn: 'Run Time' },
    { key: 'totalProduced', labelAr: 'الإنتاج الكلي', labelEn: 'Total Produced' },
    { key: 'defectiveUnits', labelAr: 'الوحدات المعيبة', labelEn: 'Defective Units' },
    { key: 'hourlyRate', labelAr: 'تكلفة الساعة', labelEn: 'Hourly Rate' },
    { key: 'distanceRatePerKm', labelAr: 'تكلفة الكيلومتر', labelEn: 'Distance Rate' },
  ];

  const badFields: string[] = [];
  const badFieldsEn: string[] = [];

  for (const field of requiredFields) {
    const val = inputData[field.key];
    if (!isFiniteNumber(val) || new Decimal(val).lt(0)) {
      badFields.push(field.labelAr);
      badFieldsEn.push(field.labelEn);
    }
  }

  for (const field of optionalNonNegative) {
    const val = inputData[field.key];
    if (val !== undefined && (!isFiniteNumber(val) || new Decimal(val).lt(0))) {
      badFields.push(field.labelAr);
      badFieldsEn.push(field.labelEn);
    }
  }

  const isValid = badFields.length === 0;

  return {
    code: 'CHK-SCH-06',
    name: 'اكتمال المدخلات واللا سلبية (≥ 0)',
    nameEn: 'Numeric Completeness & Non-Negativity',
    isValid,
    type: 'Completeness',
    priority: 'Critical',
    message: isValid
      ? 'اجتياز CHK-SCH-06: جميع الحقول الأساسية والاختيارية مكتملة بأرقام محدودة غير سالبة.'
      : `فشل CHK-SCH-06: توجد قيم مفقودة أو غير رقمية أو سالبة في: (${badFields.join('، ')}).`,
    messageEn: isValid
      ? 'CHK-SCH-06 Passed: All required and optional numeric fields are finite and non-negative.'
      : `CHK-SCH-06 Failed: Missing, non-numeric, or negative value(s) detected in: (${badFieldsEn.join(', ')}).`,
    action: isValid
      ? null
      : 'املأ جميع الحقول المطلوبة بأرقام صالحة وأزل أي قيم سالبة أو غير رقمية.',
    actionEn: isValid
      ? null
      : 'Populate all required numeric fields with valid finite non-negative numbers.',
    measuredAr: isValid ? 'البيانات مكتملة' : `${badFields.length} حقول مخالفة`,
    measuredEn: isValid ? 'Complete' : `${badFields.length} invalid field(s)`,
    details: { invalidFields: badFieldsEn },
  };
}

/**
 * CHK-SCH-07: صلاحية معلمات النقل الداخلي (المسافات، السرعة، وسعة الحاويات)
 * Ensures internal transport distances > 0, MHE speed > 0, batchCapacity >= 1, trafficFactor >= 1.
 */
export function checkChkSch07TransportParameters(params: {
  routes?: TransportRouteChkInput[];
  mheSpeedMPerMin?: number;
  trafficFactor?: number;
}): SchedulingChkResult {
  const { routes = [], mheSpeedMPerMin = 60, trafficFactor = 1.0 } = params;

  if (routes.length === 0) {
    return {
      code: 'CHK-SCH-07',
      name: 'صلاحية مسارات النقل الداخلي والمسافات',
      nameEn: 'Internal Transport Distance & Speed Validity',
      isValid: true,
      type: 'Range',
      priority: 'Critical',
      message: 'اجتياز CHK-SCH-07: لم تُضف مسارات نقل داخلي مخصصة (وضع الجدولة الصرف).',
      messageEn: 'CHK-SCH-07 Passed: No internal transport routes specified (scheduling-only mode).',
      action: null,
      actionEn: null,
      measuredAr: '0 مسارات',
      measuredEn: '0 routes',
    };
  }

  const speedOk = isFiniteNumber(mheSpeedMPerMin) && new Decimal(mheSpeedMPerMin).gt(0);
  const trafficOk = isFiniteNumber(trafficFactor) && new Decimal(trafficFactor).gte(1);

  const invalidRoutes: string[] = [];
  routes.forEach((r, idx) => {
    const qOk = isFiniteNumber(r.quantity) && new Decimal(r.quantity).gt(0);
    const bOk = isFiniteNumber(r.batchCapacity) && new Decimal(r.batchCapacity).gte(1);
    const dOk = isFiniteNumber(r.distanceMeters) && new Decimal(r.distanceMeters).gt(0);
    const luOk =
      r.loadUnloadTimeMin === undefined ||
      (isFiniteNumber(r.loadUnloadTimeMin) && new Decimal(r.loadUnloadTimeMin).gte(0));

    if (!qOk || !bOk || !dOk || !luOk) {
      invalidRoutes.push(r.routeName || `#${idx + 1}`);
    }
  });

  const isValid = speedOk && trafficOk && invalidRoutes.length === 0;

  return {
    code: 'CHK-SCH-07',
    name: 'صلاحية مسارات النقل الداخلي والمسافات',
    nameEn: 'Internal Transport Distance & Speed Validity',
    isValid,
    type: 'Range',
    priority: 'Critical',
    message: isValid
      ? `اجتياز CHK-SCH-07: جميع مسارات النقل (${routes.length}) وسرعة وسيلة المناولة (${mheSpeedMPerMin} م/د) صالحة فيزيائياً.`
      : `فشل CHK-SCH-07: بيانات غير صالحة في النقل الداخلي (${
          !speedOk
            ? 'السرعة ≤ 0'
            : !trafficOk
            ? 'معامل الازدحام < 1.0'
            : `المسار: ${invalidRoutes.join('، ')}`
        }).`,
    messageEn: isValid
      ? `CHK-SCH-07 Passed: All ${routes.length} transport route(s) and MHE speed (${mheSpeedMPerMin} m/min) are physically valid.`
      : `CHK-SCH-07 Failed: Invalid internal transport parameter (${
          !speedOk
            ? 'speed ≤ 0'
            : !trafficOk
            ? 'trafficFactor < 1.0'
            : `route: ${invalidRoutes.join(', ')}`
        }).`,
    action: isValid
      ? null
      : 'أدخل مسافات موجبة (> 0)، وسعة حاوية ≥ 1، وسرعة نقل > 0، ومعامل ازدحام ≥ 1.0.',
    actionEn: isValid
      ? null
      : 'Provide positive route distances (> 0), batch capacity ≥ 1, MHE speed > 0, and traffic factor ≥ 1.0.',
    measuredAr: isValid ? `${routes.length} مسارات سليمة` : 'معامل نقل مرفوض',
    measuredEn: isValid ? `${routes.length} valid route(s)` : 'Invalid transport input',
    details: { routeCount: routes.length, invalidRoutes, mheSpeedMPerMin, trafficFactor },
  };
}

/**
 * CHK-SCH-08: فحص تشبع وإشغال معدات المناولة والنقل الداخلي (U_MHE <= 85%)
 * Evaluates total transport time against fleet capacity using Decimal.js.
 */
export function checkChkSch08MheUtilization(params: {
  routes?: TransportRouteChkInput[];
  shiftDuration: number;
  mheSpeedMPerMin?: number;
  trafficFactor?: number;
  mheCount?: number;
}): SchedulingChkResult {
  const {
    routes = [],
    shiftDuration,
    mheSpeedMPerMin = 60,
    trafficFactor = 1.0,
    mheCount = 1,
  } = params;

  if (routes.length === 0) {
    return {
      code: 'CHK-SCH-08',
      name: 'تشبع معدات النقل الداخلي (U_MHE ≤ 85%)',
      nameEn: 'MHE Fleet Congestion Guard (U_MHE ≤ 85%)',
      isValid: true,
      type: 'Logical',
      priority: 'Warning',
      message: 'اجتياز CHK-SCH-08: لا توجد أحمال نقل مسجلة لتقييم إشغال الأسطول.',
      messageEn: 'CHK-SCH-08 Passed: No internal transport routes active for fleet congestion check.',
      action: null,
      actionEn: null,
      measuredAr: 'U_MHE = 0.00%',
      measuredEn: 'U_MHE = 0.00%',
    };
  }

  const prerequisitesOk =
    isFiniteNumber(shiftDuration) &&
    shiftDuration > 0 &&
    isFiniteNumber(mheSpeedMPerMin) &&
    mheSpeedMPerMin > 0 &&
    isFiniteNumber(trafficFactor) &&
    trafficFactor >= 1 &&
    isFiniteNumber(mheCount) &&
    mheCount >= 1 &&
    routes.every(
      (r) =>
        isFiniteNumber(r.quantity) &&
        r.quantity > 0 &&
        isFiniteNumber(r.batchCapacity) &&
        r.batchCapacity >= 1 &&
        isFiniteNumber(r.distanceMeters) &&
        r.distanceMeters > 0
    );

  if (!prerequisitesOk) {
    return {
      code: 'CHK-SCH-08',
      name: 'تشبع معدات النقل الداخلي (U_MHE ≤ 85%)',
      nameEn: 'MHE Fleet Congestion Guard (U_MHE ≤ 85%)',
      isValid: false,
      type: 'Logical',
      priority: 'Warning',
      message: 'تحذير CHK-SCH-08: يتعذر حساب إشغال أسطول المناولة قبل تصحيح مدخلات المسارات.',
      messageEn: 'CHK-SCH-08 Warning: Cannot compute MHE utilization until route parameters are valid.',
      action: 'صحح أخطاء المسارات أو عدد الرافعات أولاً.',
      actionEn: 'Fix transport route parameters or MHE fleet count first.',
      measuredAr: 'غير محسوب',
      measuredEn: 'Pending',
    };
  }

  let rawTimeDec = new Decimal(0);
  for (const r of routes) {
    const trips = new Decimal(r.quantity).div(r.batchCapacity).ceil();
    const roundTripTravel = new Decimal(r.distanceMeters).times(2).div(mheSpeedMPerMin);
    const loadUnload = new Decimal(r.loadUnloadTimeMin ?? 0);
    const tripTime = roundTripTravel.plus(loadUnload);
    rawTimeDec = rawTimeDec.plus(trips.times(tripTime));
  }

  const grossTimeDec = rawTimeDec.times(trafficFactor);
  const fleetCapDec = new Decimal(shiftDuration).times(mheCount);
  const utilDec = grossTimeDec.div(fleetCapDec).times(100);
  const speedSafe = new Decimal(mheSpeedMPerMin).lte(200);
  const isValid = utilDec.lte(85) && speedSafe;
  const utilStr = utilDec.toDecimalPlaces(2).toFixed(2);

  return {
    code: 'CHK-SCH-08',
    name: 'تشبع معدات النقل الداخلي وسلامة السرعة (U_MHE ≤ 85%)',
    nameEn: 'MHE Fleet Congestion & Speed Safety Guard',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: !speedSafe
      ? `تحذير CHK-SCH-08: سرعة المناولة (${mheSpeedMPerMin} م/د) تتجاوز حد السلامة الصناعية داخل المصانع (200 م/د).`
      : isValid
      ? `اجتياز CHK-SCH-08: إشغال معدات المناولة يساوي ${utilStr}% (≤ 85%) وسرعة السير آمنة.`
      : `تحذير CHK-SCH-08: إشغال معدات المناولة بلغ ${utilStr}% (> 85%) مما يهدد باختناق التغذية بين المحطات.`,
    messageEn: !speedSafe
      ? `CHK-SCH-08 Warning: MHE indoor speed (${mheSpeedMPerMin} m/min) exceeds OSHA/ISO 3691 safety limit (200 m/min).`
      : isValid
      ? `CHK-SCH-08 Passed: MHE fleet utilization is ${utilStr}% (within 85% congestion ceiling).`
      : `CHK-SCH-08 Warning: MHE fleet utilization reached ${utilStr}% (> 85%), risking starvation/blocking delays.`,
    action: isValid
      ? null
      : !speedSafe
      ? 'اخفض سرعة وسيلة النقل داخل الممرات إلى ≤ 200 م/د أو خصص مسار AGV معزول.'
      : 'أضف معدة مناولة إضافية، زد سعة الحاوية (Batch Capacity)، أو قلل المسافات بإعادة ترتيب المحطات.',
    actionEn: isValid
      ? null
      : !speedSafe
      ? 'Reduce indoor MHE speed to ≤ 200 m/min or isolate an AGV corridor.'
      : 'Add another handling vehicle, increase container capacity, or shorten inter-station layout distances.',
    measuredAr: `U_MHE = ${utilStr}%`,
    measuredEn: `U_MHE = ${utilStr}%`,
    details: {
      totalTransportTimeMin: grossTimeDec.toDecimalPlaces(2).toNumber(),
      mheUtilizationPercent: utilDec.toDecimalPlaces(2).toNumber(),
      speedSafe,
    },
  };
}

/**
 * CHK-SCH-09: كشف التباس وحدات الزمن (ساعات مقابل دقائق) وسقف الإجهاد (60 <= T_shift <= 720)
 * Detects probable hour-vs-minute entry mistakes (< 60 min) and ergonomic fatigue limits (> 12 hr).
 */
export function checkChkSch09ShiftUnitAndFatigue(
  shiftDuration: number
): SchedulingChkResult {
  const validNum = isFiniteNumber(shiftDuration) && shiftDuration > 0;
  const suspectedHours = validNum && new Decimal(shiftDuration).lt(60);
  const excessiveShift = validNum && new Decimal(shiftDuration).gt(720);
  const isValid = validNum && !suspectedHours && !excessiveShift;

  return {
    code: 'CHK-SCH-09',
    name: 'اتساق وحدة زمن الوردية وسقف الإجهاد (60–720 د)',
    nameEn: 'Shift Unit Confusion & Fatigue Ceiling Guard',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: !validNum
      ? 'تحذير CHK-SCH-09: قيمة مدة الوردية غير صالحة.'
      : suspectedHours
      ? `تحذير CHK-SCH-09: مدة الوردية (${shiftDuration} د) قصيرة جداً — هل أدخلتها بالساعات (مثل 8 ساعات) بدلاً من الدقائق (480 د)؟`
      : excessiveShift
      ? `تحذير CHK-SCH-09: مدة الوردية (${shiftDuration} د) تتجاوز 12 ساعة (720 د) ما يرفع مخاطر الإجهاد والأخطاء.`
      : `اجتياز CHK-SCH-09: مدة الوردية (${shiftDuration} د) تقع ضمن النطاق الصناعي المعياري (60–720 دقيقة).`,
    messageEn: !validNum
      ? 'CHK-SCH-09 Warning: Invalid shift duration value.'
      : suspectedHours
      ? `CHK-SCH-09 Warning: Shift duration (${shiftDuration} min) looks unusually short — check if hours were entered instead of minutes.`
      : excessiveShift
      ? `CHK-SCH-09 Warning: Shift duration (${shiftDuration} min) exceeds 12-hour (720 min) ergonomic fatigue threshold.`
      : `CHK-SCH-09 Passed: Shift duration (${shiftDuration} min) aligns with standard industrial shift bounds.`,
    action: isValid
      ? null
      : suspectedHours
      ? 'اضرب الساعات × 60 لتحويل مدة الوردية إلى دقائق (مثلاً 8 ساعات = 480 دقيقة).'
      : 'قسّم العمل على ورديتين لتجنب تجاوز 12 ساعة تشغيل متواصلة.',
    actionEn: isValid
      ? null
      : suspectedHours
      ? 'Multiply hours by 60 to normalize shift duration into minutes (e.g., 8 hr = 480 min).'
      : 'Split workload across multiple shifts to avoid exceeding 12 continuous hours.',
    measuredAr: validNum ? `${shiftDuration} د` : 'غير صالح',
    measuredEn: validNum ? `${shiftDuration} min` : 'Invalid',
  };
}

/**
 * CHK-SCH-10: واقعية معامل الأداء (Performance <= 105%) ضد تضخم زمن الدورة القياسي
 * Flags computed Performance > 105% caused by stale or inflated idealCycleTime time studies.
 */
export function checkChkSch10PerformanceRealism(params: {
  shiftDuration: number;
  setupTime: number;
  downtime?: number;
  idealCycleTime: number;
  totalProduced?: number;
  runTime?: number;
  performanceOverride?: number;
}): SchedulingChkResult {
  const {
    shiftDuration,
    setupTime,
    downtime = 0,
    idealCycleTime,
    totalProduced,
    runTime,
    performanceOverride,
  } = params;

  let perfDec: Decimal | null = null;
  if (isFiniteNumber(performanceOverride)) {
    perfDec = new Decimal(performanceOverride);
  } else if (
    isFiniteNumber(totalProduced) &&
    isFiniteNumber(idealCycleTime) &&
    totalProduced > 0 &&
    idealCycleTime > 0
  ) {
    const netRun = isFiniteNumber(runTime)
      ? runTime
      : isFiniteNumber(shiftDuration) && isFiniteNumber(setupTime) && isFiniteNumber(downtime)
      ? new Decimal(shiftDuration).minus(setupTime).minus(downtime).toNumber()
      : 0;
    if (netRun > 0) {
      perfDec = new Decimal(idealCycleTime).times(totalProduced).div(netRun);
    }
  }

  if (perfDec === null) {
    return {
      code: 'CHK-SCH-10',
      name: 'واقعية سرعة الأداء القياسي (P ≤ 105%)',
      nameEn: 'OEE Performance Standard Realism (P ≤ 105%)',
      isValid: true,
      type: 'Mathematical',
      priority: 'Warning',
      message: 'اجتياز CHK-SCH-10: في وضع التخطيط المسبق بدون إنتاج فعلي مسجل.',
      messageEn: 'CHK-SCH-10 Passed: Planning mode active with no actual output run logged.',
      action: null,
      actionEn: null,
      measuredAr: 'وضع التخطيط',
      measuredEn: 'Planning mode',
    };
  }

  const isValid = perfDec.lte(new Decimal('1.05'));
  const pctStr = perfDec.times(100).toDecimalPlaces(2).toFixed(2);

  return {
    code: 'CHK-SCH-10',
    name: 'واقعية سرعة الأداء القياسي (P ≤ 105%)',
    nameEn: 'OEE Performance Standard Realism (P ≤ 105%)',
    isValid,
    type: 'Mathematical',
    priority: 'Warning',
    message: isValid
      ? `اجتياز CHK-SCH-10: معامل الأداء (${pctStr}%) واقعي ومتوافق مع دراسة الزمن المعتمدة.`
      : `تحذير CHK-SCH-10: معامل الأداء (${pctStr}%) يتجاوز 105%؛ زمن الدورة القياسي قديم أو مضخّم.`,
    messageEn: isValid
      ? `CHK-SCH-10 Passed: Performance ratio (${pctStr}%) is consistent with engineered standard cycle time.`
      : `CHK-SCH-10 Warning: Computed performance (${pctStr}%) exceeds 105%, indicating an outdated ideal cycle time.`,
    action: isValid
      ? null
      : 'حدّث دراسة الوقت (Time Study) ليعكس t_ideal السرعة التصميمية الفعلية للآلة.',
    actionEn: isValid
      ? null
      : 'Update the Time Study benchmark so idealCycleTime reflects actual rated machine speed.',
    measuredAr: `P = ${pctStr}%`,
    measuredEn: `P = ${pctStr}%`,
  };
}

/**
 * CHK-SCH-11: تكامل الموارد والوحدات المنفصلة (أعداد صحيحة للرافعات والحاويات والإنتاج والتالف)
 * Enforces integer counts for discrete physical units and equipment (Critical).
 */
export function checkChkSch11DiscreteIntegrality(
  inputData: Partial<SchedulingChkInputData>
): SchedulingChkResult {
  const nonIntegersAr: string[] = [];
  const nonIntegersEn: string[] = [];

  const checkInt = (val: number | undefined, ar: string, en: string) => {
    if (val !== undefined && isFiniteNumber(val) && !Number.isInteger(val)) {
      nonIntegersAr.push(ar);
      nonIntegersEn.push(en);
    }
  };

  checkInt(inputData.totalProduced, 'إجمالي الإنتاج', 'totalProduced');
  checkInt(inputData.defectiveUnits, 'الوحدات المعيبة', 'defectiveUnits');
  checkInt(inputData.mheCount, 'عدد معدات المناولة', 'mheCount');
  inputData.transportRoutes?.forEach((r, idx) => {
    if (isFiniteNumber(r.batchCapacity) && !Number.isInteger(r.batchCapacity)) {
      nonIntegersAr.push(`سعة الحاوية (${r.routeName || `#${idx + 1}`})`);
      nonIntegersEn.push(`batchCapacity (${r.routeName || `#${idx + 1}`})`);
    }
  });

  if (inputData.maxStaff !== undefined && inputData.maxStaff !== null) {
    checkInt(inputData.maxStaff, 'الحد الأقصى للطاقم', 'maxStaff');
  }

  const isValid = nonIntegersAr.length === 0;

  return {
    code: 'CHK-SCH-11',
    name: 'تكامل الأعداد الصحيحة للمعدات والوحدات المنفصلة',
    nameEn: 'Discrete Resource & Unit Integer Integrity',
    isValid,
    type: 'Range',
    priority: 'Critical',
    message: isValid
      ? 'اجتياز CHK-SCH-11: جميع أعداد المعدات والحاويات والوحدات المعيبة قيم صحيحة.'
      : `فشل CHK-SCH-11: لا يمكن تجزئة الكسور في الموارد المنفصلة (${nonIntegersAr.join('، ')}).`,
    messageEn: isValid
      ? 'CHK-SCH-11 Passed: All equipment counts, container capacities, and reject counts are valid integers.'
      : `CHK-SCH-11 Failed: Fractional values are invalid for discrete resources (${nonIntegersEn.join(', ')}).`,
    action: isValid
      ? null
      : 'أدخل أعداداً صحيحة كاملة لعدد الرافعات والوحدات المنتجة وسعة الحاويات والطاقم.',
    actionEn: isValid
      ? null
      : 'Provide whole integer numbers for MHE fleet count, unit counts, batch capacity, and staff cap.',
    measuredAr: isValid ? 'قيم صحيحة سليمة' : `${nonIntegersAr.length} قيم كسرية`,
    measuredEn: isValid ? 'Valid Integers' : `${nonIntegersEn.length} fractional`,
    details: { nonIntegers: nonIntegersEn },
  };
}

/**
 * CHK-SCH-12: جدوى جدول الورديات الأسبوعي والحد الأدنى للطاقم (ceil(ΣNeed/5) <= MaxStaff)
 * Verifies 7-day shift roster staffing feasibility prior to running ILP optimization.
 */
export function checkChkSch12RosterFeasibility(params: {
  weeklyNeed?: number[];
  maxStaff?: number | null;
}): SchedulingChkResult {
  const { weeklyNeed, maxStaff } = params;

  if (!weeklyNeed || weeklyNeed.length === 0) {
    return {
      code: 'CHK-SCH-12',
      name: 'جدوى تغطية الطاقم الأسبوعي والحد الأدنى للورديات',
      nameEn: '7-Day Shift Roster Feasibility & Lower Bound',
      isValid: true,
      type: 'Mathematical',
      priority: 'Critical',
      message: 'اجتياز CHK-SCH-12: لم يُفعّل جدول القوى العاملة الأسبوعي (وضع تحليل الورشة الفردي).',
      messageEn: 'CHK-SCH-12 Passed: 7-day workforce roster not supplied (single-cell mode).',
      action: null,
      actionEn: null,
      measuredAr: 'غير مفعل',
      measuredEn: 'N/A',
    };
  }

  const validNeeds =
    weeklyNeed.length === 7 &&
    weeklyNeed.every((n) => isFiniteNumber(n) && n >= 0 && Number.isInteger(n));

  if (!validNeeds) {
    return {
      code: 'CHK-SCH-12',
      name: 'جدوى تغطية الطاقم الأسبوعي والحد الأدنى للورديات',
      nameEn: '7-Day Shift Roster Feasibility & Lower Bound',
      isValid: false,
      type: 'Completeness',
      priority: 'Critical',
      message: 'فشل CHK-SCH-12: مصفوفة احتياج العمالة يجب أن تحوي 7 أعداد صحيحة غير سالبة (الإثنين–الأحد).',
      messageEn: 'CHK-SCH-12 Failed: Weekly staff need must contain 7 non-negative integer values (Mon–Sun).',
      action: 'أدخل احتياجاً صحيحاً غير سالب لكل يوم من أيام الأسبوع السبعة.',
      actionEn: 'Enter 7 non-negative integer daily staff requirements.',
      measuredAr: 'مصفوفة غير مكتملة',
      measuredEn: 'Invalid 7-day array',
    };
  }

  const sumNeed = weeklyNeed.reduce((acc, v) => acc + v, 0);
  const lowerBound = Math.ceil(sumNeed / 5);
  const maxDayNeed = Math.max(...weeklyNeed);
  const capOk =
    maxStaff === undefined ||
    maxStaff === null ||
    (isFiniteNumber(maxStaff) && maxStaff >= lowerBound && maxStaff >= maxDayNeed);

  return {
    code: 'CHK-SCH-12',
    name: 'جدوى تغطية الطاقم الأسبوعي والحد الأدنى للورديات',
    nameEn: '7-Day Shift Roster Feasibility & Lower Bound',
    isValid: capOk,
    type: 'Mathematical',
    priority: 'Critical',
    message: capOk
      ? `اجتياز CHK-SCH-12: الحد الأدنى النظري المطلوب هو ${lowerBound} موظف متوافق مع سقف الطاقم.`
      : `فشل CHK-SCH-12: سقف الطاقم المحدد (${maxStaff}) أقل من الحد الأدنى الممكن رياضياً (${Math.max(lowerBound, maxDayNeed)} موظف).`,
    messageEn: capOk
      ? `CHK-SCH-12 Passed: Theoretical staff lower bound (${lowerBound}) is feasible within staffing ceiling.`
      : `CHK-SCH-12 Failed: Staff cap (${maxStaff}) is below the mathematical feasibility minimum (${Math.max(lowerBound, maxDayNeed)} staff).`,
    action: capOk
      ? null
      : `ارفع سقف الطاقم إلى ≥ ${Math.max(lowerBound, maxDayNeed)} أو خفض الاحتياج اليومي في أيام الذروة.`,
    actionEn: capOk
      ? null
      : `Raise maxStaff cap to at least ${Math.max(lowerBound, maxDayNeed)} or level peak daily demand.`,
    measuredAr: `الحد الأدنى = ${lowerBound} موظف`,
    measuredEn: `Lower Bound = ${lowerBound}`,
    details: { sumNeed, lowerBound, maxDayNeed, maxStaff },
  };
}

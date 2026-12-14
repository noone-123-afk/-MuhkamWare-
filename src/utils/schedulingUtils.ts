/**
 * MuhkamWare — Production, Shift Scheduling & Internal Transport Utilities
 * الدوال المساعدة لأداة تخطيط وجدولة الورشيات والنقل الداخلي
 *
 * - تحويل وحدات الزمن (دقائق ↔ ساعات ↔ أيام عمل) بدقة Decimal.js
 * - تنسيق الأرقام الهندسية والنسب المئوية والعملات
 * - توحيد وتنظيف بيانات الإدخال قبل تمريرها لطبقة CHK والمحرك
 */

import Decimal from 'decimal.js';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export type SchedulingTimeUnit = 'min' | 'hr' | 'day';

export interface SchedulingRawInput {
  shiftDuration: number | string;
  timeUnit?: SchedulingTimeUnit;
  hoursPerWorkday?: number;
  demand: number | string;
  idealCycleTime?: number | string;
  cycleTime?: number | string;
  setupTime?: number | string;
  downtime?: number | string;
  totalProduced?: number | string;
  idealOutputInAvailableTime?: number | string;
  defectiveUnits?: number | string;
  transportDistance?: number | string;
  transportQuantity?: number | string;
  costPerUnitDistance?: number | string;
  mheSpeedMPerMin?: number | string;
  batchCapacity?: number | string;
  loadUnloadTimeMin?: number | string;
  trafficFactor?: number | string;
  currency?: string;
}

/**
 * تحويل قيمة زمنية بين الدقائق والساعات وأيام العمل بدقة Decimal.js.
 * Converts a time value across minutes, hours, and workdays using Decimal.js.
 *
 * @param value القيمة الزمنية المراد تحويلها
 * @param fromUnit وحدة المصدر ('min' | 'hr' | 'day')
 * @param toUnit وحدة الهدف ('min' | 'hr' | 'day')
 * @param hoursPerWorkday عدد ساعات يوم العمل القياسي (افتراضي 8 ساعات)
 * @returns القيمة المحولة بوحدة الهدف
 * @throws {Error} إذا كانت القيمة غير صالحة أو سالبة أو ساعات اليوم <= 0
 */
export function convertSchedulingTime(
  value: number,
  fromUnit: SchedulingTimeUnit,
  toUnit: SchedulingTimeUnit,
  hoursPerWorkday = 8
): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid non-negative time value: ${value}`);
  }
  if (!Number.isFinite(hoursPerWorkday) || hoursPerWorkday <= 0) {
    throw new Error(`hoursPerWorkday must be strictly positive: ${hoursPerWorkday}`);
  }
  if (fromUnit === toUnit) {
    return new Decimal(value).toDecimalPlaces(6).toNumber();
  }

  const minPerDay = new Decimal(hoursPerWorkday).times(60);
  const valDec = new Decimal(value);

  let minutesDec: Decimal;
  if (fromUnit === 'min') {
    minutesDec = valDec;
  } else if (fromUnit === 'hr') {
    minutesDec = valDec.times(60);
  } else {
    minutesDec = valDec.times(minPerDay);
  }

  if (toUnit === 'min') return minutesDec.toDecimalPlaces(6).toNumber();
  if (toUnit === 'hr') return minutesDec.div(60).toDecimalPlaces(6).toNumber();
  return minutesDec.div(minPerDay).toDecimalPlaces(6).toNumber();
}

/**
 * تحويل الدقائق إلى ساعات. / Converts minutes to hours.
 */
export function minutesToHours(minutes: number): number {
  return convertSchedulingTime(minutes, 'min', 'hr');
}

/**
 * تحويل الساعات إلى دقائق. / Converts hours to minutes.
 */
export function hoursToMinutes(hours: number): number {
  return convertSchedulingTime(hours, 'hr', 'min');
}

/**
 * تحويل الدقائق إلى أيام عمل قياسية. / Converts minutes to standard workdays.
 */
export function minutesToWorkdays(minutes: number, hoursPerWorkday = 8): number {
  return convertSchedulingTime(minutes, 'min', 'day', hoursPerWorkday);
}

/**
 * تحويل أيام العمل إلى دقائق. / Converts workdays to minutes.
 */
export function workdaysToMinutes(workdays: number, hoursPerWorkday = 8): number {
  return convertSchedulingTime(workdays, 'day', 'min', hoursPerWorkday);
}

/**
 * تقريب رقم عشري بدقة عالية باستخدام Decimal.js.
 * Rounds a finite numeric value accurately using Decimal.js.
 */
export function roundDecimal(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return Number.NaN;
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toNumber();
}

/**
 * تنسيق قيمة رقمية بسلسلة ثابتة المنازل العشرية (مثل 4 منازل للتحقق المرجعي).
 * Formats a number to fixed decimal places string without floating-point drift.
 */
export function formatFixedDecimal(value: number, decimals = 4): string {
  if (!Number.isFinite(value)) return 'NaN';
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toFixed(decimals);
}

/**
 * تنسيق الأرقام الهندسية بفواصل الآلاف للعرض المهني.
 * Formats numbers with thousand separators for engineering presentation.
 */
export function formatSchedulingNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toNumber();
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * تنسيق النسب المئوية (سواء كانت كسراً [0..1] أو نسبة [0..100]).
 * Formats percentages cleanly from either ratio [0..1] or percentage [0..100].
 */
export function formatSchedulingPercentage(
  value: number,
  isRatio = false,
  decimals = 2
): string {
  if (!Number.isFinite(value)) return '—';
  const pct = isRatio
    ? new Decimal(value).times(100)
    : new Decimal(value);
  return `${pct.toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toFixed(decimals)}%`;
}

/**
 * تنسيق المبالغ المالية مع رمز العملة.
 * Formats monetary amounts with unified currency symbol.
 */
export function formatSchedulingCurrency(
  amount: number,
  currency = 'USD',
  decimals = 2
): string {
  if (!Number.isFinite(amount)) return '—';
  const code = (currency || 'USD').trim().toUpperCase();
  return `${formatSchedulingNumber(amount, decimals)} ${code}`;
}

/**
 * تنظيف وتحويل قيمة نصية أو رقمية مدخلة إلى رقم محدود.
 * Parses string/number input into a finite number or fallback.
 */
export function sanitizeNumericInput(
  raw: number | string | null | undefined,
  fallback = Number.NaN
): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : fallback;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/,/g, '').trim();
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

/**
 * توحيد وتطبيع بيانات الجدولة القادمة من النماذج أو واجهات API إلى دقائق.
 * Normalizes raw scheduling payload fields and converts time duration units into minutes.
 */
export function normalizeSchedulingData(raw: SchedulingRawInput) {
  const unit: SchedulingTimeUnit = raw.timeUnit ?? 'min';
  const hoursPerDay = raw.hoursPerWorkday ?? 8;

  const rawShift = sanitizeNumericInput(raw.shiftDuration);
  const shiftDurationMin =
    Number.isFinite(rawShift) && rawShift >= 0
      ? convertSchedulingTime(rawShift, unit, 'min', hoursPerDay)
      : rawShift;

  const cycleTime = sanitizeNumericInput(raw.cycleTime);
  const idealCycleTime = sanitizeNumericInput(
    raw.idealCycleTime,
    Number.isFinite(cycleTime) ? cycleTime : Number.NaN
  );

  return {
    shiftDuration: shiftDurationMin,
    demand: sanitizeNumericInput(raw.demand),
    cycleTime: Number.isFinite(cycleTime) ? cycleTime : idealCycleTime,
    idealCycleTime,
    setupTime: sanitizeNumericInput(raw.setupTime, 0),
    downtime: sanitizeNumericInput(raw.downtime, 0),
    totalProduced:
      raw.totalProduced !== undefined
        ? sanitizeNumericInput(raw.totalProduced)
        : undefined,
    idealOutputInAvailableTime:
      raw.idealOutputInAvailableTime !== undefined
        ? sanitizeNumericInput(raw.idealOutputInAvailableTime)
        : undefined,
    defectiveUnits: sanitizeNumericInput(raw.defectiveUnits, 0),
    transportDistance:
      raw.transportDistance !== undefined
        ? sanitizeNumericInput(raw.transportDistance)
        : undefined,
    transportQuantity:
      raw.transportQuantity !== undefined
        ? sanitizeNumericInput(raw.transportQuantity)
        : undefined,
    costPerUnitDistance:
      raw.costPerUnitDistance !== undefined
        ? sanitizeNumericInput(raw.costPerUnitDistance)
        : undefined,
    mheSpeedMPerMin: sanitizeNumericInput(raw.mheSpeedMPerMin, 60),
    batchCapacity: sanitizeNumericInput(raw.batchCapacity, 25),
    loadUnloadTimeMin: sanitizeNumericInput(raw.loadUnloadTimeMin, 0),
    trafficFactor: sanitizeNumericInput(raw.trafficFactor, 1.0),
    currency: (raw.currency || 'USD').trim().toUpperCase(),
  };
}

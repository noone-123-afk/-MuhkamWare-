/**
 * MuhkamWare — Production, Shift Scheduling & Internal Transport Processing Engine
 * المحرك الحسابي المعزول لأداة تخطيط وجدولة الورشيات والنقل الداخلي
 *
 * - معزول تماماً عن واجهة المستخدم (UI-Independent Pure Math Core)
 * - يستخدم Decimal.js بدقة 20 خانة لتجنب أخطاء الفاصلة العائمة
 */

import Decimal from 'decimal.js';
import { formatFixedDecimal, roundDecimal } from './schedulingUtils';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export interface CycleTimeResult {
  demand: number;
  availableTimeMin: number;
  cycleTimeMinPerUnit: number;
  cycleTimeFixed4: string;
}

export interface UtilizationResult {
  actualOutput: number;
  maxCapacity: number;
  utilizationRatio: number;
  utilizationPercent: number;
  utilizationFixed4: string;
  slackCapacity: number;
  isOverloaded: boolean;
}

export interface OeeResult {
  availabilityRatio: number;
  performanceRatio: number;
  qualityRatio: number;
  oeeRatio: number;
  availabilityPercent: number;
  performancePercent: number;
  qualityPercent: number;
  oeePercent: number;
  oeePercentFixed4: string;
  oeeRatioFixed4: string;
}

export interface ShiftCapacityResult {
  shiftDurationMin: number;
  setupTimeMin: number;
  cycleTimeMinPerUnit: number;
  demand: number;
  netAvailableTimeMin: number;
  effectiveCapacityUnits: number;
  effectiveCapacityFixed4: string;
  wholeUnitsCapacity: number;
  requiredRunTimeMin: number;
  totalRequiredTimeMin: number;
  slackTimeMin: number;
  utilizationPercent: number;
  utilizationFixed4: string;
  shiftTimeUtilizationPercent: number;
  taktTimeMinPerUnit: number;
  taktTimeFixed4: string;
  isFeasible: boolean;
}

export interface InternalTransportResult {
  distancePerTrip: number;
  quantity: number;
  costPerUnitDistance: number;
  tripsCount: number;
  totalDistance: number;
  totalTransportTimeMin: number;
  totalTransportCost: number;
  totalCostFixed4: string;
  costPerUnit: number;
}

function assertPositiveFinite(value: number, nameAr: string, nameEn: string): Decimal {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new Error(
      `قيمة غير صالحة (${nameAr}): يجب أن يكون ${nameEn} رقماً محدوداً أكبر من الصفر.`
    );
  }
  return new Decimal(value);
}

function assertNonNegativeFinite(value: number, nameAr: string, nameEn: string): Decimal {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(
      `قيمة غير صالحة (${nameAr}): يجب أن يكون ${nameEn} رقماً محدوداً غير سالب (≥ 0).`
    );
  }
  return new Decimal(value);
}

/**
 * حساب زمن الدورة المطلوب (Takt / Required Cycle Time = AvailableTime / Demand).
 * Calculates required Cycle Time (minutes per unit) for a target production demand.
 *
 * @param demand الطلب المطلوب (units)
 * @param availableTime الوقت المتاح الصافي للإنتاج (min)
 * @returns كائن زمن الدورة المحسوب بدقة 4 منازل عشرية
 * @throws {Error} إذا كان الطلب أو الوقت المتاح <= 0 أو غير رقمي
 */
export function calculateCycleTime(
  demand: number,
  availableTime: number
): CycleTimeResult {
  const demandDec = assertPositiveFinite(demand, 'الطلب', 'demand');
  const availDec = assertPositiveFinite(availableTime, 'الوقت المتاح', 'availableTime');

  const ctDec = availDec.div(demandDec);
  const ctNum = roundDecimal(ctDec.toNumber(), 6);

  return {
    demand: demandDec.toNumber(),
    availableTimeMin: availDec.toNumber(),
    cycleTimeMinPerUnit: ctNum,
    cycleTimeFixed4: formatFixedDecimal(ctDec.toNumber(), 4),
  };
}

/**
 * حساب معدل استخدام السعة (Utilization Rate = (ActualOutput / MaxCapacity) * 100%).
 * Computes capacity utilization ratio and percentage using Decimal.js.
 *
 * @param actualOutput الإنتاج الفعلي أو الوقت المستغرق الفعلي
 * @param maxCapacity السعة القصوى أو الوقت المتاح الكلي
 * @returns تفاصيل نسبة الاستخدام والهامش الفائض وحالة التجاوز
 * @throws {Error} إذا كانت السعة القصوى <= 0 أو الإنتاج الفعلي < 0
 */
export function calculateUtilizationRate(
  actualOutput: number,
  maxCapacity: number
): UtilizationResult {
  const outDec = assertNonNegativeFinite(actualOutput, 'الإنتاج الفعلي', 'actualOutput');
  const capDec = assertPositiveFinite(maxCapacity, 'السعة القصوى', 'maxCapacity');

  const ratioDec = outDec.div(capDec);
  const pctDec = ratioDec.times(100);
  const slackDec = Decimal.max(0, capDec.minus(outDec));

  return {
    actualOutput: outDec.toNumber(),
    maxCapacity: capDec.toNumber(),
    utilizationRatio: roundDecimal(ratioDec.toNumber(), 6),
    utilizationPercent: roundDecimal(pctDec.toNumber(), 4),
    utilizationFixed4: formatFixedDecimal(pctDec.toNumber(), 4),
    slackCapacity: roundDecimal(slackDec.toNumber(), 4),
    isOverloaded: ratioDec.gt(1),
  };
}

/**
 * حساب الفعالية الشاملة للمعدات (OEE = Availability × Performance × Quality).
 * Computes Overall Equipment Effectiveness from A, P, and Q ratios in [0, 1] (or > 1 guard).
 *
 * @param availability معامل التوفر [0..1]
 * @param performance معامل الأداء [0..1.5]
 * @param quality معامل الجودة [0..1]
 * @returns نسب OEE والمكونات بدقة 4 منازل عشرية
 * @throws {Error} إذا خرجت المكونات عن النطاق المنطقي المسموح
 */
export function calculateOee(
  availability: number,
  performance: number,
  quality: number
): OeeResult {
  const aDec = assertNonNegativeFinite(availability, 'التوفر', 'availability');
  const pDec = assertNonNegativeFinite(performance, 'الأداء', 'performance');
  const qDec = assertNonNegativeFinite(quality, 'الجودة', 'quality');

  if (aDec.gt(1) || qDec.gt(1)) {
    throw new Error(
      'خطأ هندسي: لا يمكن أن يتجاوز معامل التوفر أو الجودة القيمة 1.0 (100%).'
    );
  }
  if (pDec.gt('1.5')) {
    throw new Error(
      'خطأ هندسي: معامل الأداء يتجاوز الحد الأقصى المعقول (1.5)؛ تحقق من زمن الدورة القياسي.'
    );
  }

  const oeeDec = aDec.times(pDec).times(qDec);
  const oeePctDec = oeeDec.times(100);

  return {
    availabilityRatio: roundDecimal(aDec.toNumber(), 6),
    performanceRatio: roundDecimal(pDec.toNumber(), 6),
    qualityRatio: roundDecimal(qDec.toNumber(), 6),
    oeeRatio: roundDecimal(oeeDec.toNumber(), 6),
    availabilityPercent: roundDecimal(aDec.times(100).toNumber(), 4),
    performancePercent: roundDecimal(pDec.times(100).toNumber(), 4),
    qualityPercent: roundDecimal(qDec.times(100).toNumber(), 4),
    oeePercent: roundDecimal(oeePctDec.toNumber(), 4),
    oeePercentFixed4: formatFixedDecimal(oeePctDec.toNumber(), 4),
    oeeRatioFixed4: formatFixedDecimal(oeeDec.toNumber(), 4),
  };
}

/**
 * اشتقاق ركائز OEE بدقة كسرية كاملة مباشرة من بيانات التشغيل (تلافي تقريب الأداء الوسيط).
 * Derives exact rational A, P, Q, and OEE directly from shop-floor counts and times.
 */
export function calculateOeeFromShopFloorData(params: {
  plannedOperatingTimeMin: number;
  downtimeMin: number;
  setupTimeMin?: number;
  actualOutput: number;
  idealOutputInAvailableTime?: number;
  idealCycleTimeMin?: number;
  defectiveUnits: number;
}): OeeResult {
  const plannedDec = assertPositiveFinite(
    params.plannedOperatingTimeMin,
    'وقت التشغيل المخطط',
    'plannedOperatingTimeMin'
  );
  const downDec = assertNonNegativeFinite(params.downtimeMin, 'وقت التوقف', 'downtimeMin');
  const setupDec = assertNonNegativeFinite(
    params.setupTimeMin ?? 0,
    'وقت التجهيز',
    'setupTimeMin'
  );
  const actualDec = assertNonNegativeFinite(
    params.actualOutput,
    'الإنتاج الفعلي',
    'actualOutput'
  );
  const defDec = assertNonNegativeFinite(
    params.defectiveUnits,
    'الوحدات المعيبة',
    'defectiveUnits'
  );

  const totalStopDec = downDec.plus(setupDec);
  if (totalStopDec.gte(plannedDec)) {
    throw new Error(
      'خطأ هندسي: مجموع التوقف والتجهيز يساوي أو يتجاوز وقت التشغيل المخطط (زمن التشغيل الفعلي ≤ 0).'
    );
  }
  if (defDec.gt(actualDec)) {
    throw new Error(
      'خطأ هندسي: عدد الوحدات المعيبة لا يمكن أن يتجاوز إجمالي الإنتاج الفعلي.'
    );
  }

  const runTimeDec = plannedDec.minus(totalStopDec);
  const availabilityDec = runTimeDec.div(plannedDec);

  let performanceDec: Decimal;
  if (
    params.idealOutputInAvailableTime !== undefined &&
    Number.isFinite(params.idealOutputInAvailableTime)
  ) {
    const idealOutDec = assertPositiveFinite(
      params.idealOutputInAvailableTime,
      'الإنتاج المثالي في الوقت المتاح',
      'idealOutputInAvailableTime'
    );
    performanceDec = actualDec.div(idealOutDec);
  } else {
    const idealCtDec = assertPositiveFinite(
      params.idealCycleTimeMin ?? Number.NaN,
      'زمن الدورة القياسي',
      'idealCycleTimeMin'
    );
    performanceDec = idealCtDec.times(actualDec).div(runTimeDec);
  }

  const qualityDec = actualDec.gt(0)
    ? actualDec.minus(defDec).div(actualDec)
    : new Decimal(0);

  // حساب OEE باستخدام الكسور الكاملة داخل Decimal.js لضمان دقة 4 منازل عشرية دون تقريب مبكر
  const oeeRatioDec = availabilityDec.times(performanceDec).times(qualityDec);
  const oeePctDec = oeeRatioDec.times(100);

  return {
    availabilityRatio: roundDecimal(availabilityDec.toNumber(), 6),
    performanceRatio: roundDecimal(performanceDec.toNumber(), 6),
    qualityRatio: roundDecimal(qualityDec.toNumber(), 6),
    oeeRatio: roundDecimal(oeeRatioDec.toNumber(), 6),
    availabilityPercent: roundDecimal(availabilityDec.times(100).toNumber(), 4),
    performancePercent: roundDecimal(performanceDec.times(100).toNumber(), 4),
    qualityPercent: roundDecimal(qualityDec.times(100).toNumber(), 4),
    oeePercent: roundDecimal(oeePctDec.toNumber(), 4),
    oeePercentFixed4: formatFixedDecimal(oeePctDec.toNumber(), 4),
    oeeRatioFixed4: formatFixedDecimal(oeeRatioDec.toNumber(), 4),
  };
}

/**
 * حساب السعة الفعلية للوردية بعد خصم زمن التجهيز ومقارنتها بالطلب.
 * Calculates effective shift capacity net of setup time, Takt time, and load utilization.
 *
 * @param shiftDuration وقت الوردية الكلي (min)
 * @param setupTime وقت التجهيز والإعداد (min)
 * @param cycleTime زمن تشغيل الوحدة الواحدة (min/unit)
 * @param demand الطلب المطلوب للوردية (units)
 * @returns مقاييس السعة المتاحة، السعة الفعلية، الزمن المستهلك، ومعدل الاستخدام
 * @throws {Error} إذا تجاوز الطلب السعة القصوى للوردية أو استنفد التجهيز وقت الوردية
 */
export function calculateShiftCapacity(
  shiftDuration: number,
  setupTime: number,
  cycleTime: number,
  demand: number
): ShiftCapacityResult {
  const shiftDec = assertPositiveFinite(shiftDuration, 'وقت الوردية', 'shiftDuration');
  const setupDec = assertNonNegativeFinite(setupTime, 'وقت التجهيز', 'setupTime');
  const ctDec = assertPositiveFinite(cycleTime, 'زمن التشغيل للوحدة', 'cycleTime');
  const demandDec = assertPositiveFinite(demand, 'الطلب', 'demand');

  const requiredRunDec = ctDec.times(demandDec);
  if (requiredRunDec.gt(shiftDec)) {
    throw new Error(
      'الطلب يتجاوز السعة القصوى للوردية حتى مع إهمال وقت التجهيز.'
    );
  }

  if (setupDec.gte(shiftDec)) {
    throw new Error(
      'وقت التجهيز يساوي أو يتجاوز وقت الوردية الكامل؛ لا يتبقى زمن للتشغيل الإنتاجي.'
    );
  }

  const netAvailDec = shiftDec.minus(setupDec);
  const effCapDec = netAvailDec.div(ctDec);
  const wholeUnits = effCapDec.floor().toNumber();
  const totalReqDec = setupDec.plus(requiredRunDec);
  const slackDec = shiftDec.minus(totalReqDec);
  const utilPctDec = requiredRunDec.div(netAvailDec).times(100);
  const shiftTimeUtilPctDec = totalReqDec.div(shiftDec).times(100);
  const taktDec = netAvailDec.div(demandDec);

  return {
    shiftDurationMin: shiftDec.toNumber(),
    setupTimeMin: setupDec.toNumber(),
    cycleTimeMinPerUnit: ctDec.toNumber(),
    demand: demandDec.toNumber(),
    netAvailableTimeMin: roundDecimal(netAvailDec.toNumber(), 4),
    effectiveCapacityUnits: roundDecimal(effCapDec.toNumber(), 4),
    effectiveCapacityFixed4: formatFixedDecimal(effCapDec.toNumber(), 4),
    wholeUnitsCapacity: wholeUnits,
    requiredRunTimeMin: roundDecimal(requiredRunDec.toNumber(), 4),
    totalRequiredTimeMin: roundDecimal(totalReqDec.toNumber(), 4),
    slackTimeMin: roundDecimal(slackDec.toNumber(), 4),
    utilizationPercent: roundDecimal(utilPctDec.toNumber(), 4),
    utilizationFixed4: formatFixedDecimal(utilPctDec.toNumber(), 4),
    shiftTimeUtilizationPercent: roundDecimal(shiftTimeUtilPctDec.toNumber(), 4),
    taktTimeMinPerUnit: roundDecimal(taktDec.toNumber(), 4),
    taktTimeFixed4: formatFixedDecimal(taktDec.toNumber(), 4),
    isFeasible: slackDec.gte(0),
  };
}

/**
 * حساب تكلفة ووقت النقل الداخلي للمواد بين محطات العمل.
 * Calculates internal material handling distance, trips, time, and cost.
 *
 * @param distance المسافة المقطوعة (m أو km حسب وحدة التكلفة)
 * @param quantity الكمية المنقولة (units)
 * @param costPerUnitDistance تكلفة الوحدة لكل وحدة مسافة
 * @param options معلمات إضافية اختيارية (سعة الحاوية، السرعة، زمن التحميل، معامل الازدحام)
 * @returns ملخص تكلفة وزمن وعدد رحلات النقل الداخلي
 * @throws {Error} إذا كانت المسافة أو الكمية <= 0 أو التكلفة سالبة
 */
export function calculateInternalTransportCost(
  distance: number,
  quantity: number,
  costPerUnitDistance: number,
  options: {
    batchCapacity?: number;
    roundTrip?: boolean;
    speedPerMin?: number;
    loadUnloadTimeMin?: number;
    trafficFactor?: number;
    distanceCostUnit?: 'per_meter' | 'per_km';
    hourlyRate?: number;
  } = {}
): InternalTransportResult {
  const distDec = assertPositiveFinite(distance, 'المسافة', 'distance');
  const qtyDec = assertPositiveFinite(quantity, 'الكمية', 'quantity');
  const costRateDec = assertNonNegativeFinite(
    costPerUnitDistance,
    'تكلفة وحدة المسافة',
    'costPerUnitDistance'
  );

  const batchCap = options.batchCapacity;
  const tripsDec =
    batchCap !== undefined && Number.isFinite(batchCap) && batchCap >= 1
      ? qtyDec.div(batchCap).ceil()
      : new Decimal(1);

  const distMultiplier = options.roundTrip ? new Decimal(2) : new Decimal(1);
  const totalDistanceDec =
    batchCap !== undefined
      ? distDec.times(distMultiplier).times(tripsDec)
      : distDec.times(distMultiplier);

  const scaledDistanceForCost =
    options.distanceCostUnit === 'per_km'
      ? totalDistanceDec.div(1000)
      : totalDistanceDec;

  const distanceCostDec =
    batchCap !== undefined
      ? scaledDistanceForCost.times(costRateDec)
      : distDec.times(qtyDec).times(costRateDec);

  let totalTimeDec = new Decimal(0);
  if (
    options.speedPerMin !== undefined &&
    Number.isFinite(options.speedPerMin) &&
    options.speedPerMin > 0
  ) {
    const travelPerTrip = distDec.times(distMultiplier).div(options.speedPerMin);
    const loadUnload = new Decimal(options.loadUnloadTimeMin ?? 0);
    const traffic = new Decimal(options.trafficFactor ?? 1);
    totalTimeDec = tripsDec.times(travelPerTrip.plus(loadUnload)).times(traffic);
  }

  const hourlyCostDec =
    options.hourlyRate !== undefined && Number.isFinite(options.hourlyRate)
      ? totalTimeDec.div(60).times(assertNonNegativeFinite(options.hourlyRate, 'تكلفة الساعة', 'hourlyRate'))
      : new Decimal(0);

  const totalCostDec = distanceCostDec.plus(hourlyCostDec);

  return {
    distancePerTrip: distDec.toNumber(),
    quantity: qtyDec.toNumber(),
    costPerUnitDistance: costRateDec.toNumber(),
    tripsCount: tripsDec.toNumber(),
    totalDistance: roundDecimal(totalDistanceDec.toNumber(), 4),
    totalTransportTimeMin: roundDecimal(totalTimeDec.toNumber(), 4),
    totalTransportCost: roundDecimal(totalCostDec.toNumber(), 4),
    totalCostFixed4: formatFixedDecimal(totalCostDec.toNumber(), 4),
    costPerUnit: roundDecimal(totalCostDec.div(qtyDec).toNumber(), 4),
  };
}

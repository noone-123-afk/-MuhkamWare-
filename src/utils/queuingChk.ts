/**
 * MuhkamWare — Queuing Theory & Operational Risk Analysis Validation Layer
 * طبقة التحقق الهندسي (CHK Sheet) لأداة نظرية الطوابير وتحليل المخاطر
 *
 * - معزولة تماماً عن واجهة المستخدم (UI-Independent Validation Logic)
 * - تعتمد على Decimal.js بدقة 20 خانة لتلافي أخطاء الفاصلة العائمة عند فحص استقرار الطابور (ρ < 1) ومجموع احتمالات المخاطر
 */

import Decimal from 'decimal.js';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export type QueuingChkType = 'Range' | 'Logical' | 'Mathematical' | 'Completeness';
export type QueuingChkPriority = 'Critical' | 'Warning';
export type QueuingChkCode =
  | 'CHK-QUE-01'
  | 'CHK-QUE-02'
  | 'CHK-QUE-03'
  | 'CHK-QUE-04'
  | 'CHK-QUE-05'
  | 'CHK-QUE-06'
  | 'CHK-QUE-07'
  | 'CHK-QUE-08'
  | 'CHK-QUE-09';

export type QueueModelType = 'M/M/1' | 'M/M/c';
export type RateTimeUnit = 'per_min' | 'per_hr';

export interface RiskEventChkInput {
  id?: string;
  label?: string;
  probability: number;
  impact: number;
}

export interface QueuingChkInputData {
  /** نوع نموذج الطابور: خادم واحد (M/M/1) أو متعدد الخوادم (M/M/c) */
  modelType?: QueueModelType;
  /** معدل الوصول (λ: وحدة / وحدة زمن) */
  arrivalRate: number;
  /** معدل الخدمة للخادم الواحد (μ: وحدة / وحدة زمن) */
  serviceRate: number;
  /** وحدة قياس معدل الوصول والخدمة لضمان تطابق الوحدات (اختياري) */
  arrivalUnit?: RateTimeUnit;
  serviceUnit?: RateTimeUnit;
  /** عدد الخوادم المتوازية (c >= 1، عدد صحيح) */
  serverCount: number;
  /** سعة النظام القصوى K في حال تحديد طابور محدود السعة (اختياري؛ يجب أن يكون K >= c) */
  systemCapacityK?: number | null;
  /** تكلفة تشغيل الخادم الواحد في الساعة (اختياري >= 0) */
  serverCostPerHour?: number;
  /** تكلفة انتظار العميل/الوحدة في الساعة (اختياري >= 0) */
  waitingCostPerUnitHour?: number;
  /** الزمن المستهدف للرد في الطابور SLA (اختياري >= 0، بنفس وحدة المخرجات أو الدقائق) */
  targetWaitTime?: number;
  /** الحد الأدنى المستهدف لمستوى الخدمة [0..1) (اختياري؛ 1.0 غير ممكن في الطوابير العشوائية) */
  targetServiceLevel?: number;
  /** مصفوفة أحداث المخاطر لحساب EMV (اختياري) */
  riskEvents?: RiskEventChkInput[];
  /** وضع التحقق من احتمالات المخاطر: شاملة (مجموعها = 1.0 ± 0.001) أو مستقلة */
  riskProbabilityMode?: 'exhaustive' | 'independent';
}

/**
 * الصيغة الموحدة لنتيجة كل قاعدة فحص CHK
 * Unified output structure returned by every queuing CHK rule function.
 */
export interface QueuingChkResult {
  code: QueuingChkCode;
  name: string;
  nameEn: string;
  isValid: boolean;
  type: QueuingChkType;
  priority: QueuingChkPriority;
  message: string;
  messageEn: string;
  action: string | null;
  actionEn: string | null;
  measuredAr: string;
  measuredEn: string;
  details?: Record<string, unknown>;
}

function isFiniteNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

/**
 * CHK-QUE-01: إيجابية معدلي الوصول والخدمة (λ > 0 و μ > 0)
 * Validates that arrival rate (λ) and single-server service rate (μ) are strictly positive finite numbers.
 *
 * @param arrivalRate معدل الوصول (λ)
 * @param serviceRate معدل الخدمة (μ)
 * @returns كائن نتيجة الفحص الموحد
 */
export function checkChkQue01PositiveRates(
  arrivalRate: number,
  serviceRate: number
): QueuingChkResult {
  const validNums = isFiniteNumber(arrivalRate) && isFiniteNumber(serviceRate);
  const isValid =
    validNums &&
    new Decimal(arrivalRate).gt(0) &&
    new Decimal(serviceRate).gt(0);

  const measured = validNums ? `λ=${arrivalRate}, μ=${serviceRate}` : 'NaN';

  return {
    code: 'CHK-QUE-01',
    name: 'إيجابية معدلي الوصول والخدمة (λ, μ > 0)',
    nameEn: 'Positive Arrival & Service Rates (λ, μ > 0)',
    isValid,
    type: 'Range',
    priority: 'Critical',
    message: isValid
      ? `اجتياز CHK-QUE-01: معدل الوصول (λ = ${arrivalRate}) ومعدل الخدمة (μ = ${serviceRate}) قيمان موجبتان صالحتان.`
      : `فشل CHK-QUE-01: يجب أن يكون معدل الوصول (λ) ومعدل الخدمة (μ) أرقاماً محدودة أكبر تماماً من الصفر (${measured}).`,
    messageEn: isValid
      ? `CHK-QUE-01 Passed: Arrival rate (λ = ${arrivalRate}) and service rate (μ = ${serviceRate}) are strictly positive.`
      : `CHK-QUE-01 Failed: Arrival rate (λ) and service rate (μ) must be strictly greater than zero (${measured}).`,
    action: isValid
      ? null
      : 'أدخل قيماً رقمية موجبة (> 0) وبنفس وحدة الزمن لكل من معدل الوصول ومعدل الخدمة.',
    actionEn: isValid
      ? null
      : 'Provide strictly positive (> 0) values in matching time units for both λ and μ.',
    measuredAr: measured,
    measuredEn: measured,
    details: { arrivalRate, serviceRate },
  };
}

/**
 * CHK-QUE-02: تكامل عدد الخوادم وتطابقه مع النموذج (c عدد صحيح >= 1، و c=1 في M/M/1)
 * Verifies that server count (c) is a whole integer >= 1 and strictly equals 1 when M/M/1 is selected.
 *
 * @param serverCount عدد الخوادم (c)
 * @param modelType نوع نموذج الطابور ('M/M/1' | 'M/M/c')
 * @returns كائن نتيجة الفحص الموحد
 */
export function checkChkQue02ServerIntegrality(
  serverCount: number,
  modelType: QueueModelType = 'M/M/c'
): QueuingChkResult {
  const validInt =
    isFiniteNumber(serverCount) &&
    Number.isInteger(serverCount) &&
    new Decimal(serverCount).gte(1);

  const modelMismatch =
    validInt && modelType === 'M/M/1' && !new Decimal(serverCount).eq(1);
  const isValid = validInt && !modelMismatch;

  const measured = isFiniteNumber(serverCount) ? `c=${serverCount} (${modelType})` : 'NaN';

  return {
    code: 'CHK-QUE-02',
    name: 'تكامل عدد الخوادم وتوافق النموذج (c ∈ ℤ⁺)',
    nameEn: 'Server Count Integer Integrity & Model Match',
    isValid,
    type: 'Range',
    priority: 'Critical',
    message: isValid
      ? `اجتياز CHK-QUE-02: عدد الخوادم (c = ${serverCount}) عدد صحيح متوافق مع نموذج ${modelType}.`
      : modelMismatch
      ? `فشل CHK-QUE-02: نموذج M/M/1 يتطلب خادماً واحداً فقط (c = 1)، بينما القيمة المدخلة هي (${serverCount}).`
      : `فشل CHK-QUE-02: عدد الخوادم (${serverCount}) يجب أن يكون عدداً صحيحاً موجباً (c ≥ 1).`,
    messageEn: isValid
      ? `CHK-QUE-02 Passed: Server count (c = ${serverCount}) is a valid integer matching ${modelType}.`
      : modelMismatch
      ? `CHK-QUE-02 Failed: M/M/1 strictly requires a single server (c = 1), received c = ${serverCount}.`
      : `CHK-QUE-02 Failed: Number of servers (${serverCount}) must be a positive whole integer (c ≥ 1).`,
    action: isValid
      ? null
      : modelMismatch
      ? 'عدّل عدد الخوادم إلى 1 أو غيّر نوع النموذج إلى M/M/c لدعم تعدد الخوادم.'
      : 'أدخل عدداً صحيحاً موجباً (1، 2، 3...) لعدد الخوادم المتوازية.',
    actionEn: isValid
      ? null
      : modelMismatch
      ? 'Set serverCount = 1 or switch modelType to M/M/c for multi-server analysis.'
      : 'Enter a whole integer >= 1 for parallel server count.',
    measuredAr: measured,
    measuredEn: measured,
    details: { serverCount, modelType },
  };
}

/**
 * CHK-QUE-03: شرط استقرار النظام الحرج (ρ = λ / (c * μ) < 1) بدقة Decimal.js
 * Critical steady-state queue stability guard enforcing utilization factor ρ strictly < 1.0.
 *
 * @param arrivalRate معدل الوصول (λ)
 * @param serviceRate معدل الخدمة للخادم (μ)
 * @param serverCount عدد الخوادم (c)
 * @returns كائن نتيجة الفحص الموحد
 */
export function checkChkQue03StabilityCondition(
  arrivalRate: number,
  serviceRate: number,
  serverCount: number
): QueuingChkResult {
  const inputsValid =
    isFiniteNumber(arrivalRate) &&
    isFiniteNumber(serviceRate) &&
    isFiniteNumber(serverCount) &&
    arrivalRate > 0 &&
    serviceRate > 0 &&
    serverCount >= 1 &&
    Number.isInteger(serverCount);

  if (!inputsValid) {
    return {
      code: 'CHK-QUE-03',
      name: 'شرط استقرار النظام (ρ = λ / cμ < 1)',
      nameEn: 'Steady-State Queue Stability (ρ = λ / cμ < 1)',
      isValid: false,
      type: 'Mathematical',
      priority: 'Critical',
      message: 'فشل CHK-QUE-03: يتعذر حساب معامل الاستقرار ρ بسبب عدم صلاحية λ أو μ أو c.',
      messageEn: 'CHK-QUE-03 Failed: Cannot evaluate steady-state stability ρ due to invalid λ, μ, or c.',
      action: 'صحح قيم معدل الوصول ومعدل الخدمة وعدد الخوادم أولاً.',
      actionEn: 'Fix arrival rate, service rate, and integer server count first.',
      measuredAr: 'ρ غير محسوب',
      measuredEn: 'ρ invalid',
    };
  }

  const lambdaDec = new Decimal(arrivalRate);
  const totalCapDec = new Decimal(serverCount).times(serviceRate);
  const rhoDec = lambdaDec.div(totalCapDec);
  const marginDec = new Decimal(1).minus(rhoDec);
  const isValid = rhoDec.lt(1);
  const rhoFormatted = rhoDec.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4);
  const minStableServers = lambdaDec.div(serviceRate).floor().plus(1).toNumber();

  return {
    code: 'CHK-QUE-03',
    name: 'شرط استقرار النظام (ρ = λ / cμ < 1)',
    nameEn: 'Steady-State Queue Stability (ρ = λ / cμ < 1)',
    isValid,
    type: 'Mathematical',
    priority: 'Critical',
    message: isValid
      ? `اجتياز CHK-QUE-03: النظام مستقر ومعامل الاستخدام ρ = ${rhoFormatted} أقل تماماً من 1.0 (هامش استقرار ${(marginDec.times(100).toDecimalPlaces(2).toFixed(2))}%).`
      : `فشل CHK-QUE-03: معدل الوصول (${arrivalRate}) يساوي أو يتجاوز سعة الخدمة الكلية (${totalCapDec.toNumber()})؛ معامل الاستخدام ρ = ${rhoFormatted} ≥ 1.0 وسيصبح الطابور غير مستقر ويتضخم إلى ما لا نهاية.`,
    messageEn: isValid
      ? `CHK-QUE-03 Passed: Queue is steady-state stable with ρ = ${rhoFormatted} < 1.0 (stability margin ${marginDec.times(100).toDecimalPlaces(2).toFixed(2)}%).`
      : `CHK-QUE-03 Failed: Arrival rate (${arrivalRate}) meets or exceeds total capacity (${totalCapDec.toNumber()}); ρ = ${rhoFormatted} ≥ 1.0 causes an unstable infinite queue.`,
    action: isValid
      ? null
      : `يرجى زيادة عدد الخوادم (c ≥ ${minStableServers}) أو رفع معدل الخدمة (μ) أو تقليل معدل الوصول (λ).`,
    actionEn: isValid
      ? null
      : `Increase server count (to at least c = ${minStableServers}), boost service rate (μ), or throttle arrival rate (λ).`,
    measuredAr: `ρ = ${rhoFormatted}`,
    measuredEn: `ρ = ${rhoFormatted}`,
    details: {
      rho: rhoDec.toDecimalPlaces(6).toNumber(),
      stabilityMargin: marginDec.toDecimalPlaces(6).toNumber(),
      totalCapacity: totalCapDec.toNumber(),
      minStableServers,
    },
  };
}

/**
 * CHK-QUE-04: اكتمال المدخلات ولا سلبية التكاليف وزمن SLA وحد مستوى الخدمة
 * Verifies Completeness and non-negativity of core rates, costs, and SLA parameters.
 *
 * @param inputData بيانات مدخلات الطابور والمخاطر
 * @returns كائن نتيجة الفحص الموحد
 */
export function checkChkQue04InputCompleteness(
  inputData: Partial<QueuingChkInputData>
): QueuingChkResult {
  const badFieldsAr: string[] = [];
  const badFieldsEn: string[] = [];

  const requiredFields: Array<{ key: keyof QueuingChkInputData; ar: string; en: string }> = [
    { key: 'arrivalRate', ar: 'معدل الوصول (λ)', en: 'Arrival Rate (λ)' },
    { key: 'serviceRate', ar: 'معدل الخدمة (μ)', en: 'Service Rate (μ)' },
    { key: 'serverCount', ar: 'عدد الخوادم (c)', en: 'Server Count (c)' },
  ];

  for (const f of requiredFields) {
    const val = inputData[f.key];
    if (!isFiniteNumber(val) || new Decimal(val).lt(0)) {
      badFieldsAr.push(f.ar);
      badFieldsEn.push(f.en);
    }
  }

  const optionalNonNeg: Array<{ key: keyof QueuingChkInputData; ar: string; en: string }> = [
    { key: 'serverCostPerHour', ar: 'تكلفة الخادم', en: 'Server Cost' },
    { key: 'waitingCostPerUnitHour', ar: 'تكلفة الانتظار', en: 'Waiting Cost' },
    { key: 'targetWaitTime', ar: 'زمن هدف الخدمة (SLA)', en: 'Target Wait Time' },
  ];

  for (const f of optionalNonNeg) {
    const val = inputData[f.key];
    if (val !== undefined && (!isFiniteNumber(val) || new Decimal(val).lt(0))) {
      badFieldsAr.push(f.ar);
      badFieldsEn.push(f.en);
    }
  }

  if (inputData.targetServiceLevel !== undefined) {
    const sl = inputData.targetServiceLevel;
    if (!isFiniteNumber(sl) || new Decimal(sl).lt(0) || new Decimal(sl).gte(1)) {
      badFieldsAr.push('نسبة مستوى الخدمة [0..1)');
      badFieldsEn.push('Target Service Level [0..1) — 100% unreachable in M/M/c');
    }
  }

  const isValid = badFieldsAr.length === 0;

  return {
    code: 'CHK-QUE-04',
    name: 'اكتمال البيانات وسلامة حدود التكاليف وSLA',
    nameEn: 'Input Completeness & Non-Negative Cost/SLA Bounds',
    isValid,
    type: 'Completeness',
    priority: 'Critical',
    message: isValid
      ? 'اجتياز CHK-QUE-04: جميع معلمات الطابور والتكاليف وحدود مستوى الخدمة مكتملة ومنتهية.'
      : `فشل CHK-QUE-04: توجد قيم مفقودة أو غير رقمية أو خارج الحدود في: (${badFieldsAr.join('، ')}).`,
    messageEn: isValid
      ? 'CHK-QUE-04 Passed: All queuing, cost, and SLA inputs are complete and finite.'
      : `CHK-QUE-04 Failed: Missing, non-finite, or invalid bounds in: (${badFieldsEn.join(', ')}).`,
    action: isValid
      ? null
      : 'املأ جميع الحقول المطلوبة بأرقام صالحة، وتأكد أن التكاليف ≥ 0 ونسبة SLA ضمن [0, 1].',
    actionEn: isValid
      ? null
      : 'Populate required numeric fields cleanly, keeping costs ≥ 0 and targetServiceLevel within [0, 1].',
    measuredAr: isValid ? 'بيانات مكتملة' : `${badFieldsAr.length} حقول غير صالحة`,
    measuredEn: isValid ? 'Complete' : `${badFieldsEn.length} invalid field(s)`,
    details: { invalidFields: badFieldsEn },
  };
}

/**
 * CHK-QUE-05: صلاحية مصفوفة المخاطر (الاحتمالات في [0, 1] بمجموع = 1.0 للحالات الشاملة، والأثر >= 0)
 * Validates risk matrix probabilities ([0, 1] & exact sum = 1.0 ± 0.001 in exhaustive mode) and impact >= 0.
 *
 * @param riskEvents مصفوفة أحداث المخاطر
 * @param mode 'exhaustive' (مجموع الاحتمالات = 1.0 ± 0.001) أو 'independent' (مجموع <= 1.0)
 * @returns كائن نتيجة الفحص الموحد
 */
export function checkChkQue05RiskProbabilitiesAndImpacts(
  riskEvents?: RiskEventChkInput[],
  mode: 'exhaustive' | 'independent' = 'exhaustive'
): QueuingChkResult {
  if (!riskEvents || riskEvents.length === 0) {
    return {
      code: 'CHK-QUE-05',
      name: 'توازن احتمالات المخاطر (ΣP = 1.0) ولا سلبية الأثر',
      nameEn: 'Risk Probability Normalization (ΣP = 1.0) & Non-Negative Impact',
      isValid: true,
      type: 'Mathematical',
      priority: 'Critical',
      message: 'اجتياز CHK-QUE-05: لم تُضف مصفوفة مخاطر مالية مخصصة (وضع تحليل الطابور الصرف).',
      messageEn: 'CHK-QUE-05 Passed: No custom risk event matrix supplied (queue-only mode).',
      action: null,
      actionEn: null,
      measuredAr: '0 أحداث مخاطر',
      measuredEn: '0 risk events',
    };
  }

  const badProbIndices: number[] = [];
  const badImpactIndices: number[] = [];
  let sumDec = new Decimal(0);

  riskEvents.forEach((ev, idx) => {
    const pValid =
      isFiniteNumber(ev.probability) &&
      new Decimal(ev.probability).gte(0) &&
      new Decimal(ev.probability).lte(1);
    const iValid = isFiniteNumber(ev.impact) && new Decimal(ev.impact).gte(0);

    if (!pValid) {
      badProbIndices.push(idx + 1);
    } else {
      sumDec = sumDec.plus(new Decimal(ev.probability));
    }
    if (!iValid) {
      badImpactIndices.push(idx + 1);
    }
  });

  const tolerance = new Decimal('0.001');
  const sumValid =
    badProbIndices.length === 0 &&
    (mode === 'exhaustive'
      ? sumDec.minus(1).abs().lte(tolerance)
      : sumDec.lte(new Decimal(1).plus(tolerance)));

  const isValid = badProbIndices.length === 0 && badImpactIndices.length === 0 && sumValid;
  const sumStr = sumDec.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4);

  return {
    code: 'CHK-QUE-05',
    name: 'توازن احتمالات المخاطر (ΣP = 1.0) ولا سلبية الأثر',
    nameEn: 'Risk Probability Normalization (ΣP = 1.0) & Non-Negative Impact',
    isValid,
    type: 'Mathematical',
    priority: 'Critical',
    message: isValid
      ? `اجتياز CHK-QUE-05: جميع احتمالات المخاطر ضمن [0, 1] (ΣP = ${sumStr}) وتأثيراتها المالية غير سالبة.`
      : badProbIndices.length > 0
      ? `فشل CHK-QUE-05: احتمالات غير صالحة أو خارج النطاق [0, 1] في الحدث/الأحداث (${badProbIndices.join('، ')}).`
      : badImpactIndices.length > 0
      ? `فشل CHK-QUE-05: قيمة الأثر المالي (Impact) لا يمكن أن تكون سالبة في الحدث/الأحداث (${badImpactIndices.join('، ')}).`
      : mode === 'exhaustive'
      ? `فشل CHK-QUE-05: مجموع احتمالات سيناريوهات المخاطر يساوي ${sumStr} ويجب أن يساوي 1.0000 (±0.001).`
      : `فشل CHK-QUE-05: مجموع احتمالات المخاطر (${sumStr}) يتجاوز الحد الأقصى 1.0000.`,
    messageEn: isValid
      ? `CHK-QUE-05 Passed: All risk probabilities lie in [0, 1] (ΣP = ${sumStr}) with non-negative impacts.`
      : badProbIndices.length > 0
      ? `CHK-QUE-05 Failed: Invalid or out-of-range [0, 1] probabilities in event(s) #${badProbIndices.join(', #')}.`
      : badImpactIndices.length > 0
      ? `CHK-QUE-05 Failed: Risk impact cannot be negative in event(s) #${badImpactIndices.join(', #')}.`
      : mode === 'exhaustive'
      ? `CHK-QUE-05 Failed: Risk event probability sum is ${sumStr}; expected 1.0000 (±0.001).`
      : `CHK-QUE-05 Failed: Risk event probability sum (${sumStr}) exceeds 1.0000.`,
    action: isValid
      ? null
      : 'تأكد من أن كل احتمال ضمن [0, 1]، وكل أثر ≥ 0، واضبط احتمالات السيناريوهات الشاملة ليصبح مجموعها 1.0 (شاملة حالة عدم وقوع خطر إن لزم).',
    actionEn: isValid
      ? null
      : 'Ensure every probability is in [0, 1], impacts are ≥ 0, and exhaustive risk scenarios sum to 1.0000.',
    measuredAr: `ΣP = ${sumStr} (${riskEvents.length} مخاطر)`,
    measuredEn: `ΣP = ${sumStr} (${riskEvents.length} risks)`,
    details: {
      probabilitySum: sumDec.toDecimalPlaces(6).toNumber(),
      badProbIndices,
      badImpactIndices,
      mode,
    },
  };
}

/**
 * CHK-QUE-06: تحذير منطقة الاختناق الحرج (ρ < 0.85)
 * Congestion warning threshold flagging high utilization (0.85 <= ρ < 1.0) where wait times spike exponentially.
 *
 * @param arrivalRate معدل الوصول (λ)
 * @param serviceRate معدل الخدمة (μ)
 * @param serverCount عدد الخوادم (c)
 * @param warningThreshold حد التحذير القياسي (افتراضي 0.85)
 * @returns كائن نتيجة الفحص الموحد
 */
export function checkChkQue06CongestionThreshold(
  arrivalRate: number,
  serviceRate: number,
  serverCount: number,
  warningThreshold = 0.85
): QueuingChkResult {
  const valid =
    isFiniteNumber(arrivalRate) &&
    isFiniteNumber(serviceRate) &&
    isFiniteNumber(serverCount) &&
    arrivalRate > 0 &&
    serviceRate > 0 &&
    serverCount >= 1;

  if (!valid) {
    return {
      code: 'CHK-QUE-06',
      name: 'تحذير الاقتراب من الاختناق الحرج (ρ < 85%)',
      nameEn: 'High Congestion Bottleneck Alert (ρ < 85%)',
      isValid: false,
      type: 'Logical',
      priority: 'Warning',
      message: 'تحذير CHK-QUE-06: يتعذر تقييم حد الاختناق لنقص معلمات الطابور.',
      messageEn: 'CHK-QUE-06 Warning: Cannot assess congestion threshold with invalid inputs.',
      action: 'أدخل معدلات وصول وخدمة صالحة أولاً.',
      actionEn: 'Supply valid positive arrival and service rates first.',
      measuredAr: 'غير محسوب',
      measuredEn: 'Pending',
    };
  }

  const rhoDec = new Decimal(arrivalRate).div(new Decimal(serverCount).times(serviceRate));
  const pctStr = rhoDec.times(100).toDecimalPlaces(2).toFixed(2);
  const isNearSingularity = rhoDec.gte('0.95') && rhoDec.lt(1);
  const isValid = rhoDec.lt(warningThreshold);

  return {
    code: 'CHK-QUE-06',
    name: 'تحذير الاقتراب من الاختناق الحرج (ρ < 85%)',
    nameEn: 'High Congestion Bottleneck Alert (ρ < 85%)',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: isValid
      ? `اجتياز CHK-QUE-06: معامل الاستخدام يساوي ${pctStr}% وهو ضمن منطقة التشغيل الآمن (< 85%).`
      : isNearSingularity
      ? `تحذير شديد CHK-QUE-06: معامل الاستخدام يساوي ${pctStr}% (≥ 95% وقريب جداً من نقطة الانفجار ρ = 1.0)؛ أي تذبذب طفيف سيتسبب بتراكم حرج في الطابور.`
      : `تحذير CHK-QUE-06: معامل الاستخدام بلغ ${pctStr}% (≥ 85%)؛ النظام يقترب من التشبع وتتضاعف أزمنة الانتظار بشدة.`,
    messageEn: isValid
      ? `CHK-QUE-06 Passed: Utilization is ${pctStr}%, safely below the 85% bottleneck knee.`
      : isNearSingularity
      ? `CHK-QUE-06 Severe Warning: Utilization is ${pctStr}% (≥ 95% near ρ = 1.0 singularity); slight arrival bursts will trigger extreme queue growth.`
      : `CHK-QUE-06 Warning: Utilization reached ${pctStr}% (≥ 85%), entering exponential wait-time surge zone.`,
    action: isValid
      ? null
      : 'خطط لإضافة خادم احتياطي أثناء ساعات الذروة أو جدولة تقليص زمن الخدمة لخفض ρ دون 85%.',
    actionEn: isValid
      ? null
      : 'Schedule a peak-hour backup server or streamline service steps to keep ρ below 85%.',
    measuredAr: `ρ = ${pctStr}%`,
    measuredEn: `ρ = ${pctStr}%`,
    details: {
      utilizationPercent: rhoDec.times(100).toDecimalPlaces(2).toNumber(),
      isNearSingularity,
    },
  };
}

/**
 * CHK-QUE-07: توافق زمن الانتظار في الطابور مع حد اتفاقية مستوى الخدمة (Wq <= targetWaitTime)
 * Post-calculation SLA compliance warning comparing computed Wq against target wait threshold.
 */
export function checkChkQue07SlaCompliance(params: {
  computedWq?: number;
  targetWaitTime?: number;
  computedServiceLevel?: number;
  targetServiceLevel?: number;
}): QueuingChkResult {
  const { computedWq, targetWaitTime, computedServiceLevel, targetServiceLevel } = params;

  if (targetWaitTime === undefined && targetServiceLevel === undefined) {
    return {
      code: 'CHK-QUE-07',
      name: 'الالتزام بزمن اتفاقية مستوى الخدمة (Wq ≤ t_SLA)',
      nameEn: 'SLA Wait-Time & Service Level Guard',
      isValid: true,
      type: 'Logical',
      priority: 'Warning',
      message: 'اجتياز CHK-QUE-07: لم يُحدد سقف انتظار SLA مخصص (وضع التقييم العام).',
      messageEn: 'CHK-QUE-07 Passed: No custom SLA wait threshold configured.',
      action: null,
      actionEn: null,
      measuredAr: 'غير محدد',
      measuredEn: 'N/A',
    };
  }

  const waitViolated =
    isFiniteNumber(computedWq) &&
    isFiniteNumber(targetWaitTime) &&
    new Decimal(computedWq).gt(targetWaitTime);
  const slViolated =
    isFiniteNumber(computedServiceLevel) &&
    isFiniteNumber(targetServiceLevel) &&
    new Decimal(computedServiceLevel).lt(targetServiceLevel);

  const isValid = !waitViolated && !slViolated;

  return {
    code: 'CHK-QUE-07',
    name: 'الالتزام بزمن اتفاقية مستوى الخدمة (Wq ≤ t_SLA)',
    nameEn: 'SLA Wait-Time & Service Level Guard',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: isValid
      ? 'اجتياز CHK-QUE-07: متوسط زمن الانتظار ونسبة مستوى الخدمة متوافقان مع هدف SLA.'
      : waitViolated
      ? `تحذير CHK-QUE-07: متوسط الانتظار Wq (${computedWq?.toFixed(2)}) يتجاوز الحد المستهدف (${targetWaitTime}).`
      : `تحذير CHK-QUE-07: مستوى الخدمة المحقق (${((computedServiceLevel ?? 0) * 100).toFixed(1)}%) أقل من الهدف (${((targetServiceLevel ?? 0) * 100).toFixed(1)}%).`,
    messageEn: isValid
      ? 'CHK-QUE-07 Passed: Mean wait time and service level satisfy SLA targets.'
      : waitViolated
      ? `CHK-QUE-07 Warning: Computed Wq (${computedWq?.toFixed(2)}) exceeds target threshold (${targetWaitTime}).`
      : `CHK-QUE-07 Warning: Achieved SL (${((computedServiceLevel ?? 0) * 100).toFixed(1)}%) falls below target (${((targetServiceLevel ?? 0) * 100).toFixed(1)}%).`,
    action: isValid
      ? null
      : 'أضف خادماً آخر (c + 1) أو ارفع سرعة الخدمة لتقليص Wq دون الحد المسموح.',
    actionEn: isValid
      ? null
      : 'Add another server (c + 1) or increase μ until Wq falls within SLA bounds.',
    measuredAr: isFiniteNumber(computedWq) ? `Wq = ${computedWq.toFixed(3)}` : 'قيد الانتظار',
    measuredEn: isFiniteNumber(computedWq) ? `Wq = ${computedWq.toFixed(3)}` : 'Pending',
  };
}

/**
 * CHK-QUE-08: الأمان العددي لصيغة إيرلانج-سي وتوازن كفاءة الطاقم (c <= 500 و ρ >= 0.05)
 * Guards against large-c factorial overflow (> 500) and warns on extreme server over-provisioning (ρ < 5%).
 */
export function checkChkQue08NumericalSafetyAndOverstaffing(
  arrivalRate: number,
  serviceRate: number,
  serverCount: number
): QueuingChkResult {
  const valid =
    isFiniteNumber(arrivalRate) &&
    isFiniteNumber(serviceRate) &&
    isFiniteNumber(serverCount) &&
    arrivalRate > 0 &&
    serviceRate > 0 &&
    serverCount >= 1;

  if (!valid) {
    return {
      code: 'CHK-QUE-08',
      name: 'الأمان العددي لإيرلانج-سي وكفاءة الموارد',
      nameEn: 'Erlang-C Numerical Safety & Staffing Efficiency',
      isValid: true,
      type: 'Logical',
      priority: 'Warning',
      message: 'اجتياز CHK-QUE-08: بانتظار اكتمال معلمات الطابور الأساسية.',
      messageEn: 'CHK-QUE-08 Passed: Awaiting valid base queue parameters.',
      action: null,
      actionEn: null,
      measuredAr: '—',
      measuredEn: '—',
    };
  }

  const rhoDec = new Decimal(arrivalRate).div(new Decimal(serverCount).times(serviceRate));
  const poolLarge = serverCount > 500;
  const underUtilized = serverCount > 1 && rhoDec.lt('0.05');
  const isValid = !poolLarge && !underUtilized;
  const pctStr = rhoDec.times(100).toDecimalPlaces(2).toFixed(2);

  return {
    code: 'CHK-QUE-08',
    name: 'الأمان العددي لإيرلانج-سي وكفاءة الموارد',
    nameEn: 'Erlang-C Numerical Safety & Staffing Efficiency',
    isValid,
    type: 'Logical',
    priority: 'Warning',
    message: isValid
      ? `اجتياز CHK-QUE-08: عدد الخوادم (${serverCount}) ضمن نطاق التكرار المستقر وكفاءة التشغيل متوازنة.`
      : poolLarge
      ? `تحذير CHK-QUE-08: عدد الخوادم (${serverCount}) يتجاوز 500؛ تأكد من تفعيل حساب إيرلانج-سي التكراري لمنع الفيض العددي.`
      : `تحذير CHK-QUE-08: معدل الإشغال منخفض جداً (${pctStr}% < 5%)؛ يوجد فائض مفرط في عدد الخوادم (${serverCount}).`,
    messageEn: isValid
      ? `CHK-QUE-08 Passed: Server pool (c = ${serverCount}) is within stable Erlang-C bounds without over-staffing.`
      : poolLarge
      ? `CHK-QUE-08 Warning: Large pool (c = ${serverCount} > 500) requires stable recurrence for Erlang-C.`
      : `CHK-QUE-08 Warning: Server utilization is very low (${pctStr}% < 5%), indicating idle over-staffing across ${serverCount} servers.`,
    action: isValid
      ? null
      : poolLarge
      ? 'استخدم خوارزمية التكرار المستقر B(c, a) وتجنب حساب المضروب c! مباشرة.'
      : 'ادرس تقليص عدد الخوادم النشطة لتقليل تكلفة الخمول دون الإضرار بزمن الانتظار.',
    actionEn: isValid
      ? null
      : poolLarge
      ? 'Use stable recurrence B(c, a) instead of direct c! factorial computation.'
      : 'Consider consolidating active servers to cut idle staffing overhead.',
    measuredAr: `c = ${serverCount} · ρ = ${pctStr}%`,
    measuredEn: `c = ${serverCount} · ρ = ${pctStr}%`,
  };
}

/**
 * CHK-QUE-09: تطابق وحدة الزمن بين λ و μ وصلاحية سعة النظام المحدودة (K >= c)
 * Prevents per-minute vs per-hour unit mismatches and ensures finite queue capacity K >= c.
 */
export function checkChkQue09UnitAndCapacity(params: {
  arrivalUnit?: RateTimeUnit;
  serviceUnit?: RateTimeUnit;
  serverCount: number;
  systemCapacityK?: number | null;
}): QueuingChkResult {
  const { arrivalUnit, serviceUnit, serverCount, systemCapacityK } = params;

  const unitsMatch =
    arrivalUnit === undefined ||
    serviceUnit === undefined ||
    arrivalUnit === serviceUnit;

  const kProvided = systemCapacityK !== undefined && systemCapacityK !== null;
  const kValid =
    !kProvided ||
    (isFiniteNumber(systemCapacityK) &&
      Number.isInteger(systemCapacityK) &&
      isFiniteNumber(serverCount) &&
      new Decimal(systemCapacityK).gte(serverCount));

  const isValid = unitsMatch && kValid;

  return {
    code: 'CHK-QUE-09',
    name: 'تطابق وحدة الزمن وسعة النظام القصوى (K ≥ c)',
    nameEn: 'Rate Time-Unit Parity & System Capacity Guard (K ≥ c)',
    isValid,
    type: 'Logical',
    priority: 'Critical',
    message: isValid
      ? 'اجتياز CHK-QUE-09: وحدة زمن الوصول والخدمة متطابقتان وسعة الانتظار متسقة.'
      : !unitsMatch
      ? `فشل CHK-QUE-09: عدم تطابق وحدة الزمن بين معدل الوصول (${arrivalUnit}) ومعدل الخدمة (${serviceUnit}).`
      : `فشل CHK-QUE-09: سعة النظام الكلية K (${systemCapacityK}) يجب أن تكون عدداً صحيحاً أكبر من أو يساوي عدد الخوادم c (${serverCount}).`,
    messageEn: isValid
      ? 'CHK-QUE-09 Passed: Arrival/service rate units align and finite capacity bounds hold.'
      : !unitsMatch
      ? `CHK-QUE-09 Failed: Time-unit mismatch between arrival rate (${arrivalUnit}) and service rate (${serviceUnit}).`
      : `CHK-QUE-09 Failed: Finite system capacity K (${systemCapacityK}) must be an integer >= serverCount (${serverCount}).`,
    action: isValid
      ? null
      : !unitsMatch
      ? 'وحّد وحدة الزمن لكل من λ و μ (كلاهما بالساعة أو كلاهما بالدقيقة، اضرب/اقسم على 60).'
      : 'اجعل السعة الكلية K عدداً صحيحاً أكبر من أو يساوي عدد الخوادم c.',
    actionEn: isValid
      ? null
      : !unitsMatch
      ? 'Normalize both λ and μ to identical units (both per hour or both per minute).'
      : 'Set finite capacity K to a whole integer >= serverCount (c).',
    measuredAr: unitsMatch ? 'وحدات متطابقة' : `${arrivalUnit} ≠ ${serviceUnit}`,
    measuredEn: unitsMatch ? 'Units matched' : `${arrivalUnit} ≠ ${serviceUnit}`,
  };
}

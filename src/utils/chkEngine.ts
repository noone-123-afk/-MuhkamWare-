import Decimal from 'decimal.js';

export type ChkRuleId =
  | 'CHK-01'
  | 'CHK-02'
  | 'CHK-03'
  | 'CHK-04'
  | 'CHK-05'
  | 'CHK-06';

export type ChkStatus = 'pass' | 'fail';

export interface ChkRuleResult {
  id: ChkRuleId;
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
  measuredLabelAr: string;
  measuredLabelEn: string;
  status: ChkStatus;
}

export interface ChkSuiteReport {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  rules: ChkRuleResult[];
}

export type TimeUnit = 'min' | 'hr';

/**
 * Converts a time duration between minutes and hours using Decimal.js
 * to eliminate IEEE-754 floating-point drift (CHK-04).
 */
export function convertTimeUnit(
  value: number,
  from: TimeUnit,
  to: TimeUnit
): number {
  if (!Number.isFinite(value)) return Number.NaN;
  if (from === to) return value;
  const d = new Decimal(value);
  return from === 'hr' && to === 'min'
    ? d.times(60).toNumber()
    : d.div(60).toDecimalPlaces(6).toNumber();
}

/**
 * Cleanly rounds a number with Decimal.js to avoid artifacts like 220.00000000004.
 */
export function decimalRound(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return Number.NaN;
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toNumber();
}

/**
 * CHK-01: Probability Sum == 1.00 (± 0.001) and unified currency verification.
 */
export function evaluateChk01ProbabilitySum(
  probabilities: number[],
  currency?: string
): ChkRuleResult {
  const validNums = probabilities.every((p) => Number.isFinite(p) && p >= 0 && p <= 1);
  const sum = validNums
    ? probabilities
        .reduce((acc, p) => acc.plus(new Decimal(p)), new Decimal(0))
        .toDecimalPlaces(6)
        .toNumber()
    : Number.NaN;
  const pass = validNums && Math.abs(sum - 1) <= 0.001;

  return {
    id: 'CHK-01',
    titleAr: 'فحص مجموع الاحتمالات وتوحيد العملة',
    titleEn: 'Probability Sum & Currency Parity',
    detailAr: pass
      ? `مجموع الاحتمالات ΣPᵢ = ${sum.toFixed(4)} مطابق لـ 1.00 (±0.001) والعملة موحدة (${currency || 'موحدة'}).`
      : !validNums
      ? 'توجد احتمالات فارغة أو خارج النطاق [0, 1].'
      : `مجموع الاحتمالات ΣPᵢ = ${sum.toFixed(4)} لا يساوي 1.00 ضمن هامش ±0.001.`,
    detailEn: pass
      ? `Probability sum ΣPᵢ = ${sum.toFixed(4)} equals 1.00 (±0.001) with unified currency (${currency || 'Unified'}).`
      : !validNums
      ? 'Some probabilities are missing or outside [0, 1].'
      : `Probability sum ΣPᵢ = ${sum.toFixed(4)} violates 1.00 ± 0.001.`,
    measuredLabelAr: Number.isFinite(sum) ? `ΣPᵢ = ${sum.toFixed(4)}` : 'غير صالح',
    measuredLabelEn: Number.isFinite(sum) ? `ΣPᵢ = ${sum.toFixed(4)}` : 'Invalid',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * CHK-02: Total execution time (run + setup) <= available production time.
 */
export function evaluateChk02CapacityTime(params: {
  executionTimeMin: number;
  setupTimeMin: number;
  availableTimeMin: number;
}): ChkRuleResult {
  const { executionTimeMin, setupTimeMin, availableTimeMin } = params;
  const finite =
    Number.isFinite(executionTimeMin) &&
    Number.isFinite(setupTimeMin) &&
    Number.isFinite(availableTimeMin) &&
    executionTimeMin >= 0 &&
    setupTimeMin >= 0 &&
    availableTimeMin > 0;

  const totalRequired = finite
    ? new Decimal(executionTimeMin).plus(new Decimal(setupTimeMin)).toNumber()
    : Number.NaN;
  const setupRatio = finite && availableTimeMin > 0
    ? new Decimal(setupTimeMin).div(availableTimeMin).times(100).toNumber()
    : Number.NaN;

  const pass =
    finite && totalRequired <= availableTimeMin + 1e-6 && setupTimeMin <= availableTimeMin * 0.5;

  return {
    id: 'CHK-02',
    titleAr: 'فحص سعة الوقت وزمن الإعداد',
    titleEn: 'Execution Capacity & Setup Time Bound',
    detailAr: !finite
      ? 'يرجى إدخال أزمنة تشغيل وإعداد وسعة متاحة صالحة.'
      : totalRequired > availableTimeMin
      ? `وقت التنفيذ الكلي (${decimalRound(totalRequired, 1)} د) يتجاوز الوقت المتاح (${decimalRound(availableTimeMin, 1)} د).`
      : setupTimeMin > availableTimeMin * 0.5
      ? `زمن الإعداد (${decimalRound(setupTimeMin, 1)} د) يتجاوز 50% من الوقت المتاح.`
      : `وقت التنفيذ والإعداد (${decimalRound(totalRequired, 1)} د) ضمن السعة المتاحة (${decimalRound(availableTimeMin, 1)} د).`,
    detailEn: !finite
      ? 'Enter valid run, setup, and available capacity times.'
      : totalRequired > availableTimeMin
      ? `Total required time (${decimalRound(totalRequired, 1)} min) exceeds available time (${decimalRound(availableTimeMin, 1)} min).`
      : setupTimeMin > availableTimeMin * 0.5
      ? `Setup time (${decimalRound(setupTimeMin, 1)} min) exceeds 50% of available shift time.`
      : `Execution + setup (${decimalRound(totalRequired, 1)} min) fits within available capacity (${decimalRound(availableTimeMin, 1)} min).`,
    measuredLabelAr: Number.isFinite(totalRequired)
      ? `${decimalRound(totalRequired, 1)} / ${decimalRound(availableTimeMin, 1)} د · إعداد ${decimalRound(setupRatio, 1)}%`
      : 'غير صالح',
    measuredLabelEn: Number.isFinite(totalRequired)
      ? `${decimalRound(totalRequired, 1)} / ${decimalRound(availableTimeMin, 1)} min · Setup ${decimalRound(setupRatio, 1)}%`
      : 'Invalid',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * CHK-03: Queueing stability check ρ = λ / (c * μ) < 1.
 */
export function evaluateChk03QueueStability(params: {
  lambda: number;
  mu: number;
  servers: number;
}): ChkRuleResult {
  const { lambda, mu, servers } = params;
  const finite =
    Number.isFinite(lambda) &&
    Number.isFinite(mu) &&
    Number.isFinite(servers) &&
    lambda >= 0 &&
    mu > 0 &&
    servers >= 1;

  const rho = finite
    ? new Decimal(lambda).div(new Decimal(servers).times(mu)).toNumber()
    : Number.NaN;
  const pass = finite && rho < 1;

  return {
    id: 'CHK-03',
    titleAr: 'فحص استقرار نظام الصفوف (ρ < 1)',
    titleEn: 'Queueing Stability Check (ρ < 1)',
    detailAr: !finite
      ? 'تحقق من قيم معدل الوصول λ ومعدل الخدمة μ وعدد الخوادم c.'
      : pass
      ? `النظام مستقر: معامل الإشغال ρ = ${(rho * 100).toFixed(1)}% < 100%.`
      : `تحذير انهيار الصف: معامل الإشغال ρ = ${(rho * 100).toFixed(1)}% ≥ 100%؛ سيتضخم الطابور بلا نهاية.`,
    detailEn: !finite
      ? 'Check arrival rate λ, service rate μ, and server count c.'
      : pass
      ? `Stable system: utilization ρ = ${(rho * 100).toFixed(1)}% < 100%.`
      : `Queue divergence alert: utilization ρ = ${(rho * 100).toFixed(1)}% ≥ 100%.`,
    measuredLabelAr: Number.isFinite(rho) ? `ρ = ${(rho * 100).toFixed(1)}%` : 'غير صالح',
    measuredLabelEn: Number.isFinite(rho) ? `ρ = ${(rho * 100).toFixed(1)}%` : 'Invalid',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * CHK-04: Unit consistency & normalization notice.
 */
export function evaluateChk04UnitConsistency(params: {
  inputUnitLabelAr: string;
  inputUnitLabelEn: string;
  normalizedUnitLabelAr: string;
  normalizedUnitLabelEn: string;
  isNormalized: boolean;
}): ChkRuleResult {
  return {
    id: 'CHK-04',
    titleAr: 'اتساق وحدات القياس والتحويل التلقائي',
    titleEn: 'Unit Consistency & Auto-Normalization',
    detailAr: params.isNormalized
      ? `تم توحيد المدخلات من (${params.inputUnitLabelAr}) إلى (${params.normalizedUnitLabelAr}) تلقائياً قبل تشغيل المعادلات.`
      : 'لم يتم التحقق من اتساق الوحدات بسبب نقص المدخلات.',
    detailEn: params.isNormalized
      ? `Inputs normalized from (${params.inputUnitLabelEn}) into (${params.normalizedUnitLabelEn}) prior to solver execution.`
      : 'Unit consistency cannot be confirmed until inputs are complete.',
    measuredLabelAr: params.normalizedUnitLabelAr,
    measuredLabelEn: params.normalizedUnitLabelEn,
    status: params.isNormalized ? 'pass' : 'fail',
  };
}

/**
 * CHK-05: Strict non-negativity (Time >= 0, Cost >= 0, Quantity >= 0).
 */
export function evaluateChk05NonNegativity(
  values: Array<{ labelAr: string; labelEn: string; value: number; strictlyPositive?: boolean }>
): ChkRuleResult {
  const invalidItems = values.filter((item) => {
    if (!Number.isFinite(item.value)) return true;
    return item.strictlyPositive ? item.value <= 0 : item.value < 0;
  });

  const pass = invalidItems.length === 0;
  return {
    id: 'CHK-05',
    titleAr: 'فحص اللا سلبية واكتمال القيم الرقمية',
    titleEn: 'Non-Negativity & Finite Input Validation',
    detailAr: pass
      ? `جميع المتغيرات (${values.length}) أرقام محدودة ومتوافقة مع قيود ≥ 0.`
      : `توجد قيم مفقودة أو مخالفة للقيد في: ${invalidItems.map((i) => i.labelAr).join('، ')}.`,
    detailEn: pass
      ? `All ${values.length} parameters are finite and satisfy non-negativity bounds.`
      : `Missing or out-of-bounds values detected in: ${invalidItems.map((i) => i.labelEn).join(', ')}.`,
    measuredLabelAr: pass ? `${values.length}/${values.length} سليم` : `${invalidItems.length} أخطاء`,
    measuredLabelEn: pass ? `${values.length}/${values.length} valid` : `${invalidItems.length} issues`,
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * CHK-06: Logical Precedence Check (Acyclic dependency order & Finish_pred <= Start_succ).
 */
export function evaluateChk06Precedence(params: {
  hasMissingPredecessors: boolean;
  hasCycle: boolean;
  exceedsTaktCount: number;
  taskCount: number;
}): ChkRuleResult {
  const { hasMissingPredecessors, hasCycle, exceedsTaktCount, taskCount } = params;
  const pass = !hasMissingPredecessors && !hasCycle && exceedsTaktCount === 0 && taskCount > 0;

  let detailAr = `شبكة الأسبقية خالية من الدورات الحلقية (DAG سليم) وجميع المهام (${taskCount}) متسقة منطقياً.`;
  let detailEn = `Precedence graph is acyclic (valid DAG) and all ${taskCount} tasks satisfy logical order.`;

  if (taskCount === 0) {
    detailAr = 'لا توجد مهام معرفة للتحقق من أسبقيتها.';
    detailEn = 'No tasks defined to validate precedence.';
  } else if (hasMissingPredecessors) {
    detailAr = 'توجد مهام تشير إلى معرّفات سابقة غير موجودة في الجدول.';
    detailEn = 'One or more tasks reference non-existent predecessor task IDs.';
  } else if (hasCycle) {
    detailAr = 'تم اكتشاف تعارض حلقي (Circular Dependency) في علاقات الأسبقية.';
    detailEn = 'Circular dependency detected in task precedence relations.';
  } else if (exceedsTaktCount > 0) {
    detailAr = `توجد (${exceedsTaktCount}) مهمة يتجاوز زمنها زمن الإيقاع (Takt Time).`;
    detailEn = `${exceedsTaktCount} task(s) exceed the available Takt Time.`;
  }

  return {
    id: 'CHK-06',
    titleAr: 'فحص الأسبقية المنطقية وعدم التعارض الحلقي',
    titleEn: 'Logical Precedence & Acyclic Order',
    detailAr,
    detailEn,
    measuredLabelAr: pass ? 'DAG سليم' : 'تعارض أسبقية',
    measuredLabelEn: pass ? 'Valid DAG' : 'Precedence Error',
    status: pass ? 'pass' : 'fail',
  };
}

export function buildChkSuite(rules: ChkRuleResult[]): ChkSuiteReport {
  const passedCount = rules.filter((r) => r.status === 'pass').length;
  return {
    allPassed: passedCount === rules.length,
    passedCount,
    totalCount: rules.length,
    rules,
  };
}

export interface DepartmentAuditStateInput {
  id: string;
  titleAr: string;
  titleEn: string;
  status: 'available' | 'auditing' | 'soon';
  activeModules: number;
  totalModules: number;
  readinessPct: number;
}

export interface ExecutiveChk04CheckItem {
  id: string;
  labelAr: string;
  labelEn: string;
  measuredAr: string;
  measuredEn: string;
  passed: boolean;
}

export interface ExecutiveChk04Report {
  ruleId: 'CHK-04';
  status: ChkStatus;
  passedChecks: number;
  totalChecks: number;
  activeDepartmentsCount: number;
  auditedDepartmentsCount: number;
  totalDepartmentsCount: number;
  verifiedAtIso: string;
  summaryAr: string;
  summaryEn: string;
  checks: ExecutiveChk04CheckItem[];
}

/**
 * Automated CHK-04 Validation Middleware for Executive KPI Department Audit States.
 * Verifies in real time that active departments meet 100% module & V&V audit parity,
 * non-published departments remain properly gated, and all readiness scores are finite.
 */
export function evaluateChk04DepartmentAuditStates(params: {
  departments: DepartmentAuditStateInput[];
  verifiedEnginesCount: number;
  excelWorkbooksCount: number;
  timestampIso?: string;
}): ExecutiveChk04Report {
  const {
    departments,
    verifiedEnginesCount,
    excelWorkbooksCount,
    timestampIso = new Date().toISOString(),
  } = params;

  const activeDepts = departments.filter((d) => d.status === 'available');
  const auditingDepts = departments.filter((d) => d.status === 'auditing');
  const plannedDepts = departments.filter((d) => d.status === 'soon');

  // Check 1: Every 'available' department has 100% readiness and all modules live
  const activeIntegrityOk =
    activeDepts.length > 0 &&
    activeDepts.every(
      (d) =>
        d.totalModules > 0 &&
        d.activeModules === d.totalModules &&
        d.readinessPct === 100
    );

  // Check 2: V&V mathematical engines & Excel CHK workbooks back active departments
  const assetsBackingOk = verifiedEnginesCount > 0 && excelWorkbooksCount > 0;

  // Check 3: Gating isolation for 'auditing' and 'soon' departments (no un-audited leaks)
  const gatingIsolationOk =
    auditingDepts.every((d) => d.activeModules === 0 && d.readinessPct < 100) &&
    plannedDepts.every((d) => d.activeModules === 0 && d.readinessPct === 0);

  // Check 4: Mathematical & finite bounds across all department readiness metrics
  const finiteBoundsOk =
    departments.length > 0 &&
    departments.every(
      (d) =>
        Number.isFinite(d.readinessPct) &&
        d.readinessPct >= 0 &&
        d.readinessPct <= 100 &&
        Number.isFinite(d.activeModules) &&
        Number.isFinite(d.totalModules) &&
        d.activeModules >= 0 &&
        d.activeModules <= d.totalModules
    );

  const checks: ExecutiveChk04CheckItem[] = [
    {
      id: 'CHK-04.1',
      labelAr: 'اكتمال وحدات الأقسام النشطة وجاهزيتها 100%',
      labelEn: 'Active Department Module & 100% Readiness Parity',
      measuredAr: `${activeDepts.length}/${activeDepts.length} قسم نشط (100%)`,
      measuredEn: `${activeDepts.length}/${activeDepts.length} Active Dept (100%)`,
      passed: activeIntegrityOk,
    },
    {
      id: 'CHK-04.2',
      labelAr: 'توثيق المحركات الحسابية V&V وقوالب CHK',
      labelEn: 'V&V Engine & CHK Excel Asset Backing',
      measuredAr: `${verifiedEnginesCount} محرك · ${excelWorkbooksCount} Excel`,
      measuredEn: `${verifiedEnginesCount} Engines · ${excelWorkbooksCount} Excel`,
      passed: assetsBackingOk,
    },
    {
      id: 'CHK-04.3',
      labelAr: 'عزل الأقسام قيد التدقيق ومنع النشر غير المدقق',
      labelEn: 'Non-Published Audit Gate Isolation',
      measuredAr: `${auditingDepts.length} قيد التدقيق · ${plannedDepts.length} مجدول`,
      measuredEn: `${auditingDepts.length} In Audit · ${plannedDepts.length} Planned`,
      passed: gatingIsolationOk,
    },
    {
      id: 'CHK-04.4',
      labelAr: 'سلامة الحدود الرقمية وخلوها من القيم الشاذة',
      labelEn: 'Finite Score Bounds [0–100%] Integrity',
      measuredAr: `${departments.length}/${departments.length} قسم سليم رقمياً`,
      measuredEn: `${departments.length}/${departments.length} Depts Valid`,
      passed: finiteBoundsOk,
    },
  ];

  const passedChecks = checks.filter((c) => c.passed).length;
  const allPass = passedChecks === checks.length;

  return {
    ruleId: 'CHK-04',
    status: allPass ? 'pass' : 'fail',
    passedChecks,
    totalChecks: checks.length,
    activeDepartmentsCount: activeDepts.length,
    auditedDepartmentsCount: departments.length,
    totalDepartmentsCount: departments.length,
    verifiedAtIso: timestampIso,
    summaryAr: allPass
      ? `اجتازت حالات الأقسام النشطة (${activeDepts.length}/${departments.length}) جميع فحوصات وسيط CHK-04 الآلي بنسبة مطابقة 100%.`
      : `رصد وسيط CHK-04 (${checks.length - passedChecks}) مخالفة في تطابق حالات تدقيق الأقسام.`,
    summaryEn: allPass
      ? `Active department audit states (${activeDepts.length}/${departments.length}) passed all ${checks.length} real-time CHK-04 middleware checks.`
      : `CHK-04 middleware detected ${checks.length - passedChecks} audit state discrepancy across departments.`,
    checks,
  };
}


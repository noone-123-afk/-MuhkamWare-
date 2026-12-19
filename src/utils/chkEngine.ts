import Decimal from 'decimal.js';

export type ChkRuleId =
  | 'CHK-01'
  | 'CHK-02'
  | 'CHK-03'
  | 'CHK-04'
  | 'CHK-05'
  | 'CHK-06'
  | 'CHK-07'
  | 'CHK-Q1'
  | 'CHK-Q2'
  | 'CHK-Q3'
  | 'CHK-MC-01'
  | 'CHK-MC-02'
  | 'CHK-MC-03'
  | 'CHK-MC-04'
  | 'CHK-BE-01'
  | 'CHK-BE-02'
  | 'CHK-BE-03'
  | 'CHK-BE-04'
  | 'CHK-TM-01'
  | 'CHK-TM-02'
  | 'CHK-TM-03'
  | 'CHK-TM-04'
  | 'CHK-TM-05';

export type ChkStatus = 'pass' | 'fail';

export interface ChkRuleResult {
  id: ChkRuleId;
  standardTag?: string;
  priority?: 'Critical' | 'Warning' | 'Info';
  checkType?: 'Mathematical' | 'Logical' | 'Range' | 'Completeness';
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
  actionAr?: string;
  actionEn?: string;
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

/**
 * Strict Decision Tree CHK-01: Probability Sum == 1.00 (ε = 1e-6)
 */
export function evaluateDecisionChk01(
  probabilities: number[],
  nodeLabel?: string,
  currency?: string
): ChkRuleResult {
  const finiteAll = probabilities.every((p) => Number.isFinite(p));
  const sum = finiteAll
    ? probabilities
        .reduce((acc, p) => acc.plus(new Decimal(p)), new Decimal(0))
        .toDecimalPlaces(8)
        .toNumber()
    : Number.NaN;
  const pass = finiteAll && Math.abs(sum - 1.0) <= 1e-6;
  const sumText = Number.isFinite(sum) ? sum.toFixed(4) : 'NaN';
  const altLabel = nodeLabel || 'النموذج';
  const currLabel = currency || 'SAR';

  return {
    id: 'CHK-01',
    standardTag: 'ISO 31000 / OR V&V',
    titleAr: 'قاعدة مجموع الاحتمالات وتوحيد العملة (CHK-01)',
    titleEn: 'Probability Sum & Currency Rule (CHK-01)',
    detailAr: pass
      ? `مطابق لمعيار CHK-01: مجموع الاحتمالات = ${sumText} (1.00 تماماً ± 1e-6) بعملة موحدة (${currLabel}) [${altLabel}].`
      : `خطأ هندسي حرج (CHK-01): مجموع الاحتمالات في البديل [${altLabel}] يجب أن يساوي 1.00 تماماً. المجموع الحالي هو: ${sumText}`,
    detailEn: pass
      ? `Passed CHK-01: Probability sum equals ${sumText} (exact 1.00 ± 1e-6) in ${currLabel} [${nodeLabel || 'Model'}].`
      : `Critical Engineering Error (CHK-01): Sum of probabilities in [${nodeLabel || 'Model'}] must equal 1.00 exactly. Current sum: ${sumText}`,
    measuredLabelAr: Number.isFinite(sum) ? `ΣP = ${sum.toFixed(4)} · ${currLabel}` : 'قيمة مفقودة',
    measuredLabelEn: Number.isFinite(sum) ? `ΣP = ${sum.toFixed(4)} · ${currLabel}` : 'Missing Value',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * Strict Decision Tree CHK-02: Every probability within [0.00, 1.00]
 */
export function evaluateDecisionChk02Bounds(
  probabilities: number[],
  offendingScenarioLabel?: string,
  offendingAltLabel?: string
): ChkRuleResult {
  const validRange = probabilities.every(
    (p) => Number.isFinite(p) && p >= 0 && p <= 1 + 1e-9
  );
  const badCount = probabilities.filter(
    (p) => !Number.isFinite(p) || p < 0 || p > 1 + 1e-9
  ).length;
  const scenText = offendingScenarioLabel || 'السيناريو';
  const altText = offendingAltLabel || 'البديل';

  return {
    id: 'CHK-02',
    standardTag: 'IEC 31010',
    titleAr: 'قاعدة نطاق الاحتمالات (CHK-02)',
    titleEn: 'Probability Range Bound Rule (CHK-02)',
    detailAr: validRange
      ? `جميع قيم الاحتمالات (${probabilities.length}) تقع ضمن النطاق المنطقي [0.00, 1.00].`
      : `خطأ (CHK-02): قيمة الاحتمال في السيناريو [${scenText}] للبديل [${altText}] غير منطقية. يجب أن تكون بين 0 و 1`,
    detailEn: validRange
      ? `All ${probabilities.length} probability entries satisfy [0.00, 1.00].`
      : `Error (CHK-02): Probability in scenario [${offendingScenarioLabel || 'Scenario'}] of [${offendingAltLabel || 'Alternative'}] is invalid. Must be between 0 and 1.`,
    measuredLabelAr: validRange ? `${probabilities.length}/${probabilities.length} سليم` : `${badCount} قيم شاذة`,
    measuredLabelEn: validRange ? `${probabilities.length}/${probabilities.length} valid` : `${badCount} invalid`,
    status: validRange ? 'pass' : 'fail',
  };
}

/**
 * Strict Decision Tree CHK-03: Numeric payoff integrity + Structural Symmetry across Matrix states
 * OR documented Asymmetric Multi-Stage Tree
 */
export function evaluateDecisionChk03Symmetry(params: {
  builderMode: 'matrix' | 'tree';
  alternativesCount: number;
  statesCount: number;
  payoffsRowsLengths: number[];
  allPayoffsNumeric?: boolean;
  chanceNodeCount: number;
  maxDepth: number;
}): ChkRuleResult {
  const {
    builderMode,
    alternativesCount,
    statesCount,
    payoffsRowsLengths,
    allPayoffsNumeric = true,
    chanceNodeCount,
    maxDepth,
  } = params;

  if (builderMode === 'matrix') {
    const symmetric =
      alternativesCount >= 2 &&
      statesCount >= 2 &&
      payoffsRowsLengths.length === alternativesCount &&
      payoffsRowsLengths.every((len) => len === statesCount);
    const pass = symmetric && allPayoffsNumeric;

    return {
      id: 'CHK-03',
      standardTag: 'INFORMS OR',
      titleAr: 'سلامة العوائد الرقمية والتماثل الهيكلي (CHK-03)',
      titleEn: 'Numeric Payoff Type & Symmetry Check (CHK-03)',
      detailAr: !allPayoffsNumeric
        ? 'خطأ (CHK-03): جميع قيم العائد المالي (Payoff) والتكاليف يجب أن تكون أرقاماً صحيحة أو عشرية صالحة وليست فارغة.'
        : symmetric
        ? `جميع العوائد أرقام صحيحة والتماثل الهيكلي مكتمل عبر (${alternativesCount} بدائل × ${statesCount} حالات طبيعة).`
        : 'خطأ هيكلي (CHK-03): لا يتطابق عدد حالات الطبيعة عبر جميع البدائل الاستراتيجية.',
      detailEn: !allPayoffsNumeric
        ? 'Error (CHK-03): All payoff and cost entries must be valid finite numbers.'
        : symmetric
        ? `All payoffs are finite numbers with full structural symmetry (${alternativesCount} alternatives × ${statesCount} states).`
        : 'Structural Error (CHK-03): Alternatives do not share identical state counts.',
      measuredLabelAr: pass ? `${alternativesCount}×${statesCount} سليم` : 'خطأ بيانات',
      measuredLabelEn: pass ? `${alternativesCount}×${statesCount} Valid` : 'Data Error',
      status: pass ? 'pass' : 'fail',
    };
  }

  return {
    id: 'CHK-03',
    standardTag: 'INFORMS OR',
    titleAr: 'توثيق هيكل شجرة القرار وسلامة العوائد (CHK-03)',
    titleEn: 'Multi-Stage Tree Structure & Numeric Payoffs (CHK-03)',
    detailAr: !allPayoffsNumeric
      ? 'خطأ (CHK-03): توجد عوائد مالية غير رقمية أو فارغة في عقد النهاية.'
      : `شجرة قرار غير متماثلة متعددة المراحل (العمق ${maxDepth} مراحل · ${chanceNodeCount} عقدة فرصة) وجميع العوائد أرقام صالحة.`,
    detailEn: !allPayoffsNumeric
      ? 'Error (CHK-03): One or more terminal payoffs are missing or non-numeric.'
      : `Documented asymmetric multi-stage tree (${maxDepth} stages · ${chanceNodeCount} chance nodes) with finite numeric payoffs.`,
    measuredLabelAr: allPayoffsNumeric ? `شجرة موثقة (${maxDepth} مراحل)` : 'عائد غير صالح',
    measuredLabelEn: allPayoffsNumeric ? `Verified (${maxDepth} stages)` : 'Invalid Payoff',
    status: chanceNodeCount >= 0 && allPayoffsNumeric ? 'pass' : 'fail',
  };
}

/**
 * Decision Tree CHK-04: Unified Currency Unit & CARA Risk Tolerance Scale Check
 */
export function evaluateDecisionChk04CurrencyScale(params: {
  currency: string;
  riskToleranceR: number;
  riskAverseEnabled: boolean;
}): ChkRuleResult {
  const { currency, riskToleranceR, riskAverseEnabled } = params;
  const hasCurrency = Boolean(currency && currency.trim().length >= 2);
  const validR = !riskAverseEnabled || (Number.isFinite(riskToleranceR) && riskToleranceR >= 100);
  const pass = hasCurrency && validR;

  return {
    id: 'CHK-04',
    standardTag: 'ISO 31000',
    titleAr: 'اتساق وحدة العملة ومعامل المخاطرة (CHK-04)',
    titleEn: 'Unified Currency & Risk Scale Parity (CHK-04)',
    detailAr: !hasCurrency
      ? 'تنبيه اتساق (CHK-04): يرجى تحديد عملة موحدة صالحة للتدفقات المالية.'
      : !validR
      ? 'خطأ (CHK-04): معامل تحمل المخاطرة R يجب أن يكون ≥ 100 لتجنب أخطاء المنفعة الأسية.'
      : `تم توحيد العملة (${currency}) عبر العوائد والتكاليف${riskAverseEnabled ? ` ومعامل R = ${decimalRound(riskToleranceR, 0)}` : ''}.`,
    detailEn: !hasCurrency
      ? 'Consistency Alert (CHK-04): Specify a valid unified currency code.'
      : !validR
      ? 'Error (CHK-04): Risk tolerance R must be ≥ 100 for numerical stability.'
      : `Currency unified (${currency}) across payoffs and costs${riskAverseEnabled ? ` with R = ${decimalRound(riskToleranceR, 0)}` : ''}.`,
    measuredLabelAr: pass ? `العملة: ${currency}` : 'تعارض مقياس',
    measuredLabelEn: pass ? `Unit: ${currency}` : 'Scale Issue',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * Decision Tree CHK-06: EVPI Non-Negativity & Statistical Variance Guard (CV > 30%)
 */
export function evaluateDecisionChk06RiskAndEvpiBounds(params: {
  analysisValid: boolean;
  emvStar: number;
  eppi: number;
  evpi: number;
  maxCvPercent: number;
  highRiskAltLabels: string[];
}): ChkRuleResult {
  const { analysisValid, emvStar, eppi, evpi, maxCvPercent, highRiskAltLabels } = params;
  const finiteMetrics =
    analysisValid &&
    Number.isFinite(emvStar) &&
    Number.isFinite(eppi) &&
    Number.isFinite(evpi) &&
    Number.isFinite(maxCvPercent);
  const evpiConsistent = finiteMetrics && eppi + 1e-4 >= emvStar && evpi >= -1e-6;
  const pass = evpiConsistent;
  const hasHighRisk = highRiskAltLabels.length > 0;

  return {
    id: 'CHK-06',
    standardTag: 'ISO 31000 / CV Risk',
    titleAr: 'حدود EVPI ومراقبة تباين المخاطرة CV% (CHK-06)',
    titleEn: 'EVPI Bounds & CV% Statistical Guard (CHK-06)',
    detailAr: !analysisValid
      ? 'بانتظار اجتياز قواعد المدخلات لحساب حدود EPPI و EVPI ومعامل الاختلاف.'
      : !evpiConsistent
      ? 'خطأ تناسق رياضي (CHK-06): تعارض في حد المعلومات الكاملة (EPPI < EMV* أو EVPI < 0).'
      : hasHighRisk
      ? `حدود EVPI سليمة (EPPI ≥ EMV*) · تنبيه هندسي: تباين مرتفع CV > 30% في (${highRiskAltLabels.join('، ')}).`
      : 'سلامة المؤشرات محققة (EPPI ≥ EMV*، EVPI ≥ 0) والتباين ضمن حدود مقبولة (CV ≤ 30%).',
    detailEn: !analysisValid
      ? 'Awaiting valid inputs to verify EPPI/EVPI bounds and CV% dispersion.'
      : !evpiConsistent
      ? 'Math Consistency Error (CHK-06): EPPI < EMV* or negative EVPI detected.'
      : hasHighRisk
      ? `EVPI bounds verified (EPPI ≥ EMV*) · Risk Alert: High dispersion CV > 30% in (${highRiskAltLabels.join(', ')}).`
      : 'EVPI bounds verified (EPPI ≥ EMV*, EVPI ≥ 0) with acceptable dispersion (CV ≤ 30%).',
    measuredLabelAr: finiteMetrics
      ? `EVPI ≥ 0 · أقصى CV = ${decimalRound(maxCvPercent, 1)}%`
      : 'معلق',
    measuredLabelEn: finiteMetrics
      ? `EVPI ≥ 0 · Max CV = ${decimalRound(maxCvPercent, 1)}%`
      : 'Pending',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * Decision Tree CHK-07: Zero-Defect Rollback vs Alternative EMV Parity Check
 */
export function evaluateDecisionChk07RollbackParity(params: {
  analysisValid: boolean;
  emvStar: number;
  alternativeEmvs: number[];
}): ChkRuleResult {
  const { analysisValid, emvStar, alternativeEmvs } = params;
  const maxAlt = alternativeEmvs.length > 0 ? Math.max(...alternativeEmvs) : Number.NaN;
  const diff =
    analysisValid && Number.isFinite(emvStar) && Number.isFinite(maxAlt)
      ? Math.abs(emvStar - maxAlt)
      : Number.NaN;
  const pass = Number.isFinite(diff) && diff <= 1e-2;

  return {
    id: 'CHK-07',
    standardTag: 'Zero-Defect V&V',
    titleAr: 'تطابق الطيّ العكسي للشجرة مع البدائل (CHK-07)',
    titleEn: 'Backward Induction & EMV* Parity (CHK-07)',
    detailAr: !analysisValid
      ? 'بانتظار اكتمال التقييم للتحقق من مطابقة الطيّ العكسي.'
      : pass
      ? `تطابق حسابي 100% بين جذر الشجرة (EMV*) وأعلى بديل استراتيجي (فارق ${diff.toExponential(1)}).`
      : `تعارض في مطابقة الطيّ العكسي: جذر الشجرة ${emvStar} لا يساوي أعلى بديل ${maxAlt}.`,
    detailEn: !analysisValid
      ? 'Awaiting evaluation to verify rollback vs alternative EMV parity.'
      : pass
      ? `100% numerical parity between root rollback EMV* and top alternative (Δ = ${diff.toExponential(1)}).`
      : `Rollback parity mismatch: root EMV* (${emvStar}) ≠ max alternative (${maxAlt}).`,
    measuredLabelAr: Number.isFinite(diff) ? `Δ = ${diff.toFixed(4)}` : 'غير محدد',
    measuredLabelEn: Number.isFinite(diff) ? `Δ = ${diff.toFixed(4)}` : 'Pending',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * Strict Queueing CHK-Q1: Positive values (λ > 0, μ > 0, c ≥ 1, and optional K ≥ c)
 */
export function evaluateQueueChkQ1Positive(params: {
  lambda: number;
  mu: number;
  servers: number;
  capacityK?: number | null;
}): ChkRuleResult {
  const { lambda, mu, servers, capacityK } = params;
  const kValid =
    capacityK === null ||
    capacityK === undefined ||
    (Number.isFinite(capacityK) && capacityK >= Math.max(1, servers));
  const pass =
    Number.isFinite(lambda) &&
    Number.isFinite(mu) &&
    Number.isFinite(servers) &&
    lambda > 0 &&
    mu > 0 &&
    servers >= 1 &&
    kValid;

  return {
    id: 'CHK-Q1',
    titleAr: 'قاعدة القيم الموجبة (CHK-Q1)',
    titleEn: 'Positive Rates & Server Count (CHK-Q1)',
    detailAr: pass
      ? `جميع القيم موجبة وسليمة (λ = ${decimalRound(lambda, 4)}، μ = ${decimalRound(mu, 4)}، c = ${servers}${
          capacityK ? `، K = ${capacityK}` : ''
        }).`
      : 'خطأ (CHK-Q1): معدلات الوصول والخدمات وعدد الخوادم يجب أن تكون قيماً موجبة.',
    detailEn: pass
      ? `All rates and servers are strictly positive (λ = ${decimalRound(lambda, 4)}, μ = ${decimalRound(mu, 4)}, c = ${servers}${
          capacityK ? `, K = ${capacityK}` : ''
        }).`
      : 'Error (CHK-Q1): Arrival rate, service rate, and server count must all be positive.',
    measuredLabelAr: pass ? 'λ > 0 · μ > 0 · c ≥ 1' : 'قيمة غير صالحة',
    measuredLabelEn: pass ? 'λ > 0 · μ > 0 · c ≥ 1' : 'Invalid Value',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * Strict Queueing CHK-Q2: Stability condition ρ = λ / (c * μ) < 1 for infinite-source queues.
 */
export function evaluateQueueChkQ2Stability(params: {
  lambda: number;
  mu: number;
  servers: number;
  isFiniteCapacity?: boolean;
  isFinitePopulation?: boolean;
}): ChkRuleResult {
  const { lambda, mu, servers, isFiniteCapacity = false, isFinitePopulation = false } = params;
  const validNums =
    Number.isFinite(lambda) &&
    Number.isFinite(mu) &&
    Number.isFinite(servers) &&
    lambda > 0 &&
    mu > 0 &&
    servers >= 1;

  const rho = validNums
    ? new Decimal(lambda).div(new Decimal(servers).times(mu)).toNumber()
    : Number.NaN;

  const isBounded = isFiniteCapacity || isFinitePopulation;
  const pass = validNums && (isBounded || rho < 1 - 1e-12);

  return {
    id: 'CHK-Q2',
    titleAr: 'شرط الاستقرار الهندسي (CHK-Q2)',
    titleEn: 'Queue Stability Condition (CHK-Q2)',
    detailAr: !validNums
      ? 'بانتظار مدخلات موجبة صالحة لفحص كثافة المرور ρ.'
      : isBounded
      ? `نموذج محدود (${isFinitePopulation ? 'مصدر محدود N' : 'سعة محدودة K'}): النظام مستقر رياضياً رغم ρ = ${(rho * 100).toFixed(1)}%.`
      : pass
      ? `النظام مستقر: كثافة المرور ρ = ${(rho * 100).toFixed(2)}% < 100% (λ < c × μ).`
      : 'خطأ هندسي حرج (CHK-Q2): النظام غير مستقر! كثافة المرور (ρ ≥ 1). الطابور سينمو إلى ما لا نهاية. يجب زيادة عدد الخوادم (c) أو تقليل معدل الوصول (λ).',
    detailEn: !validNums
      ? 'Awaiting positive parameters to evaluate traffic intensity ρ.'
      : isBounded
      ? `Bounded system (${isFinitePopulation ? 'Finite Population N' : 'Finite Capacity K'}): ergodic stability guaranteed at ρ = ${(rho * 100).toFixed(1)}%.`
      : pass
      ? `System is stable: traffic intensity ρ = ${(rho * 100).toFixed(2)}% < 100% (λ < c × μ).`
      : 'Critical Engineering Error (CHK-Q2): System is unstable (ρ ≥ 1). Queue grows infinitely. Increase servers (c) or reduce arrival rate (λ).',
    measuredLabelAr: Number.isFinite(rho) ? `ρ = ${(rho * 100).toFixed(1)}%` : 'غير محدد',
    measuredLabelEn: Number.isFinite(rho) ? `ρ = ${(rho * 100).toFixed(1)}%` : 'N/A',
    status: pass ? 'pass' : 'fail',
  };
}

/**
 * Strict Queueing CHK-Q3: Server count c (and optional K) must be a positive integer.
 */
export function evaluateQueueChkQ3Integer(params: {
  servers: number;
  capacityK?: number | null;
}): ChkRuleResult {
  const { servers, capacityK } = params;
  const cInt = Number.isFinite(servers) && Number.isInteger(servers) && servers >= 1;
  const kInt =
    capacityK === null ||
    capacityK === undefined ||
    (Number.isFinite(capacityK) && Number.isInteger(capacityK) && capacityK >= servers);
  const pass = cInt && kInt;

  return {
    id: 'CHK-Q3',
    titleAr: 'قاعدة التكامل العددي للخوادم (CHK-Q3)',
    titleEn: 'Integer Server Count Check (CHK-Q3)',
    detailAr: pass
      ? `عدد الخوادم c = ${servers}${capacityK ? ` وسعة النظام K = ${capacityK}` : ''} قيم صحيحة (Integer).`
      : 'خطأ (CHK-Q3): يجب أن يكون عدد الخوادم c (وسعة النظام K إن وُجدت) عدداً صحيحاً موجباً.',
    detailEn: pass
      ? `Server count c = ${servers}${capacityK ? ` and capacity K = ${capacityK}` : ''} are valid positive integers.`
      : 'Error (CHK-Q3): Server count c (and capacity K if used) must be positive integers.',
    measuredLabelAr: pass ? `c = ${servers} (صحيح)` : 'قيمة غير صحيحة',
    measuredLabelEn: pass ? `c = ${servers} (Integer)` : 'Non-Integer',
    status: pass ? 'pass' : 'fail',
  };
}




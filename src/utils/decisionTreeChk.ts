import Decimal from 'decimal.js';
import type { ChkRuleResult, ChkSuiteReport } from './chkEngine';

export type ChkCheckType = 'Mathematical' | 'Logical' | 'Range' | 'Completeness';
export type ChkPriority = 'Critical' | 'Warning' | 'Info';
export type DecisionChkRuleCode =
  | 'CHK-01'
  | 'CHK-02'
  | 'CHK-03'
  | 'CHK-04'
  | 'CHK-05'
  | 'CHK-06'
  | 'CHK-07';

export interface DecisionChkValidationOutput {
  code: DecisionChkRuleCode;
  nameAr: string;
  nameEn: string;
  checkType: ChkCheckType;
  priority: ChkPriority;
  standardTag: string;
  isValid: boolean;
  message: string;
  messageEn: string;
  action: string;
  actionEn: string;
  measuredAr: string;
  measuredEn: string;
}

/**
 * CHK-01: مجموع الاحتمالات (Probability Sum)
 * الشرط الرياضي: |ΣP_i - 1.0| ≤ 0.001 باستخدام Decimal.js
 * الأولوية: Critical | النوع: Mathematical
 */
export function validateChk01ProbabilitySum(
  probabilities: Array<number | null | undefined>,
  tolerance = 0.001,
  nodeLabel?: string
): DecisionChkValidationOutput {
  const allFinite =
    probabilities.length > 0 &&
    probabilities.every((p) => typeof p === 'number' && Number.isFinite(p));

  const sumDec = allFinite
    ? probabilities.reduce(
        (acc, p) => acc.plus(new Decimal(p as number)),
        new Decimal(0)
      )
    : null;

  const diffDec = sumDec ? sumDec.minus(1).abs() : null;
  const isValid = Boolean(diffDec && diffDec.lte(tolerance));
  const sumStr = sumDec ? sumDec.toDecimalPlaces(4).toFixed(4) : 'NaN';
  const targetLabel = nodeLabel ? ` [${nodeLabel}]` : '';

  return {
    code: 'CHK-01',
    nameAr: 'مجموع الاحتمالات (ΣP_i = 1.0)',
    nameEn: 'Probability Sum (ΣP_i = 1.0)',
    checkType: 'Mathematical',
    priority: 'Critical',
    standardTag: 'ISO 31000 / Mathematical',
    isValid,
    message: isValid
      ? `اجتياز CHK-01: مجموع الاحتمالات${targetLabel} يساوي ${sumStr} ضمن التسامح ±${tolerance}.`
      : `فشل CHK-01: مجموع الاحتمالات${targetLabel} هو ${sumStr} ولا يساوي 1.000 (±${tolerance}).`,
    messageEn: isValid
      ? `CHK-01 Passed: Probability sum${targetLabel} equals ${sumStr} (±${tolerance}).`
      : `CHK-01 Failed: Probability sum${targetLabel} is ${sumStr}, violating 1.000 (±${tolerance}).`,
    action: isValid
      ? 'لا يلزم أي إجراء؛ التوزيع الاحتمالي مكتمل.'
      : 'اضبط احتمالات الحالات يدوياً أو استخدم زر "ضبط لـ 100%" ليصبح المجموع مساوياً لـ 1.0 تماماً.',
    actionEn: isValid
      ? 'No action required; probability distribution is complete.'
      : 'Adjust state probabilities manually or click "Normalize 100%" so the sum equals 1.0 exactly.',
    measuredAr: `ΣP = ${sumStr}`,
    measuredEn: `ΣP = ${sumStr}`,
  };
}

/**
 * CHK-02: نطاق الاحتمالات (Probability Bounds)
 * الشرط الرياضي: ∀i: 0 ≤ P_i ≤ 1
 * الأولوية: Critical | النوع: Range
 */
export function validateChk02ProbabilityRange(
  probabilities: Array<number | null | undefined>,
  labels?: string[]
): DecisionChkValidationOutput {
  const invalidIndices: number[] = [];

  probabilities.forEach((p, idx) => {
    if (typeof p !== 'number' || !Number.isFinite(p)) {
      invalidIndices.push(idx);
      return;
    }
    const d = new Decimal(p);
    if (d.lt(0) || d.gt(1)) {
      invalidIndices.push(idx);
    }
  });

  const isValid = probabilities.length > 0 && invalidIndices.length === 0;
  const badNames = invalidIndices
    .map((idx) => labels?.[idx] || `#${idx + 1}`)
    .join('، ');

  return {
    code: 'CHK-02',
    nameAr: 'نطاق الاحتمالات (0 ≤ P_i ≤ 1)',
    nameEn: 'Probability Range (0 ≤ P_i ≤ 1)',
    checkType: 'Range',
    priority: 'Critical',
    standardTag: 'IEC 31010 / Range',
    isValid,
    message: isValid
      ? `اجتياز CHK-02: جميع الاحتمالات (${probabilities.length}) تقع ضمن النطاق المنطقي [0, 1].`
      : `فشل CHK-02: توجد قيم احتمالات خارج النطاق [0, 1] أو مفقودة في (${badNames || 'البيانات'}).`,
    messageEn: isValid
      ? `CHK-02 Passed: All ${probabilities.length} probabilities lie within [0, 1].`
      : `CHK-02 Failed: Invalid or out-of-range probabilities detected in (${badNames || 'inputs'}).`,
    action: isValid
      ? 'لا يلزم أي إجراء.'
      : 'أدخل قيماً عشرية بين 0 و 1 (أو نسبة مئوية بين 0% و 100%) لكل حالة طبيعة.',
    actionEn: isValid
      ? 'No action required.'
      : 'Enter probabilities strictly between 0 and 1 (0% to 100%) for every state.',
    measuredAr: isValid
      ? `${probabilities.length}/${probabilities.length} ضمن [0, 1]`
      : `${invalidIndices.length} قيم مخالفة`,
    measuredEn: isValid
      ? `${probabilities.length}/${probabilities.length} in [0, 1]`
      : `${invalidIndices.length} invalid`,
  };
}

/**
 * CHK-03: عدد البدائل (Alternatives & States Count)
 * الشرط المنطقي: m ≥ 2 (و n ≥ 2 في وضع المصفوفة)
 * الأولوية: Critical | النوع: Logical
 */
export function validateChk03AlternativesCount(
  alternativesCount: number,
  statesCount = 2
): DecisionChkValidationOutput {
  const mValid = Number.isInteger(alternativesCount) && alternativesCount >= 2;
  const nValid = Number.isInteger(statesCount) && statesCount >= 2;
  const isValid = mValid && nValid;

  return {
    code: 'CHK-03',
    nameAr: 'عدد البدائل الاستراتيجية (m ≥ 2)',
    nameEn: 'Decision Alternatives Count (m ≥ 2)',
    checkType: 'Logical',
    priority: 'Critical',
    standardTag: 'INFORMS OR / Logical',
    isValid,
    message: isValid
      ? `اجتياز CHK-03: تتوفر بدائل كافية للمفاضلة (${alternativesCount} بدائل × ${statesCount} حالات).`
      : `فشل CHK-03: يجب توفر بديلين استراتيجيين وحالتين على الأقل (الحالي: ${alternativesCount} بديل، ${statesCount} حالة).`,
    messageEn: isValid
      ? `CHK-03 Passed: Sufficient decision options (${alternativesCount} alternatives × ${statesCount} states).`
      : `CHK-03 Failed: At least 2 alternatives and 2 states are required (current: ${alternativesCount} alt, ${statesCount} states).`,
    action: isValid
      ? 'لا يلزم أي إجراء.'
      : 'أضف بديل قرار واحداً على الأقل أو حالة طبيعة إضافية لتفعيل المقارنة الهندسية.',
    actionEn: isValid
      ? 'No action required.'
      : 'Add at least 2 decision alternatives and 2 nature states to enable valid decision comparison.',
    measuredAr: `m = ${alternativesCount} · n = ${statesCount}`,
    measuredEn: `m = ${alternativesCount} · n = ${statesCount}`,
  };
}

/**
 * CHK-04: اكتمال مصفوفة العوائد (Matrix Payoff Completeness)
 * الشرط: جميع V_ij معرّفة ومحدودة (لا توجد null أو undefined أو NaN)
 * الأولوية: Critical | النوع: Completeness
 */
export function validateChk04MatrixCompleteness(
  payoffs: Array<Array<number | null | undefined>>,
  expectedAlternatives: number,
  expectedStates: number,
  allowAsymmetricRows = false
): DecisionChkValidationOutput {
  let missingCount = 0;
  let totalCells = 0;
  let shapeValid = payoffs.length === expectedAlternatives && expectedAlternatives > 0;

  for (let i = 0; i < payoffs.length; i++) {
    const row = payoffs[i];
    if (!Array.isArray(row) || (!allowAsymmetricRows && row.length !== expectedStates) || (allowAsymmetricRows && row.length === 0)) {
      shapeValid = false;
    }
    if (Array.isArray(row)) {
      totalCells += row.length;
      for (let j = 0; j < row.length; j++) {
        const val = row[j];
        if (val === null || val === undefined || typeof val !== 'number' || !Number.isFinite(val)) {
          missingCount++;
        }
      }
    }
  }

  if (!allowAsymmetricRows) {
    totalCells = Math.max(0, expectedAlternatives * expectedStates);
  }
  const isValid = shapeValid && missingCount === 0 && totalCells > 0;

  return {
    code: 'CHK-04',
    nameAr: 'اكتمال مصفوفة العوائد (V_ij)',
    nameEn: 'Payoff Matrix Completeness (V_ij)',
    checkType: 'Completeness',
    priority: 'Critical',
    standardTag: 'Zero-Defect / Completeness',
    isValid,
    message: isValid
      ? `اجتياز CHK-04: جميع خلايا العوائد (${totalCells}/${totalCells}) معرّفة بأرقام صحيحة أو عشرية.`
      : `فشل CHK-04: المصفوفة غير مكتملة — يوجد ${missingCount} خلية فارغة/غير رقمية أو عدم تطابق في الأبعاد.`,
    messageEn: isValid
      ? `CHK-04 Passed: All ${totalCells}/${totalCells} payoff cells are defined finite numbers.`
      : `CHK-04 Failed: Incomplete matrix — ${missingCount} undefined/non-numeric cell(s) or dimension mismatch.`,
    action: isValid
      ? 'لا يلزم أي إجراء.'
      : 'أدخل قيمة رقمية صالحة (موجبة أو صفر أو سالبة للخسارة) في كل خلية مظللة بالأحمر.',
    actionEn: isValid
      ? 'No action required.'
      : 'Fill every highlighted payoff cell with a valid finite number (negative values allowed for losses).',
    measuredAr: isValid ? `${totalCells}/${totalCells} خلية مكتملة` : `${missingCount} خلية ناقصة`,
    measuredEn: isValid ? `${totalCells}/${totalCells} complete` : `${missingCount} missing`,
  };
}

/**
 * CHK-05: اتساق العملة (Currency Consistency)
 * الشرط: جميع العوائد والتكاليف تستخدم نفس رمز العملة الموحد
 * الأولوية: Warning | النوع: Logical
 */
export function validateChk05CurrencyConsistency(
  currencies: Array<string | null | undefined>
): DecisionChkValidationOutput {
  const cleaned = currencies
    .map((c) => (c ?? '').trim().toUpperCase())
    .filter(Boolean);
  const unique = Array.from(new Set(cleaned));
  const isValid = cleaned.length > 0 && unique.length === 1;
  const activeCurrency = unique[0] || 'N/A';

  return {
    code: 'CHK-05',
    nameAr: 'اتساق وحدة العملة الموحدة',
    nameEn: 'Unified Currency Consistency',
    checkType: 'Logical',
    priority: 'Warning',
    standardTag: 'ISO 31000 / Logical',
    isValid,
    message: isValid
      ? `اجتياز CHK-05: جميع التدفقات والعوائد والتكاليف موحدة بعملة (${activeCurrency}).`
      : `تحذير CHK-05: تم رصد تعدد أو غياب في عملات القياس (${unique.join(', ') || 'غير محدد'}).`,
    messageEn: isValid
      ? `CHK-05 Passed: All payoffs and costs share unified currency (${activeCurrency}).`
      : `CHK-05 Warning: Mixed or missing currency units detected (${unique.join(', ') || 'None'}).`,
    action: isValid
      ? 'لا يلزم أي إجراء.'
      : 'اختر عملة موحدة واحدة وحوّل جميع العوائد وتكلفة الدراسة إليها قبل مقارنة البدائل.',
    actionEn: isValid
      ? 'No action required.'
      : 'Select one unified currency and convert all payoffs and study costs into that currency.',
    measuredAr: isValid ? `العملة: ${activeCurrency}` : 'تعارض عملة',
    measuredEn: isValid ? `Unit: ${activeCurrency}` : 'Mixed Units',
  };
}

/**
 * CHK-06: اللا سلبية للتكلفة (Cost Non-Negativity)
 * الشرط الرياضي: C_study ≥ 0 وكذلك التكاليف المبدئية ≥ 0
 * الأولوية: Critical | النوع: Range
 */
export function validateChk06StudyCostNonNegative(
  studyCost: number | null | undefined,
  upfrontCosts: Array<number | null | undefined> = []
): DecisionChkValidationOutput {
  const studyFinite = typeof studyCost === 'number' && Number.isFinite(studyCost);
  const studyOk = studyFinite && new Decimal(studyCost as number).gte(0);

  const badUpfrontCount = upfrontCosts.filter(
    (c) => typeof c !== 'number' || !Number.isFinite(c) || new Decimal(c).lt(0)
  ).length;

  const isValid = studyOk && badUpfrontCount === 0;
  const formattedStudy = studyFinite
    ? new Decimal(studyCost as number).toDecimalPlaces(2).toNumber().toLocaleString('en-US')
    : 'NaN';

  return {
    code: 'CHK-06',
    nameAr: 'اللا سلبية للتكاليف (C_study ≥ 0)',
    nameEn: 'Cost Non-Negativity (C_study ≥ 0)',
    checkType: 'Range',
    priority: 'Critical',
    standardTag: 'Zero-Defect / Range',
    isValid,
    message: isValid
      ? `اجتياز CHK-06: تكلفة الدراسة (${formattedStudy}) والتكاليف المبدئية تستوفي شرط ≥ 0.`
      : `فشل CHK-06: تم رصد تكلفة سالبة أو مفقودة (${!studyOk ? 'C_study' : `${badUpfrontCount} تكلفة مبدئية`}).`,
    messageEn: isValid
      ? `CHK-06 Passed: Study cost (${formattedStudy}) and upfront costs satisfy ≥ 0.`
      : `CHK-06 Failed: Negative or missing cost detected (${!studyOk ? 'C_study' : `${badUpfrontCount} upfront cost(s)`}).`,
    action: isValid
      ? 'لا يلزم أي إجراء.'
      : 'عدّل تكلفة الدراسة والتكاليف المبدئية لتكون قيماً موجبة أو صفراً (≥ 0).',
    actionEn: isValid
      ? 'No action required.'
      : 'Update study cost and upfront costs to non-negative values (≥ 0).',
    measuredAr: `C_study = ${formattedStudy}`,
    measuredEn: `C_study = ${formattedStudy}`,
  };
}

/**
 * CHK-07: منطقية EVPI وصافي القيمة المتوقعة (EVPI Sanity & Net EMV)
 * الشرط الرياضي: EVPI = EPPI - EMV* ≥ 0 وصحة حساب Net EMV = EMV* - C_study
 * الأولوية: Warning | النوع: Mathematical
 */
export function validateChk07EvpiSanity(params: {
  calculationsReady: boolean;
  emvStar: number;
  eppi: number;
  evpi: number;
  studyCost: number;
}): DecisionChkValidationOutput {
  const { calculationsReady, emvStar, eppi, evpi, studyCost } = params;

  if (!calculationsReady) {
    return {
      code: 'CHK-07',
      nameAr: 'منطقية EVPI وصافي EMV',
      nameEn: 'EVPI Sanity & Net EMV',
      checkType: 'Mathematical',
      priority: 'Warning',
      standardTag: 'OR V&V / Mathematical',
      isValid: false,
      message: 'بانتظار اجتياز الفحوصات الحرجة لحساب EVPI والتحقق من منطقيتها (EVPI ≥ 0).',
      messageEn: 'Awaiting critical input checks to verify EVPI ≥ 0 and Net EMV.',
      action: 'صحح الأخطاء الحرجة (CHK-01 إلى CHK-06) أولاً ليتم التحقق من EVPI.',
      actionEn: 'Resolve critical input checks (CHK-01..CHK-06) first to evaluate EVPI sanity.',
      measuredAr: 'بانتظار المدخلات',
      measuredEn: 'Pending',
    };
  }

  const evpiDec = new Decimal(evpi);
  const diffDec = new Decimal(eppi).minus(emvStar);
  const netEmvDec = new Decimal(emvStar).minus(Number.isFinite(studyCost) ? studyCost : 0);
  const consistent = evpiDec.gte(-1e-6) && diffDec.gte(-1e-4) && evpiDec.minus(diffDec).abs().lte(1e-2);
  const studyExceedsEvpi =
    Number.isFinite(studyCost) && studyCost > 0 && new Decimal(studyCost).gt(evpiDec);

  return {
    code: 'CHK-07',
    nameAr: 'منطقية EVPI وصافي EMV',
    nameEn: 'EVPI Sanity & Net EMV',
    checkType: 'Mathematical',
    priority: 'Warning',
    standardTag: 'OR V&V / Mathematical',
    isValid: consistent,
    message: !consistent
      ? `تحذير CHK-07: تعارض في معادلة EVPI = EPPI - EMV* (${evpiDec.toFixed(2)} ≠ ${diffDec.toFixed(2)}).`
      : studyExceedsEvpi
      ? `اجتياز رياضي (EVPI ≥ 0) · تنبيه اقتصادي: تكلفة الدراسة (${studyCost.toLocaleString('en-US')}) تتجاوز EVPI (${evpiDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')}).`
      : `اجتياز CHK-07: EVPI = ${evpiDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')} ≥ 0 وصافي Net EMV = ${netEmvDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')}.`,
    messageEn: !consistent
      ? `CHK-07 Warning: EVPI = EPPI - EMV* mismatch (${evpiDec.toFixed(2)} ≠ ${diffDec.toFixed(2)}).`
      : studyExceedsEvpi
      ? `Math valid (EVPI ≥ 0) · Economic Alert: Study cost (${studyCost.toLocaleString('en-US')}) exceeds EVPI (${evpiDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')}).`
      : `CHK-07 Passed: EVPI = ${evpiDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')} ≥ 0 and Net EMV = ${netEmvDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')}.`,
    action: !consistent
      ? 'راجع مصفوفة العوائد أو أعد حساب الطيّ العكسي للتأكد من أن EPPI ≥ EMV*.'
      : studyExceedsEvpi
      ? 'يُنصح بعدم شراء الدراسة بهذه التكلفة لأنها تفوق السقف الأعلى لقيمة المعلومات (EVPI).'
      : 'قيمة EVPI سليمة رياضياً؛ تأكد دائماً أن تكلفة أي دراسة استشارية ≤ EVPI.',
    actionEn: !consistent
      ? 'Review payoff entries and backward induction to verify EPPI ≥ EMV*.'
      : studyExceedsEvpi
      ? 'Do not purchase the study at this fee as C_study exceeds the maximum information ceiling EVPI.'
      : 'EVPI is mathematically sound; keep any consulting/study budget ≤ EVPI.',
    measuredAr: `EVPI = ${evpiDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')}`,
    measuredEn: `EVPI = ${evpiDec.toDecimalPlaces(2).toNumber().toLocaleString('en-US')}`,
  };
}

export interface DecisionTreeChkInput {
  probabilities: Array<number | null | undefined>;
  stateLabels?: string[];
  nodeLabel?: string;
  alternativesCount: number;
  statesCount: number;
  payoffs: Array<Array<number | null | undefined>>;
  allowAsymmetricRows?: boolean;
  currencies: Array<string | null | undefined>;
  studyCost: number | null | undefined;
  upfrontCosts?: Array<number | null | undefined>;
  calculationsReady: boolean;
  emvStar: number;
  eppi: number;
  evpi: number;
}

export interface DecisionTreeChkReport {
  allPassed: boolean;
  criticalPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: DecisionChkValidationOutput[];
}

export function runDecisionTreeChkSuite(
  input: DecisionTreeChkInput
): DecisionTreeChkReport {
  const results: DecisionChkValidationOutput[] = [
    validateChk01ProbabilitySum(input.probabilities, 0.001, input.nodeLabel),
    validateChk02ProbabilityRange(input.probabilities, input.stateLabels),
    validateChk03AlternativesCount(input.alternativesCount, input.statesCount),
    validateChk04MatrixCompleteness(
      input.payoffs,
      input.alternativesCount,
      input.statesCount,
      Boolean(input.allowAsymmetricRows)
    ),
    validateChk05CurrencyConsistency(input.currencies),
    validateChk06StudyCostNonNegative(input.studyCost, input.upfrontCosts ?? []),
    validateChk07EvpiSanity({
      calculationsReady: input.calculationsReady,
      emvStar: input.emvStar,
      eppi: input.eppi,
      evpi: input.evpi,
      studyCost:
        typeof input.studyCost === 'number' && Number.isFinite(input.studyCost)
          ? input.studyCost
          : 0,
    }),
  ];

  const passedCount = results.filter((r) => r.isValid).length;
  const criticalPassed = results
    .filter((r) => r.priority === 'Critical')
    .every((r) => r.isValid);

  return {
    allPassed: passedCount === results.length,
    criticalPassed,
    passedCount,
    totalCount: results.length,
    results,
  };
}

export function toChkSuiteReport(
  report: DecisionTreeChkReport
): ChkSuiteReport {
  const rules: ChkRuleResult[] = report.results.map((r) => ({
    id: r.code,
    standardTag: r.standardTag,
    priority: r.priority,
    checkType: r.checkType,
    titleAr: r.nameAr,
    titleEn: r.nameEn,
    detailAr: r.message,
    detailEn: r.messageEn,
    actionAr: r.action,
    actionEn: r.actionEn,
    measuredLabelAr: r.measuredAr,
    measuredLabelEn: r.measuredEn,
    status: r.isValid ? 'pass' : 'fail',
  }));

  return {
    allPassed: report.allPassed,
    passedCount: report.passedCount,
    totalCount: report.totalCount,
    rules,
  };
}

export type ChkTranslator = (
  key: string,
  options?: Record<string, string | number>
) => string;

export const DECISION_TREE_CHK_I18N_KEYS: Record<
  DecisionChkValidationOutput['code'],
  { name: string; pass: string; fail: string; action: string }
> = {
  'CHK-01': {
    name: 'decisionTree.chk.CHK-01.name',
    pass: 'decisionTree.chk.CHK-01.pass',
    fail: 'decisionTree.chk.CHK-01.fail',
    action: 'decisionTree.chk.CHK-01.action',
  },
  'CHK-02': {
    name: 'decisionTree.chk.CHK-02.name',
    pass: 'decisionTree.chk.CHK-02.pass',
    fail: 'decisionTree.chk.CHK-02.fail',
    action: 'decisionTree.chk.CHK-02.action',
  },
  'CHK-03': {
    name: 'decisionTree.chk.CHK-03.name',
    pass: 'decisionTree.chk.CHK-03.pass',
    fail: 'decisionTree.chk.CHK-03.fail',
    action: 'decisionTree.chk.CHK-03.action',
  },
  'CHK-04': {
    name: 'decisionTree.chk.CHK-04.name',
    pass: 'decisionTree.chk.CHK-04.pass',
    fail: 'decisionTree.chk.CHK-04.fail',
    action: 'decisionTree.chk.CHK-04.action',
  },
  'CHK-05': {
    name: 'decisionTree.chk.CHK-05.name',
    pass: 'decisionTree.chk.CHK-05.pass',
    fail: 'decisionTree.chk.CHK-05.fail',
    action: 'decisionTree.chk.CHK-05.action',
  },
  'CHK-06': {
    name: 'decisionTree.chk.CHK-06.name',
    pass: 'decisionTree.chk.CHK-06.pass',
    fail: 'decisionTree.chk.CHK-06.fail',
    action: 'decisionTree.chk.CHK-06.action',
  },
  'CHK-07': {
    name: 'decisionTree.chk.CHK-07.name',
    pass: 'decisionTree.chk.CHK-07.pass',
    fail: 'decisionTree.chk.CHK-07.fail',
    action: 'decisionTree.chk.CHK-07.action',
  },
};

export interface DecisionChkMiddlewareOptions {
  /** عند التفعيل يتوقف تسلسل الفحص فور أول خطأ Critical */
  stopOnFirstCritical?: boolean;
  /** اللغة الافتراضية عند عدم تمرير دالة ترجمة i18next */
  lang?: 'ar' | 'en';
  /** دالة i18next الاختيارية مثل i18n.t */
  t?: ChkTranslator;
}

export interface DecisionChkMiddlewareResult extends DecisionTreeChkReport {
  haltedEarly: boolean;
  haltedAtCode: DecisionChkValidationOutput['code'] | null;
  criticalErrors: DecisionChkValidationOutput[];
  warnings: DecisionChkValidationOutput[];
  allFailures: DecisionChkValidationOutput[];
  localizedSummary: string[];
}

function translateRule(
  rule: DecisionChkValidationOutput,
  lang: 'ar' | 'en',
  t?: ChkTranslator
): DecisionChkValidationOutput {
  if (!t) return rule;
  const keys = DECISION_TREE_CHK_I18N_KEYS[rule.code];
  const fallbackName = lang === 'ar' ? rule.nameAr : rule.nameEn;
  const fallbackMsg = lang === 'ar' ? rule.message : rule.messageEn;
  const fallbackAction = lang === 'ar' ? rule.action : rule.actionEn;

  const translatedName = t(keys.name, { defaultValue: fallbackName });
  const translatedMsg = t(rule.isValid ? keys.pass : keys.fail, {
    defaultValue: fallbackMsg,
    measured: lang === 'ar' ? rule.measuredAr : rule.measuredEn,
  });
  const translatedAction = t(keys.action, { defaultValue: fallbackAction });

  return {
    ...rule,
    nameAr: lang === 'ar' ? translatedName : rule.nameAr,
    nameEn: lang === 'en' ? translatedName : rule.nameEn,
    message: lang === 'ar' ? translatedMsg : rule.message,
    messageEn: lang === 'en' ? translatedMsg : rule.messageEn,
    action: lang === 'ar' ? translatedAction : rule.action,
    actionEn: lang === 'en' ? translatedAction : rule.actionEn,
  };
}

/**
 * Middleware متسلسل لتشغيل جميع قواعد الفحص (CHK-01 .. CHK-07) بالترتيب:
 * - يدعم التوقف عند أول خطأ Critical عند تفعيل stopOnFirstCritical
 * - يجمع جميع الأخطاء والتحذيرات لإظهارها للمستخدم
 * - يدعم الترجمة عبر i18next (t) أو الثنائية المباشرة (ar/en)
 */
export function runDecisionTreeChkMiddleware(
  input: DecisionTreeChkInput,
  options: DecisionChkMiddlewareOptions = {}
): DecisionChkMiddlewareResult {
  const { stopOnFirstCritical = false, lang = 'ar', t } = options;

  const steps: Array<() => DecisionChkValidationOutput> = [
    () => validateChk01ProbabilitySum(input.probabilities, 0.001, input.nodeLabel),
    () => validateChk02ProbabilityRange(input.probabilities, input.stateLabels),
    () => validateChk03AlternativesCount(input.alternativesCount, input.statesCount),
    () =>
      validateChk04MatrixCompleteness(
        input.payoffs,
        input.alternativesCount,
        input.statesCount,
        Boolean(input.allowAsymmetricRows)
      ),
    () => validateChk05CurrencyConsistency(input.currencies),
    () => validateChk06StudyCostNonNegative(input.studyCost, input.upfrontCosts ?? []),
    () =>
      validateChk07EvpiSanity({
        calculationsReady: input.calculationsReady,
        emvStar: input.emvStar,
        eppi: input.eppi,
        evpi: input.evpi,
        studyCost:
          typeof input.studyCost === 'number' && Number.isFinite(input.studyCost)
            ? input.studyCost
            : 0,
      }),
  ];

  const results: DecisionChkValidationOutput[] = [];
  let haltedEarly = false;
  let haltedAtCode: DecisionChkValidationOutput['code'] | null = null;

  for (const executeRule of steps) {
    const raw = executeRule();
    const localized = translateRule(raw, lang, t);
    results.push(localized);

    if (stopOnFirstCritical && !localized.isValid && localized.priority === 'Critical') {
      haltedEarly = true;
      haltedAtCode = localized.code;
      break;
    }
  }

  const passedCount = results.filter((r) => r.isValid).length;
  const criticalErrors = results.filter(
    (r) => !r.isValid && r.priority === 'Critical'
  );
  const warnings = results.filter(
    (r) => !r.isValid && r.priority === 'Warning'
  );
  const allFailures = results.filter((r) => !r.isValid);
  const criticalPassed = criticalErrors.length === 0;

  return {
    allPassed: passedCount === results.length && !haltedEarly,
    criticalPassed,
    passedCount,
    totalCount: results.length,
    results,
    haltedEarly,
    haltedAtCode,
    criticalErrors,
    warnings,
    allFailures,
    localizedSummary: allFailures.map((r) =>
      lang === 'ar' ? `${r.code}: ${r.message}` : `${r.code}: ${r.messageEn}`
    ),
  };
}

// High-precision Decimal configuration matching engineering CHK standard
Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export interface CompatChkResult {
  code: 'CHK-01' | 'CHK-02' | 'CHK-03' | 'CHK-04' | 'CHK-05' | 'CHK-06' | 'CHK-07';
  name: string;
  isValid: boolean;
  type: ChkCheckType;
  priority: ChkPriority;
  message: string;
  action: string | null;
  details?: Record<string, unknown>;
}

export const checkProbabilitySum = (
  probabilities: Array<number | null | undefined>
): CompatChkResult => {
  const res = validateChk01ProbabilitySum(probabilities);
  const pct = probabilities.every((p) => typeof p === 'number' && Number.isFinite(p))
    ? probabilities
        .reduce((acc, p) => acc.plus(new Decimal(p as number)), new Decimal(0))
        .times(100)
        .toDecimalPlaces(2)
        .toNumber()
    : 'NaN';
  return {
    code: 'CHK-01',
    name: 'مجموع الاحتمالات',
    isValid: res.isValid,
    type: 'Mathematical',
    priority: 'Critical',
    message: res.isValid
      ? `مجموع الاحتمالات = ${pct}% (${res.message})`
      : `مجموع الاحتمالات = ${pct}% (يجب أن يكون 100%) — ${res.message}`,
    action: res.isValid ? null : res.action,
    details: { measured: res.measuredAr, sumPercentage: `${pct}%` },
  };
};

export const checkProbabilityRange = (
  probabilities: Array<number | null | undefined>,
  stateNames: string[] = []
): CompatChkResult => {
  const res = validateChk02ProbabilityRange(probabilities, stateNames);
  const badEntries = probabilities
    .map((p, idx) => ({
      name: stateNames[idx] || `حالة ${idx + 1}`,
      value: p,
    }))
    .filter(
      (item) =>
        typeof item.value !== 'number' ||
        !Number.isFinite(item.value) ||
        new Decimal(item.value).lt(0) ||
        new Decimal(item.value).gt(1)
    )
    .map((item) => `${item.name}=${item.value}`);
  return {
    code: 'CHK-02',
    name: 'نطاق الاحتمالات',
    isValid: res.isValid,
    type: 'Range',
    priority: 'Critical',
    message: res.isValid
      ? res.message
      : `احتمالات خارج النطاق: ${badEntries.join(', ')}`,
    action: res.isValid ? null : res.action,
    details: { measured: res.measuredAr, invalidProbabilities: badEntries },
  };
};

export const checkNumberOfAlternatives = (
  numAlternatives: number,
  numStates = 2
): CompatChkResult => {
  const res = validateChk03AlternativesCount(numAlternatives, numStates);
  return {
    code: 'CHK-03',
    name: 'عدد البدائل',
    isValid: res.isValid,
    type: 'Logical',
    priority: 'Critical',
    message: res.message,
    action: res.isValid ? null : res.action,
    details: { numAlternatives, numStates },
  };
};

export const checkMatrixCompleteness = (
  payoffMatrix: Array<Array<number | null | undefined>>,
  alternativeNames: string[] = [],
  stateNames: string[] = []
): CompatChkResult => {
  const expectedAlts = Math.max(payoffMatrix.length, alternativeNames.length || 0);
  const expectedStates = Math.max(
    payoffMatrix[0]?.length ?? 0,
    stateNames.length || 0
  );
  const res = validateChk04MatrixCompleteness(
    payoffMatrix,
    expectedAlts,
    expectedStates
  );
  const missingLabels: string[] = [];
  payoffMatrix.forEach((row, i) => {
    row.forEach((value, j) => {
      if (value === null || value === undefined || typeof value !== 'number' || !Number.isFinite(value)) {
        const altLabel = alternativeNames[j] || `بديل ${j + 1}`;
        const stateLabel = stateNames[i] || `حالة ${i + 1}`;
        missingLabels.push(`${altLabel}/${stateLabel}`);
      }
    });
  });
  return {
    code: 'CHK-04',
    name: 'اكتمال المصفوفة',
    isValid: res.isValid,
    type: 'Completeness',
    priority: 'Critical',
    message: res.isValid
      ? res.message
      : `قيم ناقصة في: ${missingLabels.join(', ')}`,
    action: res.isValid ? null : res.action,
    details: { measured: res.measuredAr, missingLabels },
  };
};

export const checkCurrencyConsistency = (
  currencies: Array<string | null | undefined>
): CompatChkResult => {
  const res = validateChk05CurrencyConsistency(currencies);
  return {
    code: 'CHK-05',
    name: 'اتساق العملة',
    isValid: res.isValid,
    type: 'Logical',
    priority: 'Warning',
    message: res.message,
    action: res.isValid ? null : res.action,
    details: { currencies },
  };
};

export const checkStudyCostNonNegative = (
  studyCost: number | null | undefined
): CompatChkResult => {
  const res = validateChk06StudyCostNonNegative(studyCost ?? 0, []);
  return {
    code: 'CHK-06',
    name: 'اللا سلبية للتكلفة',
    isValid: res.isValid,
    type: 'Range',
    priority: 'Critical',
    message: res.isValid
      ? res.message
      : `تكلفة الدراسة = ${new Decimal(studyCost ?? 0).toFixed(2)} (يجب أن تكون ≥ 0)`,
    action: res.isValid ? null : res.action,
    details: { studyCost },
  };
};

export const checkEVPILogic = (evpi: number): CompatChkResult => {
  const evpiDec = new Decimal(Number.isFinite(evpi) ? evpi : -1);
  const isValid = Number.isFinite(evpi) && evpiDec.greaterThanOrEqualTo(0);
  return {
    code: 'CHK-07',
    name: 'منطقية EVPI',
    isValid,
    type: 'Mathematical',
    priority: 'Warning',
    message: isValid
      ? 'اجتياز CHK-07: EVPI منطقي (≥ 0).'
      : 'تحذير CHK-07: EVPI سالب (خطأ حسابي محتمل).',
    action: isValid ? null : 'راجع المدخلات والمعادلات',
    details: { evpi: evpiDec.toFixed(2) },
  };
};

export interface CompatChkInputData {
  probabilities: Array<number | null | undefined>;
  stateNames?: string[];
  numAlternatives: number;
  numStates?: number;
  payoffMatrix: Array<Array<number | null | undefined>>;
  alternativeNames?: string[];
  currencies?: Array<string | null | undefined>;
  studyCost?: number | null | undefined;
}

export const runAllChecks = (inputData: CompatChkInputData) => ({
  CHK01: checkProbabilitySum(inputData.probabilities),
  CHK02: checkProbabilityRange(inputData.probabilities, inputData.stateNames ?? []),
  CHK03: checkNumberOfAlternatives(
    inputData.numAlternatives,
    inputData.numStates ?? Math.max(2, inputData.stateNames?.length ?? 2)
  ),
  CHK04: checkMatrixCompleteness(
    inputData.payoffMatrix,
    inputData.alternativeNames ?? [],
    inputData.stateNames ?? []
  ),
  CHK05: checkCurrencyConsistency(inputData.currencies ?? ['USD']),
  CHK06: checkStudyCostNonNegative(inputData.studyCost ?? 0),
  CHK07: null as CompatChkResult | null,
});

export interface CompatMiddlewareReport {
  isValid: boolean;
  summary: {
    total: number;
    passed: number;
    failed: number;
    criticalErrors: number;
    warnings: number;
  };
  results: ReturnType<typeof runAllChecks>;
  criticalErrors: CompatChkResult[];
  warnings: CompatChkResult[];
  passed: CompatChkResult[];
  message: string;
  canProceed: boolean;
  canProceedWithWarnings: boolean;
}

export const validationMiddleware = (
  inputData: CompatChkInputData,
  calculatedResults: { EVPI?: number } | null = null
): CompatMiddlewareReport => {
  const results = runAllChecks(inputData);
  if (calculatedResults && calculatedResults.EVPI !== undefined) {
    results.CHK07 = checkEVPILogic(calculatedResults.EVPI);
  }

  const criticalErrors: CompatChkResult[] = [];
  const warnings: CompatChkResult[] = [];
  const passed: CompatChkResult[] = [];

  Object.values(results).forEach((result) => {
    if (!result) return;
    if (!result.isValid) {
      if (result.priority === 'Critical') {
        criticalErrors.push(result);
      } else {
        warnings.push(result);
      }
    } else {
      passed.push(result);
    }
  });

  const isValid = criticalErrors.length === 0;
  return {
    isValid,
    summary: {
      total: Object.values(results).filter(Boolean).length,
      passed: passed.length,
      failed: criticalErrors.length + warnings.length,
      criticalErrors: criticalErrors.length,
      warnings: warnings.length,
    },
    results,
    criticalErrors,
    warnings,
    passed,
    message: isValid
      ? 'جميع قواعد التحقق الحرجة ناجحة'
      : `توجد ${criticalErrors.length} أخطاء حرجة يجب إصلاحها`,
    canProceed: isValid && warnings.length === 0,
    canProceedWithWarnings: isValid && warnings.length > 0,
  };
};

export const getValidationReport = (
  validationReport: CompatMiddlewareReport,
  language: 'ar' | 'en' = 'ar'
): string => {
  const { isValid, summary, criticalErrors, warnings } = validationReport;
  const lines: string[] = [];

  if (language === 'ar') {
    lines.push('═══════════════════════════════════');
    lines.push('تقرير التحقق من الصحة (CHK Sheet)');
    lines.push('═══════════════════════════════════');
    lines.push(
      `إجمالي القواعد: ${summary.total} | ناجحة: ${summary.passed} | فاشلة: ${summary.failed} | حرجة: ${summary.criticalErrors} | تحذيرات: ${summary.warnings}`
    );
    criticalErrors.forEach((err, idx) => {
      lines.push(`[حرج ${idx + 1}] ${err.code}: ${err.message} -> ${err.action ?? ''}`);
    });
    warnings.forEach((warn, idx) => {
      lines.push(`[تحذير ${idx + 1}] ${warn.code}: ${warn.message} -> ${warn.action ?? ''}`);
    });
    lines.push(isValid ? 'النتيجة: يمكن المتابعة' : 'النتيجة: يجب إصلاح الأخطاء');
  } else {
    lines.push('═══════════════════════════════════');
    lines.push('Validation Report (CHK Sheet)');
    lines.push('═══════════════════════════════════');
    lines.push(
      `Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed} | Critical: ${summary.criticalErrors} | Warnings: ${summary.warnings}`
    );
    criticalErrors.forEach((err, idx) => {
      lines.push(`[Critical ${idx + 1}] ${err.code}: ${err.message} -> ${err.action ?? ''}`);
    });
    warnings.forEach((warn, idx) => {
      lines.push(`[Warning ${idx + 1}] ${warn.code}: ${warn.message} -> ${warn.action ?? ''}`);
    });
    lines.push(isValid ? 'Result: Can proceed' : 'Result: Must fix errors');
  }

  return lines.join('\n');
};



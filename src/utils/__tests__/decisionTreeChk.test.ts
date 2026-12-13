import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkCurrencyConsistency,
  checkEVPILogic,
  checkMatrixCompleteness,
  checkNumberOfAlternatives,
  checkProbabilityRange,
  checkProbabilitySum,
  checkStudyCostNonNegative,
  DECISION_TREE_CHK_I18N_KEYS,
  getValidationReport,
  runAllChecks,
  runDecisionTreeChkMiddleware,
  runDecisionTreeChkSuite,
  validateChk01ProbabilitySum,
  validateChk02ProbabilityRange,
  validateChk03AlternativesCount,
  validateChk04MatrixCompleteness,
  validateChk05CurrencyConsistency,
  validateChk06StudyCostNonNegative,
  validateChk07EvpiSanity,
  validationMiddleware,
  type DecisionTreeChkInput,
} from '../decisionTreeChk';
import {
  buildTreeFromMatrix,
  evaluateDecisionTree,
} from '../decisionTreeSolver';
import {
  DEFAULT_MONTE_CARLO_BATCHES,
  runDecisionTreeMonteCarloBatchRunner,
} from '../decisionTreeMonteCarlo';

function makeValidBaseInput(): DecisionTreeChkInput {
  return {
    probabilities: [0.5, 0.5],
    stateLabels: ['طلب مرتفع', 'طلب منخفض'],
    nodeLabel: 'قرار التوسع',
    alternativesCount: 2,
    statesCount: 2,
    payoffs: [
      [200000, -180000],
      [100000, -20000],
    ],
    currencies: ['SAR'],
    studyCost: 15000,
    upfrontCosts: [0, 0],
    calculationsReady: true,
    emvStar: 40000,
    eppi: 100000,
    evpi: 60000,
  };
}

describe('Decision Tree CHK-01 .. CHK-07 Individual Rules & Edge Cases', () => {
  it('CHK-01: passes exact probability sum including floating-point triples (0.1 + 0.2 + 0.7) and tolerance ±0.001', () => {
    const floatTriple = validateChk01ProbabilitySum([0.1, 0.2, 0.7]);
    assert.equal(floatTriple.isValid, true);
    assert.equal(floatTriple.priority, 'Critical');
    assert.match(floatTriple.message, /اجتياز CHK-01/);
    assert.match(floatTriple.messageEn, /CHK-01 Passed/);

    const edgeWithinTol = validateChk01ProbabilitySum([0.5, 0.499]);
    assert.equal(edgeWithinTol.isValid, true);

    const edgeOutsideTol = validateChk01ProbabilitySum([0.5, 0.498]);
    assert.equal(edgeOutsideTol.isValid, false);
    assert.match(edgeOutsideTol.message, /فشل CHK-01/);
    assert.match(edgeOutsideTol.action, /1\.0/);
  });

  it('CHK-02: validates probability bounds [0, 1] including boundary 0 and 1, rejects negative or >1 or NaN', () => {
    const boundary = validateChk02ProbabilityRange([0, 1], ['A', 'B']);
    assert.equal(boundary.isValid, true);

    const negative = validateChk02ProbabilityRange([-0.05, 1.05], ['طلب مرتفع', 'منخفض']);
    assert.equal(negative.isValid, false);
    assert.match(negative.message, /طلب مرتفع/);
    assert.match(negative.messageEn, /CHK-02 Failed/);

    const nanProb = validateChk02ProbabilityRange([0.5, Number.NaN]);
    assert.equal(nanProb.isValid, false);
  });

  it('CHK-03: enforces at least 2 alternatives and 2 states', () => {
    assert.equal(validateChk03AlternativesCount(2, 2).isValid, true);

    const oneAlt = validateChk03AlternativesCount(1, 3);
    assert.equal(oneAlt.isValid, false);
    assert.match(oneAlt.message, /بديلين/);
    assert.match(oneAlt.messageEn, /At least 2 alternatives/);

    const oneState = validateChk03AlternativesCount(2, 1);
    assert.equal(oneState.isValid, false);
  });

  it('CHK-04: verifies matrix completeness (rejects null, undefined, NaN, or dimension mismatch; accepts negative losses)', () => {
    const withLosses = validateChk04MatrixCompleteness(
      [
        [200000, -180000],
        [0, -20000],
      ],
      2,
      2
    );
    assert.equal(withLosses.isValid, true);

    const withMissing = validateChk04MatrixCompleteness(
      [
        [200000, null],
        [100000, Number.NaN],
      ],
      2,
      2
    );
    assert.equal(withMissing.isValid, false);
    assert.match(withMissing.message, /2 خلية فارغة/);
    assert.match(withMissing.messageEn, /2 undefined/);

    const mismatch = validateChk04MatrixCompleteness([[100, 200]], 2, 2);
    assert.equal(mismatch.isValid, false);

    const asymmetricTree = validateChk04MatrixCompleteness(
      [[0, 200000, -180000], [50000]],
      2,
      2,
      true
    );
    assert.equal(asymmetricTree.isValid, true);
  });

  it('CHK-05: checks unified currency consistency (Warning priority)', () => {
    const unified = validateChk05CurrencyConsistency(['SAR', 'sar ']);
    assert.equal(unified.isValid, true);
    assert.equal(unified.priority, 'Warning');

    const mixed = validateChk05CurrencyConsistency(['SAR', 'USD']);
    assert.equal(mixed.isValid, false);
    assert.match(mixed.message, /تحذير CHK-05/);
    assert.match(mixed.messageEn, /CHK-05 Warning/);

    const empty = validateChk05CurrencyConsistency([]);
    assert.equal(empty.isValid, false);
  });

  it('CHK-06: enforces non-negative C_study and upfront costs', () => {
    assert.equal(validateChk06StudyCostNonNegative(0, [0, 50000]).isValid, true);

    const negStudy = validateChk06StudyCostNonNegative(-500, [0]);
    assert.equal(negStudy.isValid, false);
    assert.match(negStudy.message, /فشل CHK-06/);
    assert.match(negStudy.messageEn, /CHK-06 Failed/);

    const negUpfront = validateChk06StudyCostNonNegative(1000, [-10]);
    assert.equal(negUpfront.isValid, false);
  });

  it('CHK-07: validates EVPI = EPPI - EMV* >= 0, Net EMV, and surfaces economic alert when C_study > EVPI', () => {
    const valid = validateChk07EvpiSanity({
      calculationsReady: true,
      emvStar: 40000,
      eppi: 100000,
      evpi: 60000,
      studyCost: 15000,
    });
    assert.equal(valid.isValid, true);
    assert.match(valid.message, /Net EMV = 25,000/);
    assert.match(valid.messageEn, /Net EMV = 25,000/);

    const costlyStudy = validateChk07EvpiSanity({
      calculationsReady: true,
      emvStar: 40000,
      eppi: 100000,
      evpi: 60000,
      studyCost: 75000,
    });
    assert.equal(costlyStudy.isValid, true);
    assert.match(costlyStudy.message, /تنبيه اقتصادي/);
    assert.match(costlyStudy.messageEn, /Economic Alert/);

    const inconsistent = validateChk07EvpiSanity({
      calculationsReady: true,
      emvStar: 40000,
      eppi: 100000,
      evpi: -50,
      studyCost: 0,
    });
    assert.equal(inconsistent.isValid, false);
  });
});

describe('Decision Tree CHK Suite & Sequential Middleware', () => {
  it('passes all 7 checks on valid Thompson Lumber baseline input', () => {
    const report = runDecisionTreeChkSuite(makeValidBaseInput());
    assert.equal(report.allPassed, true);
    assert.equal(report.criticalPassed, true);
    assert.equal(report.passedCount, 7);
    assert.equal(report.totalCount, 7);
  });

  it('Middleware stops immediately on first Critical error when stopOnFirstCritical=true', () => {
    const broken = makeValidBaseInput();
    broken.probabilities = [0.7, 0.7]; // fails CHK-01 (Critical)
    broken.studyCost = -100; // would also fail CHK-06

    const halted = runDecisionTreeChkMiddleware(broken, {
      stopOnFirstCritical: true,
      lang: 'ar',
    });

    assert.equal(halted.haltedEarly, true);
    assert.equal(halted.haltedAtCode, 'CHK-01');
    assert.equal(halted.results.length, 1);
    assert.equal(halted.criticalPassed, false);
    assert.equal(halted.allPassed, false);
  });

  it('Middleware aggregates all Critical and Warning errors when stopOnFirstCritical=false', () => {
    const broken = makeValidBaseInput();
    broken.probabilities = [0.4, 0.4]; // CHK-01 Critical fail
    broken.currencies = ['SAR', 'USD']; // CHK-05 Warning fail
    broken.studyCost = -250; // CHK-06 Critical fail
    broken.calculationsReady = false; // CHK-07 fail

    const aggregated = runDecisionTreeChkMiddleware(broken, {
      stopOnFirstCritical: false,
      lang: 'en',
    });

    assert.equal(aggregated.haltedEarly, false);
    assert.equal(aggregated.results.length, 7);
    assert.equal(aggregated.criticalErrors.length, 2); // CHK-01, CHK-06
    assert.equal(aggregated.warnings.length, 2); // CHK-05, CHK-07
    assert.equal(aggregated.allFailures.length, 4);
    assert.equal(aggregated.localizedSummary.length, 4);
    assert.match(aggregated.localizedSummary[0], /^CHK-01: CHK-01 Failed/);
  });

  it('Middleware delegates translation keys cleanly when an i18next translator t() is supplied', () => {
    const capturedKeys: string[] = [];
    const mockT = (key: string, opts?: Record<string, string | number>) => {
      capturedKeys.push(key);
      if (key === DECISION_TREE_CHK_I18N_KEYS['CHK-01'].pass) {
        return `CUSTOM_I18N_PASS(${opts?.measured})`;
      }
      return String(opts?.defaultValue ?? key);
    };

    const res = runDecisionTreeChkMiddleware(makeValidBaseInput(), {
      lang: 'en',
      t: mockT,
    });

    assert.equal(res.allPassed, true);
    assert.ok(capturedKeys.includes(DECISION_TREE_CHK_I18N_KEYS['CHK-01'].pass));
    assert.equal(res.results[0].messageEn, 'CUSTOM_I18N_PASS(ΣP = 1.0000)');
  });

  it('Compat validationMiddleware & getValidationReport segregate Critical vs Warning checks in AR & EN', () => {
    const basic = runAllChecks({
      probabilities: [0.5, 0.5],
      stateNames: ['S1', 'S2'],
      numAlternatives: 2,
      payoffMatrix: [
        [200, -100],
        [100, -20],
      ],
      alternativeNames: ['A1', 'A2'],
      currencies: ['SAR', 'USD'], // Warning
      studyCost: 0,
    });
    assert.equal(basic.CHK01.isValid, true);
    assert.equal(basic.CHK05.isValid, false);

    const report = validationMiddleware(
      {
        probabilities: [0.5, 0.5],
        stateNames: ['S1', 'S2'],
        numAlternatives: 2,
        payoffMatrix: [
          [200, -100],
          [100, -20],
        ],
        alternativeNames: ['A1', 'A2'],
        currencies: ['SAR', 'USD'],
        studyCost: 0,
      },
      { EVPI: 40 }
    );
    assert.equal(report.isValid, true);
    assert.equal(report.canProceedWithWarnings, true);
    assert.equal(report.warnings.length, 1);
    assert.match(getValidationReport(report, 'ar'), /تقرير التحقق من الصحة/);
    assert.match(getValidationReport(report, 'en'), /Validation Report/);
  });

  it('Compat individual CHK-01..07 helpers cover exact diagnostic strings and edge cases', () => {
    assert.match(checkProbabilitySum([0.3, 0.5, 0.3]).message, /110%/);
    assert.match(checkProbabilitySum([0.2, 0.3, 0.4]).message, /90%/);
    assert.equal(checkProbabilitySum([0.333, 0.333, 0.333]).isValid, true);
    assert.equal(checkProbabilitySum([1]).isValid, true);

    assert.match(checkProbabilityRange([0.3, 1.2, 0.5], ['A', 'B', 'C']).message, /B=1\.2/);
    assert.match(checkProbabilityRange([0.3, -0.1, 0.8], ['A', 'B', 'C']).message, /B=-0\.1/);
    assert.equal(checkNumberOfAlternatives(1).isValid, false);

    const missing = checkMatrixCompleteness(
      [
        [100, null],
        [150, 250],
      ],
      ['A1', 'A2'],
      ['S1', 'S2']
    );
    assert.equal(missing.isValid, false);
    assert.match(missing.message, /A2\/S1/);

    assert.match(checkCurrencyConsistency(['USD', 'EUR', 'USD']).message, /USD, EUR/);
    assert.match(checkStudyCostNonNegative(-500).message, /-500/);
    assert.equal(checkStudyCostNonNegative(null).isValid, true);
    assert.match(checkEVPILogic(-1000).message, /سالب/);
  });

  it('End-to-end testCase1 (قرار استثماري صحيح) computes exact Decimal.js EMV, EPPI, EVPI, Net EMV, CHK-01..07, and Monte Carlo sensitivity', () => {
    const matrix = {
      decisionLabel: 'قرار الاستثمار الصناعي',
      alternatives: [
        { name: 'توسيع المصنع', upfrontCost: 0 },
        { name: 'إنشاء خط جديد', upfrontCost: 0 },
        { name: 'عدم التوسع', upfrontCost: 0 },
      ],
      states: [
        { name: 'رواج قوي', probability: 0.3 },
        { name: 'رواج معتدل', probability: 0.5 },
        { name: 'ركود', probability: 0.2 },
      ],
      payoffs: [
        [500000, 200000, -100000],
        [400000, 300000, 0],
        [300000, 250000, 50000],
      ],
    };
    const studyCost = 50000;
    const analysis = evaluateDecisionTree(buildTreeFromMatrix(matrix));

    assert.equal(analysis.valid, true);
    assert.deepEqual(
      analysis.evaluatedRoot?.children.map((c) => c.totalFromParent),
      [230000, 270000, 225000]
    );
    assert.equal(analysis.emvStar, 270000);
    assert.equal(analysis.bestRootDecisionLabel, 'إنشاء خط جديد');
    assert.equal(analysis.eppi, 310000);
    assert.equal(analysis.evpi, 40000);
    assert.equal(analysis.emvStar - studyCost, 220000);

    const chk = runDecisionTreeChkMiddleware(
      {
        probabilities: matrix.states.map((s) => s.probability),
        stateLabels: matrix.states.map((s) => s.name),
        nodeLabel: matrix.decisionLabel,
        alternativesCount: matrix.alternatives.length,
        statesCount: matrix.states.length,
        payoffs: matrix.payoffs,
        currencies: ['USD'],
        studyCost,
        upfrontCosts: [0, 0, 0],
        calculationsReady: analysis.valid,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
      },
      { stopOnFirstCritical: false, lang: 'ar' }
    );
    assert.equal(chk.allPassed, true);
    assert.equal(chk.criticalPassed, true);
    // CHK-07 detects that C_study (50,000) exceeds EVPI (40,000)
    assert.match(chk.results[6].message, /تنبيه اقتصادي/);

    const mc = runDecisionTreeMonteCarloBatchRunner({
      builderMode: 'matrix',
      matrix,
      customTree: buildTreeFromMatrix(matrix),
      studyCost,
      targetThreshold: 0,
      batches: [{ ...DEFAULT_MONTE_CARLO_BATCHES[0], trials: 300 }],
    });
    assert.equal(mc.valid, true);
    assert.equal(mc.batches[0].deterministicWinner, 'إنشاء خط جديد');
  });
});

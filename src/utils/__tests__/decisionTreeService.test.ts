import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Decimal from 'decimal.js';
import {
  DecisionTreeAnalysisService,
  performBatchCalculation,
  performFullCalculation,
  performQuickCalculation,
  runDecisionTreeService,
} from '../decisionTreeService';
import type { DecisionEngineInput } from '../decisionTreeEngine';

const CASE_1_STANDARD: DecisionEngineInput = {
  decisionLabel: 'قرار استثمار في خط إنتاج',
  numAlternatives: 3,
  numStates: 3,
  probabilities: [0.3, 0.5, 0.2],
  stateNames: ['رواج قوي', 'رواج معتدل', 'ركود'],
  alternativeNames: ['توسيع المصنع', 'إنشاء خط جديد', 'عدم التوسع'],
  payoffMatrix: [
    [500000, 400000, 300000],
    [200000, 300000, 250000],
    [-100000, 0, 50000],
  ],
  payoffOrientation: 'state-by-alt',
  currencies: ['USD'],
  studyCost: 50000,
};

const CASE_3_EDGE_CERTAINTY: DecisionEngineInput = {
  decisionLabel: 'حالة حدية: يقين تام وتكلفة دراسة صفرية',
  numAlternatives: 2,
  numStates: 2,
  probabilities: [1.0, 0.0],
  stateNames: ['نمو مؤكد', 'انكماش صفري الاحتمال'],
  alternativeNames: ['الخيار القياسي', 'الخيار التحوطي'],
  payoffMatrix: [
    [450000, 120000],
    [320000, 320000],
  ],
  currency: 'USD',
  currencies: ['USD'],
  studyCost: 0,
};

describe('Decision Tree Service Layer Integration & Boundary Suite', () => {
  it('Reference Case 3 (Edge Case P=1.0 / 0.0, studyCost=0, EVPI=0) matches exact 4-decimal outputs and passes all 7 CHK checks', () => {
    const res = DecisionTreeAnalysisService.execute(CASE_3_EDGE_CERTAINTY, 'en');

    assert.equal(res.success, true);
    assert.equal(res.status, 'ok');
    assert.equal(res.error, null);
    assert.ok(res.results);

    // Exact 4-decimal Decimal.js verification
    assert.deepEqual(res.results.emv, ['450000.0000', '320000.0000']);
    assert.equal(res.results.emvStar, '450000.0000');
    assert.equal(res.results.eppi, '450000.0000');
    assert.equal(res.results.evpi, '0.0000');
    assert.equal(res.results.netEMV, '450000.0000');
    assert.equal(res.results.optimalIndex, 0);
    assert.equal(res.results.optimalAlternative, 'الخيار القياسي');

    // EVPI = 0 under deterministic state P=[1, 0]
    assert.equal(new Decimal(res.results.eppi).minus(res.results.emvStar).toFixed(4), '0.0000');
    assert.equal(res.chkReport.allPassed, true);
    assert.equal(res.chkReport.passedCount, 7);
    assert.equal(res.chkReport.totalCount, 7);
    assert.ok(res.chkReport.rules.every((r) => r.status === 'pass'));
    assert.equal(res.recommendation?.studyVerdict, 'no_study');
  });

  it('halts pipeline cleanly on critical CHK violations and preserves audit log', () => {
    const invalidCost: DecisionEngineInput = {
      ...CASE_1_STANDARD,
      studyCost: -1500,
    };
    const halted = performFullCalculation(invalidCost, {
      lang: 'ar',
      stopPreCheckOnFirstCritical: true,
    });

    assert.equal(halted.success, false);
    assert.equal(halted.status, 'validation_failed');
    assert.equal(halted.results, null);
    assert.equal(halted.postValidation, null);
    assert.equal(halted.preValidation.criticalPassed, false);
    assert.ok(halted.preValidation.criticalErrors.some((c) => c.code === 'CHK-06'));
    assert.ok(halted.auditLog.length >= 1);
    assert.match(halted.error ?? '', /فشل التحقق/);
  });

  it('allows execution with Warning when CHK-05 mixed currency is detected', () => {
    const mixedCurrencies: DecisionEngineInput = {
      ...CASE_1_STANDARD,
      currencies: ['USD', 'EUR'],
    };

    const res = runDecisionTreeService(mixedCurrencies, 'en');
    assert.equal(res.success, true);
    assert.equal(res.status, 'ok');
    assert.equal(res.preValidation.criticalPassed, true);
    assert.ok(res.preValidation.warnings.some((w) => w.code === 'CHK-05'));
    assert.equal(res.chkReport.allPassed, false);
  });

  it('supports performQuickCalculation and performBatchCalculation across valid, warning, and edge scenarios', () => {
    const quick = performQuickCalculation(CASE_3_EDGE_CERTAINTY, 'en');
    assert.deepEqual(quick.emvValues, [450000, 320000]);
    assert.equal(quick.emvStar, 450000);
    assert.equal(quick.eppi, 450000);
    assert.equal(quick.evpi, 0);
    assert.equal(quick.netEmv, 450000);

    const batch = performBatchCalculation(
      [
        { ...CASE_1_STANDARD, name: 'Case 1: Production Line' },
        { ...CASE_3_EDGE_CERTAINTY, name: 'Case 3: Deterministic Edge' },
        { ...CASE_3_EDGE_CERTAINTY, name: 'Case Invalid', probabilities: [0.2, 0.2] },
      ],
      { lang: 'en', targetCurrency: 'SAR' }
    );

    assert.equal(batch.length, 3);
    assert.equal(batch[0].success, true);
    assert.equal(batch[0].currency, 'SAR');
    assert.equal(batch[1].success, true);
    assert.equal(batch[1].results?.evpi, '0.0000');
    assert.equal(batch[2].success, false);
    assert.equal(batch[2].status, 'validation_failed');
  });
});

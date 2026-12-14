import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import arLocale from '../../i18n/locales/ar/translation.json';
import enLocale from '../../i18n/locales/en/translation.json';
import { performFullCalculation } from '../decisionTreeService';
import {
  buildTreeFromMatrix,
  computeAlternativeRiskAndUtilityMetrics,
  computeMatrixProbabilitySensitivity,
  evaluateDecisionTree,
  type PayoffMatrixInput,
} from '../decisionTreeSolver';
import { exportAuditedDecisionTreeSheetJsBytes } from '../decisionTreeSheetJsExport';
import {
  calculateStatistics,
  normalizeProbabilitiesDecimal,
} from '../decisionTreeUtils';

describe('Decision Tree Studio UI Integration & i18n Suite', () => {
  it('ensures AR and EN locale translation files contain identical non-empty decisionTree keys', () => {
    const arKeys = Object.keys(arLocale.decisionTree).sort();
    const enKeys = Object.keys(enLocale.decisionTree).sort();
    assert.deepEqual(arKeys, enKeys);
    for (const key of arKeys) {
      const arVal = (arLocale.decisionTree as Record<string, string>)[key];
      const enVal = (enLocale.decisionTree as Record<string, string>)[key];
      assert.ok(typeof arVal === 'string' && arVal.trim().length > 0, `Missing AR value for ${key}`);
      assert.ok(typeof enVal === 'string' && enVal.trim().length > 0, `Missing EN value for ${key}`);
    }

    assert.deepEqual(Object.keys(arLocale.chk).sort(), Object.keys(enLocale.chk).sort());
    assert.deepEqual(Object.keys(arLocale.errors).sort(), Object.keys(enLocale.errors).sort());
    for (const errKey of Object.keys(arLocale.errors)) {
      const arErr = (arLocale.errors as Record<string, string>)[errKey];
      const enErr = (enLocale.errors as Record<string, string>)[errKey];
      assert.ok(typeof arErr === 'string' && arErr.trim().length > 0, `Missing AR error for ${errKey}`);
      assert.ok(typeof enErr === 'string' && enErr.trim().length > 0, `Missing EN error for ${errKey}`);
    }
  });

  it('Case 1 (Happy Path): computes 3x3 EMV*, EPPI, EVPI, Net EMV, risk bounds, statistics, and audited SheetJS export', () => {
    const input = {
      decisionLabel: 'قرار استثمار في خط إنتاج صناعي',
      numAlternatives: 3,
      numStates: 3,
      alternativeNames: ['توسيع المصنع', 'إنشاء خط جديد', 'عدم التوسع'],
      stateNames: ['رواج قوي', 'رواج معتدل', 'ركود'],
      probabilities: [0.3, 0.5, 0.2],
      payoffMatrix: [
        [500000, 200000, -100000],
        [400000, 300000, 0],
        [300000, 250000, 50000],
      ],
      currency: 'USD',
      currencies: ['USD'],
      studyCost: 50000,
    };

    const response = performFullCalculation(input, 'ar');
    assert.equal(response.success, true);
    assert.ok(response.results);
    assert.equal(response.results.optimalIndex, 1);
    assert.equal(Number(response.results.emvStar), 270000);
    assert.equal(Number(response.results.eppi), 310000);
    assert.equal(Number(response.results.evpi), 40000);
    assert.equal(Number(response.results.netEMV), 220000);
    assert.equal(response.results.efficiencyMetrics.length, 3);
    assert.equal(Number(response.results.efficiencyMetrics[0].worstCase), -100000);
    assert.equal(Number(response.results.efficiencyMetrics[0].bestCase), 500000);
    assert.equal(Number(response.results.efficiencyMetrics[0].range), 600000);

    const stats = calculateStatistics(response.results.emv.map((v) => Number(v)));
    assert.equal(stats.max, 270000);
    assert.equal(stats.min, 225000);

    // Round-trip audited SheetJS workbook export
    const matrix: PayoffMatrixInput = {
      decisionLabel: input.decisionLabel,
      alternatives: input.alternativeNames.map((name) => ({ name, upfrontCost: 0 })),
      states: input.stateNames.map((name, idx) => ({
        name,
        probability: input.probabilities[idx],
      })),
      payoffs: input.payoffMatrix,
    };
    const tree = buildTreeFromMatrix(matrix);
    const analysis = evaluateDecisionTree(tree);
    const riskMetrics = computeAlternativeRiskAndUtilityMetrics(analysis, 100000);
    const sensitivityPoints = computeMatrixProbabilitySensitivity(matrix, 0);

    const bytes = exportAuditedDecisionTreeSheetJsBytes({
      lang: 'ar',
      builderMode: 'matrix',
      matrix,
      tree,
      analysis,
      chkMiddleware: response.validationReport ?? response.preValidation,
      alternativeRiskMetrics: riskMetrics.alternatives,
      sensitivityPoints,
      studyCost: input.studyCost,
      currency: input.currency,
    });
    const wb = XLSX.read(bytes, { type: 'array' });
    assert.equal(wb.SheetNames.length, 5);
  });

  it('Case 2 (Error Handling + Auto-Fix): blocks unbalanced probabilities via CHK-01 and recovers cleanly after normalization', () => {
    const brokenInput = {
      decisionLabel: 'Unbalanced Scenario',
      numAlternatives: 2,
      numStates: 3,
      alternativeNames: ['Alt A', 'Alt B'],
      stateNames: ['S1', 'S2', 'S3'],
      probabilities: [0.5, 0.5, 0.5],
      payoffMatrix: [
        [100, 60, 20],
        [80, 70, 50],
      ],
      currency: 'USD',
      currencies: ['USD'],
      studyCost: 10,
    };

    const blocked = performFullCalculation(brokenInput, 'en');
    assert.equal(blocked.success, false);
    assert.equal(blocked.results, null);
    assert.equal(blocked.preValidation.criticalPassed, false);
    assert.ok(blocked.preValidation.criticalErrors.some((e) => e.code === 'CHK-01'));

    const normalizedProbs = normalizeProbabilitiesDecimal(brokenInput.probabilities);
    const sum = normalizedProbs.reduce((acc, v) => acc + v, 0);
    assert.ok(Math.abs(sum - 1) < 1e-6);

    const recovered = performFullCalculation(
      { ...brokenInput, probabilities: normalizedProbs },
      'en'
    );
    assert.equal(recovered.success, true);
    assert.ok(recovered.results);
    assert.equal(recovered.validationReport?.criticalPassed, true);
  });

  it('Case 3 (Language Switch): produces localized AR and EN summaries without missing values', () => {
    const baseInput = {
      decisionLabel: 'Vendor Selection',
      numAlternatives: 2,
      numStates: 2,
      alternativeNames: ['Supplier X', 'Supplier Y'],
      stateNames: ['On-Time', 'Delayed'],
      probabilities: [0.7, 0.3],
      payoffMatrix: [
        [200000, 50000],
        [150000, 120000],
      ],
      currency: 'USD',
      currencies: ['USD'],
      studyCost: 15000,
    };

    const arRes = performFullCalculation(baseInput, 'ar');
    const enRes = performFullCalculation(baseInput, 'en');
    assert.equal(arRes.success, true);
    assert.equal(enRes.success, true);
    assert.equal(arRes.results?.emvStar, enRes.results?.emvStar);
    assert.ok(arRes.recommendation?.summaryAr);
    assert.ok(enRes.recommendation?.summaryEn);
    assert.notEqual(arRes.recommendation?.summaryAr, enRes.recommendation?.summaryEn);
    assert.equal(arRes.results?.optimalAlternative, 'Supplier X');
    assert.equal(arRes.recommendation?.optimalAlternativeName, 'Supplier X');
    assert.ok(arRes.recommendation?.justificationAr);
    assert.ok(enRes.recommendation?.justificationEn);
  });
});

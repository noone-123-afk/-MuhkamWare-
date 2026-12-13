import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEfficiencyMetrics,
  calculateEMV,
  calculateEPPI,
  calculateEVPI,
  calculateNetEMV,
  computeDetailedEMV,
  computeDetailedEPPI,
  computeDetailedEVPI,
  computeDetailedNetEMV,
  findOptimalAlternative,
  findOptimalDecision,
  generateRecommendation,
  solveDecisionTreeEngine,
  type DecisionEngineInput,
} from '../decisionTreeEngine';
import {
  performBatchCalculation,
  performFullCalculation,
  performQuickCalculation,
  runDecisionTreeService,
} from '../decisionTreeService';
import {
  calculatePercentage,
  calculateStatistics,
  computePayoffSpan,
  convertCurrency,
  convertCurrencyAmount,
  convertDecisionInputCurrency,
  deepClone,
  formatCurrency,
  formatCurrencyAmount,
  formatEngineeringNumber,
  formatNumber,
  formatPercentage,
  generateId,
  isValidEmail,
  normalizeProbabilitiesDecimal,
  parseCSV,
  toPercentageLabel,
  toProbabilityFraction,
} from '../decisionTreeUtils';

const SAMPLE_INVESTMENT: DecisionEngineInput = {
  decisionLabel: 'قرار الاستثمار الصناعي',
  numAlternatives: 3,
  numStates: 3,
  probabilities: [0.3, 0.5, 0.2],
  stateNames: ['رواج قوي', 'رواج معتدل', 'ركود'],
  alternativeNames: ['توسيع المصنع', 'إنشاء خط جديد', 'عدم التوسع'],
  payoffMatrix: [
    [500000, 200000, -100000],
    [400000, 300000, 0],
    [300000, 250000, 50000],
  ],
  currency: 'USD',
  studyCost: 25000,
};

describe('Decision Tree Processing Engine Equations (Decimal.js)', () => {
  it('Pure equation API: calculateEMV, findOptimalDecision, calculateEPPI, calculateEVPI, calculateNetEMV, generateRecommendation', () => {
    const emvs = calculateEMV(
      SAMPLE_INVESTMENT.payoffMatrix,
      SAMPLE_INVESTMENT.probabilities
    );
    assert.deepEqual(emvs, [230000, 270000, 225000]);

    const opt = findOptimalDecision(emvs, SAMPLE_INVESTMENT.alternativeNames);
    assert.equal(opt.maxEMV, 270000);
    assert.equal(opt.maxIndex, 1);
    assert.equal(opt.optimalAlternative, 'إنشاء خط جديد');
    assert.deepEqual(
      opt.allRankings.map((r) => r.name),
      ['إنشاء خط جديد', 'توسيع المصنع', 'عدم التوسع']
    );
    assert.match(opt.recommendation, /270,000/);

    const efficiency = calculateEfficiencyMetrics(
      emvs,
      SAMPLE_INVESTMENT.payoffMatrix,
      opt.maxEMV
    );
    assert.equal(efficiency.length, 3);
    assert.equal(efficiency[0].worstCase, -100000);
    assert.equal(efficiency[0].bestCase, 500000);
    assert.equal(efficiency[0].range, 600000);
    assert.equal(efficiency[1].percentageOfOptimal, 100);

    const eppi = calculateEPPI(
      SAMPLE_INVESTMENT.payoffMatrix,
      SAMPLE_INVESTMENT.probabilities
    );
    assert.equal(eppi, 310000);

    const evpi = calculateEVPI(eppi, opt.maxEMV);
    assert.equal(evpi, 40000);

    assert.throws(() => calculateEVPI(100, 200), /negative EVPI/);

    const netEmv = calculateNetEMV(opt.maxEMV, 25000);
    assert.equal(netEmv, 245000);

    const recAr = generateRecommendation({
      optimalName: 'إنشاء خط جديد',
      emvStar: opt.maxEMV,
      eppi,
      evpi,
      studyCost: 25000,
      netEmv,
      currency: 'USD',
      lang: 'ar',
    });
    assert.match(recAr, /إنشاء خط جديد/);
    assert.match(recAr, /EVPI/);

    const recEn = generateRecommendation({
      optimalName: 'New Production Line',
      emvStar: opt.maxEMV,
      eppi,
      evpi,
      studyCost: 50000,
      currency: 'USD',
      lang: 'en',
    });
    assert.match(recEn, /Reject the study/);
  });

  it('Detailed helpers: computeDetailedEMV & findOptimalAlternative detect exact ties cleanly', () => {
    const emvs = computeDetailedEMV(
      [0.5, 0.5],
      [
        [100, 200],
        [150, 150],
      ],
      ['Alt A', 'Alt B']
    );
    const optimal = findOptimalAlternative(emvs);
    assert.equal(optimal.emvStar, 150);
    assert.equal(optimal.hasTie, true);
    assert.deepEqual(optimal.tiedNames, ['Alt A', 'Alt B']);

    const eppi = computeDetailedEPPI([0.5, 0.5], [[100, 200], [150, 150]]);
    const evpi = computeDetailedEVPI(eppi.eppi, optimal.emvStar);
    const net = computeDetailedNetEMV(optimal.emvStar, 10, evpi.evpi);
    assert.equal(evpi.evpi, 25);
    assert.equal(net.netEmv, 140);
    assert.equal(net.isStudyEconomicallyJustified, true);
  });

  it('solveDecisionTreeEngine halts on pre-validation Critical CHK errors and never executes math on corrupt input', () => {
    const output = solveDecisionTreeEngine({
      ...SAMPLE_INVESTMENT,
      probabilities: [0.6, 0.6, 0.2], // sum = 1.4 -> CHK-01 Critical failure
    });

    assert.equal(output.success, false);
    assert.equal(output.preValidation.criticalPassed, false);
    assert.equal(output.preValidation.haltedAtCode, 'CHK-01');
    assert.equal(output.postValidation, null);
    assert.equal(output.results, null);
  });
});

describe('Decision Tree Service Layer & Utilities', () => {
  it('performFullCalculation & runDecisionTreeService handle currency conversion, Pre/Post CHK, and formatted metrics', () => {
    const res = performFullCalculation(SAMPLE_INVESTMENT, {
      lang: 'en',
      targetCurrency: 'SAR', // 1 USD = 3.75 SAR
    });

    assert.equal(res.status, 'ok');
    assert.equal(res.currency, 'SAR');
    assert.equal(res.chkReport.allPassed, true);
    assert.equal(res.calculations?.optimal.emvStar, 1012500);
    assert.equal(res.calculations?.evpi.evpi, 150000);
    assert.equal(res.calculations?.netEmv.netEmv, 918750);
    assert.equal(res.formattedMetrics?.emvStarFormatted, '1,012,500 SAR');
    assert.ok(res.auditLog.length >= 2);

    const directAlias = runDecisionTreeService(SAMPLE_INVESTMENT, { lang: 'ar' });
    assert.equal(directAlias.status, 'ok');
    assert.equal(directAlias.calculations?.optimal.emvStar, 270000);
  });

  it('performQuickCalculation executes direct engine equations without CHK overhead', () => {
    const quick = performQuickCalculation(SAMPLE_INVESTMENT, 'ar');
    assert.deepEqual(quick.emvValues, [230000, 270000, 225000]);
    assert.equal(quick.emvStar, 270000);
    assert.equal(quick.optimalName, 'إنشاء خط جديد');
    assert.equal(quick.eppi, 310000);
    assert.equal(quick.evpi, 40000);
    assert.equal(quick.netEmv, 245000);
    assert.match(quick.recommendation, /إنشاء خط جديد/);
  });

  it('Decision Tree Utilities handle currency, formatting, percentages, and Decimal normalization cleanly', () => {
    assert.equal(convertCurrencyAmount(100, 'USD', 'SAR'), 375);
    assert.equal(formatEngineeringNumber(123456.789, 2), '123,456.79');
    assert.equal(formatCurrencyAmount(40000, 'USD'), '40,000 USD');
    assert.equal(calculatePercentage(40000, 270000, 1), 14.8);
    assert.equal(toProbabilityFraction(35), 0.35);
    assert.equal(toPercentageLabel(0.35), '35.0%');

    const normalized = normalizeProbabilitiesDecimal([2, 3, 5]);
    assert.deepEqual(normalized, [0.2, 0.3, 0.5]);

    const converted = convertDecisionInputCurrency(SAMPLE_INVESTMENT, 'SAR');
    assert.equal(converted.studyCost, 93750);

    const span = computePayoffSpan(SAMPLE_INVESTMENT.payoffMatrix);
    assert.equal(span.min, -100000);
    assert.equal(span.max, 500000);
    assert.equal(span.span, 600000);
  });

  it('performFullCalculation language overload & performBatchCalculation produce rankings, efficiencyMetrics, and bilingual errors', () => {
    const fullAr = performFullCalculation(SAMPLE_INVESTMENT, 'ar');
    assert.equal(fullAr.success, true);
    assert.equal(fullAr.error, null);
    assert.equal(fullAr.results?.emvStar, '270000.0000');
    assert.equal(fullAr.results?.optimalAlternative, 'إنشاء خط جديد');
    assert.equal(fullAr.results?.netEMV, '245000.0000');
    assert.equal(fullAr.results?.rankings[0].name, 'إنشاء خط جديد');
    assert.equal(fullAr.results?.efficiencyMetrics[1].percentageOfOptimal, '100.00');
    assert.equal(fullAr.results?.efficiencyMetrics[0].range, '600000.0000');
    assert.ok(fullAr.validationReport?.criticalPassed);

    const batch = performBatchCalculation(
      [
        { ...SAMPLE_INVESTMENT, name: 'Valid Scenario' },
        {
          ...SAMPLE_INVESTMENT,
          name: 'Broken Scenario',
          probabilities: [0.5, 0.5, 0.5],
        },
      ],
      'en'
    );
    assert.equal(batch.length, 2);
    assert.equal(batch[0].scenarioIndex, 0);
    assert.equal(batch[0].scenarioName, 'Valid Scenario');
    assert.equal(batch[0].success, true);
    assert.equal(batch[1].scenarioIndex, 1);
    assert.equal(batch[1].scenarioName, 'Broken Scenario');
    assert.equal(batch[1].success, false);
    assert.equal(batch[1].results, null);
    assert.match(batch[1].error ?? '', /Input validation failed/);

    assert.equal(formatNumber(12345.678, 2), '12,345.68');
    assert.equal(formatCurrency(1500, 'JOD', 2), 'د.أ 1,500.00');
    assert.equal(formatPercentage(0.325, true, 1), '32.5%');
    assert.equal(convertCurrency(100, 'USD', 'JOD', { USD_JOD: 0.709 }), 70.9);
    assert.match(generateId(), /^dt_\d+_/);
    const cloned = deepClone({ a: { b: 2 } });
    assert.deepEqual(cloned, { a: { b: 2 } });
    assert.equal(isValidEmail('engineer@muhkamware.com'), true);
    assert.equal(isValidEmail('invalid-email'), false);
    assert.deepEqual(parseCSV('name,emv\nAltA,1200\nAltB,950'), [
      { name: 'AltA', emv: 1200 },
      { name: 'AltB', emv: 950 },
    ]);
    const stats = calculateStatistics([10, 20, 30, 40]);
    assert.equal(stats.mean, 25);
    assert.equal(stats.median, 25);
    assert.equal(stats.min, 10);
    assert.equal(stats.max, 40);
    assert.ok(Math.abs(stats.stdDev - Math.sqrt(125)) < 1e-9);
  });

  it('Heizer & Render Ch. 5 testCase1 (state-by-alt orientation) matches exact manual EMV, EMV*, EPPI, EVPI, Net EMV, and CHK-01..07', () => {
    const res = performFullCalculation(
      {
        decisionLabel: 'قرار استثمار في خط إنتاج',
        numAlternatives: 3,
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
      },
      'ar'
    );

    assert.equal(res.success, true);
    assert.deepEqual(res.results?.emv, [
      '230000.0000',
      '270000.0000',
      '225000.0000',
    ]);
    assert.equal(res.results?.emvStar, '270000.0000');
    assert.equal(res.results?.optimalIndex, 1);
    assert.equal(res.results?.optimalAlternative, 'إنشاء خط جديد');
    assert.equal(res.results?.eppi, '310000.0000');
    assert.equal(res.results?.evpi, '40000.0000');
    assert.equal(res.results?.netEMV, '220000.0000');
    assert.equal(res.chkReport.allPassed, true);
    assert.equal(res.chkReport.rules.length, 7);
    assert.ok(res.chkReport.rules.every((r) => r.status === 'pass'));
  });

  it('Renewable Energy Decision Analysis testCase2 (4x3 state-by-alt) matches exact EMV, EPPI, EVPI, Net EMV, justified study verdict, and CHK-01..07', () => {
    const res = performFullCalculation(
      {
        decisionLabel: 'اختيار مصدر الطاقة المتجددة',
        numAlternatives: 3,
        probabilities: [0.4, 0.3, 0.2, 0.1],
        stateNames: ['شمس مشرقة', 'شمس جزئية', 'غائم', 'عاصف'],
        alternativeNames: ['محطة شمسية', 'محطة رياح', 'نظام هجين'],
        payoffMatrix: [
          [800000, 300000, 600000],
          [500000, 400000, 550000],
          [200000, 600000, 500000],
          [-50000, 700000, 400000],
        ],
        payoffOrientation: 'state-by-alt',
        currencies: ['USD'],
        studyCost: 75000,
      },
      'ar'
    );

    assert.equal(res.success, true);
    assert.deepEqual(res.results?.emv, [
      '505000.0000',
      '430000.0000',
      '545000.0000',
    ]);
    assert.equal(res.results?.emvStar, '545000.0000');
    assert.equal(res.results?.optimalIndex, 2);
    assert.equal(res.results?.optimalAlternative, 'نظام هجين');
    assert.equal(res.results?.eppi, '675000.0000');
    assert.equal(res.results?.evpi, '130000.0000');
    assert.equal(res.results?.netEMV, '470000.0000');
    assert.equal(res.recommendation?.studyVerdict, 'buy_study');
    assert.equal(res.calculations?.netEmv.isStudyEconomicallyJustified, true);
    assert.equal(res.chkReport.allPassed, true);
    assert.equal(res.chkReport.rules.length, 7);
    assert.ok(res.chkReport.rules.every((r) => r.status === 'pass'));
  });
});

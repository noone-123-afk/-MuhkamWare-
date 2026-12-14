import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkChkQue01PositiveRates,
  checkChkQue02ServerIntegrality,
  checkChkQue03StabilityCondition,
  checkChkQue04InputCompleteness,
  checkChkQue05RiskProbabilitiesAndImpacts,
  checkChkQue06CongestionThreshold,
  checkChkQue07SlaCompliance,
  checkChkQue08NumericalSafetyAndOverstaffing,
  checkChkQue09UnitAndCapacity,
  type QueuingChkInputData,
} from '../queuingChk';
import {
  getValidationReport,
  toQueuingChkSuiteReport,
  validationMiddleware,
} from '../queuingChkMiddleware';

function createStableMM1Input(): QueuingChkInputData {
  return {
    modelType: 'M/M/1',
    arrivalRate: 4,
    serviceRate: 6,
    arrivalUnit: 'per_hr',
    serviceUnit: 'per_hr',
    serverCount: 1,
    serverCostPerHour: 35,
    waitingCostPerUnitHour: 18,
    targetWaitTime: 0.5,
    targetServiceLevel: 0.8,
    riskEvents: [
      { id: 'R1', label: 'Queue overflow', probability: 0.25, impact: 4000 },
      { id: 'R2', label: 'Server failure', probability: 0.15, impact: 8000 },
      { id: 'R3', label: 'SLA breach', probability: 0.1, impact: 5000 },
      { id: 'R0', label: 'Normal operations (no loss)', probability: 0.5, impact: 0 },
    ],
    riskProbabilityMode: 'exhaustive',
  };
}

describe('Queuing CHK Individual Rules (CHK-QUE-01 .. CHK-QUE-09)', () => {
  it('CHK-QUE-01: enforces strictly positive finite λ and μ', () => {
    const pass = checkChkQue01PositiveRates(4, 6);
    assert.equal(pass.isValid, true);
    assert.equal(pass.priority, 'Critical');
    assert.equal(pass.action, null);

    const zeroRate = checkChkQue01PositiveRates(0, 6);
    assert.equal(zeroRate.isValid, false);
    assert.match(zeroRate.message, /فشل CHK-QUE-01/);
    assert.ok(zeroRate.action);

    const negService = checkChkQue01PositiveRates(4, -2);
    assert.equal(negService.isValid, false);

    const nanInput = checkChkQue01PositiveRates(Number.NaN, 6);
    assert.equal(nanInput.isValid, false);
  });

  it('CHK-QUE-02: enforces whole integer server count c >= 1 and c === 1 for M/M/1', () => {
    assert.equal(checkChkQue02ServerIntegrality(1, 'M/M/1').isValid, true);
    assert.equal(checkChkQue02ServerIntegrality(3, 'M/M/c').isValid, true);

    const mm1Mismatch = checkChkQue02ServerIntegrality(2, 'M/M/1');
    assert.equal(mm1Mismatch.isValid, false);
    assert.match(mm1Mismatch.messageEn, /M\/M\/1 strictly requires/);

    const fractional = checkChkQue02ServerIntegrality(2.5, 'M/M/c');
    assert.equal(fractional.isValid, false);
    assert.equal(fractional.priority, 'Critical');

    const zeroServers = checkChkQue02ServerIntegrality(0, 'M/M/c');
    assert.equal(zeroServers.isValid, false);
  });

  it('CHK-QUE-03: enforces strict steady-state stability ρ = λ/(cμ) < 1 including IEEE-754 float trap 0.3/(3*0.1)', () => {
    const stable = checkChkQue03StabilityCondition(4, 6, 1);
    assert.equal(stable.isValid, true);
    assert.equal(stable.measuredEn, 'ρ = 0.6667');

    // Boundary ρ = 1.0000 MUST fail (infinite queue)
    const exactOne = checkChkQue03StabilityCondition(6, 6, 1);
    assert.equal(exactOne.isValid, false);
    assert.equal(exactOne.priority, 'Critical');
    assert.equal(exactOne.details?.minStableServers, 2);

    // Classic JS float trap: 0.3 / (3 * 0.1) === 0.9999999999999999 in IEEE-754 float,
    // but mathematically 0.3 / 0.3 === 1.0 exactly (must fail with Decimal.js!)
    const floatTrap = checkChkQue03StabilityCondition(0.3, 0.1, 3);
    assert.equal(floatTrap.isValid, false);
    assert.equal(floatTrap.measuredEn, 'ρ = 1.0000');

    // Unstable arrival > capacity
    const overload = checkChkQue03StabilityCondition(15, 6, 2);
    assert.equal(overload.isValid, false);
    assert.equal(overload.details?.minStableServers, 3);

    // Invalid prerequisites
    const invalid = checkChkQue03StabilityCondition(-1, 6, 1);
    assert.equal(invalid.isValid, false);
  });

  it('CHK-QUE-04: verifies completeness, non-negative costs, and rejects unreachable 100% SLA', () => {
    const valid = checkChkQue04InputCompleteness(createStableMM1Input());
    assert.equal(valid.isValid, true);

    const negativeCost = checkChkQue04InputCompleteness({
      arrivalRate: 4,
      serviceRate: 6,
      serverCount: 1,
      serverCostPerHour: -10,
      targetWaitTime: -1,
    });
    assert.equal(negativeCost.isValid, false);
    assert.match(negativeCost.messageEn, /Server Cost/);

    const unreachableSla = checkChkQue04InputCompleteness({
      arrivalRate: 4,
      serviceRate: 6,
      serverCount: 1,
      targetServiceLevel: 1.0,
    });
    assert.equal(unreachableSla.isValid, false);
    assert.match(unreachableSla.messageEn, /Target Service Level/);
  });

  it('CHK-QUE-05: validates risk probabilities sum = 1.0 (±0.001), [0,1] bounds, and impact >= 0', () => {
    const valid = checkChkQue05RiskProbabilitiesAndImpacts([
      { probability: 0.3, impact: 1000 },
      { probability: 0.7, impact: 0 },
    ]);
    assert.equal(valid.isValid, true);

    const badSum = checkChkQue05RiskProbabilitiesAndImpacts([
      { probability: 0.4, impact: 1000 },
      { probability: 0.4, impact: 500 },
    ]);
    assert.equal(badSum.isValid, false);
    assert.match(badSum.messageEn, /0\.8000/);

    const independentOk = checkChkQue05RiskProbabilitiesAndImpacts(
      [
        { probability: 0.25, impact: 4000 },
        { probability: 0.15, impact: 8000 },
      ],
      'independent'
    );
    assert.equal(independentOk.isValid, true);

    const badImpact = checkChkQue05RiskProbabilitiesAndImpacts([
      { probability: 1.0, impact: -500 },
    ]);
    assert.equal(badImpact.isValid, false);
    assert.match(badImpact.messageEn, /cannot be negative/);

    const outOfRangeProb = checkChkQue05RiskProbabilitiesAndImpacts([
      { probability: 1.2, impact: 100 },
    ]);
    assert.equal(outOfRangeProb.isValid, false);
  });

  it('CHK-QUE-06, CHK-QUE-07, CHK-QUE-08 & CHK-QUE-09: warn on congestion/near-singularity/SLA/overstaffing and block unit/capacity mismatches', () => {
    const highRho = checkChkQue06CongestionThreshold(9, 10, 1); // 90%
    assert.equal(highRho.isValid, false);
    assert.equal(highRho.priority, 'Warning');

    const extremeRho = checkChkQue06CongestionThreshold(9.7, 10, 1); // 97%
    assert.equal(extremeRho.isValid, false);
    assert.equal(extremeRho.details?.isNearSingularity, true);
    assert.match(extremeRho.messageEn, /singularity/);

    const badSla = checkChkQue07SlaCompliance({
      computedWq: 0.45,
      targetWaitTime: 0.25,
      computedServiceLevel: 0.72,
      targetServiceLevel: 0.85,
    });
    assert.equal(badSla.isValid, false);
    assert.match(badSla.messageEn, /exceeds target threshold/);

    const hugePool = checkChkQue08NumericalSafetyAndOverstaffing(100, 1, 600);
    assert.equal(hugePool.isValid, false);
    assert.match(hugePool.messageEn, /stable recurrence/);

    const overStaffed = checkChkQue08NumericalSafetyAndOverstaffing(1, 10, 5); // ρ = 2% < 5%
    assert.equal(overStaffed.isValid, false);
    assert.match(overStaffed.messageEn, /over-staffing/);

    const unitMismatch = checkChkQue09UnitAndCapacity({
      arrivalUnit: 'per_hr',
      serviceUnit: 'per_min',
      serverCount: 2,
    });
    assert.equal(unitMismatch.isValid, false);
    assert.equal(unitMismatch.priority, 'Critical');

    const smallK = checkChkQue09UnitAndCapacity({
      serverCount: 4,
      systemCapacityK: 3,
    });
    assert.equal(smallK.isValid, false);
    assert.match(smallK.messageEn, /Finite system capacity/);
  });
});

describe('Queuing CHK Middleware (Happy Path, Error Path & Edge Cases)', () => {
  it('Happy Path: approves stable Reference Case 1 (M/M/1: λ=4, μ=6, c=1) with Risk EMV matrix', () => {
    const report = validationMiddleware(createStableMM1Input(), {
      computedWq: 0.3333,
      computedServiceLevel: 0.85,
    });

    assert.equal(report.isValid, true);
    assert.equal(report.canProceed, true);
    assert.equal(report.canProceedWithWarnings, false);
    assert.equal(report.summary.total, 9);
    assert.equal(report.summary.passed, 9);
    assert.equal(report.summary.criticalErrors, 0);

    const suite = toQueuingChkSuiteReport(report);
    assert.equal(suite.allPassed, true);
    assert.equal(suite.passedCount, 9);

    const arReport = getValidationReport(report, 'ar');
    assert.match(arReport, /مسموح بالمتابعة/);
  });

  it('Error Path: blocks execution when λ >= cμ (ρ >= 1), negative rate, or invalid risk sum occur', () => {
    const unstable: QueuingChkInputData = {
      modelType: 'M/M/c',
      arrivalRate: 12,
      serviceRate: 6,
      serverCount: 2, // ρ = 12 / (2*6) = 1.0 -> UNSTABLE!
      riskEvents: [{ probability: 0.5, impact: -100 }],
    };

    const fullReport = validationMiddleware(unstable);
    assert.equal(fullReport.isValid, false);
    assert.equal(fullReport.canProceed, false);
    assert.ok(fullReport.criticalErrors.some((e) => e.code === 'CHK-QUE-03'));
    assert.ok(fullReport.criticalErrors.some((e) => e.code === 'CHK-QUE-05'));

    const haltedReport = validationMiddleware(unstable, null, { stopOnFirstCritical: true });
    assert.equal(haltedReport.haltedEarly, true);
    assert.equal(haltedReport.haltedAtCode, 'CHK-QUE-03');

    const enText = getValidationReport(fullReport, 'en');
    assert.match(enText, /Gate Decision: Blocked/);
  });

  it('Edge Cases: handles ultra-small arrival rate λ -> 0+, exact c = 1, and zero-probability risk event (P = 0)', () => {
    const edgeInput: QueuingChkInputData = {
      modelType: 'M/M/1',
      arrivalRate: 0.0001, // very small λ approaching zero
      serviceRate: 10,
      serverCount: 1, // exact c = 1
      riskEvents: [
        { label: 'Impossible risk', probability: 0, impact: 50000 },
        { label: 'Safe operations', probability: 1.0, impact: 0 },
      ],
      riskProbabilityMode: 'exhaustive',
    };

    const edgeReport = validationMiddleware(edgeInput);
    assert.equal(edgeReport.isValid, true);
    assert.equal(edgeReport.canProceed, true);
    assert.equal(edgeReport.summary.criticalErrors, 0);
    assert.equal(edgeReport.results.find((r) => r.code === 'CHK-QUE-05')?.isValid, true);
    assert.equal(edgeReport.results.find((r) => r.code === 'CHK-QUE-03')?.isValid, true);

    // Additional fallback branch coverage for >=98% across CHK-QUE-04/05/06/08 & Middleware reports
    const missingReq = checkChkQue04InputCompleteness({ arrivalRate: Number.NaN, serviceRate: -1 });
    assert.equal(missingReq.isValid, false);
    assert.equal(checkChkQue05RiskProbabilitiesAndImpacts([]).isValid, true);
    assert.equal(checkChkQue06CongestionThreshold(0, 6, 1).isValid, false);
    assert.equal(checkChkQue08NumericalSafetyAndOverstaffing(0, 6, 1).isValid, true);

    const warnOnlyReport = validationMiddleware(
      { modelType: 'M/M/1', arrivalRate: 9, serviceRate: 10, serverCount: 1 },
      { computedWq: 0.9, computedServiceLevel: 0.9 }
    );
    assert.equal(warnOnlyReport.canProceedWithWarnings, true);
    assert.match(getValidationReport(warnOnlyReport, 'ar'), /تحذير 1/);

    const cleanEn = validationMiddleware({ modelType: 'M/M/1', arrivalRate: 4, serviceRate: 6, serverCount: 1 });
    assert.match(getValidationReport(cleanEn, 'en'), /Permitted to run queuing engine/);
  });
});

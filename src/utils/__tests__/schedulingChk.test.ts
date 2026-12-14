import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkChkSch01PositiveCoreInputs,
  checkChkSch02ShiftCapacity,
  checkChkSch03OeeAndQualityBounds,
  checkChkSch04UtilizationRate,
  checkChkSch05SetupRatio,
  checkChkSch06DataCompleteness,
  checkChkSch07TransportParameters,
  checkChkSch08MheUtilization,
  checkChkSch09ShiftUnitAndFatigue,
  checkChkSch10PerformanceRealism,
  checkChkSch11DiscreteIntegrality,
  checkChkSch12RosterFeasibility,
  type SchedulingChkInputData,
} from '../schedulingChk';
import {
  getValidationReport,
  toSchedulingChkSuiteReport,
  validationMiddleware,
} from '../schedulingChkMiddleware';

function createIdealInput(): SchedulingChkInputData {
  return {
    demand: 120,
    shiftDuration: 480,
    idealCycleTime: 3.0,
    cycleTime: 3.2,
    setupTime: 30,
    downtime: 18,
    totalProduced: 125,
    defectiveUnits: 5,
    availability: 0.9,
    performance: 0.88,
    qualityRate: 0.96,
    transportRoutes: [
      {
        routeName: 'W1 -> W2',
        quantity: 300,
        batchCapacity: 25,
        distanceMeters: 120,
        loadUnloadTimeMin: 3.0,
      },
      {
        routeName: 'W2 -> W3',
        quantity: 240,
        batchCapacity: 20,
        distanceMeters: 180,
        loadUnloadTimeMin: 3.0,
      },
    ],
    mheSpeedMPerMin: 60,
    trafficFactor: 1.15,
    mheCount: 1,
    hourlyRate: 25,
    distanceRatePerKm: 0.5,
  };
}

describe('Scheduling CHK Individual Rules (CHK-SCH-01 .. CHK-SCH-08)', () => {
  it('CHK-SCH-01: validates strictly positive demand, shift duration, and ideal cycle time', () => {
    const pass = checkChkSch01PositiveCoreInputs(120, 480, 3.0);
    assert.equal(pass.isValid, true);
    assert.equal(pass.priority, 'Critical');
    assert.equal(pass.action, null);

    const zeroDemand = checkChkSch01PositiveCoreInputs(0, 480, 3.0);
    assert.equal(zeroDemand.isValid, false);
    assert.match(zeroDemand.message, /فشل CHK-SCH-01/);
    assert.ok(zeroDemand.action);

    const nonFinite = checkChkSch01PositiveCoreInputs(Number.NaN, 480, 3.0);
    assert.equal(nonFinite.isValid, false);
  });

  it('CHK-SCH-02: prevents run + setup + downtime from exceeding shift duration', () => {
    const pass = checkChkSch02ShiftCapacity({
      shiftDuration: 480,
      setupTime: 30,
      downtime: 18,
      cycleTime: 3.0,
      demand: 120, // 360 + 30 + 18 = 408 <= 480
    });
    assert.equal(pass.isValid, true);

    const overflow = checkChkSch02ShiftCapacity({
      shiftDuration: 480,
      setupTime: 60,
      downtime: 20,
      cycleTime: 4.0,
      demand: 120, // 480 + 60 + 20 = 560 > 480
    });
    assert.equal(overflow.isValid, false);
    assert.equal(overflow.priority, 'Critical');
    assert.match(overflow.messageEn, /exceeds shift duration/);

    const exhaustedBySetup = checkChkSch02ShiftCapacity({
      shiftDuration: 480,
      setupTime: 400,
      downtime: 80,
    });
    assert.equal(exhaustedBySetup.isValid, false);
    assert.match(exhaustedBySetup.message, /يستهلك أو يتجاوز/);

    const negativeShift = checkChkSch02ShiftCapacity({
      shiftDuration: -10,
      setupTime: 10,
    });
    assert.equal(negativeShift.isValid, false);
  });

  it('CHK-SCH-03: enforces OEE bounds [0, 1] and defectiveUnits <= totalProduced with Decimal.js precision', () => {
    const pass = checkChkSch03OeeAndQualityBounds({
      totalProduced: 120,
      defectiveUnits: 6,
      availability: 0.9,
      performance: 0.85,
      qualityRate: 0.95,
    });
    assert.equal(pass.isValid, true);

    const badDefects = checkChkSch03OeeAndQualityBounds({
      totalProduced: 100,
      defectiveUnits: 105,
    });
    assert.equal(badDefects.isValid, false);
    assert.match(badDefects.message, /يتجاوز إجمالي الإنتاج/);

    const outOfRangeOee = checkChkSch03OeeAndQualityBounds({
      availability: 1.05,
      performance: -0.1,
      qualityRate: 0.98,
    });
    assert.equal(outOfRangeOee.isValid, false);
    assert.match(outOfRangeOee.messageEn, /Availability/);
  });

  it('CHK-SCH-04 & CHK-SCH-05: warn when utilization > 100% or setup ratio > 25%', () => {
    const exact100 = checkChkSch04UtilizationRate({
      shiftDuration: 480,
      setupTime: 30,
      idealCycleTime: 3.0,
      demand: 150, // (450 + 30)/480 = 100.00%
    });
    assert.equal(exact100.isValid, true);
    assert.equal(exact100.measuredEn, 'U = 100.00%');

    const overloaded = checkChkSch04UtilizationRate({
      shiftDuration: 480,
      setupTime: 60,
      idealCycleTime: 3.0,
      demand: 150, // (450 + 60)/480 = 106.25%
    });
    assert.equal(overloaded.isValid, false);
    assert.equal(overloaded.priority, 'Warning');
    assert.match(overloaded.message, /يتجاوز 100%/);

    const setupOk = checkChkSch05SetupRatio(120, 480); // exactly 25.00%
    assert.equal(setupOk.isValid, true);

    const setupHigh = checkChkSch05SetupRatio(150, 480); // 31.25%
    assert.equal(setupHigh.isValid, false);
    assert.equal(setupHigh.priority, 'Warning');
  });

  it('CHK-SCH-06, CHK-SCH-07 & CHK-SCH-08: validate completeness, transport parameters, and fleet congestion', () => {
    const missing = checkChkSch06DataCompleteness({
      demand: 100,
      shiftDuration: -480,
      idealCycleTime: Number.NaN,
      setupTime: 10,
    });
    assert.equal(missing.isValid, false);
    assert.equal(missing.priority, 'Critical');

    const badRoute = checkChkSch07TransportParameters({
      routes: [{ routeName: 'A->B', quantity: 100, batchCapacity: 0, distanceMeters: -50 }],
      mheSpeedMPerMin: 60,
      trafficFactor: 1.1,
    });
    assert.equal(badRoute.isValid, false);

    const fleetOverload = checkChkSch08MheUtilization({
      routes: [
        { routeName: 'Heavy', quantity: 1000, batchCapacity: 10, distanceMeters: 200, loadUnloadTimeMin: 2 },
      ],
      shiftDuration: 480,
      mheSpeedMPerMin: 50,
      trafficFactor: 1.1,
      mheCount: 1,
    });
    assert.equal(fleetOverload.isValid, false);
    assert.equal(fleetOverload.priority, 'Warning');
    assert.match(fleetOverload.messageEn, /exceeded|reached/);

    const unsafeSpeed = checkChkSch08MheUtilization({
      routes: [{ routeName: 'Fast', quantity: 50, batchCapacity: 25, distanceMeters: 50 }],
      shiftDuration: 480,
      mheSpeedMPerMin: 260,
    });
    assert.equal(unsafeSpeed.isValid, false);
    assert.match(unsafeSpeed.messageEn, /safety limit/);
  });

  it('CHK-SCH-09 .. CHK-SCH-12: catch unit confusion, >105% performance, fractional resources, 24h cap, and roster infeasibility', () => {
    const over24h = checkChkSch01PositiveCoreInputs(100, 1500, 3);
    assert.equal(over24h.isValid, false);
    assert.match(over24h.messageEn, /1440 min/);

    const scrapShortfall = checkChkSch04UtilizationRate({
      shiftDuration: 480,
      setupTime: 30,
      idealCycleTime: 3.0,
      demand: 120,
      totalProduced: 120,
      defectiveUnits: 6, // good = 114 < 120
    });
    assert.equal(scrapShortfall.isValid, false);
    assert.match(scrapShortfall.messageEn, /falls short/);

    const unitMistake = checkChkSch09ShiftUnitAndFatigue(8);
    assert.equal(unitMistake.isValid, false);
    assert.match(unitMistake.messageEn, /hours were entered/);

    const fatigueShift = checkChkSch09ShiftUnitAndFatigue(800);
    assert.equal(fatigueShift.isValid, false);
    assert.match(fatigueShift.messageEn, /ergonomic fatigue/);

    const staleStandard = checkChkSch10PerformanceRealism({
      shiftDuration: 480,
      setupTime: 30,
      downtime: 10,
      idealCycleTime: 4.5,
      totalProduced: 120, // (4.5*120)/440 = 122.73% > 105%
    });
    assert.equal(staleStandard.isValid, false);
    assert.match(staleStandard.messageEn, /outdated ideal cycle time/);

    const fractionalForklift = checkChkSch11DiscreteIntegrality({
      mheCount: 1.5,
      defectiveUnits: 2.3,
    });
    assert.equal(fractionalForklift.isValid, false);
    assert.equal(fractionalForklift.priority, 'Critical');

    const infeasibleRoster = checkChkSch12RosterFeasibility({
      weeklyNeed: [8, 6, 7, 9, 12, 14, 10], // sum=66 -> ceil(66/5)=14, maxDay=14
      maxStaff: 12,
    });
    assert.equal(infeasibleRoster.isValid, false);
    assert.equal(infeasibleRoster.priority, 'Critical');

    // Additional boundary coverage across CHK-SCH-06, 07, 08, 11, 12
    const negOptional = checkChkSch06DataCompleteness({
      demand: 100,
      shiftDuration: 480,
      idealCycleTime: 3,
      setupTime: 20,
      downtime: -5,
    });
    assert.equal(negOptional.isValid, false);
    assert.match(negOptional.messageEn, /Downtime/);

    const badTraffic = checkChkSch07TransportParameters({
      routes: [{ routeName: 'R1', quantity: 50, batchCapacity: 10, distanceMeters: 100 }],
      mheSpeedMPerMin: 50,
      trafficFactor: 0.8,
    });
    assert.equal(badTraffic.isValid, false);
    assert.match(badTraffic.messageEn, /trafficFactor/);

    const badMhePrereq = checkChkSch08MheUtilization({
      routes: [{ routeName: 'R1', quantity: 50, batchCapacity: 0, distanceMeters: 100 }],
      shiftDuration: 480,
    });
    assert.equal(badMhePrereq.isValid, false);
    assert.match(badMhePrereq.messageEn, /Cannot compute MHE/);

    const fracBatchAndCap = checkChkSch11DiscreteIntegrality({
      transportRoutes: [{ routeName: 'R1', quantity: 50, batchCapacity: 12.5, distanceMeters: 100 }],
      maxStaff: 7.5,
    });
    assert.equal(fracBatchAndCap.isValid, false);
    assert.match(fracBatchAndCap.messageEn, /batchCapacity/);

    const badWeeklyArray = checkChkSch12RosterFeasibility({
      weeklyNeed: [8, 6, 7], // must be 7 days
      maxStaff: 20,
    });
    assert.equal(badWeeklyArray.isValid, false);
    assert.match(badWeeklyArray.messageEn, /7 non-negative integer/);
  });
});

describe('Scheduling CHK Validation Middleware (Happy Path, Error Path, Edge Cases)', () => {
  it('Happy Path: approves valid production shift and transport dataset cleanly', () => {
    const report = validationMiddleware(createIdealInput());

    assert.equal(report.isValid, true);
    assert.equal(report.canProceed, true);
    assert.equal(report.canProceedWithWarnings, false);
    assert.equal(report.summary.total, 12);
    assert.equal(report.summary.passed, 12);
    assert.equal(report.summary.criticalErrors, 0);
    assert.equal(report.summary.warnings, 0);

    const suite = toSchedulingChkSuiteReport(report);
    assert.equal(suite.allPassed, true);
    assert.equal(suite.passedCount, 12);

    const arReport = getValidationReport(report, 'ar');
    assert.match(arReport, /مسموح بالمتابعة/);
  });

  it('Error Path: blocks engine execution when critical capacity and bounds violations occur', () => {
    const corrupt = createIdealInput();
    corrupt.demand = 200;
    corrupt.cycleTime = 3.0; // 600 min > 480 min shift
    corrupt.defectiveUnits = 150; // > 125 produced

    const fullReport = validationMiddleware(corrupt);
    assert.equal(fullReport.isValid, false);
    assert.equal(fullReport.canProceed, false);
    assert.ok(fullReport.criticalErrors.some((e) => e.code === 'CHK-SCH-02'));
    assert.ok(fullReport.criticalErrors.some((e) => e.code === 'CHK-SCH-03'));

    const haltedReport = validationMiddleware(corrupt, null, { stopOnFirstCritical: true });
    assert.equal(haltedReport.haltedEarly, true);
    assert.equal(haltedReport.haltedAtCode, 'CHK-SCH-02');

    const enText = getValidationReport(fullReport, 'en');
    assert.match(enText, /Gate Decision: Blocked/);
  });

  it('Edge Cases: handles demand = 0 rejection, exact 100% utilization & OEE, and setupTime = 0 without transport', () => {
    // Edge 1: demand = 0 triggers Critical CHK-SCH-01
    const zeroDemand = createIdealInput();
    zeroDemand.demand = 0;
    const zeroRes = validationMiddleware(zeroDemand);
    assert.equal(zeroRes.canProceed, false);
    assert.equal(zeroRes.criticalErrors[0].code, 'CHK-SCH-01');

    // Edge 2: exact 100% utilization & 100% OEE with setupTime = 0 and no transport routes
    const boundaryInput: SchedulingChkInputData = {
      demand: 160,
      shiftDuration: 480,
      idealCycleTime: 3.0,
      cycleTime: 3.0,
      setupTime: 0,
      downtime: 0,
      totalProduced: 160,
      defectiveUnits: 0,
      availability: 1.0,
      performance: 1.0,
      qualityRate: 1.0,
    };
    const boundaryRes = validationMiddleware(boundaryInput, {
      utilizationRate: 100,
      availability: 1,
      performance: 1,
      qualityRate: 1,
      runTime: 480,
    });
    assert.equal(boundaryRes.isValid, true);
    assert.equal(boundaryRes.canProceed, true);
    assert.equal(boundaryRes.summary.passed, 12);
  });
});

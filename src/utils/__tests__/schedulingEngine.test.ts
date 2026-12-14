import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCycleTime,
  calculateInternalTransportCost,
  calculateOee,
  calculateOeeFromShopFloorData,
  calculateShiftCapacity,
  calculateUtilizationRate,
} from '../schedulingEngine';
import {
  generateEngineeringRecommendation,
  performFullCalculation,
} from '../schedulingService';
import {
  convertSchedulingTime,
  formatFixedDecimal,
  formatSchedulingCurrency,
  formatSchedulingNumber,
  formatSchedulingPercentage,
  hoursToMinutes,
  minutesToHours,
  minutesToWorkdays,
  normalizeSchedulingData,
  workdaysToMinutes,
} from '../schedulingUtils';

describe('Scheduling Utils (Time Conversions, Formatting & Normalization)', () => {
  it('converts accurately across minutes, hours, and workdays via Decimal.js', () => {
    assert.equal(hoursToMinutes(8), 480);
    assert.equal(minutesToHours(450), 7.5);
    assert.equal(minutesToWorkdays(960, 8), 2);
    assert.equal(workdaysToMinutes(1.5, 8), 720);
    assert.equal(convertSchedulingTime(2, 'hr', 'day', 8), 0.25);

    assert.throws(() => convertSchedulingTime(-5, 'min', 'hr'), /Invalid non-negative/);
    assert.throws(() => convertSchedulingTime(100, 'min', 'day', 0), /hoursPerWorkday/);
  });

  it('formats numbers, percentages, currencies, and raw inputs cleanly', () => {
    assert.equal(formatFixedDecimal(88.888888, 4), '88.8889');
    assert.equal(formatSchedulingNumber(1234.5, 2), '1,234.50');
    assert.equal(formatSchedulingPercentage(0.7125, true, 2), '71.25%');
    assert.equal(formatSchedulingCurrency(95.6, 'sar', 2), '95.60 SAR');

    const normalized = normalizeSchedulingData({
      shiftDuration: '8',
      timeUnit: 'hr',
      demand: '100',
      cycleTime: '4',
      setupTime: '30',
    });
    assert.equal(normalized.shiftDuration, 480);
    assert.equal(normalized.demand, 100);
    assert.equal(normalized.cycleTime, 4);
    assert.equal(normalized.idealCycleTime, 4);
    assert.equal(normalized.setupTime, 30);
  });
});

describe('Scheduling Processing Engine Pure Functions (Happy, Edge & Error per Function)', () => {
  it('calculateCycleTime: Happy Path, Decimal Edge Case (300/7), and Error Guards', () => {
    // 1. Happy path
    const ct = calculateCycleTime(100, 450);
    assert.equal(ct.cycleTimeFixed4, '4.5000');
    assert.equal(ct.cycleTimeMinPerUnit, 4.5);

    // 2. Edge case: repeating decimal precision
    const edge = calculateCycleTime(7, 300);
    assert.equal(edge.cycleTimeFixed4, '42.8571');

    // 3. Error cases
    assert.throws(() => calculateCycleTime(0, 450), /demand/);
    assert.throws(() => calculateCycleTime(100, -10), /availableTime/);
    assert.throws(() => calculateCycleTime(Number.NaN, 450), /demand/);
  });

  it('calculateUtilizationRate: Happy Path, 0% / >100% Overload Edge Cases, and Error Guards', () => {
    // 1. Happy path
    const util = calculateUtilizationRate(400, 450);
    assert.equal(util.utilizationFixed4, '88.8889');
    assert.equal(util.slackCapacity, 50);
    assert.equal(util.isOverloaded, false);

    // 2. Edge cases: zero output & overloaded > 100%
    const zeroOut = calculateUtilizationRate(0, 450);
    assert.equal(zeroOut.utilizationFixed4, '0.0000');
    assert.equal(zeroOut.slackCapacity, 450);
    assert.equal(zeroOut.isOverloaded, false);

    const overload = calculateUtilizationRate(500, 450);
    assert.equal(overload.utilizationFixed4, '111.1111');
    assert.equal(overload.slackCapacity, 0);
    assert.equal(overload.isOverloaded, true);

    // 3. Error cases
    assert.throws(() => calculateUtilizationRate(-1, 450), /actualOutput/);
    assert.throws(() => calculateUtilizationRate(100, 0), /maxCapacity/);
  });

  it('calculateOee & calculateOeeFromShopFloorData: Happy Path, Zero-Output / P>1 Edge Cases, and Error Guards', () => {
    // 1. Happy path direct & shop-floor
    const directOee = calculateOee(0.9, 0.85, 0.95);
    assert.equal(directOee.oeePercentFixed4, '72.6750');

    const shopFloor = calculateOeeFromShopFloorData({
      plannedOperatingTimeMin: 400,
      downtimeMin: 40,
      actualOutput: 300,
      idealOutputInAvailableTime: 360,
      defectiveUnits: 15,
    });
    assert.equal(shopFloor.oeePercentFixed4, '71.2500');

    // 2. Edge cases: zero actual output -> Q = 0, OEE = 0; boundary P = 1.5 allowed
    const zeroProd = calculateOeeFromShopFloorData({
      plannedOperatingTimeMin: 400,
      downtimeMin: 40,
      actualOutput: 0,
      idealOutputInAvailableTime: 360,
      defectiveUnits: 0,
    });
    assert.equal(zeroProd.qualityRatio, 0);
    assert.equal(zeroProd.oeePercentFixed4, '0.0000');

    const fastEdge = calculateOee(1, 1.5, 1);
    assert.equal(fastEdge.oeePercentFixed4, '150.0000');

    // 3. Error cases
    assert.throws(() => calculateOee(1.1, 0.9, 0.9), /1\.0/);
    assert.throws(() => calculateOee(0.9, 1.6, 0.9), /1\.5/);
    assert.throws(
      () =>
        calculateOeeFromShopFloorData({
          plannedOperatingTimeMin: 200,
          downtimeMin: 150,
          setupTimeMin: 50,
          actualOutput: 10,
          idealCycleTimeMin: 2,
          defectiveUnits: 0,
        }),
      /مجموع التوقف والتجهيز/
    );
    assert.throws(
      () =>
        calculateOeeFromShopFloorData({
          plannedOperatingTimeMin: 200,
          downtimeMin: 20,
          actualOutput: 10,
          idealCycleTimeMin: 2,
          defectiveUnits: 15,
        }),
      /الوحدات المعيبة/
    );
  });

  it('calculateShiftCapacity: Happy Path, Setup=0 Boundary Edge Case, and Error Guards', () => {
    // 1. Happy path
    const cap = calculateShiftCapacity(480, 30, 4, 100);
    assert.equal(cap.effectiveCapacityFixed4, '112.5000');
    assert.equal(cap.wholeUnitsCapacity, 112);
    assert.equal(cap.isFeasible, true);

    // 2. Edge case: setupTime = 0 exact capacity boundary (demand * cycleTime === shiftDuration)
    const exactFit = calculateShiftCapacity(480, 0, 4, 120);
    assert.equal(exactFit.slackTimeMin, 0);
    assert.equal(exactFit.utilizationFixed4, '100.0000');
    assert.equal(exactFit.isFeasible, true);

    // 3. Error guards: demand * cycleTime > shiftDuration & setupTime >= shiftDuration
    assert.throws(
      () => calculateShiftCapacity(240, 200, 5, 50),
      /الطلب يتجاوز السعة القصوى للوردية حتى مع إهمال وقت التجهيز/
    );
    assert.throws(
      () => calculateShiftCapacity(240, 240, 2, 10),
      /وقت التجهيز يساوي أو يتجاوز وقت الوردية الكامل/
    );
  });

  it('calculateInternalTransportCost: Happy Path, Unbatched & Zero-Cost Edge Case, and Error Guards', () => {
    // 1. Happy path with roundTrip & batchCapacity
    const transport = calculateInternalTransportCost(120, 300, 0.5, {
      batchCapacity: 25,
      roundTrip: true,
      speedPerMin: 60,
      loadUnloadTimeMin: 3,
      trafficFactor: 1.15,
    });
    assert.equal(transport.tripsCount, 12);
    assert.equal(transport.totalDistance, 2880);
    assert.equal(transport.totalTransportTimeMin, 96.6);
    assert.equal(transport.totalCostFixed4, '1440.0000');

    // 2. Edge case: direct distance-quantity mode (no batchCapacity, 0 cost rate)
    const simpleMode = calculateInternalTransportCost(100, 50, 0);
    assert.equal(simpleMode.tripsCount, 1);
    assert.equal(simpleMode.totalDistance, 100);
    assert.equal(simpleMode.totalCostFixed4, '0.0000');
    assert.equal(simpleMode.costPerUnit, 0);

    // 3. Error cases
    assert.throws(() => calculateInternalTransportCost(0, 50, 0.5), /distance/);
    assert.throws(() => calculateInternalTransportCost(100, 0, 0.5), /quantity/);
    assert.throws(() => calculateInternalTransportCost(100, 50, -0.1), /costPerUnitDistance/);
  });
});

describe('Scheduling Service Pipeline & 3 Reference Test Cases', () => {
  it('Reference Case 1 (Standard Shift): 480m shift, 100u demand, 30m setup, 4m/u cycle -> 450m, 4.5m/u, 112.5u, 88.89%', () => {
    const res = performFullCalculation(
      {
        shiftDuration: 480,
        demand: 100,
        setupTime: 30,
        cycleTime: 4,
        idealCycleTime: 4,
      },
      'ar'
    );

    assert.equal(res.success, true);
    assert.equal(res.status, 'ok');
    assert.ok(res.results);
    assert.equal(res.results.summary4Decimals.netAvailableTimeMin, '450.0000');
    assert.equal(res.results.summary4Decimals.taktTimeMinPerUnit, '4.5000');
    assert.equal(res.results.summary4Decimals.effectiveCapacityUnits, '112.5000');
    assert.equal(res.results.shiftCapacity.wholeUnitsCapacity, 112);
    assert.equal(res.results.summary4Decimals.utilizationPercent, '88.8889');
    assert.equal(res.results.shiftCapacity.shiftTimeUtilizationPercent, 89.5833);
    assert.equal(res.chkPreReport.canProceed, true);
    assert.ok(res.chkPostReport?.canProceed);
    assert.match(res.recommendation ?? '', /88\.89%/);
    assert.match(res.recommendation ?? '', /SMED/);
  });

  it('Step 1 Case Study Parity: matches 2-machine OEE (71.25% & 62.50%) with setup losses and 3-station transport ($95.60/shift)', () => {
    // Step 1 Case 1 Machine M1 & M2
    const m1 = calculateOeeFromShopFloorData({
      plannedOperatingTimeMin: 480,
      setupTimeMin: 30,
      downtimeMin: 18,
      idealCycleTimeMin: 3.0,
      actualOutput: 120,
      defectiveUnits: 6,
    });
    assert.equal(m1.availabilityPercent, 90);
    assert.equal(m1.performancePercent, 83.3333);
    assert.equal(m1.qualityPercent, 95);
    assert.equal(m1.oeePercentFixed4, '71.2500');

    const m2 = calculateOeeFromShopFloorData({
      plannedOperatingTimeMin: 480,
      setupTimeMin: 30,
      downtimeMin: 50,
      idealCycleTimeMin: 2.5,
      actualOutput: 125,
      defectiveUnits: 5,
    });
    assert.equal(m2.availabilityPercent, 83.3333);
    assert.equal(m2.performancePercent, 78.125);
    assert.equal(m2.qualityPercent, 96);
    assert.equal(m2.oeePercentFixed4, '62.5000');

    // Step 1 Case 2: Route 1 (W1->W2) + Route 2 (W2->W3)
    const leg1 = calculateInternalTransportCost(120, 300, 0.5, {
      batchCapacity: 25,
      roundTrip: true,
      speedPerMin: 60,
      loadUnloadTimeMin: 3.0,
      trafficFactor: 1.15,
      distanceCostUnit: 'per_km',
      hourlyRate: 25.0,
    });
    const leg2 = calculateInternalTransportCost(180, 240, 0.5, {
      batchCapacity: 20,
      roundTrip: true,
      speedPerMin: 60,
      loadUnloadTimeMin: 3.0,
      trafficFactor: 1.15,
      distanceCostUnit: 'per_km',
      hourlyRate: 25.0,
    });
    assert.equal(leg1.totalTransportTimeMin + leg2.totalTransportTimeMin, 220.8);
    assert.equal(leg1.totalDistance + leg2.totalDistance, 7200);
    assert.equal(
      Number((leg1.totalTransportCost + leg2.totalTransportCost).toFixed(2)),
      95.6
    );
  });

  it('Reference Case 2 (Comprehensive OEE): 400m planned, 40m downtime, 300 actual, 360 ideal, 15 defects -> A=90%, P=83.3333%, Q=95%, OEE=71.2500%', () => {
    const shopFloor = calculateOeeFromShopFloorData({
      plannedOperatingTimeMin: 400,
      downtimeMin: 40,
      actualOutput: 300,
      idealOutputInAvailableTime: 360,
      defectiveUnits: 15,
    });
    assert.equal(shopFloor.availabilityPercent, 90);
    assert.equal(shopFloor.performancePercent, 83.3333);
    assert.equal(shopFloor.qualityPercent, 95);
    assert.equal(shopFloor.oeePercentFixed4, '71.2500');

    const serviceRes = performFullCalculation(
      {
        shiftDuration: 400,
        demand: 300,
        setupTime: 0,
        downtime: 40,
        cycleTime: 1,
        idealCycleTime: 1,
        totalProduced: 300,
        idealOutputInAvailableTime: 360,
        defectiveUnits: 15,
      },
      'en'
    );

    assert.equal(serviceRes.success, true);
    assert.ok(serviceRes.results?.oee);
    assert.equal(serviceRes.results.oee.availabilityPercent, 90);
    assert.equal(serviceRes.results.oee.performancePercent, 83.3333);
    assert.equal(serviceRes.results.oee.qualityPercent, 95);
    assert.equal(serviceRes.results.summary4Decimals.oeePercent, '71.2500');
    assert.ok(serviceRes.chkPostReport?.canProceed);
    assert.match(
      generateEngineeringRecommendation(serviceRes.results, 'en'),
      /71\.25%/
    );
  });

  it('Reference Case 3 (Edge Case / Intentional Failure): 240m shift, 200m setup, 5m/u, 50u demand halts cleanly at CHK-SCH-02', () => {
    const failedRes = performFullCalculation(
      {
        shiftDuration: 240,
        setupTime: 200,
        cycleTime: 5,
        idealCycleTime: 5,
        demand: 50,
      },
      'ar'
    );

    assert.equal(failedRes.success, false);
    assert.equal(failedRes.status, 'validation_failed');
    assert.equal(failedRes.results, null);
    assert.equal(failedRes.chkPostReport, null);
    assert.equal(failedRes.chkPreReport.canProceed, false);
    assert.ok(
      failedRes.chkPreReport.criticalErrors.some((e) => e.code === 'CHK-SCH-02')
    );
    assert.ok(
      failedRes.chkPreReport.warnings.some((w) => w.code === 'CHK-SCH-05')
    );
    assert.match(failedRes.humanReadableReport, /CHK-SCH-02/);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateEngineeringRecommendation,
  performFullCalculation,
  type SchedulingComputedResults,
} from '../schedulingService';

function createBaseComputed(): SchedulingComputedResults {
  return {
    cycleTime: {
      demand: 100,
      availableTimeMin: 450,
      cycleTimeMinPerUnit: 4.5,
      cycleTimeFixed4: '4.5000',
    },
    shiftCapacity: {
      shiftDurationMin: 480,
      setupTimeMin: 30,
      cycleTimeMinPerUnit: 4,
      demand: 100,
      netAvailableTimeMin: 450,
      effectiveCapacityUnits: 112.5,
      effectiveCapacityFixed4: '112.5000',
      wholeUnitsCapacity: 112,
      requiredRunTimeMin: 400,
      totalRequiredTimeMin: 430,
      slackTimeMin: 50,
      utilizationPercent: 88.8889,
      utilizationFixed4: '88.8889',
      shiftTimeUtilizationPercent: 89.5833,
      taktTimeMinPerUnit: 4.5,
      taktTimeFixed4: '4.5000',
      isFeasible: true,
    },
    utilization: {
      actualOutput: 400,
      maxCapacity: 450,
      utilizationRatio: 0.888889,
      utilizationPercent: 88.8889,
      utilizationFixed4: '88.8889',
      slackCapacity: 50,
      isOverloaded: false,
    },
    oee: null,
    transport: null,
    summary4Decimals: {
      netAvailableTimeMin: '450.0000',
      taktTimeMinPerUnit: '4.5000',
      effectiveCapacityUnits: '112.5000',
      utilizationPercent: '88.8889',
      oeePercent: null,
      transportCost: null,
    },
  };
}

describe('Scheduling Service Integration & Recommendation Suite', () => {
  it('generates localized AR and EN recommendations across all utilization, setup, OEE, and transport severity tiers', () => {
    // 1. Overloaded utilization (>100%), high setup share (>25%), critical OEE (<65%), and transport active
    const criticalResults = createBaseComputed();
    criticalResults.utilization.utilizationPercent = 104.5;
    criticalResults.shiftCapacity.setupTimeMin = 150; // 31.25% > 25%
    criticalResults.oee = {
      availabilityRatio: 0.8,
      performanceRatio: 0.8,
      qualityRatio: 0.9,
      oeeRatio: 0.576,
      availabilityPercent: 80,
      performancePercent: 80,
      qualityPercent: 90,
      oeePercent: 57.6,
      oeePercentFixed4: '57.6000',
      oeeRatioFixed4: '0.5760',
    };
    criticalResults.transport = {
      distancePerTrip: 120,
      quantity: 100,
      costPerUnitDistance: 0.5,
      tripsCount: 4,
      totalDistance: 480,
      totalTransportTimeMin: 20,
      totalTransportCost: 240,
      totalCostFixed4: '240.0000',
      costPerUnit: 2.4,
    };

    const critAr = generateEngineeringRecommendation(criticalResults, 'ar');
    const critEn = generateEngineeringRecommendation(criticalResults, 'en');
    assert.match(critAr, /يتجاوز السعة القصوى/);
    assert.match(critAr, /31\.3%/);
    assert.match(critAr, /أقل من الحد المقبول 65%/);
    assert.match(critAr, /240\.00/);

    assert.match(critEn, /exceeds 100% capacity/);
    assert.match(critEn, /31\.3%/);
    assert.match(critEn, /< 65% threshold/);
    assert.match(critEn, /240\.00/);

    // 2. Balanced utilization (<85%) & world-class OEE (>=85%)
    const worldClass = createBaseComputed();
    worldClass.utilization.utilizationPercent = 72.5;
    worldClass.oee = {
      availabilityRatio: 0.95,
      performanceRatio: 0.95,
      qualityRatio: 0.98,
      oeeRatio: 0.88445,
      availabilityPercent: 95,
      performancePercent: 95,
      qualityPercent: 98,
      oeePercent: 88.45,
      oeePercentFixed4: '88.4500',
      oeeRatioFixed4: '0.8845',
    };

    assert.match(generateEngineeringRecommendation(worldClass, 'ar'), /أداء عالمي المستوى/);
    assert.match(generateEngineeringRecommendation(worldClass, 'en'), /World-class/);
  });

  it('supports pre-computed OEE ratios, time unit conversion (hr), and internal transport costing cleanly', () => {
    const res = performFullCalculation(
      {
        shiftDuration: 8,
        timeUnit: 'hr',
        demand: 100,
        setupTime: 30,
        cycleTime: 4,
        idealCycleTime: 4,
        availability: 0.92,
        performance: 0.95,
        qualityRate: 0.98,
        transportDistance: 120,
        transportQuantity: 100,
        costPerUnitDistance: 0.5,
        batchCapacity: 25,
        mheSpeedMPerMin: 60,
        trafficFactor: 1.0,
        currency: 'SAR',
      },
      'en'
    );

    assert.equal(res.success, true);
    assert.equal(res.currency, 'SAR');
    assert.ok(res.results?.oee);
    assert.equal(res.results.oee.oeePercentFixed4, '85.6520');
    assert.ok(res.results.transport);
    assert.equal(res.results.summary4Decimals.transportCost, '240.0000');
    assert.match(res.auditLog[0], /SAR/);
  });

  it('catches post-CHK output violations (e.g. OEE > 100%) and unexpected runtime errors safely without throwing', () => {
    // High demand/time ratio triggers utilization > 100% warning, while pre-computed performance=1.2 causes Output CHK > 100% guard
    const invalidOutput = performFullCalculation(
      {
        shiftDuration: 480,
        demand: 100,
        setupTime: 30,
        cycleTime: 4,
        idealCycleTime: 4,
        availability: 0.98,
        performance: 1.2, // Wait: pre-CHK CHK-SCH-03 catches P > 1 cleanly as validation_failed
        qualityRate: 0.99,
      },
      'en'
    );
    assert.equal(invalidOutput.success, false);
    assert.equal(invalidOutput.status, 'validation_failed');
    assert.ok(invalidOutput.chkPreReport.criticalErrors.some((e) => e.code === 'CHK-SCH-03'));

    // Passing un-batched transport with negative cost triggers engine_error catch cleanly
    const engineErr = performFullCalculation(
      {
        shiftDuration: 480,
        demand: 100,
        setupTime: 30,
        cycleTime: 4,
        idealCycleTime: 4,
        transportDistance: 100,
        transportQuantity: 50,
        costPerUnitDistance: -2,
        currency: 'eur',
      },
      'ar'
    );
    assert.equal(engineErr.success, false);
    assert.equal(engineErr.status, 'engine_error');
    assert.equal(engineErr.currency, 'EUR');
    assert.ok(engineErr.error && engineErr.auditLog.length > 0);

    // Output CHK guard: A=100%, P=104% (passes pre-CHK-SCH-10 <=105%), Q=100% => OEE=104% > 100%
    const oeeOver100 = performFullCalculation(
      {
        shiftDuration: 400,
        demand: 100,
        setupTime: 0,
        downtime: 0,
        cycleTime: 4,
        idealCycleTime: 4,
        totalProduced: 104,
        defectiveUnits: 0,
      },
      'en'
    );
    assert.equal(oeeOver100.success, false);
    assert.equal(oeeOver100.status, 'engine_error');
    assert.match(oeeOver100.error ?? '', /OEE \(104%\) cannot exceed 100%/);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import arScheduling from '../../i18n/locales/ar/scheduling.json';
import enScheduling from '../../i18n/locales/en/scheduling.json';
import { performFullCalculation } from '../schedulingService';
import { convertSchedulingTime } from '../schedulingUtils';
import type { SchedulingStudioState } from '../../components/SchedulingInput';
import { buildServicePayloadFromState } from '../../components/SchedulingComponent';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, seg) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[seg];
    }
    return undefined;
  }, obj);
}

describe('Scheduling UI Integration, Presets & i18n Suite', () => {
  it('ensures AR and EN scheduling.json locales contain identical non-empty keys', () => {
    const arKeys = flattenKeys(arScheduling as unknown as Record<string, unknown>);
    const enKeys = flattenKeys(enScheduling as unknown as Record<string, unknown>);
    assert.deepEqual(arKeys, enKeys);
    assert.ok(arKeys.length >= 60);

    for (const key of arKeys) {
      const arVal = getByPath(arScheduling as unknown as Record<string, unknown>, key);
      const enVal = getByPath(enScheduling as unknown as Record<string, unknown>, key);
      assert.ok(typeof arVal === 'string' && arVal.trim().length > 0, `Missing AR text for ${key}`);
      assert.ok(typeof enVal === 'string' && enVal.trim().length > 0, `Missing EN text for ${key}`);
    }
  });

  it('UI Scenario 1 (Happy Path): converts shift hours & breaks, passes CHK, and computes Takt, Utilization, OEE, and Transport', () => {
    const uiState: SchedulingStudioState = {
      shiftDuration: 8.5,
      timeUnit: 'hr', // 510 min gross
      breaksMin: 30, // 480 min planned operating time
      currency: 'SAR',
      demand: 100,
      setupTime: 30,
      cycleTime: 4,
      downtime: 0,
      totalProduced: 100,
      defectiveUnits: 2,
      enableTransport: true,
      transportDistance: 120,
      transportQuantity: 100,
      costPerUnitDistance: 500, // 500 SAR / km => 0.50 SAR / m
      distanceCostUnit: 'per_km',
      batchCapacity: 25,
      mheSpeedMPerMin: 60,
      trafficFactor: 1.0,
    };

    const payload = buildServicePayloadFromState(uiState);
    assert.equal(payload.shiftDuration, 480);
    assert.equal(convertSchedulingTime(8.5, 'hr', 'min') - 30, 480);

    const res = performFullCalculation(payload, 'ar');
    assert.equal(res.success, true);
    assert.equal(res.chkPreReport.canProceed, true);
    assert.ok(res.results);
    assert.equal(res.results.shiftCapacity.netAvailableTimeMin, 450);
    assert.equal(res.results.cycleTime.cycleTimeFixed4, '4.5000');
    assert.equal(res.results.shiftCapacity.wholeUnitsCapacity, 112);
    assert.equal(res.results.utilization.utilizationFixed4, '88.8889');
    assert.ok(res.results.oee);
    assert.equal(res.results.oee.qualityPercent, 98);
    assert.ok(res.results.transport);
    assert.equal(res.results.transport.tripsCount, 4);
    assert.equal(res.results.transport.totalCostFixed4, '240.0000');
  });

  it('UI Scenario 2 (Error Path): halts calculation via CHK-SCH-02 on shift overload and recovers after correction', () => {
    const badState: SchedulingStudioState = {
      shiftDuration: 240,
      timeUnit: 'min',
      breaksMin: 0,
      currency: 'USD',
      demand: 50,
      setupTime: 200,
      cycleTime: 5,
      downtime: 0,
      totalProduced: 0,
      defectiveUnits: 0,
      enableTransport: false,
      transportDistance: 100,
      transportQuantity: 50,
      costPerUnitDistance: 0.5,
      distanceCostUnit: 'per_meter',
      batchCapacity: 25,
      mheSpeedMPerMin: 60,
      trafficFactor: 1.0,
    };

    const halted = performFullCalculation(buildServicePayloadFromState(badState), 'en');
    assert.equal(halted.success, false);
    assert.equal(halted.status, 'validation_failed');
    assert.equal(halted.chkPreReport.canProceed, false);
    assert.ok(halted.chkPreReport.criticalErrors.some((e) => e.code === 'CHK-SCH-02'));

    // Simulated corrective action: setup 24m, demand 40u -> 24 + 200 = 224 <= 240
    const fixedState: SchedulingStudioState = {
      ...badState,
      setupTime: 24,
      demand: 40,
    };
    const recovered = performFullCalculation(buildServicePayloadFromState(fixedState), 'en');
    assert.equal(recovered.success, true);
    assert.equal(recovered.chkPreReport.canProceed, true);
    assert.ok(recovered.results);
    assert.equal(recovered.results.shiftCapacity.isFeasible, true);
  });

  it('UI Scenario 3 (Language Switch): produces localized AR and EN recommendations with identical numerical KPIs', () => {
    const state: SchedulingStudioState = {
      shiftDuration: 480,
      timeUnit: 'min',
      breaksMin: 0,
      currency: 'USD',
      demand: 100,
      setupTime: 30,
      cycleTime: 4,
      downtime: 0,
      totalProduced: 100,
      defectiveUnits: 0,
      enableTransport: false,
      transportDistance: 120,
      transportQuantity: 100,
      costPerUnitDistance: 0.5,
      distanceCostUnit: 'per_meter',
      batchCapacity: 25,
      mheSpeedMPerMin: 60,
      trafficFactor: 1.0,
    };

    const payload = buildServicePayloadFromState(state);
    const arRes = performFullCalculation(payload, 'ar');
    const enRes = performFullCalculation(payload, 'en');

    assert.equal(arRes.success, true);
    assert.equal(enRes.success, true);
    assert.equal(
      arRes.results?.summary4Decimals.taktTimeMinPerUnit,
      enRes.results?.summary4Decimals.taktTimeMinPerUnit
    );
    assert.ok(arRes.recommendationAr && enRes.recommendationEn);
    assert.notEqual(arRes.recommendationAr, enRes.recommendationEn);
  });
});

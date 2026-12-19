import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { performFullQueuingCalculation } from '../queuingService';

describe('Queuing Service Layer (Pre-CHK · M/M/c Engine · Output SLA Gate · Recommendations)', () => {
  it('orchestrates Case Study 2 end-to-end with unit conversion, parallel sweep, economics, and Risk EMV', () => {
    const resp = performFullQueuingCalculation(
      {
        modelType: 'M/M/c',
        arrivalRate: 4,
        arrivalUnit: 'per_hr',
        serviceInputMode: 'rate',
        serviceValue: 6,
        serviceUnit: 'per_hr',
        baseUnit: 'per_hr',
        serverCount: 2,
        targetWaitTimeMinutes: 2,
        targetServiceLevel: 0.85,
        serverCostPerHour: 40,
        waitingCostPerUnitHour: 25,
        riskEvents: [
          { id: 'R1', label: 'Peak Congestion', probability: 0.25, impact: 4000 },
          { id: 'R2', label: 'Server Failure', probability: 0.15, impact: 8000 },
          { id: 'R3', label: 'SLA Breach', probability: 0.10, impact: 5000 },
        ],
        riskProbabilityMode: 'independent',
      },
      'en'
    );

    assert.equal(resp.success, true);
    assert.equal(resp.status, 'ok');
    assert.ok(resp.results !== null);
    assert.equal(resp.results.mmc.formatted.wqMinutes, '1.2500');
    assert.equal(resp.results.economics.totalCostFixed2, '98.75');
    assert.equal(resp.results.riskSummary.totalEmvFixed2, '2700.00');
    assert.ok(resp.recommendation?.includes('c = 2'));
    assert.equal(resp.chkReport.allPassed, true);
  });

  it('normalizes mixed units (λ per minute + mean service time) before calculating parallel channels', () => {
    const resp = performFullQueuingCalculation(
      {
        arrivalRate: 2,
        arrivalUnit: 'per_min', // 120 / hr
        serviceInputMode: 'time',
        serviceValue: 4, // 4 min/customer = 15 / hr
        serviceUnit: 'per_min',
        baseUnit: 'per_hr',
        serverCount: 10,
        targetWaitTimeMinutes: 0.3333,
        targetServiceLevel: 0.8,
      },
      'ar'
    );

    assert.equal(resp.success, true);
    assert.equal(resp.results?.normalizedArrivalRate, 120);
    assert.equal(resp.results?.normalizedServiceRate, 15);
    assert.equal(resp.results?.unitNormalizedNotice, true);
    assert.equal(resp.results?.mmc.utilizationPercent, 80);
    assert.ok((resp.results?.parallelChannels.rows.length ?? 0) >= 8);
  });

  it('blocks unstable systems at CHK-QUE-03 and computes exact minStableServers for Auto-Scale recovery', () => {
    const resp = performFullQueuingCalculation(
      {
        arrivalRate: 0.3,
        serviceValue: 0.1,
        serverCount: 3, // Exact ρ = 1.0 IEEE-754 trap!
      },
      'en'
    );

    assert.equal(resp.success, false);
    assert.equal(resp.status, 'validation_failed');
    assert.equal(resp.results, null);
    assert.equal(resp.minStableServers, 4);
    assert.ok(resp.chkPreReport.criticalErrors.some((e) => e.code === 'CHK-QUE-03'));
  });

  it('surfaces SLA warning CHK-QUE-07 when wait time exceeds threshold while still providing sweep comparison', () => {
    const resp = performFullQueuingCalculation(
      {
        arrivalRate: 14,
        serviceValue: 15,
        serverCount: 1, // ρ = 93.33% -> triggers both CHK-QUE-06 and CHK-QUE-07
        targetWaitTimeMinutes: 1,
        targetServiceLevel: 0.9,
      },
      'en'
    );

    assert.equal(resp.success, true);
    assert.ok(resp.chkPostReport !== null);
    assert.ok(resp.chkPostReport.warnings.some((w) => w.code === 'CHK-QUE-06'));
    assert.ok(resp.chkPostReport.warnings.some((w) => w.code === 'CHK-QUE-07'));
  });

  it('keeps ar/queuing.json and en/queuing.json locale keys strictly synchronized', async () => {
    const arMod = await import('../../i18n/locales/ar/queuing.json', { with: { type: 'json' } });
    const enMod = await import('../../i18n/locales/en/queuing.json', { with: { type: 'json' } });

    const collectKeys = (obj: Record<string, unknown>, prefix = ''): string[] =>
      Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === 'object' && !Array.isArray(v)
          ? collectKeys(v as Record<string, unknown>, `${prefix}${k}.`)
          : [`${prefix}${k}`]
      );

    assert.deepEqual(collectKeys(arMod.default).sort(), collectKeys(enMod.default).sort());
  });
});

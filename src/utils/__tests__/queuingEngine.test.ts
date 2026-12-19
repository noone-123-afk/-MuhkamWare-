import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateErlangCDecimal,
  calculateMM1Queue,
  calculateMMcQueue,
  calculateQueueEconomics,
  calculateRiskEmv,
  convertRateUnit,
  evaluateParallelChannels,
} from '../queuingEngine';

describe('Queuing Engine (Decimal.js 20-Digit M/M/1 · M/M/c · Erlang-C · Risk EMV)', () => {
  it('matches Manual Case Study 1 (M/M/1: λ=4/hr, μ=6/hr)', () => {
    const res = calculateMM1Queue(4, 6, 'per_hr');

    assert.equal(res.formatted.rho, '0.6667');
    assert.equal(res.formatted.p0, '0.3333');
    assert.equal(res.formatted.lq, '1.3333');
    assert.equal(res.formatted.l, '2.0000');
    assert.equal(res.formatted.wqMinutes, '20.0000');
    assert.equal(res.formatted.wMinutes, '30.0000');
    assert.ok(res.littleLawDelta < 1e-9);
  });

  it('matches Manual Case Study 2 (M/M/2: λ=4/hr, μ=6/hr, c=2)', () => {
    const res = calculateMMcQueue(4, 6, 2, {
      timeUnit: 'per_hr',
      targetWaitTimeMinutes: 2,
      targetServiceLevel: 0.85,
    });

    assert.equal(res.formatted.a, '0.6667');
    assert.equal(res.formatted.rho, '0.3333');
    assert.equal(res.formatted.p0, '0.5000');
    assert.equal(res.formatted.erlangC, '0.1667');
    assert.equal(res.formatted.lq, '0.0833');
    assert.equal(res.formatted.l, '0.7500');
    assert.equal(res.formatted.wqMinutes, '1.2500');
    assert.equal(res.formatted.wMinutes, '11.2500');
    assert.equal(res.littleLawVerified, true);
    assert.ok((res.serviceLevelAchieved ?? 0) > 0.85);
    assert.equal(res.meetsTargetSla, true);
  });

  it('maintains Erlang-C stability without factorial overflow for very large server pools (c=600)', () => {
    const { erlangCDec, p0Dec, rhoDec } = calculateErlangCDecimal(520, 1, 600);
    assert.ok(rhoDec.toNumber() > 0.86 && rhoDec.toNumber() < 0.87);
    assert.ok(erlangCDec.gte(0) && erlangCDec.lt(1));
    assert.ok(p0Dec.gt(0) && p0Dec.lt(1));
  });

  it('halves/strictly reduces wait times across increasing parallel channels in evaluateParallelChannels', () => {
    const sweep = evaluateParallelChannels(120, 15, {
      currentC: 10,
      channelSpan: 6,
      timeUnit: 'per_hr',
      targetWaitTimeMinutes: 0.5,
      targetServiceLevel: 0.8,
      serverCostPerHour: 40,
      waitingCostPerUnitHour: 25,
    });

    assert.equal(sweep.minStableServers, 9);
    assert.ok(sweep.rows.length >= 7);

    // Strictly decreasing Wq and Erlang-C as c increases
    for (let i = 1; i < sweep.rows.length; i += 1) {
      assert.ok(sweep.rows[i].wqMinutes < sweep.rows[i - 1].wqMinutes);
      assert.ok(sweep.rows[i].erlangCDelayProb < sweep.rows[i - 1].erlangCDelayProb);
      assert.ok(sweep.rows[i].utilizationRatio < sweep.rows[i - 1].utilizationRatio);
    }

    assert.ok(sweep.optimalCostServers !== null);
    assert.ok(sweep.waitReductionFromBaselinePct > 50);
  });

  it('evaluates finite capacity M/M/c/K systems even when raw λ >= cμ', () => {
    const res = calculateMMcQueue(30, 10, 2, {
      timeUnit: 'per_hr',
      systemCapacityK: 5,
    });

    assert.equal(res.modelType, 'M/M/c/K');
    assert.ok(res.blockingProbPk > 0 && res.blockingProbPk < 1);
    assert.ok(res.effectiveLambda < 30);
    assert.equal(res.littleLawVerified, true);
  });

  it('computes exact Risk EMV matching Case Study 2B ($2,700.00)', () => {
    const summary = calculateRiskEmv([
      { id: 'R1', label: 'Congestion', probability: 0.25, impact: 4000 },
      { id: 'R2', label: 'Outage', probability: 0.15, impact: 8000 },
      { id: 'R3', label: 'SLA Breach', probability: 0.10, impact: 5000 },
    ]);

    assert.equal(summary.probabilitySum, 0.5);
    assert.equal(summary.totalEmv, 2700);
    assert.equal(summary.totalEmvFixed2, '2700.00');
    assert.equal(summary.highestRiskEventId, 'R2');
  });

  it('converts rates between per_min and per_hr and guards unstable systems', () => {
    assert.equal(convertRateUnit(2, 'per_min', 'per_hr'), 120);
    assert.equal(convertRateUnit(15, 'per_hr', 'per_min'), 0.25);

    const mmc = calculateMMcQueue(4, 6, 2);
    const econ = calculateQueueEconomics(mmc, 40, 25, 'L');
    assert.equal(econ.serverCost, 80);
    assert.equal(econ.waitingCost, 18.75);
    assert.equal(econ.totalCost, 98.75);

    assert.throws(() => calculateMMcQueue(10, 5, 2), /Unstable queue/);
  });
});

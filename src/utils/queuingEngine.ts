/**
 * MuhkamWare — Queuing Theory & Operational Risk Processing Engine
 * المحرك الحسابي المعزول لنظرية الطوابير وتحليل المخاطر (M/M/1 · M/M/c · Erlang-C · M/M/c/K · Risk EMV)
 *
 * - معزول تماماً عن واجهة المستخدم (UI-Independent Pure Math Core)
 * - يستخدم Decimal.js بدقة 20 خانة لتجنب أخطاء الفاصلة العائمة والفيض العاملي عند القيم الكبيرة لـ c
 */

import Decimal from 'decimal.js';

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export type EngineRateUnit = 'per_hr' | 'per_min';
export type WaitingCostBasis = 'L' | 'Lq';

export interface MM1QueueResult {
  modelType: 'M/M/1';
  arrivalRate: number;
  serviceRate: number;
  serverCount: 1;
  utilizationRatio: number;
  utilizationPercent: number;
  trafficIntensity: number;
  emptyProbP0: number;
  erlangCDelayProb: number;
  lq: number;
  l: number;
  wqBase: number;
  wBase: number;
  wqMinutes: number;
  wMinutes: number;
  wqSeconds: number;
  wSeconds: number;
  littleLawDelta: number;
  formatted: {
    rho: string;
    utilizationPct: string;
    p0: string;
    lq: string;
    l: string;
    wqBase: string;
    wBase: string;
    wqMinutes: string;
    wMinutes: string;
  };
}

export interface MMcQueueOptions {
  timeUnit?: EngineRateUnit;
  targetWaitTimeMinutes?: number;
  targetServiceLevel?: number;
  systemCapacityK?: number | null;
}

export interface MMcQueueResult {
  modelType: 'M/M/c' | 'M/M/c/K';
  timeUnit: EngineRateUnit;
  arrivalRate: number;
  serviceRate: number;
  serverCount: number;
  systemCapacityK: number | null;
  trafficIntensity: number; // a = λ / μ (Erlangs)
  utilizationRatio: number; // ρ = λ / (c * μ) (or effective ρ when K finite)
  utilizationPercent: number;
  minStableServers: number;
  emptyProbP0: number;
  erlangBBlockingProb: number;
  erlangCDelayProb: number; // P(Wq > 0)
  blockingProbPk: number; // non-zero only when K is finite
  effectiveLambda: number;
  lq: number;
  l: number;
  wqBase: number;
  wBase: number;
  wqMinutes: number;
  wMinutes: number;
  wqSeconds: number;
  wSeconds: number;
  serviceLevelAchieved: number | null; // P(Wq <= targetWaitTimeMinutes)
  meetsTargetSla: boolean | null;
  littleLawVerified: boolean;
  formatted: {
    a: string;
    rho: string;
    utilizationPct: string;
    p0: string;
    erlangC: string;
    lq: string;
    l: string;
    wqBase: string;
    wBase: string;
    wqMinutes: string;
    wMinutes: string;
    slaPct: string | null;
  };
}

export interface ParallelChannelPoint {
  serverCount: number;
  isCurrent: boolean;
  utilizationRatio: number;
  utilizationPercent: number;
  emptyProbP0: number;
  erlangCDelayProb: number;
  lq: number;
  l: number;
  wqMinutes: number;
  wMinutes: number;
  wqSeconds: number;
  wSeconds: number;
  waitReductionVsMinPct: number;
  serviceLevelAchieved: number | null;
  meetsTargetSla: boolean | null;
  serverCost: number;
  waitingCost: number;
  totalCost: number;
  isOptimalCost: boolean;
  isMinSlaServer: boolean;
}

export interface ParallelChannelSweepResult {
  arrivalRate: number;
  serviceRate: number;
  timeUnit: EngineRateUnit;
  minStableServers: number;
  trafficIntensity: number;
  rows: ParallelChannelPoint[];
  optimalCostServers: number | null;
  minTotalCost: number | null;
  recommendedSlaServers: number | null;
  baselineWqMinutes: number;
  currentWqMinutes: number;
  waitReductionFromBaselinePct: number;
}

export interface RiskEventInput {
  id?: string;
  label?: string;
  probability: number;
  impact: number;
}

export interface RiskEventResult {
  id: string;
  label: string;
  probability: number;
  impact: number;
  emv: number;
  emvFixed2: string;
  shareOfTotalPct: number;
}

export interface RiskEmvSummary {
  events: RiskEventResult[];
  probabilitySum: number;
  totalImpact: number;
  totalEmv: number;
  totalEmvFixed2: string;
  highestRiskEventId: string | null;
}

export interface QueueEconomicsResult {
  serverCount: number;
  serverCostPerHour: number;
  waitingCostPerUnitHour: number;
  basis: WaitingCostBasis;
  expectedQueueMetric: number;
  serverCost: number;
  waitingCost: number;
  totalCost: number;
  totalCostFixed2: string;
}

function roundNum(val: Decimal, places = 6): number {
  return val.toDecimalPlaces(places, Decimal.ROUND_HALF_UP).toNumber();
}

function formatFixed(val: Decimal, places = 4): string {
  return val.toDecimalPlaces(places, Decimal.ROUND_HALF_UP).toFixed(places);
}

function assertPositiveFinite(val: number, label: string): Decimal {
  if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
    throw new Error(`Invalid positive finite number for ${label}: ${String(val)}`);
  }
  return new Decimal(val);
}

function assertPositiveInt(val: number, label: string): number {
  if (
    typeof val !== 'number' ||
    !Number.isFinite(val) ||
    !Number.isInteger(val) ||
    val < 1
  ) {
    throw new Error(`Invalid positive integer for ${label}: ${String(val)}`);
  }
  return val;
}

function toMinutesFactor(unit: EngineRateUnit): Decimal {
  return unit === 'per_hr' ? new Decimal(60) : new Decimal(1);
}

/**
 * تحويل معدل من وحدة زمنية إلى أخرى بدقة Decimal.js
 * Converts arrival or service rates cleanly between /hr and /min.
 */
export function convertRateUnit(
  rate: number,
  fromUnit: EngineRateUnit,
  toUnit: EngineRateUnit
): number {
  const rateDec = assertPositiveFinite(rate, 'rate');
  if (fromUnit === toUnit) return rateDec.toNumber();
  if (fromUnit === 'per_min' && toUnit === 'per_hr') {
    return rateDec.times(60).toNumber();
  }
  return rateDec.div(60).toNumber();
}

/**
 * حساب تكرار إيرلانج-بي (Erlang-B) وإيرلانج-سي (Erlang-C) واحتمال الخلو P0
 * بدقة Decimal.js وبدون فيض عاملي حتى لمئات أو آلاف القنوات المتوازية.
 *
 * Recurrence invariant (zero c! overflow):
 *   B(0, a) = 1
 *   B(k, a) = (a * B(k - 1, a)) / (k + a * B(k - 1, a))
 *   C(c, a) = (c * B(c, a)) / (c - a * (1 - B(c, a)))
 *   P0 = (1 - B(c, a)) * C(c, a) ? Let's derive P0 identically via scaled B identity:
 *   Note that sum_{n=0}^{c-1} (a^n/n!) = (a^c/c!) * (1 / B(c,a) - 1)
 *   And P0 = [ sum_{n=0}^{c-1} (a^n/n!) + a^c / (c!(1 - rho)) ]^-1
 *   Also directly since Erlang-C = (a^c / (c!(1-rho))) * P0, AND Erlang-B term t_k = a^k/k! / sum_{n=0}^k a^n/n!
 *   we can compute P0 stably in log/Decimal recurrence or sum_{n=0}^c with dynamic normalization!
 *   Even better: Decimal.js supports exponents up to ±9e15, so t_n = t_{n-1} * (a / n) never overflows JS float limits!
 */
export function calculateErlangCDecimal(
  arrivalRate: number,
  serviceRate: number,
  serverCount: number
): {
  aDec: Decimal;
  rhoDec: Decimal;
  p0Dec: Decimal;
  erlangBDec: Decimal;
  erlangCDec: Decimal;
} {
  const lambdaDec = assertPositiveFinite(arrivalRate, 'arrivalRate');
  const muDec = assertPositiveFinite(serviceRate, 'serviceRate');
  const c = assertPositiveInt(serverCount, 'serverCount');

  const aDec = lambdaDec.div(muDec);
  const cDec = new Decimal(c);
  const rhoDec = aDec.div(cDec);

  if (rhoDec.gte(1)) {
    throw new Error(
      `Unstable queue (CHK-QUE-03): ρ = ${rhoDec.toFixed(4)} >= 1.0 (λ=${arrivalRate}, c=${c}, μ=${serviceRate}).`
    );
  }

  // Exact overflow-free Erlang-B recurrence -> Erlang-C
  let erlangBDec = new Decimal(1);
  for (let k = 1; k <= c; k += 1) {
    const num = aDec.times(erlangBDec);
    erlangBDec = num.div(new Decimal(k).plus(num));
  }

  const erlangCNumerator = cDec.times(erlangBDec);
  const erlangCDenominator = cDec.minus(aDec.times(new Decimal(1).minus(erlangBDec)));
  const erlangCDec = erlangCNumerator.div(erlangCDenominator);

  // Compute P0 directly using exact Decimal.js recurrence with exponent safety
  let prefixSum = new Decimal(1); // n = 0 term = 1
  let term = new Decimal(1);
  for (let n = 1; n < c; n += 1) {
    term = term.times(aDec).div(n);
    prefixSum = prefixSum.plus(term);
  }
  const cTerm = term.times(aDec).div(cDec);
  const tailTerm = cTerm.div(new Decimal(1).minus(rhoDec));
  const p0Dec = new Decimal(1).div(prefixSum.plus(tailTerm));

  return {
    aDec,
    rhoDec,
    p0Dec,
    erlangBDec,
    erlangCDec,
  };
}

/**
 * محرك نموذج الخادم الوحيد القياسي (M/M/1) بدقة Decimal.js.
 * Pure M/M/1 analytical solver using Little's Law & exact closed-form expressions.
 */
export function calculateMM1Queue(
  arrivalRate: number,
  serviceRate: number,
  timeUnit: EngineRateUnit = 'per_hr'
): MM1QueueResult {
  const lambdaDec = assertPositiveFinite(arrivalRate, 'arrivalRate');
  const muDec = assertPositiveFinite(serviceRate, 'serviceRate');

  const rhoDec = lambdaDec.div(muDec);
  if (rhoDec.gte(1)) {
    throw new Error(
      `Unstable M/M/1 queue (CHK-QUE-03): ρ = ${rhoDec.toFixed(4)} >= 1.0.`
    );
  }

  const oneMinusRho = new Decimal(1).minus(rhoDec);
  const p0Dec = oneMinusRho;
  const lqDec = rhoDec.pow(2).div(oneMinusRho);
  const lDec = rhoDec.div(oneMinusRho);
  const wqBaseDec = lqDec.div(lambdaDec);
  const wBaseDec = lDec.div(lambdaDec);

  const minFactor = toMinutesFactor(timeUnit);
  const wqMinDec = wqBaseDec.times(minFactor);
  const wMinDec = wBaseDec.times(minFactor);
  const wqSecDec = wqMinDec.times(60);
  const wSecDec = wMinDec.times(60);

  const littleDeltaDec = lDec.minus(lambdaDec.times(wBaseDec)).abs();

  return {
    modelType: 'M/M/1',
    arrivalRate: lambdaDec.toNumber(),
    serviceRate: muDec.toNumber(),
    serverCount: 1,
    utilizationRatio: roundNum(rhoDec, 6),
    utilizationPercent: roundNum(rhoDec.times(100), 4),
    trafficIntensity: roundNum(rhoDec, 6),
    emptyProbP0: roundNum(p0Dec, 6),
    erlangCDelayProb: roundNum(rhoDec, 6),
    lq: roundNum(lqDec, 6),
    l: roundNum(lDec, 6),
    wqBase: roundNum(wqBaseDec, 6),
    wBase: roundNum(wBaseDec, 6),
    wqMinutes: roundNum(wqMinDec, 6),
    wMinutes: roundNum(wMinDec, 6),
    wqSeconds: roundNum(wqSecDec, 4),
    wSeconds: roundNum(wSecDec, 4),
    littleLawDelta: roundNum(littleDeltaDec, 10),
    formatted: {
      rho: formatFixed(rhoDec, 4),
      utilizationPct: `${formatFixed(rhoDec.times(100), 2)}%`,
      p0: formatFixed(p0Dec, 4),
      lq: formatFixed(lqDec, 4),
      l: formatFixed(lDec, 4),
      wqBase: formatFixed(wqBaseDec, 4),
      wBase: formatFixed(wBaseDec, 4),
      wqMinutes: formatFixed(wqMinDec, 4),
      wMinutes: formatFixed(wMinDec, 4),
    },
  };
}

/**
 * محرك نموذج تعدد القنوات المتوازية M/M/c (والمحدود السعة M/M/c/K) بدقة Decimal.js.
 * Evaluates steady-state queue wait times, blocking/delay probabilities, and SLA attainment across c parallel servers.
 */
export function calculateMMcQueue(
  arrivalRate: number,
  serviceRate: number,
  serverCount: number,
  options: MMcQueueOptions = {}
): MMcQueueResult {
  const {
    timeUnit = 'per_hr',
    targetWaitTimeMinutes,
    targetServiceLevel,
    systemCapacityK = null,
  } = options;

  const lambdaDec = assertPositiveFinite(arrivalRate, 'arrivalRate');
  const muDec = assertPositiveFinite(serviceRate, 'serviceRate');
  const c = assertPositiveInt(serverCount, 'serverCount');

  const aDec = lambdaDec.div(muDec);
  const cDec = new Decimal(c);
  const rawRhoDec = aDec.div(cDec);
  const minStableServers = aDec.floor().plus(1).toNumber();
  const minFactor = toMinutesFactor(timeUnit);

  // Finite system capacity branch M/M/c/K (where K >= c integer)
  if (systemCapacityK !== null && systemCapacityK !== undefined) {
    const k = assertPositiveInt(systemCapacityK, 'systemCapacityK');
    if (k < c) {
      throw new Error(`System capacity K (${k}) must be >= serverCount (${c}).`);
    }

    const probsPrefix: Decimal[] = [];
    let unnormSum = new Decimal(0);
    let term = new Decimal(1); // P_0 * 1
    for (let n = 0; n <= k; n += 1) {
      if (n === 0) {
        term = new Decimal(1);
      } else if (n <= c) {
        term = term.times(aDec).div(n);
      } else {
        term = term.times(rawRhoDec);
      }
      probsPrefix.push(term);
      unnormSum = unnormSum.plus(term);
    }

    const p0Dec = new Decimal(1).div(unnormSum);
    const pnList = probsPrefix.map((t) => t.times(p0Dec));
    const pkDec = pnList[k];

    let lDec = new Decimal(0);
    let lqDec = new Decimal(0);
    let delayProbDec = new Decimal(0);

    for (let n = 0; n <= k; n += 1) {
      const pn = pnList[n];
      lDec = lDec.plus(new Decimal(n).times(pn));
      if (n > c) {
        lqDec = lqDec.plus(new Decimal(n - c).times(pn));
      }
      if (n >= c && n < k) {
        delayProbDec = delayProbDec.plus(pn);
      }
    }

    const effectiveLambdaDec = lambdaDec.times(new Decimal(1).minus(pkDec));
    const effRhoDec = effectiveLambdaDec.div(cDec.times(muDec));
    const wqBaseDec = effectiveLambdaDec.gt(0)
      ? lqDec.div(effectiveLambdaDec)
      : new Decimal(0);
    const wBaseDec = effectiveLambdaDec.gt(0)
      ? lDec.div(effectiveLambdaDec)
      : new Decimal(1).div(muDec);

    const wqMinDec = wqBaseDec.times(minFactor);
    const wMinDec = wBaseDec.times(minFactor);
    const wqSecDec = wqMinDec.times(60);
    const wSecDec = wMinDec.times(60);

    const littleOk = lDec.minus(effectiveLambdaDec.times(wBaseDec)).abs().lte('0.0001');

    return {
      modelType: 'M/M/c/K',
      timeUnit,
      arrivalRate: lambdaDec.toNumber(),
      serviceRate: muDec.toNumber(),
      serverCount: c,
      systemCapacityK: k,
      trafficIntensity: roundNum(aDec, 6),
      utilizationRatio: roundNum(effRhoDec, 6),
      utilizationPercent: roundNum(effRhoDec.times(100), 4),
      minStableServers,
      emptyProbP0: roundNum(p0Dec, 6),
      erlangBBlockingProb: roundNum(pkDec, 6),
      erlangCDelayProb: roundNum(delayProbDec, 6),
      blockingProbPk: roundNum(pkDec, 6),
      effectiveLambda: roundNum(effectiveLambdaDec, 6),
      lq: roundNum(lqDec, 6),
      l: roundNum(lDec, 6),
      wqBase: roundNum(wqBaseDec, 6),
      wBase: roundNum(wBaseDec, 6),
      wqMinutes: roundNum(wqMinDec, 6),
      wMinutes: roundNum(wMinDec, 6),
      wqSeconds: roundNum(wqSecDec, 4),
      wSeconds: roundNum(wSecDec, 4),
      serviceLevelAchieved: null,
      meetsTargetSla:
        targetWaitTimeMinutes !== undefined
          ? wqMinDec.lte(targetWaitTimeMinutes)
          : null,
      littleLawVerified: littleOk,
      formatted: {
        a: formatFixed(aDec, 4),
        rho: formatFixed(effRhoDec, 4),
        utilizationPct: `${formatFixed(effRhoDec.times(100), 2)}%`,
        p0: formatFixed(p0Dec, 4),
        erlangC: formatFixed(delayProbDec, 4),
        lq: formatFixed(lqDec, 4),
        l: formatFixed(lDec, 4),
        wqBase: formatFixed(wqBaseDec, 4),
        wBase: formatFixed(wBaseDec, 4),
        wqMinutes: formatFixed(wqMinDec, 4),
        wMinutes: formatFixed(wMinDec, 4),
        slaPct: null,
      },
    };
  }

  // Standard infinite-buffer M/M/c branch
  const { rhoDec, p0Dec, erlangBDec, erlangCDec } = calculateErlangCDecimal(
    arrivalRate,
    serviceRate,
    c
  );

  const lqDec = erlangCDec.times(rhoDec).div(new Decimal(1).minus(rhoDec));
  const lDec = lqDec.plus(aDec);
  const wqBaseDec = lqDec.div(lambdaDec);
  const wBaseDec = wqBaseDec.plus(new Decimal(1).div(muDec));

  const wqMinDec = wqBaseDec.times(minFactor);
  const wMinDec = wBaseDec.times(minFactor);
  const wqSecDec = wqMinDec.times(60);
  const wSecDec = wMinDec.times(60);

  let serviceLevelAchieved: number | null = null;
  let meetsTargetSla: boolean | null = null;

  if (
    targetWaitTimeMinutes !== undefined &&
    Number.isFinite(targetWaitTimeMinutes) &&
    targetWaitTimeMinutes >= 0
  ) {
    // Convert targetWaitTimeMinutes into the base time unit of μ and λ
    const targetWaitBaseDec = new Decimal(targetWaitTimeMinutes).div(minFactor);
    const excessCapDec = cDec.times(muDec).minus(lambdaDec);
    const exponent = excessCapDec.times(targetWaitBaseDec).neg();
    const expFactor = Decimal.exp(exponent);
    const slDec = Decimal.max(
      0,
      Decimal.min(1, new Decimal(1).minus(erlangCDec.times(expFactor)))
    );
    serviceLevelAchieved = roundNum(slDec, 6);

    const waitPass = wqMinDec.lte(targetWaitTimeMinutes);
    const slPass =
      targetServiceLevel !== undefined && Number.isFinite(targetServiceLevel)
        ? slDec.gte(targetServiceLevel)
        : true;
    meetsTargetSla = waitPass && slPass;
  }

  const littleOk = lDec.minus(lambdaDec.times(wBaseDec)).abs().lte('0.00001');

  return {
    modelType: 'M/M/c',
    timeUnit,
    arrivalRate: lambdaDec.toNumber(),
    serviceRate: muDec.toNumber(),
    serverCount: c,
    systemCapacityK: null,
    trafficIntensity: roundNum(aDec, 6),
    utilizationRatio: roundNum(rhoDec, 6),
    utilizationPercent: roundNum(rhoDec.times(100), 4),
    minStableServers,
    emptyProbP0: roundNum(p0Dec, 6),
    erlangBBlockingProb: roundNum(erlangBDec, 6),
    erlangCDelayProb: roundNum(erlangCDec, 6),
    blockingProbPk: 0,
    effectiveLambda: lambdaDec.toNumber(),
    lq: roundNum(lqDec, 6),
    l: roundNum(lDec, 6),
    wqBase: roundNum(wqBaseDec, 6),
    wBase: roundNum(wBaseDec, 6),
    wqMinutes: roundNum(wqMinDec, 6),
    wMinutes: roundNum(wMinDec, 6),
    wqSeconds: roundNum(wqSecDec, 4),
    wSeconds: roundNum(wSecDec, 4),
    serviceLevelAchieved,
    meetsTargetSla,
    littleLawVerified: littleOk,
    formatted: {
      a: formatFixed(aDec, 4),
      rho: formatFixed(rhoDec, 4),
      utilizationPct: `${formatFixed(rhoDec.times(100), 2)}%`,
      p0: formatFixed(p0Dec, 4),
      erlangC: formatFixed(erlangCDec, 4),
      lq: formatFixed(lqDec, 4),
      l: formatFixed(lDec, 4),
      wqBase: formatFixed(wqBaseDec, 4),
      wBase: formatFixed(wBaseDec, 4),
      wqMinutes: formatFixed(wqMinDec, 4),
      wMinutes: formatFixed(wMinDec, 4),
      slaPct:
        serviceLevelAchieved !== null
          ? `${formatFixed(new Decimal(serviceLevelAchieved).times(100), 2)}%`
          : null,
    },
  };
}

/**
 * مقارنة شاملة لأزمنة الانتظار ومستوى الخدمة والتكلفة الاقتصادية عبر عدة قنوات متوازية (c_min .. c_max)
 * Evaluates how wait times Wq, W, Erlang-C, SLA attainment, and costs respond across parallel servers.
 */
export function evaluateParallelChannels(
  arrivalRate: number,
  serviceRate: number,
  options: {
    currentC?: number;
    channelSpan?: number;
    timeUnit?: EngineRateUnit;
    targetWaitTimeMinutes?: number;
    targetServiceLevel?: number;
    serverCostPerHour?: number;
    waitingCostPerUnitHour?: number;
    waitingCostBasis?: WaitingCostBasis;
  } = {}
): ParallelChannelSweepResult {
  const lambdaDec = assertPositiveFinite(arrivalRate, 'arrivalRate');
  const muDec = assertPositiveFinite(serviceRate, 'serviceRate');
  const {
    currentC,
    channelSpan = 8,
    timeUnit = 'per_hr',
    targetWaitTimeMinutes = 5,
    targetServiceLevel = 0.8,
    serverCostPerHour = 40,
    waitingCostPerUnitHour = 25,
    waitingCostBasis = 'L',
  } = options;

  const aDec = lambdaDec.div(muDec);
  const minStableServers = aDec.floor().plus(1).toNumber();
  const safeSpan = Math.max(2, Math.min(20, Math.round(channelSpan)));
  const maxSweepC = Math.max(
    minStableServers + safeSpan,
    currentC && currentC >= minStableServers ? currentC + 2 : minStableServers + safeSpan
  );

  const rawPoints: Array<{
    metrics: MMcQueueResult;
    economics: QueueEconomicsResult;
  }> = [];

  for (let c = minStableServers; c <= maxSweepC; c += 1) {
    const metrics = calculateMMcQueue(arrivalRate, serviceRate, c, {
      timeUnit,
      targetWaitTimeMinutes,
      targetServiceLevel,
    });
    const econ = calculateQueueEconomics(
      metrics,
      serverCostPerHour,
      waitingCostPerUnitHour,
      waitingCostBasis
    );
    rawPoints.push({ metrics, economics: econ });
  }

  let optimalCostServers: number | null = null;
  let minTotalCost: number | null = null;
  let recommendedSlaServers: number | null = null;

  for (const pt of rawPoints) {
    if (minTotalCost === null || pt.economics.totalCost < minTotalCost) {
      minTotalCost = pt.economics.totalCost;
      optimalCostServers = pt.metrics.serverCount;
    }
    if (recommendedSlaServers === null && pt.metrics.meetsTargetSla === true) {
      recommendedSlaServers = pt.metrics.serverCount;
    }
  }

  const baselineWqMinutes = rawPoints[0]?.metrics.wqMinutes ?? 0;
  const activePoint =
    rawPoints.find((p) => p.metrics.serverCount === currentC) ?? rawPoints[0];
  const currentWqMinutes = activePoint?.metrics.wqMinutes ?? baselineWqMinutes;
  const waitReductionFromBaselinePct =
    baselineWqMinutes > 0
      ? roundNum(
          new Decimal(baselineWqMinutes - currentWqMinutes)
            .div(baselineWqMinutes)
            .times(100),
          2
        )
      : 0;

  const rows: ParallelChannelPoint[] = rawPoints.map(({ metrics, economics }) => {
    const waitReductionVsMinPct =
      baselineWqMinutes > 0
        ? roundNum(
            new Decimal(baselineWqMinutes - metrics.wqMinutes)
              .div(baselineWqMinutes)
              .times(100),
            2
          )
        : 0;

    return {
      serverCount: metrics.serverCount,
      isCurrent: currentC === metrics.serverCount,
      utilizationRatio: metrics.utilizationRatio,
      utilizationPercent: metrics.utilizationPercent,
      emptyProbP0: metrics.emptyProbP0,
      erlangCDelayProb: metrics.erlangCDelayProb,
      lq: metrics.lq,
      l: metrics.l,
      wqMinutes: metrics.wqMinutes,
      wMinutes: metrics.wMinutes,
      wqSeconds: metrics.wqSeconds,
      wSeconds: metrics.wSeconds,
      waitReductionVsMinPct,
      serviceLevelAchieved: metrics.serviceLevelAchieved,
      meetsTargetSla: metrics.meetsTargetSla,
      serverCost: economics.serverCost,
      waitingCost: economics.waitingCost,
      totalCost: economics.totalCost,
      isOptimalCost: optimalCostServers === metrics.serverCount,
      isMinSlaServer: recommendedSlaServers === metrics.serverCount,
    };
  });

  return {
    arrivalRate: lambdaDec.toNumber(),
    serviceRate: muDec.toNumber(),
    timeUnit,
    minStableServers,
    trafficIntensity: roundNum(aDec, 6),
    rows,
    optimalCostServers,
    minTotalCost,
    recommendedSlaServers,
    baselineWqMinutes,
    currentWqMinutes,
    waitReductionFromBaselinePct,
  };
}

/**
 * حساب التكلفة الاقتصادية للنظام (TC = c * Cs + L_basis * Cw) بدقة Decimal.js.
 */
export function calculateQueueEconomics(
  metrics: Pick<MMcQueueResult, 'serverCount' | 'l' | 'lq'>,
  serverCostPerHour: number,
  waitingCostPerUnitHour: number,
  basis: WaitingCostBasis = 'L'
): QueueEconomicsResult {
  if (typeof serverCostPerHour !== 'number' || !Number.isFinite(serverCostPerHour) || serverCostPerHour < 0) {
    throw new Error('Server cost rate Cs must be a finite non-negative number.');
  }
  if (
    typeof waitingCostPerUnitHour !== 'number' ||
    !Number.isFinite(waitingCostPerUnitHour) ||
    waitingCostPerUnitHour < 0
  ) {
    throw new Error('Waiting cost rate Cw must be a finite non-negative number.');
  }

  const csDec = new Decimal(serverCostPerHour);
  const cwDec = new Decimal(waitingCostPerUnitHour);
  const metricVal = basis === 'Lq' ? metrics.lq : metrics.l;
  const metricDec = new Decimal(metricVal);

  const serverCostDec = new Decimal(metrics.serverCount).times(csDec);
  const waitingCostDec = metricDec.times(cwDec);
  const totalCostDec = serverCostDec.plus(waitingCostDec);

  return {
    serverCount: metrics.serverCount,
    serverCostPerHour,
    waitingCostPerUnitHour,
    basis,
    expectedQueueMetric: metricVal,
    serverCost: roundNum(serverCostDec, 4),
    waitingCost: roundNum(waitingCostDec, 4),
    totalCost: roundNum(totalCostDec, 4),
    totalCostFixed2: formatFixed(totalCostDec, 2),
  };
}

/**
 * حساب القيمة النقدية المتوقعة للمخاطر التشغيلية (Risk EMV = Σ P_k · I_k).
 * ISO 31000 / PMBOK quantitative exposure calculation via Decimal.js.
 */
export function calculateRiskEmv(riskEvents: RiskEventInput[]): RiskEmvSummary {
  if (!Array.isArray(riskEvents) || riskEvents.length === 0) {
    return {
      events: [],
      probabilitySum: 0,
      totalImpact: 0,
      totalEmv: 0,
      totalEmvFixed2: '0.00',
      highestRiskEventId: null,
    };
  }

  let probSumDec = new Decimal(0);
  let totalImpactDec = new Decimal(0);
  let totalEmvDec = new Decimal(0);

  const computed = riskEvents.map((ev, index) => {
    if (
      typeof ev.probability !== 'number' ||
      !Number.isFinite(ev.probability) ||
      ev.probability < 0 ||
      ev.probability > 1
    ) {
      throw new Error(`Invalid probability at risk event #${index + 1}.`);
    }
    if (typeof ev.impact !== 'number' || !Number.isFinite(ev.impact) || ev.impact < 0) {
      throw new Error(`Invalid non-negative impact at risk event #${index + 1}.`);
    }

    const pDec = new Decimal(ev.probability);
    const iDec = new Decimal(ev.impact);
    const emvDec = pDec.times(iDec);

    probSumDec = probSumDec.plus(pDec);
    totalImpactDec = totalImpactDec.plus(iDec);
    totalEmvDec = totalEmvDec.plus(emvDec);

    return {
      id: ev.id ?? `R${index + 1}`,
      label: ev.label ?? `Risk #${index + 1}`,
      probability: ev.probability,
      impact: ev.impact,
      emvDec,
      emv: roundNum(emvDec, 4),
      emvFixed2: formatFixed(emvDec, 2),
    };
  });

  let highestId: string | null = null;
  let maxEmv = new Decimal(-1);
  const events: RiskEventResult[] = computed.map((item) => {
    if (item.emvDec.gt(maxEmv)) {
      maxEmv = item.emvDec;
      highestId = item.id;
    }
    const share = totalEmvDec.gt(0)
      ? roundNum(item.emvDec.div(totalEmvDec).times(100), 2)
      : 0;
    return {
      id: item.id,
      label: item.label,
      probability: item.probability,
      impact: item.impact,
      emv: item.emv,
      emvFixed2: item.emvFixed2,
      shareOfTotalPct: share,
    };
  });

  return {
    events,
    probabilitySum: roundNum(probSumDec, 6),
    totalImpact: roundNum(totalImpactDec, 4),
    totalEmv: roundNum(totalEmvDec, 4),
    totalEmvFixed2: formatFixed(totalEmvDec, 2),
    highestRiskEventId: highestId,
  };
}

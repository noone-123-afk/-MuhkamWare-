export interface MM1Input {
  lambda: number; // arrivals per hour
  mu: number; // services per hour
}

export interface MM1Result {
  valid: boolean;
  stable: boolean;
  rho: number; // utilization
  L: number;
  W_hours: number;
  W_minutes: number;
  Lq: number;
  Wq_hours: number;
  Wq_minutes: number;
}

export interface MMcInput {
  lambdaPerMin: number; // arrival rate λ (customers/min)
  serviceTimeMin: number; // mean service time (min)
  targetSL: number; // e.g., 0.80
  targetTimeMin: number; // e.g., 1/3 min (20s)
  shrinkage: number; // e.g., 0.30
  rowCount?: number; // default 12 rows starting at floor(a)+1
}

export interface MMcRow {
  c: number;
  rho: number;
  erlangC: number;
  Wq_min: number;
  Lq: number;
  W_min: number;
  L: number;
  serviceLevel: number;
  meetsTarget: boolean;
}

export interface MMcResult {
  valid: boolean;
  errorCode?: 'INVALID_INPUT' | 'TARGET_UNREACHABLE_100';
  muPerMin: number;
  erlangLoadA: number;
  minStableC: number;
  recommendedC: number | null;
  rosteredStaffWithShrinkage: number | null;
  rows: MMcRow[];
}

export const DEFAULT_MM1: MM1Input = {
  lambda: 6,
  mu: 8,
};

export const DEFAULT_MMC: MMcInput = {
  lambdaPerMin: 2,
  serviceTimeMin: 4,
  targetSL: 0.8,
  targetTimeMin: 1 / 3, // 20 seconds
  shrinkage: 0.3,
  rowCount: 12,
};

export function solveMM1(input: MM1Input): MM1Result {
  if (
    !Number.isFinite(input.lambda) ||
    !Number.isFinite(input.mu) ||
    input.lambda < 0 ||
    input.mu <= 0
  ) {
    return {
      valid: false,
      stable: false,
      rho: 0,
      L: 0,
      W_hours: 0,
      W_minutes: 0,
      Lq: 0,
      Wq_hours: 0,
      Wq_minutes: 0,
    };
  }

  const rho = input.lambda / input.mu;
  if (rho >= 1) {
    return {
      valid: true,
      stable: false,
      rho,
      L: Infinity,
      W_hours: Infinity,
      W_minutes: Infinity,
      Lq: Infinity,
      Wq_hours: Infinity,
      Wq_minutes: Infinity,
    };
  }

  const L = rho / (1 - rho);
  const W_hours = 1 / (input.mu - input.lambda);
  const Lq = (rho * rho) / (1 - rho);
  const Wq_hours = rho / (input.mu - input.lambda);

  return {
    valid: true,
    stable: true,
    rho,
    L,
    W_hours,
    W_minutes: W_hours * 60,
    Lq,
    Wq_hours,
    Wq_minutes: Wq_hours * 60,
  };
}

/**
 * Numerically stable Erlang C computation via recurrence (never overflows FACT even at c = 500+!).
 * Uses:
 *   B(0, a) = 1
 *   B(k, a) = (a * B(k-1, a)) / (k + a * B(k-1, a))   [Erlang B]
 *   C(c, a) = (c * B(c, a)) / (c - a * (1 - B(c, a)))
 * Exact algebraic equivalence to the Poisson ratio formula, zero underflow/overflow for any a, c!
 */
export function computeErlangC(c: number, a: number): number {
  if (a <= 0) return 0;
  if (c <= a) return 1;

  let invB = 1.0;
  for (let k = 1; k <= c; k++) {
    invB = 1.0 + (k / a) * invB;
  }
  const erlangB = 1.0 / invB;
  const denom = c - a * (1 - erlangB);
  if (denom <= 0) return 1;
  return Math.min(1, Math.max(0, (c * erlangB) / denom));
}

export function solveMMc(input: MMcInput): MMcResult {
  const { lambdaPerMin, serviceTimeMin, targetSL, targetTimeMin, shrinkage } = input;
  const rowCount = input.rowCount ?? 12;

  if (
    !Number.isFinite(lambdaPerMin) ||
    lambdaPerMin <= 0 ||
    !Number.isFinite(serviceTimeMin) ||
    serviceTimeMin <= 0 ||
    !Number.isFinite(targetSL) ||
    targetSL <= 0 ||
    targetSL > 1 ||
    !Number.isFinite(targetTimeMin) ||
    targetTimeMin < 0 ||
    !Number.isFinite(shrinkage) ||
    shrinkage < 0 ||
    shrinkage >= 1
  ) {
    return {
      valid: false,
      errorCode: 'INVALID_INPUT',
      muPerMin: 0,
      erlangLoadA: 0,
      minStableC: 0,
      recommendedC: null,
      rosteredStaffWithShrinkage: null,
      rows: [],
    };
  }

  const muPerMin = 1 / serviceTimeMin;
  const erlangLoadA = lambdaPerMin * serviceTimeMin;
  const minStableC = Math.floor(erlangLoadA) + 1;

  const rows: MMcRow[] = [];
  for (let offset = 0; offset < rowCount; offset++) {
    const c = minStableC + offset;
    const rho = erlangLoadA / c;
    const erlangC = computeErlangC(c, erlangLoadA);
    const excessRate = c * muPerMin - lambdaPerMin;
    const Wq_min = erlangC / excessRate;
    const Lq = lambdaPerMin * Wq_min;
    const W_min = Wq_min + serviceTimeMin;
    const L = lambdaPerMin * W_min;
    const serviceLevel = 1 - erlangC * Math.exp(-excessRate * targetTimeMin);
    const meetsTarget = targetSL < 1 && serviceLevel >= targetSL - 1e-9;
    rows.push({
      c,
      rho,
      erlangC,
      Wq_min,
      Lq,
      W_min,
      L,
      serviceLevel,
      meetsTarget,
    });
  }

  const firstMatch = rows.find((r) => r.meetsTarget);
  const recommendedC = firstMatch ? firstMatch.c : null;
  const rosteredStaffWithShrinkage =
    recommendedC !== null ? Math.ceil(recommendedC / (1 - shrinkage)) : null;

  return {
    valid: true,
    errorCode: targetSL >= 1 ? 'TARGET_UNREACHABLE_100' : undefined,
    muPerMin,
    erlangLoadA,
    minStableC,
    recommendedC,
    rosteredStaffWithShrinkage,
    rows,
  };
}

/**
 * Reverse calculator: given c servers and max acceptable average wait Wq_max (minutes),
 * find maximum arrival rate λ (customers/min) via binary search.
 */
export function findMaxArrivalRate(
  c: number,
  serviceTimeMin: number,
  maxWqMin: number
): number {
  if (
    !Number.isFinite(c) ||
    !Number.isFinite(serviceTimeMin) ||
    !Number.isFinite(maxWqMin) ||
    c < 1 ||
    serviceTimeMin <= 0 ||
    maxWqMin < 0
  ) {
    return 0;
  }
  const mu = 1 / serviceTimeMin;
  let lo = 0;
  let hi = c * mu * 0.9999;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    const a = mid * serviceTimeMin;
    const C = computeErlangC(c, a);
    const Wq = C / (c * mu - mid);
    if (Wq <= maxWqMin) lo = mid;
    else hi = mid;
  }
  return lo;
}

// =====================================================================
// ZERO-DEFECT QUEUEING ENGINE (Log-Gamma, Kendall M/M/c & M/M/c/K,
// Economics c*, Finite Population M/M/c//N, Balking/Reneging, 10k DES)
// =====================================================================

export type RateTimeUnit = 'hour' | 'min';

export function convertRateBetweenUnits(
  rate: number,
  fromUnit: RateTimeUnit,
  toUnit: RateTimeUnit
): number {
  if (!Number.isFinite(rate)) return Number.NaN;
  if (fromUnit === toUnit) return rate;
  return fromUnit === 'min' && toUnit === 'hour' ? rate * 60 : rate / 60;
}

/**
 * Lanczos approximation for ln(Gamma(z)), accurate to ~15 decimal digits.
 * Eliminates factorial overflow (#NUM! / Infinity) when computing c! for large c.
 */
export function logGamma(z: number): number {
  const g = 7;
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const shifted = z - 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) {
    x += p[i] / (shifted + i);
  }
  const t = shifted + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}

/**
 * Exact log(n!) computed via Log-Gamma: ln(n!) = ln(Gamma(n + 1))
 */
export function logFactorial(n: number): number {
  if (n <= 1) return 0;
  return logGamma(n + 1);
}

function logSumExp(logValues: number[]): number {
  if (logValues.length === 0) return -Infinity;
  const maxVal = Math.max(...logValues);
  if (!Number.isFinite(maxVal)) return maxVal;
  let sum = 0;
  for (const v of logValues) {
    sum += Math.exp(v - maxVal);
  }
  return maxVal + Math.log(sum);
}

export interface CoreQueueInput {
  lambda: number; // normalized in baseUnit
  mu: number; // normalized in baseUnit
  c: number;
  capacityK?: number | null; // null = infinite capacity M/M/c; integer >= c = M/M/c/K
  baseUnit: RateTimeUnit;
  targetSLTimeInBaseUnit?: number;
}

export interface CoreQueueMetrics {
  valid: boolean;
  stable: boolean;
  kendallNotation: string;
  isFiniteCapacity: boolean;
  lambda: number;
  mu: number;
  c: number;
  capacityK: number | null;
  a: number; // λ / μ (offered Erlangs)
  rho: number; // λ / (c * μ)
  effectiveLambda: number;
  blockingProbPk: number;
  P0: number;
  Pw: number; // Erlang C (probability arriving customer waits)
  Lq: number;
  Ls: number;
  Wq: number; // in baseUnit
  Ws: number; // in baseUnit
  WqMinutes: number;
  WsMinutes: number;
  serviceLevel: number; // P(Wait <= targetSLTime)
  stateProbabilities: { n: number; pn: number }[];
}

/**
 * High-precision M/M/c and M/M/c/K solver using Log-Gamma factorials and log-sum-exp normalization.
 * Never overflows c! even for large c (e.g. c = 500+).
 */
export function solveCoreQueueSystem(input: CoreQueueInput): CoreQueueMetrics {
  const { lambda, mu, c, capacityK = null, baseUnit, targetSLTimeInBaseUnit = 0 } = input;
  const isFiniteCapacity = capacityK !== null && capacityK !== undefined;

  const emptyResult: CoreQueueMetrics = {
    valid: false,
    stable: false,
    kendallNotation: isFiniteCapacity ? `M/M/${c || '?'}/${capacityK}` : `M/M/${c || '?'}`,
    isFiniteCapacity,
    lambda,
    mu,
    c,
    capacityK,
    a: 0,
    rho: 0,
    effectiveLambda: 0,
    blockingProbPk: 0,
    P0: 0,
    Pw: 0,
    Lq: 0,
    Ls: 0,
    Wq: 0,
    Ws: 0,
    WqMinutes: 0,
    WsMinutes: 0,
    serviceLevel: 0,
    stateProbabilities: [],
  };

  if (
    !Number.isFinite(lambda) ||
    !Number.isFinite(mu) ||
    !Number.isFinite(c) ||
    lambda <= 0 ||
    mu <= 0 ||
    !Number.isInteger(c) ||
    c < 1 ||
    (isFiniteCapacity && (!Number.isFinite(capacityK!) || !Number.isInteger(capacityK!) || capacityK! < c))
  ) {
    return emptyResult;
  }

  const a = lambda / mu;
  const rho = lambda / (c * mu);
  const lnA = Math.log(a);

  if (!isFiniteCapacity) {
    const kendallNotation = c === 1 ? 'M/M/1/∞/FIFO' : `M/M/${c}/∞/FIFO`;
    if (rho >= 1 - 1e-12) {
      return {
        ...emptyResult,
        valid: true,
        stable: false,
        kendallNotation,
        a,
        rho,
      };
    }

    // Log-sum-exp for P0 denominator: sum_{n=0}^{c-1} a^n/n! + a^c / (c! * (1 - rho))
    const logTerms: number[] = [];
    for (let n = 0; n < c; n++) {
      logTerms.push(n * lnA - logFactorial(n));
    }
    const logTailTerm = c * lnA - logFactorial(c) - Math.log(1 - rho);
    const lnDenom = logSumExp([...logTerms, logTailTerm]);
    const P0 = Math.exp(-lnDenom);
    const Pw = Math.min(1, Math.max(0, Math.exp(logTailTerm - lnDenom)));
    const Lq = (Pw * rho) / (1 - rho);
    const Ls = Lq + a;
    const Wq = Lq / lambda;
    const Ws = Wq + 1 / mu;
    const toMin = baseUnit === 'hour' ? 60 : 1;
    const excessRate = c * mu - lambda;
    const serviceLevel = Math.min(
      1,
      Math.max(0, 1 - Pw * Math.exp(-excessRate * Math.max(0, targetSLTimeInBaseUnit)))
    );

    const maxStatePlot = Math.min(c + 20, Math.max(12, Math.ceil(Ls + 8)));
    const stateProbabilities: { n: number; pn: number }[] = [];
    for (let n = 0; n <= maxStatePlot; n++) {
      const logRatio =
        n < c
          ? n * lnA - logFactorial(n)
          : n * lnA - logFactorial(c) - (n - c) * Math.log(c);
      stateProbabilities.push({
        n,
        pn: Math.exp(logRatio - lnDenom),
      });
    }

    return {
      valid: true,
      stable: true,
      kendallNotation,
      isFiniteCapacity: false,
      lambda,
      mu,
      c,
      capacityK: null,
      a,
      rho,
      effectiveLambda: lambda,
      blockingProbPk: 0,
      P0,
      Pw,
      Lq,
      Ls,
      Wq,
      Ws,
      WqMinutes: Wq * toMin,
      WsMinutes: Ws * toMin,
      serviceLevel,
      stateProbabilities,
    };
  }

  // Finite Capacity M/M/c/K (Always stable for any rho > 0)
  const K = capacityK!;
  const kendallNotation = `M/M/${c}/${K}/FIFO`;
  const logRatios: number[] = [];
  for (let n = 0; n <= K; n++) {
    if (n <= c) {
      logRatios.push(n * lnA - logFactorial(n));
    } else {
      logRatios.push(n * lnA - logFactorial(c) - (n - c) * Math.log(c));
    }
  }
  const lnDenom = logSumExp(logRatios);
  const probs = logRatios.map((lr) => Math.exp(lr - lnDenom));
  const P0 = probs[0];
  const blockingProbPk = probs[K];
  const effectiveLambda = lambda * (1 - blockingProbPk);
  const Ls = probs.reduce((acc, pn, n) => acc + n * pn, 0);
  const Lq = probs.reduce((acc, pn, n) => acc + (n > c ? (n - c) * pn : 0), 0);
  const Ws = effectiveLambda > 0 ? Ls / effectiveLambda : 0;
  const Wq = effectiveLambda > 0 ? Lq / effectiveLambda : 0;
  const toMin = baseUnit === 'hour' ? 60 : 1;

  // Probability an admitted customer finds all c servers busy (sum_{n=c}^{K-1} P_n / (1 - P_K))
  let waitRaw = 0;
  for (let n = c; n < K; n++) waitRaw += probs[n];
  const Pw = 1 - blockingProbPk > 1e-12 ? waitRaw / (1 - blockingProbPk) : 0;
  const actualServerUtil = Math.min(1, (Ls - Lq) / c);
  const serviceLevel = Math.max(0, Math.min(1, 1 - Pw * Math.exp(-(c * mu) * Math.max(0, targetSLTimeInBaseUnit))));

  return {
    valid: true,
    stable: true,
    kendallNotation,
    isFiniteCapacity: true,
    lambda,
    mu,
    c,
    capacityK: K,
    a,
    rho: actualServerUtil,
    effectiveLambda,
    blockingProbPk,
    P0,
    Pw,
    Lq,
    Ls,
    Wq,
    Ws,
    WqMinutes: Wq * toMin,
    WsMinutes: Ws * toMin,
    serviceLevel,
    stateProbabilities: probs.slice(0, 35).map((pn, n) => ({ n, pn })),
  };
}

// =====================================================================
// UNIT 3: ECONOMIC ANALYSIS ENGINE (Optimal c*)
// =====================================================================

export type WaitingCostBasis = 'Ls' | 'Lq';

export interface EconomicServerRow {
  c: number;
  stable: boolean;
  rho: number;
  Ls: number;
  Lq: number;
  Wq: number;
  Ws: number;
  expectedWaitingCost: number;
  expectedServiceCost: number;
  totalExpectedCost: number;
  isOptimal: boolean;
}

export interface QueueEconomicsResult {
  valid: boolean;
  minStableC: number;
  optimalC: number | null;
  minTotalCost: number;
  waitingCostPolicy: WaitingCostBasis;
  rows: EconomicServerRow[];
  recommendationAr: string;
  recommendationEn: string;
}

export function computeQueueEconomics(params: {
  lambda: number;
  mu: number;
  baseUnit: RateTimeUnit;
  cw: number; // cost of waiting per customer per time unit
  cs: number; // cost of one server per time unit
  waitingCostPolicy?: WaitingCostBasis;
  capacityK?: number | null;
  maxExtraServers?: number;
}): QueueEconomicsResult {
  const {
    lambda,
    mu,
    baseUnit,
    cw,
    cs,
    waitingCostPolicy = 'Ls',
    capacityK = null,
    maxExtraServers = 14,
  } = params;

  if (
    !Number.isFinite(lambda) ||
    !Number.isFinite(mu) ||
    !Number.isFinite(cw) ||
    !Number.isFinite(cs) ||
    lambda <= 0 ||
    mu <= 0 ||
    cw < 0 ||
    cs < 0
  ) {
    return {
      valid: false,
      minStableC: 1,
      optimalC: null,
      minTotalCost: 0,
      waitingCostPolicy,
      rows: [],
      recommendationAr: '',
      recommendationEn: '',
    };
  }

  const a = lambda / mu;
  const isFiniteK = capacityK !== null && capacityK !== undefined && capacityK >= 1;
  const minStableC = isFiniteK ? 1 : Math.floor(a) + 1;
  const upperC = Math.min(
    isFiniteK ? capacityK! : minStableC + maxExtraServers,
    Math.max(minStableC + 10, 60)
  );
  const startC = Math.max(1, minStableC - 2);

  const rawRows: Omit<EconomicServerRow, 'isOptimal'>[] = [];
  let bestC: number | null = null;
  let bestTc = Infinity;

  // Continue beyond upperC if TC is still strictly decreasing (up to +40 servers cap)
  let c = startC;
  const hardMax = Math.min(isFiniteK ? capacityK! : minStableC + 50, 200);
  while (c <= hardMax) {
    const solved = solveCoreQueueSystem({
      lambda,
      mu,
      c,
      capacityK: isFiniteK ? capacityK : null,
      baseUnit,
    });
    if (!solved.valid || !solved.stable) {
      rawRows.push({
        c,
        stable: false,
        rho: lambda / (c * mu),
        Ls: Infinity,
        Lq: Infinity,
        Wq: Infinity,
        Ws: Infinity,
        expectedWaitingCost: Infinity,
        expectedServiceCost: cs * c,
        totalExpectedCost: Infinity,
      });
    } else {
      const waitQty = waitingCostPolicy === 'Ls' ? solved.Ls : solved.Lq;
      const ewc = cw * waitQty;
      const esc = cs * c;
      const etc = ewc + esc;
      rawRows.push({
        c,
        stable: true,
        rho: solved.rho,
        Ls: solved.Ls,
        Lq: solved.Lq,
        Wq: solved.Wq,
        Ws: solved.Ws,
        expectedWaitingCost: ewc,
        expectedServiceCost: esc,
        totalExpectedCost: etc,
      });
      if (etc < bestTc) {
        bestTc = etc;
        bestC = c;
      }
      // Stop once we passed upperC and total cost is strictly increasing
      if (c >= upperC && bestC !== null && etc > bestTc * 1.02) {
        break;
      }
    }
    c++;
  }

  const rows: EconomicServerRow[] = rawRows.map((r) => ({
    ...r,
    isOptimal: bestC !== null && r.c === bestC,
  }));

  return {
    valid: true,
    minStableC,
    optimalC: bestC,
    minTotalCost: bestC !== null ? bestTc : 0,
    waitingCostPolicy,
    rows,
    recommendationAr:
      bestC !== null
        ? `التوصية الاقتصادية: لتشغيل النظام بأقل تكلفة، يجب توفير [${bestC}] خوادم.`
        : '',
    recommendationEn:
      bestC !== null
        ? `Economic Recommendation: To operate at minimum total cost, deploy [${bestC}] servers.`
        : '',
  };
}

// =====================================================================
// UNIT 5 V2.0: 1. FINITE POPULATION MODEL (M/M/c//N)
// =====================================================================

export interface FinitePopulationInput {
  populationN: number;
  lambdaPerUnit: number;
  muPerServer: number;
  c: number;
  baseUnit: RateTimeUnit;
}

export interface FinitePopulationResult {
  valid: boolean;
  P0: number;
  Ls: number; // average units in service/waiting (e.g. failed machines)
  Lq: number; // average units waiting for technician
  effectiveLambda: number; // λ * (N - Ls)
  Ws: number;
  Wq: number;
  rho: number; // server utilization = (Ls - Lq)/c
  runningUnitsAvg: number; // N - Ls
  availabilityPct: number;
}

export function solveFinitePopulationQueue(
  input: FinitePopulationInput
): FinitePopulationResult {
  const { populationN: N, lambdaPerUnit, muPerServer, c } = input;
  if (
    !Number.isFinite(N) ||
    !Number.isInteger(N) ||
    N < 1 ||
    !Number.isFinite(c) ||
    !Number.isInteger(c) ||
    c < 1 ||
    c > N ||
    !Number.isFinite(lambdaPerUnit) ||
    lambdaPerUnit <= 0 ||
    !Number.isFinite(muPerServer) ||
    muPerServer <= 0
  ) {
    return {
      valid: false,
      P0: 0,
      Ls: 0,
      Lq: 0,
      effectiveLambda: 0,
      Ws: 0,
      Wq: 0,
      rho: 0,
      runningUnitsAvg: 0,
      availabilityPct: 0,
    };
  }

  const ratio = lambdaPerUnit / muPerServer;
  const lnRatio = Math.log(ratio);
  const lnN = logFactorial(N);

  const logRatios: number[] = [];
  for (let n = 0; n <= N; n++) {
    if (n <= c) {
      // N! / ((N - n)! * n!) * (λ/μ)^n
      logRatios.push(lnN - logFactorial(N - n) - logFactorial(n) + n * lnRatio);
    } else {
      // N! / ((N - n)! * c! * c^(n-c)) * (λ/μ)^n
      logRatios.push(
        lnN - logFactorial(N - n) - logFactorial(c) - (n - c) * Math.log(c) + n * lnRatio
      );
    }
  }

  const lnDenom = logSumExp(logRatios);
  const probs = logRatios.map((lr) => Math.exp(lr - lnDenom));
  const P0 = probs[0];
  const Ls = probs.reduce((s, pn, n) => s + n * pn, 0);
  const Lq = probs.reduce((s, pn, n) => s + (n > c ? (n - c) * pn : 0), 0);
  const runningUnitsAvg = Math.max(0, N - Ls);
  const effectiveLambda = lambdaPerUnit * runningUnitsAvg;
  const Ws = effectiveLambda > 0 ? Ls / effectiveLambda : 0;
  const Wq = effectiveLambda > 0 ? Lq / effectiveLambda : 0;
  const rho = Math.min(1, (Ls - Lq) / c);
  const availabilityPct = (runningUnitsAvg / N) * 100;

  return {
    valid: true,
    P0,
    Ls,
    Lq,
    effectiveLambda,
    Ws,
    Wq,
    rho,
    runningUnitsAvg,
    availabilityPct,
  };
}

// =====================================================================
// UNIT 5 V2.0: 2. BALKING & RENEGING MODEL (Customer Impatience)
// =====================================================================

export interface BalkingRenegingInput {
  lambda: number;
  mu: number;
  c: number;
  balkThresholdB: number; // customers balk with probability based on queue length or hard cap
  balkSensitivityAlpha: number; // exponential balk decay α >= 0 (0 = hard cap only)
  renegeRateTheta: number; // impatience departure rate θ = 1 / mean_patience per queued customer
}

export interface BalkingRenegingResult {
  valid: boolean;
  P0: number;
  Ls: number;
  Lq: number;
  effectiveArrivalRate: number;
  balkRate: number;
  balkPct: number;
  renegeRate: number;
  renegePct: number;
  servedThroughput: number;
  Ws: number;
  Wq: number;
  rho: number;
}

export function solveBalkingRenegingQueue(
  input: BalkingRenegingInput
): BalkingRenegingResult {
  const { lambda, mu, c, balkThresholdB, balkSensitivityAlpha, renegeRateTheta } = input;
  if (
    !Number.isFinite(lambda) ||
    lambda <= 0 ||
    !Number.isFinite(mu) ||
    mu <= 0 ||
    !Number.isInteger(c) ||
    c < 1 ||
    !Number.isFinite(balkThresholdB) ||
    !Number.isInteger(balkThresholdB) ||
    balkThresholdB < c ||
    !Number.isFinite(balkSensitivityAlpha) ||
    balkSensitivityAlpha < 0 ||
    !Number.isFinite(renegeRateTheta) ||
    renegeRateTheta < 0
  ) {
    return {
      valid: false,
      P0: 0,
      Ls: 0,
      Lq: 0,
      effectiveArrivalRate: 0,
      balkRate: 0,
      balkPct: 0,
      renegeRate: 0,
      renegePct: 0,
      servedThroughput: 0,
      Ws: 0,
      Wq: 0,
      rho: 0,
    };
  }

  // Birth-death state chain from 0 to B (capped safely at min(B, 250))
  const maxState = Math.min(balkThresholdB, 250);
  const logRatios: number[] = [0];
  const joinProbAtState = (n: number): number => {
    if (n >= maxState) return 0;
    if (n < c) return 1;
    return Math.exp(-balkSensitivityAlpha * (n - c + 1));
  };

  for (let n = 1; n <= maxState; n++) {
    const lambdaPrev = lambda * joinProbAtState(n - 1);
    const muCurr =
      n <= c ? n * mu : c * mu + (n - c) * renegeRateTheta;
    if (lambdaPrev <= 0) {
      logRatios.push(-Infinity);
    } else {
      logRatios.push(logRatios[n - 1] + Math.log(lambdaPrev) - Math.log(muCurr));
    }
  }

  const lnDenom = logSumExp(logRatios);
  const probs = logRatios.map((lr) => (Number.isFinite(lr) ? Math.exp(lr - lnDenom) : 0));
  const P0 = probs[0];

  let Ls = 0;
  let Lq = 0;
  let effectiveArrivalRate = 0;
  let renegeRate = 0;
  let busyServersAvg = 0;

  for (let n = 0; n <= maxState; n++) {
    const pn = probs[n];
    Ls += n * pn;
    if (n > c) {
      const qLen = n - c;
      Lq += qLen * pn;
      renegeRate += qLen * renegeRateTheta * pn;
    }
    busyServersAvg += Math.min(n, c) * pn;
    effectiveArrivalRate += lambda * joinProbAtState(n) * pn;
  }

  const balkRate = Math.max(0, lambda - effectiveArrivalRate);
  const servedThroughput = Math.max(0, effectiveArrivalRate - renegeRate);
  const Ws = effectiveArrivalRate > 0 ? Ls / effectiveArrivalRate : 0;
  const Wq = effectiveArrivalRate > 0 ? Lq / effectiveArrivalRate : 0;

  return {
    valid: true,
    P0,
    Ls,
    Lq,
    effectiveArrivalRate,
    balkRate,
    balkPct: (balkRate / lambda) * 100,
    renegeRate,
    renegePct: (renegeRate / lambda) * 100,
    servedThroughput,
    Ws,
    Wq,
    rho: Math.min(1, busyServersAvg / c),
  };
}

// =====================================================================
// UNIT 5 V2.0: 3. DISCRETE EVENT SIMULATION — DES (10,000 TRIALS)
// =====================================================================

export type DesDistributionType =
  | 'exponential'
  | 'lognormal'
  | 'normal'
  | 'uniform'
  | 'deterministic';

export interface QueueDesInput {
  lambda: number; // mean arrival rate (per baseUnit)
  mu: number; // mean service rate per server (per baseUnit)
  c: number;
  arrivalDist: DesDistributionType;
  serviceDist: DesDistributionType;
  serviceCv: number; // coefficient of variation for lognormal / normal / uniform (e.g. 0.5)
  trials?: number; // default 10000
  seed?: number;
}

export interface QueueDesResult {
  valid: boolean;
  trials: number;
  simRho: number;
  simLq: number;
  simLs: number;
  simWq: number;
  simWs: number;
  probWaitGtZero: number;
  p90Wait: number;
  p95Wait: number;
  maxObservedWait: number;
  waitBins: { label: string; count: number; pct: number }[];
}

function createMulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function samplePositiveVariate(
  mean: number,
  dist: DesDistributionType,
  cv: number,
  rand: () => number
): number {
  if (dist === 'deterministic') return mean;
  if (dist === 'exponential') {
    const u = Math.max(1e-12, rand());
    return -mean * Math.log(u);
  }
  const safeCv = Math.max(0.05, Math.min(2.5, cv));
  if (dist === 'uniform') {
    const halfWidth = Math.min(mean * 0.98, mean * safeCv * Math.sqrt(3));
    return Math.max(1e-6, mean - halfWidth + 2 * halfWidth * rand());
  }
  // Box-Muller Standard Normal
  const u1 = Math.max(1e-12, rand());
  const u2 = rand();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);

  if (dist === 'lognormal') {
    const sigma2 = Math.log(1 + safeCv * safeCv);
    const muLog = Math.log(mean) - 0.5 * sigma2;
    return Math.exp(muLog + Math.sqrt(sigma2) * z);
  }
  // Truncated Normal (> 5% of mean floor to keep rate realistic)
  return Math.max(mean * 0.05, mean + mean * safeCv * z);
}

export function runQueueDiscreteEventSimulation(
  input: QueueDesInput
): QueueDesResult {
  const {
    lambda,
    mu,
    c,
    arrivalDist,
    serviceDist,
    serviceCv,
    trials = 10000,
    seed = 73191,
  } = input;

  if (
    !Number.isFinite(lambda) ||
    lambda <= 0 ||
    !Number.isFinite(mu) ||
    mu <= 0 ||
    !Number.isInteger(c) ||
    c < 1
  ) {
    return {
      valid: false,
      trials: 0,
      simRho: 0,
      simLq: 0,
      simLs: 0,
      simWq: 0,
      simWs: 0,
      probWaitGtZero: 0,
      p90Wait: 0,
      p95Wait: 0,
      maxObservedWait: 0,
      waitBins: [],
    };
  }

  const rand = createMulberry32(seed);
  const meanInterarrival = 1 / lambda;
  const meanService = 1 / mu;
  const arrivalCv = arrivalDist === 'exponential' ? 1 : Math.min(1.0, Math.max(0.2, serviceCv));

  // Track next free time of each of c servers
  const serverFreeTimes = new Float64Array(c);
  const warmUp = Math.min(1000, Math.floor(trials * 0.1));
  const totalCount = warmUp + trials;

  const waits: number[] = new Array(trials);
  let currentTime = 0;
  let sumWait = 0;
  let sumSystemTime = 0;
  let sumBusyTime = 0;
  let delayedCount = 0;
  let firstMeasureArrival = 0;
  let lastMeasureDeparture = 0;

  for (let i = 0; i < totalCount; i++) {
    const inter = samplePositiveVariate(meanInterarrival, arrivalDist, arrivalCv, rand);
    currentTime += inter;
    const serv = samplePositiveVariate(meanService, serviceDist, serviceCv, rand);

    // Find earliest available server
    let minIdx = 0;
    let earliest = serverFreeTimes[0];
    for (let s = 1; s < c; s++) {
      if (serverFreeTimes[s] < earliest) {
        earliest = serverFreeTimes[s];
        minIdx = s;
      }
    }

    const startService = currentTime >= earliest ? currentTime : earliest;
    const wait = startService - currentTime;
    const finishTime = startService + serv;
    serverFreeTimes[minIdx] = finishTime;

    if (i >= warmUp) {
      const mIdx = i - warmUp;
      if (mIdx === 0) firstMeasureArrival = currentTime;
      if (finishTime > lastMeasureDeparture) lastMeasureDeparture = finishTime;
      waits[mIdx] = wait;
      sumWait += wait;
      sumSystemTime += wait + serv;
      sumBusyTime += serv;
      if (wait > 1e-9) delayedCount++;
    }
  }

  const simWq = sumWait / trials;
  const simWs = sumSystemTime / trials;
  const horizon = Math.max(1e-9, lastMeasureDeparture - firstMeasureArrival);
  const simLambdaEff = trials / horizon;
  const simLq = simLambdaEff * simWq;
  const simLs = simLambdaEff * simWs;
  const simRho = Math.min(1.2, sumBusyTime / (c * horizon));

  const sortedWaits = [...waits].sort((x, y) => x - y);
  const p90Wait = sortedWaits[Math.min(trials - 1, Math.floor(trials * 0.9))];
  const p95Wait = sortedWaits[Math.min(trials - 1, Math.floor(trials * 0.95))];
  const maxObservedWait = sortedWaits[trials - 1] ?? 0;

  // Build 6 histogram buckets for wait distribution
  const maxBinSpan = Math.max(meanService * 0.25, p95Wait * 1.15);
  const binCount = 6;
  const counts = new Array(binCount).fill(0);
  const step = maxBinSpan / (binCount - 1);

  for (const w of waits) {
    if (w <= 1e-9) {
      counts[0]++;
    } else {
      const idx = Math.min(binCount - 1, 1 + Math.floor(w / step));
      counts[idx]++;
    }
  }

  const waitBins = counts.map((cnt, idx) => {
    const label =
      idx === 0
        ? '0'
        : idx === binCount - 1
        ? `>${((binCount - 2) * step).toFixed(2)}`
        : `${((idx - 1) * step).toFixed(2)}–${(idx * step).toFixed(2)}`;
    return {
      label,
      count: cnt,
      pct: (cnt / trials) * 100,
    };
  });

  return {
    valid: true,
    trials,
    simRho,
    simLq,
    simLs,
    simWq,
    simWs,
    probWaitGtZero: (delayedCount / trials) * 100,
    p90Wait,
    p95Wait,
    maxObservedWait,
    waitBins,
  };
}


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

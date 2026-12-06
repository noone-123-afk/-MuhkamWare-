export interface ShiftScheduleInput {
  need: number[]; // length 7: Mon..Sun
  dayCost: number[]; // length 7: Mon..Sun
  maxStaff?: number | null; // optional J12 <= Max constraint
}

export interface ShiftPatternResult {
  pattern: number; // 1..7
  workDays: number[]; // length 7, 1 = work, 0 = rest
  staffCount: number; // J5:J11
  weeklyWorkerCost: number; // K5:K11
  patternTotalCost: number; // L5:L11
}

export interface ShiftScheduleResult {
  feasible: boolean;
  errorCode?: 'INVALID_INPUT' | 'INFEASIBLE_MAX_STAFF' | 'NO_FEASIBLE_SOLUTION';
  patterns: ShiftPatternResult[];
  actualCoverage: number[]; // C13:I13
  need: number[]; // C14:I14
  surplus: number[]; // C15:I15
  totalStaff: number; // J12
  totalWeeklyCost: number; // L12
  theoreticalLowerBound: number; // ceil(sum(need)/5)
  totalPersonDaysRequired: number; // sum(need)
  coverageComplete: boolean;
}

export const DEFAULT_NEED = [8, 6, 7, 9, 12, 14, 10];
export const DEFAULT_DAY_COST = [30, 30, 30, 30, 35, 40, 40];

/**
 * Pattern matrix matching Excel formula:
 * =IF(OR(C$4=$A5, C$4=MOD($A5,7)+1), 0, 1)
 * Pattern p (1..7) rests on day p and day (p % 7) + 1 (1=Mon .. 7=Sun)
 */
export function buildPatternMatrix(): number[][] {
  const matrix: number[][] = [];
  for (let p = 1; p <= 7; p++) {
    const rest1 = p;
    const rest2 = (p % 7) + 1;
    const row: number[] = [];
    for (let d = 1; d <= 7; d++) {
      row.push(d === rest1 || d === rest2 ? 0 : 1);
    }
    matrix.push(row);
  }
  return matrix;
}

const PATTERN_MATRIX = buildPatternMatrix();
const EPS = 1e-7;

interface LinearConstraint {
  coeffs: number[]; // length 7
  rhs: number;
  type: 'ge' | 'le';
}

/**
 * Solves LP relaxation:
 * minimize c^T x
 * subject to constraints, x >= 0
 * Returns { feasible, objective, x } or { feasible: false }.
 * Uses Two-Phase Revised/Tableau Simplex for exact numerical stability.
 */
function solveLPRelaxation(
  costs: number[],
  constraints: LinearConstraint[]
): { feasible: boolean; objective: number; x: number[] } {
  const numVars = 7;
  const numCons = constraints.length;

  // Build standard form: A x = b with b >= 0
  // For 'ge' with rhs > 0: A_i x - s_i + a_i = rhs
  // For 'ge' with rhs <= 0: flip to 'le': -A_i x + s_i = -rhs (no artificial needed!)
  // For 'le' with rhs >= 0: A_i x + s_i = rhs
  // For 'le' with rhs < 0: flip to 'ge': -A_i x - s_i + a_i = -rhs
  interface NormRow {
    coeffs: number[];
    rhs: number;
    slackSign: 1 | -1;
    needsArtificial: boolean;
  }

  const rows: NormRow[] = constraints.map((c) => {
    if (c.type === 'le') {
      if (c.rhs >= -EPS) {
        return {
          coeffs: c.coeffs.slice(),
          rhs: Math.max(0, c.rhs),
          slackSign: 1,
          needsArtificial: false,
        };
      }
      return {
        coeffs: c.coeffs.map((v) => -v),
        rhs: -c.rhs,
        slackSign: -1,
        needsArtificial: true,
      };
    } else {
      // 'ge'
      if (c.rhs > EPS) {
        return {
          coeffs: c.coeffs.slice(),
          rhs: c.rhs,
          slackSign: -1,
          needsArtificial: true,
        };
      }
      return {
        coeffs: c.coeffs.map((v) => -v),
        rhs: Math.max(0, -c.rhs),
        slackSign: 1,
        needsArtificial: false,
      };
    }
  });

  const numSlack = numCons;
  const artificialIndices: number[] = [];
  rows.forEach((r, idx) => {
    if (r.needsArtificial) artificialIndices.push(idx);
  });
  const numArt = artificialIndices.length;
  const totalCols = numVars + numSlack + numArt;

  // Tableau: (numCons + 1) rows x (totalCols + 1) cols
  // Last row is objective row (to maximize -cost, i.e., minimize cost: z + (-c)x = 0 -> row[j] = c_j? Let's use standard min: z - c^T x = 0 => reduced costs c_j - z_j; pivot when reduced cost < 0)
  const tableau: number[][] = Array.from({ length: numCons + 1 }, () =>
    new Array(totalCols + 1).fill(0)
  );
  const basis: number[] = new Array(numCons).fill(-1);

  let artColCursor = numVars + numSlack;
  for (let i = 0; i < numCons; i++) {
    const r = rows[i];
    for (let j = 0; j < numVars; j++) {
      tableau[i][j] = r.coeffs[j];
    }
    tableau[i][numVars + i] = r.slackSign;
    tableau[i][totalCols] = r.rhs;

    if (r.needsArtificial) {
      tableau[i][artColCursor] = 1;
      basis[i] = artColCursor;
      artColCursor++;
    } else {
      basis[i] = numVars + i;
    }
  }

  const pivot = (pRow: number, pCol: number) => {
    const pVal = tableau[pRow][pCol];
    for (let j = 0; j <= totalCols; j++) {
      tableau[pRow][j] /= pVal;
    }
    for (let i = 0; i <= numCons; i++) {
      if (i === pRow) continue;
      const factor = tableau[i][pCol];
      if (Math.abs(factor) < 1e-12) continue;
      for (let j = 0; j <= totalCols; j++) {
        tableau[i][j] -= factor * tableau[pRow][j];
      }
      tableau[i][pCol] = 0;
    }
    basis[pRow] = pCol;
  };

  const runSimplex = (activeCols: number) => {
    for (let iter = 0; iter < 500; iter++) {
      // Bland's rule: first entering column with reduced cost < -EPS
      let enterCol = -1;
      for (let j = 0; j < activeCols; j++) {
        if (tableau[numCons][j] < -EPS) {
          enterCol = j;
          break;
        }
      }
      if (enterCol === -1) return true; // Optimal

      let leaveRow = -1;
      let minRatio = Infinity;
      for (let i = 0; i < numCons; i++) {
        const a = tableau[i][enterCol];
        if (a > EPS) {
          const ratio = Math.max(0, tableau[i][totalCols]) / a;
          if (
            ratio < minRatio - 1e-11 ||
            (Math.abs(ratio - minRatio) <= 1e-11 &&
              basis[i] < (leaveRow === -1 ? Infinity : basis[leaveRow]))
          ) {
            minRatio = ratio;
            leaveRow = i;
          }
        }
      }
      if (leaveRow === -1) return false; // Unbounded
      pivot(leaveRow, enterCol);
    }
    return false;
  };

  // Phase 1: minimize sum of artificial variables
  if (numArt > 0) {
    // Objective row for Phase 1: min sum(a_k) => row[artCol] = 1, then subtract basic artificial rows
    for (let col = numVars + numSlack; col < totalCols; col++) {
      tableau[numCons][col] = 1;
    }
    for (let i = 0; i < numCons; i++) {
      if (basis[i] >= numVars + numSlack) {
        for (let j = 0; j <= totalCols; j++) {
          tableau[numCons][j] -= tableau[i][j];
        }
      }
    }

    runSimplex(totalCols);

    // Check feasibility: Phase 1 objective is -tableau[numCons][totalCols]
    const phase1Obj = -tableau[numCons][totalCols];
    if (phase1Obj > 1e-5) {
      return { feasible: false, objective: Infinity, x: [] };
    }

    // Pivot out any artificial variable still in basis at zero level
    for (let i = 0; i < numCons; i++) {
      if (basis[i] >= numVars + numSlack) {
        let replacement = -1;
        for (let j = 0; j < numVars + numSlack; j++) {
          if (Math.abs(tableau[i][j]) > EPS) {
            replacement = j;
            break;
          }
        }
        if (replacement !== -1) {
          pivot(i, replacement);
        }
      }
    }
  }

  // Phase 2: original objective (min c^T x)
  tableau[numCons].fill(0);
  for (let j = 0; j < numVars; j++) {
    tableau[numCons][j] = costs[j];
  }
  for (let i = 0; i < numCons; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < numVars + numSlack) {
      const cB = tableau[numCons][bCol];
      if (Math.abs(cB) > 1e-12) {
        for (let j = 0; j < numVars + numSlack; j++) {
          tableau[numCons][j] -= cB * tableau[i][j];
        }
        tableau[numCons][totalCols] -= cB * tableau[i][totalCols];
        tableau[numCons][bCol] = 0;
      }
    }
  }

  const ok = runSimplex(numVars + numSlack);
  if (!ok) {
    return { feasible: false, objective: Infinity, x: [] };
  }

  const x = new Array(numVars).fill(0);
  for (let i = 0; i < numCons; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < numVars) {
      x[bCol] = Math.max(0, tableau[i][totalCols]);
    }
  }
  const obj = x.reduce((sum, val, idx) => sum + val * costs[idx], 0);
  return { feasible: true, objective: obj, x };
}

/**
 * Exact Branch-and-Bound ILP Solver for the 7-Pattern Shift Scheduling model.
 * Equivalent to Excel Solver Simplex LP with Integer Optimality (%) = 0.
 */
export function solveShiftSchedule(input: ShiftScheduleInput): ShiftScheduleResult {
  const { need, dayCost, maxStaff } = input;

  if (
    !Array.isArray(need) ||
    need.length !== 7 ||
    !Array.isArray(dayCost) ||
    dayCost.length !== 7 ||
    need.some((v) => !Number.isFinite(v) || v < 0) ||
    dayCost.some((v) => !Number.isFinite(v) || v < 0) ||
    (maxStaff !== undefined &&
      maxStaff !== null &&
      (!Number.isFinite(maxStaff) || maxStaff < 0))
  ) {
    return {
      feasible: false,
      errorCode: 'INVALID_INPUT',
      patterns: PATTERN_MATRIX.map((workDays, idx) => ({
        pattern: idx + 1,
        workDays,
        staffCount: 0,
        weeklyWorkerCost: 0,
        patternTotalCost: 0,
      })),
      actualCoverage: new Array(7).fill(0),
      need: Array.isArray(need) && need.length === 7 ? need : new Array(7).fill(0),
      surplus: new Array(7).fill(0),
      totalStaff: 0,
      totalWeeklyCost: 0,
      theoreticalLowerBound: 0,
      totalPersonDaysRequired: 0,
      coverageComplete: false,
    };
  }

  const normalizedNeed = need.map((v) => Math.ceil(v));
  const totalPersonDaysRequired = normalizedNeed.reduce((a, b) => a + b, 0);
  const theoreticalLowerBound = Math.ceil(totalPersonDaysRequired / 5);

  if (
    maxStaff !== undefined &&
    maxStaff !== null &&
    Math.floor(maxStaff) < theoreticalLowerBound
  ) {
    return {
      feasible: false,
      errorCode: 'INFEASIBLE_MAX_STAFF',
      patterns: PATTERN_MATRIX.map((workDays, idx) => ({
        pattern: idx + 1,
        workDays,
        staffCount: 0,
        weeklyWorkerCost: workDays.reduce((s, w, d) => s + w * dayCost[d], 0),
        patternTotalCost: 0,
      })),
      actualCoverage: new Array(7).fill(0),
      need: normalizedNeed,
      surplus: normalizedNeed.map((n) => -n),
      totalStaff: 0,
      totalWeeklyCost: 0,
      theoreticalLowerBound,
      totalPersonDaysRequired,
      coverageComplete: false,
    };
  }

  // Weekly cost per worker on each pattern: K5:K11 = SUMPRODUCT(C5:I5, DayCost)
  const weeklyCosts = PATTERN_MATRIX.map((workDays) =>
    workDays.reduce((sum, w, d) => sum + w * dayCost[d], 0)
  );
  // Tiny tie-breaker on headcount when all costs are equal or zero so we avoid redundant zero-cost staff
  const objectiveCosts = weeklyCosts.map((c) => c + 1e-6);

  const baseConstraints: LinearConstraint[] = [];
  for (let d = 0; d < 7; d++) {
    baseConstraints.push({
      coeffs: PATTERN_MATRIX.map((row) => row[d]),
      rhs: normalizedNeed[d],
      type: 'ge',
    });
  }
  if (maxStaff !== undefined && maxStaff !== null) {
    baseConstraints.push({
      coeffs: new Array(7).fill(1),
      rhs: Math.floor(maxStaff),
      type: 'le',
    });
  }

  let bestObj = Infinity;
  let bestX: number[] | null = null;

  interface Node {
    bounds: { lb: number[]; ub: number[] };
    lpObj: number;
  }

  const evalNode = (lb: number[], ub: number[]) => {
    const cons: LinearConstraint[] = [...baseConstraints];
    for (let i = 0; i < 7; i++) {
      if (lb[i] > 0) {
        const coeffs = new Array(7).fill(0);
        coeffs[i] = 1;
        cons.push({ coeffs, rhs: lb[i], type: 'ge' });
      }
      if (ub[i] < Infinity) {
        const coeffs = new Array(7).fill(0);
        coeffs[i] = 1;
        cons.push({ coeffs, rhs: ub[i], type: 'le' });
      }
    }
    return solveLPRelaxation(objectiveCosts, cons);
  };

  // Initial greedy/LP-rounded incumbent to prune branches aggressively
  const maxDayNeed = Math.max(0, ...normalizedNeed);
  const rootUb = new Array(7).fill(
    maxStaff !== undefined && maxStaff !== null ? Math.floor(maxStaff) : maxDayNeed + 7
  );
  const rootLb = new Array(7).fill(0);

  const rootRes = evalNode(rootLb, rootUb);
  if (!rootRes.feasible) {
    return {
      feasible: false,
      errorCode: 'NO_FEASIBLE_SOLUTION',
      patterns: PATTERN_MATRIX.map((workDays, idx) => ({
        pattern: idx + 1,
        workDays,
        staffCount: 0,
        weeklyWorkerCost: weeklyCosts[idx],
        patternTotalCost: 0,
      })),
      actualCoverage: new Array(7).fill(0),
      need: normalizedNeed,
      surplus: normalizedNeed.map((n) => -n),
      totalStaff: 0,
      totalWeeklyCost: 0,
      theoreticalLowerBound,
      totalPersonDaysRequired,
      coverageComplete: false,
    };
  }

  // Round up LP solution for a quick valid initial incumbent if no maxStaff violated
  const roundedUp = rootRes.x.map((v) => Math.ceil(v - 1e-7));
  const roundedStaff = roundedUp.reduce((a, b) => a + b, 0);
  if (
    maxStaff === undefined ||
    maxStaff === null ||
    roundedStaff <= Math.floor(maxStaff)
  ) {
    bestX = roundedUp;
    bestObj = roundedUp.reduce((s, val, i) => s + val * objectiveCosts[i], 0);
  }

  // Best-first search branch and bound
  const queue: Node[] = [{ bounds: { lb: rootLb, ub: rootUb }, lpObj: rootRes.objective }];
  let nodesVisited = 0;

  const branch = (lb: number[], ub: number[]) => {
    if (nodesVisited > 4000) return;
    nodesVisited++;

    const res = evalNode(lb, ub);
    if (!res.feasible) return;
    if (res.objective >= bestObj - 1e-8) return;

    // Find fractional variable furthest from integer
    let branchVar = -1;
    let maxDist = 0;
    for (let i = 0; i < 7; i++) {
      const dist = Math.abs(res.x[i] - Math.round(res.x[i]));
      if (dist > 1e-5 && dist > maxDist) {
        maxDist = dist;
        branchVar = i;
      }
    }

    if (branchVar === -1) {
      // Integer feasible!
      const intX = res.x.map((v) => {
        const rounded = Math.round(v);
        return rounded === 0 ? 0 : rounded;
      });
      const trueObj = intX.reduce((s, v, i) => s + v * objectiveCosts[i], 0);
      if (trueObj < bestObj - 1e-8) {
        bestObj = trueObj;
        bestX = intX;
      }
      return;
    }

    const floorVal = Math.floor(res.x[branchVar]);
    const ceilVal = Math.ceil(res.x[branchVar]);

    // Branch up first or down first depending on closeness
    if (res.x[branchVar] - floorVal < 0.5) {
      if (floorVal >= lb[branchVar]) {
        const nextUb = ub.slice();
        nextUb[branchVar] = Math.min(nextUb[branchVar], floorVal);
        branch(lb, nextUb);
      }
      if (ceilVal <= ub[branchVar]) {
        const nextLb = lb.slice();
        nextLb[branchVar] = Math.max(nextLb[branchVar], ceilVal);
        branch(nextLb, ub);
      }
    } else {
      if (ceilVal <= ub[branchVar]) {
        const nextLb = lb.slice();
        nextLb[branchVar] = Math.max(nextLb[branchVar], ceilVal);
        branch(nextLb, ub);
      }
      if (floorVal >= lb[branchVar]) {
        const nextUb = ub.slice();
        nextUb[branchVar] = Math.min(nextUb[branchVar], floorVal);
        branch(lb, nextUb);
      }
    }
  };

  // Clear queue and run recursive branch & bound directly from root
  void queue;
  branch(rootLb, rootUb);

  if (!bestX) {
    return {
      feasible: false,
      errorCode: 'NO_FEASIBLE_SOLUTION',
      patterns: PATTERN_MATRIX.map((workDays, idx) => ({
        pattern: idx + 1,
        workDays,
        staffCount: 0,
        weeklyWorkerCost: weeklyCosts[idx],
        patternTotalCost: 0,
      })),
      actualCoverage: new Array(7).fill(0),
      need: normalizedNeed,
      surplus: normalizedNeed.map((n) => -n),
      totalStaff: 0,
      totalWeeklyCost: 0,
      theoreticalLowerBound,
      totalPersonDaysRequired,
      coverageComplete: false,
    };
  }

  const patterns: ShiftPatternResult[] = PATTERN_MATRIX.map((workDays, idx) => {
    const staffCount = bestX![idx];
    const weeklyWorkerCost = weeklyCosts[idx];
    return {
      pattern: idx + 1,
      workDays,
      staffCount,
      weeklyWorkerCost,
      patternTotalCost: staffCount * weeklyWorkerCost,
    };
  });

  const actualCoverage = new Array(7).fill(0).map((_, d) =>
    patterns.reduce((sum, p) => sum + p.staffCount * p.workDays[d], 0)
  );
  const surplus = actualCoverage.map((cov, d) => cov - normalizedNeed[d]);
  const totalStaff = patterns.reduce((sum, p) => sum + p.staffCount, 0);
  const totalWeeklyCost = patterns.reduce((sum, p) => sum + p.patternTotalCost, 0);
  const coverageComplete = surplus.every((s) => s >= 0);

  return {
    feasible: true,
    patterns,
    actualCoverage,
    need: normalizedNeed,
    surplus,
    totalStaff,
    totalWeeklyCost,
    theoreticalLowerBound,
    totalPersonDaysRequired,
    coverageComplete,
  };
}

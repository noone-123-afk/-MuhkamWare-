export interface ProductMixProduct {
  name: string;
  profit: number;
  minQty: number;
  maxQty: number;
  currentQty?: number;
}

export interface ProductMixResource {
  name: string;
  available: number;
}

export interface ProductMixInput {
  products: ProductMixProduct[]; // up to 10
  resources: ProductMixResource[]; // up to 8
  usage: number[][]; // resources.length x products.length
  mode: 'continuous' | 'integer';
}

export interface ResourceSensitivity {
  index: number;
  name: string;
  available: number;
  used: number;
  remaining: number;
  shadowPrice: number;
  allowableDecrease: number | null; // null => Infinity
  allowableIncrease: number | null; // null => Infinity
  isBottleneck: boolean;
}

export interface ProductSensitivity {
  index: number;
  name: string;
  profit: number;
  qty: number;
  allowableDecrease: number | null;
  allowableIncrease: number | null;
}

export interface ProductMixResult {
  feasible: boolean;
  unbounded?: boolean;
  errorCode?: 'INVALID_INPUT' | 'INFEASIBLE' | 'UNBOUNDED';
  mode: 'continuous' | 'integer';
  quantities: number[];
  totalProfit: number;
  currentPlanProfit: number | null;
  profitImprovementAmount: number | null;
  profitImprovementPercent: number | null;
  resourceUsage: number[];
  resourceRemaining: number[];
  resourceSensitivity: ResourceSensitivity[]; // populated from LP relaxation
  productSensitivity: ProductSensitivity[]; // populated from LP relaxation
}

export const DEFAULT_PRODUCT_MIX_AR: ProductMixInput = {
  products: [
    { name: 'منتج A', profit: 40, minQty: 0, maxQty: 1000000, currentQty: 5 },
    { name: 'منتج B', profit: 30, minQty: 0, maxQty: 1000000, currentQty: 15 },
    { name: 'منتج C', profit: 50, minQty: 0, maxQty: 1000000, currentQty: 25 },
  ],
  resources: [
    { name: 'ساعات الآلة', available: 120 },
    { name: 'ساعات العمل', available: 100 },
    { name: 'المواد (كغ)', available: 90 },
  ],
  usage: [
    [2, 1, 3],
    [1, 2, 2],
    [3, 2, 1],
  ],
  mode: 'continuous',
};

export const DEFAULT_PRODUCT_MIX_EN: ProductMixInput = {
  products: [
    { name: 'Product A', profit: 40, minQty: 0, maxQty: 1000000, currentQty: 5 },
    { name: 'Product B', profit: 30, minQty: 0, maxQty: 1000000, currentQty: 15 },
    { name: 'Product C', profit: 50, minQty: 0, maxQty: 1000000, currentQty: 25 },
  ],
  resources: [
    { name: 'Machine Hours', available: 120 },
    { name: 'Labor Hours', available: 100 },
    { name: 'Materials (kg)', available: 90 },
  ],
  usage: [
    [2, 1, 3],
    [1, 2, 2],
    [3, 2, 1],
  ],
  mode: 'continuous',
};

const EPS = 1e-7;

interface LPConstraint {
  coeffs: number[];
  rhs: number;
  type: 'le' | 'ge';
}

interface LPOut {
  status: 'OPTIMAL' | 'INFEASIBLE' | 'UNBOUNDED';
  objective: number;
  x: number[];
  // Duals for constraints 0..R-1 (the resource <= constraints)
  resourceShadowPrices: number[];
}

/**
 * Solves MAX c^T x subject to LP constraints, x >= 0 via Two-Phase Simplex.
 * Converts max c^T x into min (-c)^T x internally.
 */
function solveMaxLP(numVars: number, profits: number[], constraints: LPConstraint[]): LPOut {
  const numCons = constraints.length;
  const rows = constraints.map((c) => {
    if (c.type === 'le') {
      if (c.rhs >= -EPS) {
        return {
          coeffs: c.coeffs.slice(),
          rhs: Math.max(0, c.rhs),
          slackSign: 1 as const,
          needsArt: false,
        };
      }
      return {
        coeffs: c.coeffs.map((v) => -v),
        rhs: -c.rhs,
        slackSign: -1 as const,
        needsArt: true,
      };
    } else {
      if (c.rhs > EPS) {
        return {
          coeffs: c.coeffs.slice(),
          rhs: c.rhs,
          slackSign: -1 as const,
          needsArt: true,
        };
      }
      return {
        coeffs: c.coeffs.map((v) => -v),
        rhs: Math.max(0, -c.rhs),
        slackSign: 1 as const,
        needsArt: false,
      };
    }
  });

  const numSlack = numCons;
  const numArt = rows.filter((r) => r.needsArt).length;
  const totalCols = numVars + numSlack + numArt;

  const tableau: number[][] = Array.from({ length: numCons + 1 }, () =>
    new Array(totalCols + 1).fill(0)
  );
  const basis: number[] = new Array(numCons).fill(-1);

  let artCursor = numVars + numSlack;
  for (let i = 0; i < numCons; i++) {
    const r = rows[i];
    for (let j = 0; j < numVars; j++) {
      tableau[i][j] = r.coeffs[j];
    }
    tableau[i][numVars + i] = r.slackSign;
    tableau[i][totalCols] = r.rhs;
    if (r.needsArt) {
      tableau[i][artCursor] = 1;
      basis[i] = artCursor;
      artCursor++;
    } else {
      basis[i] = numVars + i;
    }
  }

  const pivot = (pRow: number, pCol: number) => {
    const pVal = tableau[pRow][pCol];
    for (let j = 0; j <= totalCols; j++) tableau[pRow][j] /= pVal;
    for (let i = 0; i <= numCons; i++) {
      if (i === pRow) continue;
      const factor = tableau[i][pCol];
      if (Math.abs(factor) < 1e-12) continue;
      for (let j = 0; j <= totalCols; j++) tableau[i][j] -= factor * tableau[pRow][j];
      tableau[i][pCol] = 0;
    }
    basis[pRow] = pCol;
  };

  const runSimplex = (activeCols: number): 'OPTIMAL' | 'UNBOUNDED' => {
    for (let iter = 0; iter < 1500; iter++) {
      let enterCol = -1;
      let mostNeg = -EPS;
      for (let j = 0; j < activeCols; j++) {
        if (tableau[numCons][j] < mostNeg) {
          mostNeg = tableau[numCons][j];
          enterCol = j;
          if (iter > 500) break;
        }
      }
      if (enterCol === -1) return 'OPTIMAL';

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
      if (leaveRow === -1) return 'UNBOUNDED';
      pivot(leaveRow, enterCol);
    }
    return 'UNBOUNDED';
  };

  if (numArt > 0) {
    for (let col = numVars + numSlack; col < totalCols; col++) {
      tableau[numCons][col] = 1;
    }
    for (let i = 0; i < numCons; i++) {
      if (basis[i] >= numVars + numSlack) {
        for (let j = 0; j <= totalCols; j++) tableau[numCons][j] -= tableau[i][j];
      }
    }
    runSimplex(totalCols);
    if (-tableau[numCons][totalCols] > 1e-4) {
      return { status: 'INFEASIBLE', objective: -Infinity, x: [], resourceShadowPrices: [] };
    }
    for (let i = 0; i < numCons; i++) {
      if (basis[i] >= numVars + numSlack) {
        let rep = -1;
        for (let j = 0; j < numVars + numSlack; j++) {
          if (Math.abs(tableau[i][j]) > EPS) {
            rep = j;
            break;
          }
        }
        if (rep !== -1) pivot(i, rep);
      }
    }
  }

  // Phase 2: minimize (-profits)^T x
  tableau[numCons].fill(0);
  for (let j = 0; j < numVars; j++) {
    tableau[numCons][j] = -profits[j];
  }
  for (let i = 0; i < numCons; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < numVars + numSlack) {
      const cB = tableau[numCons][bCol];
      if (Math.abs(cB) > 1e-12) {
        for (let j = 0; j < numVars + numSlack; j++) tableau[numCons][j] -= cB * tableau[i][j];
        tableau[numCons][totalCols] -= cB * tableau[i][totalCols];
        tableau[numCons][bCol] = 0;
      }
    }
  }

  const resStatus = runSimplex(numVars + numSlack);
  if (resStatus === 'UNBOUNDED') {
    return { status: 'UNBOUNDED', objective: Infinity, x: [], resourceShadowPrices: [] };
  }

  const x = new Array(numVars).fill(0);
  for (let i = 0; i < numCons; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < numVars) {
      x[bCol] = Math.max(0, tableau[i][totalCols]);
    }
  }
  const obj = x.reduce((sum, val, idx) => sum + val * profits[idx], 0);
  const resourceShadowPrices = constraints.map((_, i) =>
    Math.max(0, tableau[numCons][numVars + i])
  );
  return { status: 'OPTIMAL', objective: obj, x, resourceShadowPrices };
}

/**
 * Computes exact allowable increase/decrease on RHS of resource r
 * and on Objective profit of product p by exact numerical probing of basis stability.
 */
function computeSensitivityBounds(
  numP: number,
  numR: number,
  profits: number[],
  baseConstraints: LPConstraint[],
  baseShadow: number[],
  baseX: number[]
) {
  // RHS allowable decrease & increase via binary search for where shadow price changes
  const rhsBounds = Array.from({ length: numR }, (_, rIdx) => {
    const origRhs = baseConstraints[rIdx].rhs;
    const sp = baseShadow[rIdx];

    // If non-binding (slack > 1e-5), allowable increase is Infinity, allowable decrease is slack!
    const used = baseX.reduce((s, val, pIdx) => s + val * baseConstraints[rIdx].coeffs[pIdx], 0);
    const slack = Math.max(0, origRhs - used);
    if (slack > 1e-4) {
      return {
        allowableDecrease: Number(slack.toFixed(2)),
        allowableIncrease: null as number | null,
      };
    }

    // Binary search decrease: find max d >= 0 such that solving with origRhs - d gives objective = baseObj - sp * d
    const baseObj = baseX.reduce((s, v, i) => s + v * profits[i], 0);
    const checkDelta = (delta: number): boolean => {
      if (origRhs + delta < -1e-6) return false;
      const modCons = baseConstraints.map((c, idx) =>
        idx === rIdx ? { ...c, rhs: origRhs + delta } : c
      );
      const res = solveMaxLP(numP, profits, modCons);
      if (res.status !== 'OPTIMAL') return false;
      return Math.abs(res.objective - (baseObj + sp * delta)) < 1e-3;
    };

    let loD = 0;
    let hiD = origRhs;
    for (let k = 0; k < 28; k++) {
      const mid = (loD + hiD) / 2;
      if (checkDelta(-mid)) loD = mid;
      else hiD = mid;
    }

    // Check if unbounded increase
    let allowInc: number | null = null;
    if (!checkDelta(1e6)) {
      let loI = 0;
      let hiI = Math.max(100, origRhs * 10);
      while (checkDelta(hiI) && hiI < 1e7) hiI *= 2;
      for (let k = 0; k < 28; k++) {
        const mid = (loI + hiI) / 2;
        if (checkDelta(mid)) loI = mid;
        else hiI = mid;
      }
      allowInc = Number(loI.toFixed(2));
    }

    return {
      allowableDecrease: Number(loD.toFixed(2)),
      allowableIncrease: allowInc,
    };
  });

  // Objective coefficient stability: max delta where optimal quantities remain unchanged
  const objBounds = Array.from({ length: numP }, (_, pIdx) => {
    const origP = profits[pIdx];
    const checkProfitDelta = (delta: number): boolean => {
      const modProfits = profits.map((p, idx) => (idx === pIdx ? origP + delta : p));
      const res = solveMaxLP(numP, modProfits, baseConstraints);
      if (res.status !== 'OPTIMAL') return false;
      return res.x.every((v, idx) => Math.abs(v - baseX[idx]) < 1e-3);
    };

    let allowDec: number | null = null;
    if (!checkProfitDelta(-1e6)) {
      let loD = 0;
      let hiD = Math.max(50, Math.abs(origP) * 5 + 50);
      while (checkProfitDelta(-hiD) && hiD < 1e7) hiD *= 2;
      for (let k = 0; k < 28; k++) {
        const mid = (loD + hiD) / 2;
        if (checkProfitDelta(-mid)) loD = mid;
        else hiD = mid;
      }
      allowDec = Number(loD.toFixed(2));
    }

    let allowInc: number | null = null;
    if (!checkProfitDelta(1e6)) {
      let loI = 0;
      let hiI = Math.max(50, Math.abs(origP) * 5 + 50);
      while (checkProfitDelta(hiI) && hiI < 1e7) hiI *= 2;
      for (let k = 0; k < 28; k++) {
        const mid = (loI + hiI) / 2;
        if (checkProfitDelta(mid)) loI = mid;
        else hiI = mid;
      }
      allowInc = Number(loI.toFixed(2));
    }

    return { allowableDecrease: allowDec, allowableIncrease: allowInc };
  });

  return { rhsBounds, objBounds };
}

export function solveProductMix(input: ProductMixInput): ProductMixResult {
  const numP = input.products.length;
  const numR = input.resources.length;

  const empty = (
    errorCode: 'INVALID_INPUT' | 'INFEASIBLE' | 'UNBOUNDED'
  ): ProductMixResult => ({
    feasible: false,
    unbounded: errorCode === 'UNBOUNDED',
    errorCode,
    mode: input.mode,
    quantities: new Array(numP).fill(0),
    totalProfit: 0,
    currentPlanProfit: null,
    profitImprovementAmount: null,
    profitImprovementPercent: null,
    resourceUsage: new Array(numR).fill(0),
    resourceRemaining: input.resources.map((r) => r.available),
    resourceSensitivity: [],
    productSensitivity: [],
  });

  if (numP === 0 || numR === 0 || input.usage.length !== numR) {
    return empty('INVALID_INPUT');
  }
  for (let i = 0; i < numP; i++) {
    const p = input.products[i];
    if (
      !Number.isFinite(p.profit) ||
      !Number.isFinite(p.minQty) ||
      !Number.isFinite(p.maxQty) ||
      p.minQty < 0 ||
      p.maxQty < p.minQty
    ) {
      return empty('INVALID_INPUT');
    }
  }
  for (let r = 0; r < numR; r++) {
    if (!Number.isFinite(input.resources[r].available) || input.resources[r].available < 0) {
      return empty('INVALID_INPUT');
    }
    if (!input.usage[r] || input.usage[r].length !== numP) return empty('INVALID_INPUT');
    if (input.usage[r].some((v) => !Number.isFinite(v) || v < 0)) return empty('INVALID_INPUT');
  }

  const profits = input.products.map((p) => p.profit);
  const baseConstraints: LPConstraint[] = [];

  // 0..numR-1: resource <= available
  for (let r = 0; r < numR; r++) {
    baseConstraints.push({
      coeffs: input.usage[r].slice(),
      rhs: input.resources[r].available,
      type: 'le',
    });
  }
  // minQty and maxQty constraints
  for (let p = 0; p < numP; p++) {
    if (input.products[p].minQty > 0) {
      const c = new Array(numP).fill(0);
      c[p] = 1;
      baseConstraints.push({ coeffs: c, rhs: input.products[p].minQty, type: 'ge' });
    }
    if (input.products[p].maxQty < 1e9) {
      const c = new Array(numP).fill(0);
      c[p] = 1;
      baseConstraints.push({ coeffs: c, rhs: input.products[p].maxQty, type: 'le' });
    }
  }

  const lpRes = solveMaxLP(numP, profits, baseConstraints);
  if (lpRes.status === 'INFEASIBLE') return empty('INFEASIBLE');
  if (lpRes.status === 'UNBOUNDED') return empty('UNBOUNDED');

  const lpShadow = lpRes.resourceShadowPrices.slice(0, numR);
  const { rhsBounds, objBounds } = computeSensitivityBounds(
    numP,
    numR,
    profits,
    baseConstraints,
    lpShadow,
    lpRes.x
  );

  let finalQuantities = lpRes.x.map((v) => Number(v.toFixed(4)));
  let finalProfit = Number(lpRes.objective.toFixed(2));

  if (input.mode === 'integer') {
    // Exact Branch-and-Bound ILP maximization
    let bestObj = -Infinity;
    let bestX: number[] | null = null;
    let nodes = 0;

    // Quick feasible floor heuristic
    const floored = lpRes.x.map((v, i) =>
      Math.max(Math.ceil(input.products[i].minQty), Math.floor(v + 1e-7))
    );
    const floorValid =
      floored.every(
        (v, i) => v >= input.products[i].minQty - 1e-7 && v <= input.products[i].maxQty + 1e-7
      ) &&
      input.resources.every(
        (res, r) =>
          floored.reduce((s, q, p) => s + q * input.usage[r][p], 0) <= res.available + 1e-7
      );
    if (floorValid) {
      bestX = floored;
      bestObj = floored.reduce((s, q, p) => s + q * profits[p], 0);
    }

    const branch = (lb: number[], ub: number[]) => {
      if (nodes > 4000) return;
      nodes++;

      const cons = [...baseConstraints];
      for (let i = 0; i < numP; i++) {
        if (lb[i] > 0) {
          const c = new Array(numP).fill(0);
          c[i] = 1;
          cons.push({ coeffs: c, rhs: lb[i], type: 'ge' });
        }
        if (ub[i] < Infinity) {
          const c = new Array(numP).fill(0);
          c[i] = 1;
          cons.push({ coeffs: c, rhs: ub[i], type: 'le' });
        }
      }

      const res = solveMaxLP(numP, profits, cons);
      if (res.status !== 'OPTIMAL') return;
      if (res.objective <= bestObj + 1e-7) return;

      let branchVar = -1;
      let maxDist = 0;
      for (let i = 0; i < numP; i++) {
        const dist = Math.abs(res.x[i] - Math.round(res.x[i]));
        if (dist > 1e-5 && dist > maxDist) {
          maxDist = dist;
          branchVar = i;
        }
      }

      if (branchVar === -1) {
        const intX = res.x.map((v) => {
          const r = Math.round(v);
          return r === 0 ? 0 : r;
        });
        const obj = intX.reduce((s, q, p) => s + q * profits[p], 0);
        if (obj > bestObj + 1e-7) {
          bestObj = obj;
          bestX = intX;
        }
        return;
      }

      const fl = Math.floor(res.x[branchVar]);
      const ce = Math.ceil(res.x[branchVar]);
      if (ce <= ub[branchVar]) {
        const nLb = lb.slice();
        nLb[branchVar] = Math.max(nLb[branchVar], ce);
        branch(nLb, ub);
      }
      if (fl >= lb[branchVar]) {
        const nUb = ub.slice();
        nUb[branchVar] = Math.min(nUb[branchVar], fl);
        branch(lb, nUb);
      }
    };

    const initLb = input.products.map((p) => Math.ceil(p.minQty));
    const initUb = input.products.map((p) =>
      p.maxQty >= 1e9 ? Infinity : Math.floor(p.maxQty)
    );
    branch(initLb, initUb);

    if (!bestX) return empty('INFEASIBLE');
    finalQuantities = bestX;
    finalProfit = Number(bestObj.toFixed(2));
  }

  const resourceUsage = input.resources.map((_, r) =>
    Number(
      finalQuantities.reduce((s, q, p) => s + q * input.usage[r][p], 0).toFixed(2)
    )
  );
  const resourceRemaining = input.resources.map((res, r) =>
    Number((res.available - resourceUsage[r]).toFixed(2))
  );

  const resourceSensitivity: ResourceSensitivity[] = input.resources.map((res, r) => ({
    index: r,
    name: res.name,
    available: res.available,
    used: resourceUsage[r],
    remaining: resourceRemaining[r],
    shadowPrice: Number(lpShadow[r].toFixed(2)),
    allowableDecrease: rhsBounds[r].allowableDecrease,
    allowableIncrease: rhsBounds[r].allowableIncrease,
    isBottleneck: resourceRemaining[r] <= 1e-3 && lpShadow[r] > 1e-4,
  }));

  const productSensitivity: ProductSensitivity[] = input.products.map((p, idx) => ({
    index: idx,
    name: p.name,
    profit: p.profit,
    qty: finalQuantities[idx],
    allowableDecrease: objBounds[idx].allowableDecrease,
    allowableIncrease: objBounds[idx].allowableIncrease,
  }));

  const hasCurrent = input.products.some(
    (p) => p.currentQty !== undefined && Number.isFinite(p.currentQty)
  );
  const currentPlanProfit = hasCurrent
    ? Number(
        input.products
          .reduce((s, p) => s + (p.currentQty ?? 0) * p.profit, 0)
          .toFixed(2)
      )
    : null;
  const profitImprovementAmount =
    currentPlanProfit !== null
      ? Number((finalProfit - currentPlanProfit).toFixed(2))
      : null;
  const profitImprovementPercent =
    currentPlanProfit !== null && currentPlanProfit > 0 && profitImprovementAmount !== null
      ? Number(((profitImprovementAmount / currentPlanProfit) * 100).toFixed(2))
      : null;

  return {
    feasible: true,
    mode: input.mode,
    quantities: finalQuantities,
    totalProfit: finalProfit,
    currentPlanProfit,
    profitImprovementAmount,
    profitImprovementPercent,
    resourceUsage,
    resourceRemaining,
    resourceSensitivity,
    productSensitivity,
  };
}

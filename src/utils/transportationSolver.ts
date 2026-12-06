export interface TransportationInput {
  sources: { name: string; supply: number }[]; // up to 8
  destinations: { name: string; demand: number }[]; // up to 8
  costs: number[][]; // sources.length x destinations.length
  penaltyCosts: number[]; // length destinations.length (default 1000)
  blockedRoutes?: boolean[][]; // true = route blocked (x_ij = 0)
  manualCost?: number | null;
}

export interface ActiveShipment {
  sourceIndex: number;
  sourceName: string;
  destIndex: number;
  destName: string;
  isShortage: boolean;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

export interface SourceShadowPrice {
  index: number;
  name: string;
  supply: number;
  shipped: number;
  unused: number;
  shadowSavingsPerUnit: number; // positive = each +1 capacity reduces total cost by this amount
}

export interface DestShadowPrice {
  index: number;
  name: string;
  demand: number;
  received: number;
  shortage: number;
  marginalCostPerUnit: number; // cost of satisfying +1 unit of demand
}

export interface TransportationResult {
  feasible: boolean;
  errorCode?: 'INVALID_INPUT' | 'NO_FEASIBLE_SOLUTION';
  shipments: number[][]; // sources.length x destinations.length
  shortageShipments: number[]; // length destinations.length (dummy row)
  shippedPerSource: number[];
  unusedPerSource: number[];
  receivedPerDest: number[];
  totalSupply: number;
  totalDemand: number;
  dummySupply: number;
  totalShortage: number;
  realShippingCost: number;
  penaltyCostTotal: number;
  totalCost: number; // including penalty if any
  activeShipments: ActiveShipment[];
  sourceShadowPrices: SourceShadowPrice[];
  destShadowPrices: DestShadowPrice[];
  savingsAmount: number | null;
  savingsPercent: number | null;
}

export const DEFAULT_TRANSPORT_3X4: TransportationInput = {
  sources: [
    { name: 'مصنع 1', supply: 60 },
    { name: 'مصنع 2', supply: 40 },
    { name: 'مصنع 3', supply: 50 },
  ],
  destinations: [
    { name: 'مستودع 1', demand: 30 },
    { name: 'مستودع 2', demand: 45 },
    { name: 'مستودع 3', demand: 35 },
    { name: 'مستودع 4', demand: 25 },
  ],
  costs: [
    [8, 6, 10, 9],
    [9, 12, 13, 7],
    [14, 9, 16, 5],
  ],
  penaltyCosts: [1000, 1000, 1000, 1000],
  blockedRoutes: [
    [false, false, false, false],
    [false, false, false, false],
    [false, false, false, false],
  ],
  manualCost: 1290,
};

export const DEFAULT_TRANSPORT_3X4_EN: TransportationInput = {
  ...DEFAULT_TRANSPORT_3X4,
  sources: [
    { name: 'Plant 1', supply: 60 },
    { name: 'Plant 2', supply: 40 },
    { name: 'Plant 3', supply: 50 },
  ],
  destinations: [
    { name: 'Warehouse 1', demand: 30 },
    { name: 'Warehouse 2', demand: 45 },
    { name: 'Warehouse 3', demand: 35 },
    { name: 'Warehouse 4', demand: 25 },
  ],
};

const EPS = 1e-7;
const cleanZero = (v: number): number => {
  const r = Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : Number(v.toFixed(4));
  return r === 0 ? 0 : r;
};

/**
 * Solves Transportation LP with Dummy Shortage row using Two-Phase Simplex
 * and extracts exact dual shadow prices from the optimal tableau.
 */
export function solveTransportation(input: TransportationInput): TransportationResult {
  const m = input.sources.length;
  const n = input.destinations.length;

  const emptyResult = (code: 'INVALID_INPUT' | 'NO_FEASIBLE_SOLUTION'): TransportationResult => ({
    feasible: false,
    errorCode: code,
    shipments: Array.from({ length: m }, () => new Array(n).fill(0)),
    shortageShipments: new Array(n).fill(0),
    shippedPerSource: new Array(m).fill(0),
    unusedPerSource: new Array(m).fill(0),
    receivedPerDest: new Array(n).fill(0),
    totalSupply: 0,
    totalDemand: 0,
    dummySupply: 0,
    totalShortage: 0,
    realShippingCost: 0,
    penaltyCostTotal: 0,
    totalCost: 0,
    activeShipments: [],
    sourceShadowPrices: [],
    destShadowPrices: [],
    savingsAmount: null,
    savingsPercent: null,
  });

  if (m === 0 || n === 0 || input.costs.length !== m || input.penaltyCosts.length !== n) {
    return emptyResult('INVALID_INPUT');
  }

  for (let i = 0; i < m; i++) {
    if (!Number.isFinite(input.sources[i].supply) || input.sources[i].supply < 0) {
      return emptyResult('INVALID_INPUT');
    }
    if (!input.costs[i] || input.costs[i].length !== n) return emptyResult('INVALID_INPUT');
    for (let j = 0; j < n; j++) {
      if (!Number.isFinite(input.costs[i][j]) || input.costs[i][j] < 0) {
        return emptyResult('INVALID_INPUT');
      }
    }
  }
  for (let j = 0; j < n; j++) {
    if (
      !Number.isFinite(input.destinations[j].demand) ||
      input.destinations[j].demand < 0 ||
      !Number.isFinite(input.penaltyCosts[j]) ||
      input.penaltyCosts[j] < 0
    ) {
      return emptyResult('INVALID_INPUT');
    }
  }

  const totalSupply = input.sources.reduce((s, src) => s + src.supply, 0);
  const totalDemand = input.destinations.reduce((s, dst) => s + dst.demand, 0);
  const dummySupply = Math.max(0, totalDemand - totalSupply);

  // Decision variables:
  // x_{i,j} for real sources i=0..m-1, j=0..n-1 (idx = i*n + j)
  // y_j for dummy shortage row to dest j=0..n-1 (idx = m*n + j)
  const numRealVars = m * n;
  const numVars = numRealVars + n;

  // Constraints:
  // 0..m-1: sum_j x_{i,j} <= supply_i   (slack s_i, coeff +1)
  // m:      sum_j y_j <= dummySupply     (slack s_dummy, coeff +1)
  // m+1 .. m+n: sum_i x_{i,j} + y_j = demand_j  (equality, artificial a_j)
  // Blocked routes x_{i,j} <= 0: handled by setting a very high cost OR eliminating variable (best: exclude blocked real vars cleanly or cap cost; excluding blocked variables ensures exactness!)
  // Let's map active variables cleanly!
  const varCosts: number[] = [];
  const varMeta: { type: 'real' | 'dummy'; i: number; j: number }[] = [];

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const blocked = input.blockedRoutes?.[i]?.[j] ?? false;
      if (!blocked) {
        varCosts.push(input.costs[i][j]);
        varMeta.push({ type: 'real', i, j });
      }
    }
  }
  for (let j = 0; j < n; j++) {
    varCosts.push(input.penaltyCosts[j]);
    varMeta.push({ type: 'dummy', i: m, j });
  }

  const V = varCosts.length;
  const numSupplyCons = m + 1; // m real + 1 dummy
  const numDemandCons = n;
  const numCons = numSupplyCons + numDemandCons;
  const numSlack = numSupplyCons;
  const numArt = numDemandCons;
  const totalCols = V + numSlack + numArt;

  const tableau: number[][] = Array.from({ length: numCons + 1 }, () =>
    new Array(totalCols + 1).fill(0)
  );
  const basis: number[] = new Array(numCons).fill(-1);

  // Supply constraints (<=)
  for (let i = 0; i < m; i++) {
    varMeta.forEach((meta, vIdx) => {
      if (meta.type === 'real' && meta.i === i) {
        tableau[i][vIdx] = 1;
      }
    });
    tableau[i][V + i] = 1; // slack
    tableau[i][totalCols] = input.sources[i].supply;
    basis[i] = V + i;
  }

  // Dummy supply constraint (<=)
  varMeta.forEach((meta, vIdx) => {
    if (meta.type === 'dummy') {
      tableau[m][vIdx] = 1;
    }
  });
  tableau[m][V + m] = 1;
  tableau[m][totalCols] = dummySupply;
  basis[m] = V + m;

  // Demand equality constraints (=)
  for (let j = 0; j < n; j++) {
    const rowIdx = m + 1 + j;
    varMeta.forEach((meta, vIdx) => {
      if (meta.j === j) {
        tableau[rowIdx][vIdx] = 1;
      }
    });
    const artCol = V + numSlack + j;
    tableau[rowIdx][artCol] = 1;
    tableau[rowIdx][totalCols] = input.destinations[j].demand;
    basis[rowIdx] = artCol;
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
    for (let iter = 0; iter < 1500; iter++) {
      // Most negative reduced cost (Dantzig rule, fallback Bland's after 500)
      let enterCol = -1;
      let mostNeg = -EPS;
      for (let j = 0; j < activeCols; j++) {
        if (tableau[numCons][j] < mostNeg) {
          mostNeg = tableau[numCons][j];
          enterCol = j;
          if (iter > 500) break;
        }
      }
      if (enterCol === -1) return true;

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
      if (leaveRow === -1) return false;
      pivot(leaveRow, enterCol);
    }
    return false;
  };

  // Phase 1
  for (let col = V + numSlack; col < totalCols; col++) {
    tableau[numCons][col] = 1;
  }
  for (let i = 0; i < numCons; i++) {
    if (basis[i] >= V + numSlack) {
      for (let j = 0; j <= totalCols; j++) {
        tableau[numCons][j] -= tableau[i][j];
      }
    }
  }
  runSimplex(totalCols);

  if (-tableau[numCons][totalCols] > 1e-4) {
    return emptyResult('NO_FEASIBLE_SOLUTION');
  }

  // Eliminate artificial variables if any remain in basis at 0
  for (let i = 0; i < numCons; i++) {
    if (basis[i] >= V + numSlack) {
      let rep = -1;
      for (let j = 0; j < V + numSlack; j++) {
        if (Math.abs(tableau[i][j]) > EPS) {
          rep = j;
          break;
        }
      }
      if (rep !== -1) pivot(i, rep);
    }
  }

  // Phase 2: preserve artificial columns in tableau[numCons] with cost 0? Better: compute exact duals via c_B B^{-1}!
  // Notice: starting from Phase 1 identity in artificial cols (V+numSlack..totalCols-1),
  // in Phase 2, if we set original c_j for real vars and 0 for slacks, wait: to keep B^{-1} in artificial columns,
  // simply keep artificial columns untouched at cost 0 during row reduction (only pivot cols 0..V+numSlack-1)!
  // Let's check: because every equality row j started with e_j in artificial col (V+numSlack+j),
  // after Phase 2 row ops on ALL columns 0..totalCols, the entries in tableau[numCons][V+numSlack+j] equal -(c_B B^{-1})_j = -pi_j!
  tableau[numCons].fill(0);
  for (let j = 0; j < V; j++) {
    tableau[numCons][j] = varCosts[j];
  }
  for (let i = 0; i < numCons; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < V + numSlack) {
      const cB = tableau[numCons][bCol];
      if (Math.abs(cB) > 1e-12) {
        for (let j = 0; j <= totalCols; j++) {
          tableau[numCons][j] -= cB * tableau[i][j];
        }
        tableau[numCons][bCol] = 0;
      }
    }
  }

  const ok = runSimplex(V + numSlack);
  if (!ok) {
    return emptyResult('NO_FEASIBLE_SOLUTION');
  }

  // Extract solution
  const varValues = new Array(V).fill(0);
  for (let i = 0; i < numCons; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < V) {
      varValues[bCol] = Math.max(0, tableau[i][totalCols]);
    }
  }

  const shipments = Array.from({ length: m }, () => new Array(n).fill(0));
  const shortageShipments = new Array(n).fill(0);

  varMeta.forEach((meta, vIdx) => {
    const val = cleanZero(varValues[vIdx]);
    if (meta.type === 'real') {
      shipments[meta.i][meta.j] = val;
    } else {
      shortageShipments[meta.j] = val;
    }
  });

  const shippedPerSource = shipments.map((row) => cleanZero(row.reduce((a, b) => a + b, 0)));
  const unusedPerSource = shippedPerSource.map((s, i) =>
    cleanZero(input.sources[i].supply - s)
  );
  const receivedPerDest = Array.from({ length: n }, (_, j) =>
    cleanZero(shipments.reduce((sum, row) => sum + row[j], 0) + shortageShipments[j])
  );

  let realShippingCost = 0;
  let penaltyCostTotal = 0;
  const activeShipments: ActiveShipment[] = [];

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const q = shipments[i][j];
      if (q > 1e-6) {
        const lineCost = cleanZero(q * input.costs[i][j]);
        realShippingCost += lineCost;
        activeShipments.push({
          sourceIndex: i,
          sourceName: input.sources[i].name,
          destIndex: j,
          destName: input.destinations[j].name,
          isShortage: false,
          quantity: q,
          unitCost: input.costs[i][j],
          totalCost: lineCost,
        });
      }
    }
  }

  for (let j = 0; j < n; j++) {
    const q = shortageShipments[j];
    if (q > 1e-6) {
      const lineCost = cleanZero(q * input.penaltyCosts[j]);
      penaltyCostTotal += lineCost;
      activeShipments.push({
        sourceIndex: m,
        sourceName: 'SHORTAGE_DUMMY',
        destIndex: j,
        destName: input.destinations[j].name,
        isShortage: true,
        quantity: q,
        unitCost: input.penaltyCosts[j],
        totalCost: lineCost,
      });
    }
  }

  const totalShortage = cleanZero(shortageShipments.reduce((a, b) => a + b, 0));
  const totalCost = cleanZero(realShippingCost + penaltyCostTotal);

  // Extract Dual Shadow Prices:
  // For supply constraint i (<=): reduced cost of slack s_i is c_j - c_B B^{-1} e_i = 0 - y_i = -y_i >= 0.
  // Increasing supply_i by 1 decreases optimal cost by (tableau[numCons][V + i])!
  const sourceShadowPrices: SourceShadowPrice[] = input.sources.map((src, i) => ({
    index: i,
    name: src.name,
    supply: src.supply,
    shipped: shippedPerSource[i],
    unused: unusedPerSource[i],
    shadowSavingsPerUnit: cleanZero(Math.max(0, tableau[numCons][V + i])),
  }));

  // For demand constraint j (=): artificial col (V + numSlack + j) had c_a = 0 in Phase 2,
  // so reduced cost is 0 - (c_B B^{-1})_demand_j = -pi_j => marginal cost per +1 unit of demand is -tableau[numCons][V + numSlack + j]!
  const destShadowPrices: DestShadowPrice[] = input.destinations.map((dst, j) => ({
    index: j,
    name: dst.name,
    demand: dst.demand,
    received: receivedPerDest[j],
    shortage: shortageShipments[j],
    marginalCostPerUnit: cleanZero(-tableau[numCons][V + numSlack + j]),
  }));

  const manualCost =
    input.manualCost !== undefined &&
    input.manualCost !== null &&
    Number.isFinite(input.manualCost) &&
    input.manualCost > 0
      ? input.manualCost
      : null;

  const savingsAmount = manualCost !== null ? cleanZero(manualCost - totalCost) : null;
  const savingsPercent =
    manualCost !== null && savingsAmount !== null
      ? cleanZero((savingsAmount / manualCost) * 100)
      : null;

  void numRealVars;

  return {
    feasible: true,
    shipments,
    shortageShipments,
    shippedPerSource,
    unusedPerSource,
    receivedPerDest,
    totalSupply: cleanZero(totalSupply),
    totalDemand: cleanZero(totalDemand),
    dummySupply: cleanZero(dummySupply),
    totalShortage,
    realShippingCost: cleanZero(realShippingCost),
    penaltyCostTotal: cleanZero(penaltyCostTotal),
    totalCost,
    activeShipments,
    sourceShadowPrices,
    destShadowPrices,
    savingsAmount,
    savingsPercent,
  };
}

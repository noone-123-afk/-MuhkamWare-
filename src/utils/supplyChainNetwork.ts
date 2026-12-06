import { solveTransportation } from './transportationSolver';

export type DistanceMetric = 'euclidean' | 'manhattan';

export interface DistributionHub {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  x: number; // 0..100 grid coordinate
  y: number; // 0..100 grid coordinate
  fixedCost: number; // Annual fixed operating cost ($)
  capacity: number; // Annual max throughput (units)
  open: boolean;
}

export interface CustomerDemandNode {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  x: number; // 0..100 grid coordinate
  y: number; // 0..100 grid coordinate
  demand: number; // Annual demand (units)
}

export interface NetworkFlowEdge {
  hubId: string;
  hubCode: string;
  hubNameAr: string;
  hubNameEn: string;
  customerId: string;
  customerCode: string;
  customerNameAr: string;
  customerNameEn: string;
  distanceKm: number;
  units: number;
  freightCost: number;
  shareOfCustomer: number;
}

export interface HubUsageSummary {
  hub: DistributionHub;
  allocatedUnits: number;
  utilizationPct: number;
  freightCost: number;
  servedCustomers: number;
}

export interface NetworkOptimizationResult {
  feasible: boolean;
  openHubCount: number;
  totalDemand: number;
  totalOpenCapacity: number;
  totalServedUnits: number;
  totalShortageUnits: number;
  serviceCoveragePct: number;
  fixedFacilityCost: number;
  totalFreightCost: number;
  totalNetworkCost: number; // Fixed + Freight (excluding dummy penalty)
  avgWeightedDistanceKm: number;
  networkUtilizationPct: number;
  flows: NetworkFlowEdge[];
  hubSummaries: HubUsageSummary[];
  unmetByCustomerId: Record<string, number>;
}

export interface OptimalSubsetRecommendation {
  openHubIds: string[];
  result: NetworkOptimizationResult;
}

export type NetworkPresetId = 'regional' | 'centralized' | 'port-constrained';

export interface NetworkScenarioPreset {
  id: NetworkPresetId;
  labelAr: string;
  labelEn: string;
  kmScale: number;
  freightRatePerUnitKm: number;
  metric: DistanceMetric;
  hubs: DistributionHub[];
  customers: CustomerDemandNode[];
}

export const NETWORK_PRESETS: Record<NetworkPresetId, NetworkScenarioPreset> = {
  regional: {
    id: 'regional',
    labelAr: 'شبكة إقليمية متوازنة (4 مراكز توزيع · 8 مناطق)',
    labelEn: 'Balanced Regional Network (4 Hubs · 8 Zones)',
    kmScale: 4.5,
    freightRatePerUnitKm: 0.14,
    metric: 'euclidean',
    hubs: [
      {
        id: 'hub-central',
        code: 'DC-C',
        nameAr: 'مركز التوزيع المركزي',
        nameEn: 'Central Hub DC',
        x: 48,
        y: 50,
        fixedCost: 145000,
        capacity: 11500,
        open: true,
      },
      {
        id: 'hub-north',
        code: 'DC-N',
        nameAr: 'مستودع المنطقة الشمالية',
        nameEn: 'North Gateway Depot',
        x: 34,
        y: 20,
        fixedCost: 112000,
        capacity: 7500,
        open: true,
      },
      {
        id: 'hub-east',
        code: 'DC-E',
        nameAr: 'مركز الميناء الشرقي',
        nameEn: 'East Port Logistics DC',
        x: 78,
        y: 44,
        fixedCost: 128000,
        capacity: 9000,
        open: true,
      },
      {
        id: 'hub-south',
        code: 'DC-S',
        nameAr: 'محطة التوزيع الجنوبية',
        nameEn: 'South Regional Depot',
        x: 56,
        y: 80,
        fixedCost: 105000,
        capacity: 6800,
        open: false,
      },
    ],
    customers: [
      { id: 'c1', code: 'Z1', nameAr: 'الحي الصناعي الشمالي', nameEn: 'North Industrial Zone', x: 22, y: 16, demand: 2400 },
      { id: 'c2', code: 'Z2', nameAr: 'تجمع التجزئة الشمالي', nameEn: 'North Retail Cluster', x: 46, y: 24, demand: 2100 },
      { id: 'c3', code: 'Z3', nameAr: 'المركز الحضري الرئيسي', nameEn: 'Metro Core Market', x: 44, y: 52, demand: 3600 },
      { id: 'c4', code: 'Z4', nameAr: 'المنطقة الحرة الشرقية', nameEn: 'East Free Zone', x: 85, y: 30, demand: 2600 },
      { id: 'c5', code: 'Z5', nameAr: 'المجمع اللوجستي الساحلي', nameEn: 'Coastal Corridor', x: 82, y: 62, demand: 2200 },
      { id: 'c6', code: 'Z6', nameAr: 'القطاع الغربي', nameEn: 'West Commercial District', x: 18, y: 56, demand: 2300 },
      { id: 'c7', code: 'Z7', nameAr: 'المدينة الصناعية الجنوبية', nameEn: 'South Plant Zone', x: 52, y: 84, demand: 2700 },
      { id: 'c8', code: 'Z8', nameAr: 'منطقة الامتداد الجنوبي الغربي', nameEn: 'Southwest Expansion', x: 26, y: 78, demand: 1900 },
    ],
  },
  centralized: {
    id: 'centralized',
    labelAr: 'مقارنة الدمج المركزي مقابل اللامركزي (5 مراكز · 10 مناطق)',
    labelEn: 'Hub Consolidation Study (5 Hubs · 10 Zones)',
    kmScale: 5.0,
    freightRatePerUnitKm: 0.16,
    metric: 'manhattan',
    hubs: [
      {
        id: 'hub-mega',
        code: 'MEGA',
        nameAr: 'المستودع الوطني المؤتمت',
        nameEn: 'Automated National Mega-DC',
        x: 50,
        y: 48,
        fixedCost: 265000,
        capacity: 22000,
        open: true,
      },
      {
        id: 'hub-nw',
        code: 'DC-NW',
        nameAr: 'مركز الشمال الغربي',
        nameEn: 'Northwest Depot',
        x: 24,
        y: 25,
        fixedCost: 98000,
        capacity: 7200,
        open: false,
      },
      {
        id: 'hub-ne',
        code: 'DC-NE',
        nameAr: 'مركز الشمال الشرقي',
        nameEn: 'Northeast Depot',
        x: 75,
        y: 24,
        fixedCost: 102000,
        capacity: 7500,
        open: false,
      },
      {
        id: 'hub-sw',
        code: 'DC-SW',
        nameAr: 'مركز الجنوب الغربي',
        nameEn: 'Southwest Depot',
        x: 25,
        y: 74,
        fixedCost: 95000,
        capacity: 7000,
        open: false,
      },
      {
        id: 'hub-se',
        code: 'DC-SE',
        nameAr: 'مركز الجنوب الشرقي',
        nameEn: 'Southeast Depot',
        x: 76,
        y: 75,
        fixedCost: 99000,
        capacity: 7400,
        open: false,
      },
    ],
    customers: [
      { id: 'cz1', code: 'M1', nameAr: 'منطقة أ1', nameEn: 'North-West Metro', x: 16, y: 18, demand: 2500 },
      { id: 'cz2', code: 'M2', nameAr: 'منطقة أ2', nameEn: 'North Belt', x: 40, y: 16, demand: 2100 },
      { id: 'cz3', code: 'M3', nameAr: 'منطقة أ3', nameEn: 'North-East Hub', x: 82, y: 18, demand: 2700 },
      { id: 'cz4', code: 'M4', nameAr: 'منطقة ب1', nameEn: 'West Corridor', x: 18, y: 48, demand: 2200 },
      { id: 'cz5', code: 'M5', nameAr: 'منطقة ب2', nameEn: 'Central Core', x: 52, y: 46, demand: 3800 },
      { id: 'cz6', code: 'M6', nameAr: 'منطقة ب3', nameEn: 'East Port Zone', x: 86, y: 49, demand: 2600 },
      { id: 'cz7', code: 'M7', nameAr: 'منطقة ج1', nameEn: 'South-West Plant', x: 20, y: 82, demand: 2400 },
      { id: 'cz8', code: 'M8', nameAr: 'منطقة ج2', nameEn: 'South Valley', x: 49, y: 80, demand: 2000 },
      { id: 'cz9', code: 'M9', nameAr: 'منطقة ج3', nameEn: 'South-East Export', x: 82, y: 82, demand: 2900 },
      { id: 'cz10', code: 'M10', nameAr: 'منطقة د1', nameEn: 'Mid-East Park', x: 67, y: 58, demand: 1800 },
    ],
  },
  'port-constrained': {
    id: 'port-constrained',
    labelAr: 'سيناريو ذروة الطلب وتقييد سعة الميناء',
    labelEn: 'Peak Surge & Port Capacity Bottleneck',
    kmScale: 4.5,
    freightRatePerUnitKm: 0.18,
    metric: 'euclidean',
    hubs: [
      {
        id: 'hub-port',
        code: 'PORT',
        nameAr: 'محطة الميناء البحري',
        nameEn: 'Sea Port Terminal',
        x: 84,
        y: 50,
        fixedCost: 135000,
        capacity: 6500,
        open: true,
      },
      {
        id: 'hub-inland',
        code: 'INL',
        nameAr: 'الميناء الجاف الداخلي',
        nameEn: 'Inland Cross-Dock Hub',
        x: 52,
        y: 48,
        fixedCost: 118000,
        capacity: 9500,
        open: true,
      },
      {
        id: 'hub-west',
        code: 'WEST',
        nameAr: 'مركز التوزيع الغربي',
        nameEn: 'West Satellite DC',
        x: 22,
        y: 50,
        fixedCost: 92000,
        capacity: 6800,
        open: true,
      },
      {
        id: 'hub-north-sp',
        code: 'NRTH',
        nameAr: 'مستودع الطوارئ الشمالي',
        nameEn: 'North Overflow Depot',
        x: 48,
        y: 18,
        fixedCost: 88000,
        capacity: 6000,
        open: false,
      },
    ],
    customers: [
      { id: 'p1', code: 'P1', nameAr: 'سوق الميناء', nameEn: 'Port Metro', x: 88, y: 34, demand: 3200 },
      { id: 'p2', code: 'P2', nameAr: 'المنطقة الصناعية ب', nameEn: 'Industrial Park B', x: 74, y: 74, demand: 2900 },
      { id: 'p3', code: 'P3', nameAr: 'وسط المدينة', nameEn: 'Downtown Hub', x: 54, y: 52, demand: 4100 },
      { id: 'p4', code: 'P4', nameAr: 'التجمع الشمالي', nameEn: 'North Market', x: 46, y: 20, demand: 3400 },
      { id: 'p5', code: 'P5', nameAr: 'المنطقة الغربية', nameEn: 'West Retail Zone', x: 16, y: 42, demand: 2800 },
      { id: 'p6', code: 'P6', nameAr: 'الواحة الجنوبية الغربية', nameEn: 'Southwest Zone', x: 24, y: 78, demand: 2500 },
      { id: 'p7', code: 'P7', nameAr: 'المدينة التقنية', nameEn: 'Tech Corridor', x: 35, y: 30, demand: 2400 },
    ],
  },
};

export function computeDistanceKm(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  metric: DistanceMetric,
  kmScale: number
): number {
  const dx = Math.abs(ax - bx);
  const dy = Math.abs(ay - by);
  const raw = metric === 'euclidean' ? Math.hypot(dx, dy) : dx + dy;
  return Math.max(4, Math.round(raw * kmScale));
}

export function solveDistributionNetwork(
  hubs: DistributionHub[],
  customers: CustomerDemandNode[],
  metric: DistanceMetric,
  kmScale: number,
  freightRatePerUnitKm: number
): NetworkOptimizationResult {
  const openHubs = hubs.filter((h) => h.open && h.capacity > 0);
  const activeCustomers = customers.filter((c) => c.demand > 0);
  const totalDemand = activeCustomers.reduce((s, c) => s + c.demand, 0);
  const totalOpenCapacity = openHubs.reduce((s, h) => s + h.capacity, 0);
  const fixedFacilityCost = openHubs.reduce((s, h) => s + h.fixedCost, 0);

  if (openHubs.length === 0 || activeCustomers.length === 0) {
    const unmetByCustomerId: Record<string, number> = {};
    for (const c of customers) {
      unmetByCustomerId[c.id] = c.demand;
    }
    return {
      feasible: false,
      openHubCount: openHubs.length,
      totalDemand,
      totalOpenCapacity,
      totalServedUnits: 0,
      totalShortageUnits: totalDemand,
      serviceCoveragePct: 0,
      fixedFacilityCost,
      totalFreightCost: 0,
      totalNetworkCost: fixedFacilityCost,
      avgWeightedDistanceKm: 0,
      networkUtilizationPct: 0,
      flows: [],
      hubSummaries: hubs.map((hub) => ({
        hub,
        allocatedUnits: 0,
        utilizationPct: 0,
        freightCost: 0,
        servedCustomers: 0,
      })),
      unmetByCustomerId,
    };
  }

  const distMatrix: number[][] = openHubs.map((h) =>
    activeCustomers.map((c) => computeDistanceKm(h.x, h.y, c.x, c.y, metric, kmScale))
  );

  const costsMatrix: number[][] = distMatrix.map((row) =>
    row.map((d) => Number((d * freightRatePerUnitKm).toFixed(4)))
  );

  const lpRes = solveTransportation({
    sources: openHubs.map((h) => ({ name: h.code, supply: h.capacity })),
    destinations: activeCustomers.map((c) => ({ name: c.code, demand: c.demand })),
    costs: costsMatrix,
    penaltyCosts: activeCustomers.map(() => 1_000_000),
  });

  const flows: NetworkFlowEdge[] = [];
  const hubAllocated: Record<string, number> = {};
  const hubFreight: Record<string, number> = {};
  const hubCustCount: Record<string, number> = {};
  const unmetByCustomerId: Record<string, number> = {};

  for (const h of hubs) {
    hubAllocated[h.id] = 0;
    hubFreight[h.id] = 0;
    hubCustCount[h.id] = 0;
  }

  let totalWeightedDist = 0;
  let totalServedUnits = 0;

  if (lpRes.feasible) {
    openHubs.forEach((hub, i) => {
      activeCustomers.forEach((cust, j) => {
        const units = Math.round(lpRes.shipments[i]?.[j] ?? 0);
        if (units <= 0) return;
        const distanceKm = distMatrix[i][j];
        const freightCost = units * distanceKm * freightRatePerUnitKm;
        totalServedUnits += units;
        totalWeightedDist += units * distanceKm;
        hubAllocated[hub.id] += units;
        hubFreight[hub.id] += freightCost;
        hubCustCount[hub.id] += 1;
        flows.push({
          hubId: hub.id,
          hubCode: hub.code,
          hubNameAr: hub.nameAr,
          hubNameEn: hub.nameEn,
          customerId: cust.id,
          customerCode: cust.code,
          customerNameAr: cust.nameAr,
          customerNameEn: cust.nameEn,
          distanceKm,
          units,
          freightCost,
          shareOfCustomer: cust.demand > 0 ? (units / cust.demand) * 100 : 0,
        });
      });
    });

    activeCustomers.forEach((cust, j) => {
      const shortage = Math.max(0, Math.round(lpRes.shortageShipments[j] ?? 0));
      unmetByCustomerId[cust.id] = shortage;
    });
  } else {
    activeCustomers.forEach((c) => {
      unmetByCustomerId[c.id] = c.demand;
    });
  }

  const totalFreightCost = flows.reduce((s, f) => s + f.freightCost, 0);
  const totalNetworkCost = fixedFacilityCost + totalFreightCost;
  const totalShortageUnits = Math.max(0, totalDemand - totalServedUnits);
  const serviceCoveragePct =
    totalDemand > 0 ? Math.min(100, (totalServedUnits / totalDemand) * 100) : 100;
  const avgWeightedDistanceKm =
    totalServedUnits > 0 ? totalWeightedDist / totalServedUnits : 0;
  const networkUtilizationPct =
    totalOpenCapacity > 0 ? (totalServedUnits / totalOpenCapacity) * 100 : 0;

  const hubSummaries: HubUsageSummary[] = hubs.map((hub) => {
    const allocatedUnits = hubAllocated[hub.id] ?? 0;
    return {
      hub,
      allocatedUnits,
      utilizationPct:
        hub.open && hub.capacity > 0 ? (allocatedUnits / hub.capacity) * 100 : 0,
      freightCost: hubFreight[hub.id] ?? 0,
      servedCustomers: hubCustCount[hub.id] ?? 0,
    };
  });

  return {
    feasible: lpRes.feasible && totalShortageUnits === 0,
    openHubCount: openHubs.length,
    totalDemand,
    totalOpenCapacity,
    totalServedUnits,
    totalShortageUnits,
    serviceCoveragePct,
    fixedFacilityCost,
    totalFreightCost,
    totalNetworkCost,
    avgWeightedDistanceKm,
    networkUtilizationPct,
    flows: flows.sort((a, b) => b.units - a.units),
    hubSummaries,
    unmetByCustomerId,
  };
}

/**
 * Evaluates all 2^K - 1 non-empty hub subsets (for K <= 7) to identify
 * the exact minimum-total-cost (Fixed + Freight) distribution network design
 * that satisfies 100% of customer demand.
 */
export function findOptimalHubSubset(
  hubs: DistributionHub[],
  customers: CustomerDemandNode[],
  metric: DistanceMetric,
  kmScale: number,
  freightRatePerUnitKm: number
): OptimalSubsetRecommendation | null {
  const nHubs = hubs.length;
  if (nHubs === 0 || nHubs > 7) return null;

  const totalDemand = customers.reduce((s, c) => s + c.demand, 0);
  let bestFullService: OptimalSubsetRecommendation | null = null;
  let bestFallback: OptimalSubsetRecommendation | null = null;

  const totalMasks = 1 << nHubs;
  for (let mask = 1; mask < totalMasks; mask++) {
    const candidateHubs = hubs.map((h, idx) => ({
      ...h,
      open: (mask & (1 << idx)) !== 0,
    }));
    const capSum = candidateHubs
      .filter((h) => h.open)
      .reduce((s, h) => s + h.capacity, 0);

    // Quick prune if we already have a full-service solution and this subset lacks capacity
    if (bestFullService && capSum < totalDemand) continue;

    const res = solveDistributionNetwork(
      candidateHubs,
      customers,
      metric,
      kmScale,
      freightRatePerUnitKm
    );

    const openIds = candidateHubs.filter((h) => h.open).map((h) => h.id);
    if (res.feasible && res.totalShortageUnits === 0) {
      if (
        !bestFullService ||
        res.totalNetworkCost < bestFullService.result.totalNetworkCost
      ) {
        bestFullService = { openHubIds: openIds, result: res };
      }
    } else if (
      !bestFallback ||
      res.totalServedUnits > bestFallback.result.totalServedUnits ||
      (res.totalServedUnits === bestFallback.result.totalServedUnits &&
        res.totalNetworkCost < bestFallback.result.totalNetworkCost)
    ) {
      bestFallback = { openHubIds: openIds, result: res };
    }
  }

  return bestFullService ?? bestFallback;
}

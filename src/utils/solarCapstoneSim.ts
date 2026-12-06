export type CapstoneScenarioId = 'summer' | 'winter' | 'outage';

export interface SolarCapstoneInputs {
  pvKw: number;
  bessKwh: number;
  scenario: CapstoneScenarioId;
  tariffMultiplier: number;
  discountRatePct: number;
}

export interface HourlyDispatchPoint {
  hour: number;
  label: string;
  tou: 'Off-Peak' | 'Shoulder' | 'Peak';
  loadKw: number;
  forecastLoadKw: number;
  pvKw: number;
  gridAvailable: boolean;
  chargeKw: number;
  dischargeKw: number;
  gridImportKw: number;
  curtailmentKw: number;
  unmetKw: number;
  socPct: number;
}

export interface ScenarioBenchmark {
  id: string;
  labelAr: string;
  labelEn: string;
  annualCost: number;
  npv: number;
  savingsPct: number;
}

export interface TornadoItem {
  factorAr: string;
  factorEn: string;
  lowNpv: number;
  highNpv: number;
  baseNpv: number;
  spread: number;
}

export interface MonteCarloBucket {
  minNpv: number;
  maxNpv: number;
  midNpv: number;
  count: number;
  cdfPct: number;
}

export interface SolarCapstoneResult {
  hourly: HourlyDispatchPoint[];
  // Economic KPIs
  npv: number;
  irrPct: number;
  paybackYrs: number;
  euac: number;
  billSavingsPct: number;
  baselineAnnualBill: number;
  optimizedAnnualBill: number;
  capex: number;
  // Energy & Operational KPIs
  selfSufficiencyPct: number;
  selfConsumptionPct: number;
  curtailmentKwhDay: number;
  unmetKwhDay: number;
  // Forecast KPIs
  maeKw: number;
  rmseKw: number;
  mapePct: number;
  // Reliability KPIs
  availabilityPct: number;
  mtbfHrs: number;
  eensKwhYr: number;
  // Chart datasets
  scenarios: ScenarioBenchmark[];
  tornado: TornadoItem[];
  mcBuckets: MonteCarloBucket[];
  mcP10: number;
  mcP50: number;
  mcP90: number;
  mcProbPositive: number;
  reliabilityCurve: Array<{ hours: number; rSystemPct: number; rPvPct: number; rInverterPct: number }>;
}

// Hourly normalized profiles (24 hours)
const BASE_LOAD_SHAPE = [
  0.42, 0.38, 0.36, 0.35, 0.37, 0.44, 0.56, 0.72, 0.85, 0.92, 0.96, 0.98,
  0.95, 0.91, 0.89, 0.93, 0.97, 1.0, 0.96, 0.88, 0.78, 0.66, 0.55, 0.47,
];

const BASE_PV_SHAPE = [
  0, 0, 0, 0, 0, 0.02, 0.12, 0.32, 0.56, 0.76, 0.9, 0.98,
  1.0, 0.95, 0.84, 0.66, 0.42, 0.18, 0.03, 0, 0, 0, 0, 0,
];

const FORECAST_ERROR_SHAPE = [
  0.02, -0.015, 0.01, -0.02, 0.018, -0.025, 0.03, -0.022, 0.028, -0.018, 0.02, 0.032,
  -0.026, 0.019, -0.029, 0.025, -0.035, 0.031, -0.024, 0.022, -0.018, 0.015, -0.012, 0.014,
];

function computeIrrApprox(capex: number, annualNetSavings: number, years: number): number {
  if (capex <= 0 || annualNetSavings <= 0) return 0;
  let low = -0.2;
  let high = 0.8;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    let npv = -capex;
    for (let y = 1; y <= years; y++) {
      npv += annualNetSavings / Math.pow(1 + mid, y);
    }
    if (npv > 0) low = mid;
    else high = mid;
  }
  return ((low + high) / 2) * 100;
}

function evaluateCoreEconomics(
  pvKw: number,
  bessKwh: number,
  scenario: CapstoneScenarioId,
  tariffMultiplier: number,
  discountRatePct: number,
  capexMultiplier = 1,
  loadMultiplier = 1,
  efficiencyMultiplier = 1
) {
  const peakLoadKw = (scenario === 'winter' ? 78 : 95) * loadMultiplier;
  const pvScale = (scenario === 'winter' ? 0.74 : 0.94) * efficiencyMultiplier;
  const rte = Math.min(0.96, 0.88 * efficiencyMultiplier);
  const chargeEff = Math.sqrt(rte);
  const dischargeEff = Math.sqrt(rte);

  const socMin = bessKwh * 0.15;
  const socMax = bessKwh * 0.95;
  const maxPower = Math.max(5, bessKwh * 0.5);

  let soc = bessKwh * 0.35;
  let totalLoad = 0;
  let totalPv = 0;
  let totalGridImport = 0;
  let totalCurtailment = 0;
  let totalUnmet = 0;
  let baselineCostDay = 0;
  let optimizedCostDay = 0;

  let maeSum = 0;
  let rmseSum = 0;
  let mapeSum = 0;

  const hourly: HourlyDispatchPoint[] = [];

  for (let h = 0; h < 24; h++) {
    const loadKw = BASE_LOAD_SHAPE[h] * peakLoadKw;
    const forecastLoadKw = Math.max(5, loadKw * (1 + FORECAST_ERROR_SHAPE[h]));
    const pvOut = BASE_PV_SHAPE[h] * pvKw * pvScale;

    const tou: HourlyDispatchPoint['tou'] =
      h >= 16 && h <= 21 ? 'Peak' : h >= 8 && h < 16 ? 'Shoulder' : 'Off-Peak';

    // Tiered + TOU marginal electricity price ($/kWh)
    const baseRate = tou === 'Peak' ? 0.24 : tou === 'Shoulder' ? 0.15 : 0.09;
    const tierAdder = loadKw > 75 ? 0.04 : 0;
    const unitTariff = (baseRate + tierAdder) * tariffMultiplier;

    // Outage window in stress test: 17:00 - 20:00
    const gridAvailable = !(scenario === 'outage' && h >= 17 && h <= 19);

    let chargeKw = 0;
    let dischargeKw = 0;
    let gridImportKw = 0;
    let curtailmentKw = 0;
    let unmetKw = 0;

    const netAfterPv = loadKw - pvOut;

    if (netAfterPv <= 0) {
      // Excess PV: charge battery first, curtail remainder
      const excess = -netAfterPv;
      const headroom = Math.max(0, (socMax - soc) / chargeEff);
      const desiredCharge = Math.min(excess, maxPower, headroom);
      chargeKw = desiredCharge;
      soc += desiredCharge * chargeEff;
      curtailmentKw = Math.max(0, excess - desiredCharge);
    } else {
      // Deficit: discharge battery during Peak / Outage / Shoulder if available
      const shouldDischarge = !gridAvailable || tou === 'Peak' || (tou === 'Shoulder' && soc > bessKwh * 0.45);
      if (shouldDischarge && bessKwh > 0) {
        const availableEnergy = Math.max(0, (soc - socMin) * dischargeEff);
        dischargeKw = Math.min(netAfterPv, maxPower, availableEnergy);
        soc -= dischargeKw / dischargeEff;
      }

      const residual = Math.max(0, netAfterPv - dischargeKw);
      if (gridAvailable) {
        gridImportKw = residual;
        // Opportunistic off-peak grid top-up ahead of peak if outage scenario or low SoC
        if (tou === 'Off-Peak' && h >= 2 && h <= 5 && soc < bessKwh * 0.55) {
          const topUpHeadroom = Math.max(0, (bessKwh * 0.65 - soc) / chargeEff);
          const gridTopUp = Math.min(maxPower * 0.5, topUpHeadroom);
          chargeKw += gridTopUp;
          gridImportKw += gridTopUp;
          soc += gridTopUp * chargeEff;
        }
      } else {
        unmetKw = residual;
      }
    }

    totalLoad += loadKw;
    totalPv += pvOut;
    totalGridImport += gridImportKw;
    totalCurtailment += curtailmentKw;
    totalUnmet += unmetKw;

    baselineCostDay += (gridAvailable ? loadKw : 0) * unitTariff;
    optimizedCostDay += gridImportKw * unitTariff - curtailmentKw * 0.02;

    const err = Math.abs(loadKw - forecastLoadKw);
    maeSum += err;
    rmseSum += err * err;
    mapeSum += err / Math.max(1, loadKw);

    hourly.push({
      hour: h,
      label: `${String(h).padStart(2, '0')}:00`,
      tou,
      loadKw: Number(loadKw.toFixed(1)),
      forecastLoadKw: Number(forecastLoadKw.toFixed(1)),
      pvKw: Number(pvOut.toFixed(1)),
      gridAvailable,
      chargeKw: Number(chargeKw.toFixed(1)),
      dischargeKw: Number(dischargeKw.toFixed(1)),
      gridImportKw: Number(gridImportKw.toFixed(1)),
      curtailmentKw: Number(curtailmentKw.toFixed(1)),
      unmetKw: Number(unmetKw.toFixed(1)),
      socPct: bessKwh > 0 ? Number(((soc / bessKwh) * 100).toFixed(1)) : 0,
    });
  }

  const baselineAnnualBill = baselineCostDay * 365;
  const optimizedAnnualBill = Math.max(0, optimizedCostDay * 365);
  const annualBillSavings = Math.max(0, baselineAnnualBill - optimizedAnnualBill);

  const capex = (pvKw * 920 + bessKwh * 340) * capexMultiplier;
  const annualOpex = capex * 0.018;
  const annualNetCashFlow = annualBillSavings - annualOpex;
  const years = 15;
  const r = Math.max(0.01, discountRatePct / 100);

  let npv = -capex;
  let pvFactorSum = 0;
  for (let y = 1; y <= years; y++) {
    const df = Math.pow(1 + r, y);
    pvFactorSum += 1 / df;
    const deg = Math.pow(0.993, y - 1);
    npv += (annualBillSavings * deg - annualOpex) / df;
  }

  const crf = (r * Math.pow(1 + r, years)) / (Math.pow(1 + r, years) - 1);
  const euac = capex * crf + annualOpex + optimizedAnnualBill;
  const irrPct = computeIrrApprox(capex, annualNetCashFlow, years);
  const paybackYrs = annualNetCashFlow > 0 ? capex / annualNetCashFlow : 25;
  const billSavingsPct =
    baselineAnnualBill > 0 ? (annualBillSavings / baselineAnnualBill) * 100 : 0;

  const selfSufficiencyPct =
    totalLoad > 0 ? Math.max(0, Math.min(100, ((totalLoad - totalGridImport - totalUnmet) / totalLoad) * 100)) : 0;
  const selfConsumptionPct =
    totalPv > 0 ? Math.max(0, Math.min(100, ((totalPv - totalCurtailment) / totalPv) * 100)) : 0;

  return {
    hourly,
    npv,
    irrPct,
    paybackYrs: Math.min(25, paybackYrs),
    euac,
    billSavingsPct,
    baselineAnnualBill,
    optimizedAnnualBill,
    capex,
    pvFactorSum,
    selfSufficiencyPct,
    selfConsumptionPct,
    curtailmentKwhDay: totalCurtailment,
    unmetKwhDay: totalUnmet,
    maeKw: maeSum / 24,
    rmseKw: Math.sqrt(rmseSum / 24),
    mapePct: (mapeSum / 24) * 100,
  };
}

export function runSolarCapstoneSimulation(
  inputs: SolarCapstoneInputs
): SolarCapstoneResult {
  const { pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct } = inputs;
  const base = evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct);

  // Reliability KPIs (Series-parallel PV Array + Inverter + Battery BMS)
  const mtbfPv = 28500;
  const mtbfInv = 11400;
  const mtbfBess = 14800;
  const lambdaSys = 1 / mtbfPv + 1 / mtbfInv + 1 / mtbfBess;
  const mtbfHrs = Math.round(1 / lambdaSys);
  const mttrAvg = 14.5;
  const availabilityPct = (mtbfHrs / (mtbfHrs + mttrAvg)) * 100;
  const eensKwhYr = Math.round(base.unmetKwhDay * 45 + ((100 - availabilityPct) / 100) * 185000);

  // Grouped Scenario Comparison
  const sTariffUp = evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier * 1.15, discountRatePct);
  const sOutage = evaluateCoreEconomics(pvKw, bessKwh, 'outage', tariffMultiplier, discountRatePct);
  const sNoBess = evaluateCoreEconomics(pvKw, 0, scenario, tariffMultiplier, discountRatePct);

  const scenarios: ScenarioBenchmark[] = [
    {
      id: 'baseline',
      labelAr: 'المرجع (شبكة فقط)',
      labelEn: 'Grid Baseline',
      annualCost: Math.round(base.baselineAnnualBill),
      npv: 0,
      savingsPct: 0,
    },
    {
      id: 'pv-only',
      labelAr: 'شمسي دون تخزين',
      labelEn: 'PV Only (No BESS)',
      annualCost: Math.round(sNoBess.euac),
      npv: Math.round(sNoBess.npv),
      savingsPct: Number(sNoBess.billSavingsPct.toFixed(1)),
    },
    {
      id: 'optimized',
      labelAr: 'التكامل الأمثل (PV+BESS)',
      labelEn: 'Optimized PV+BESS',
      annualCost: Math.round(base.euac),
      npv: Math.round(base.npv),
      savingsPct: Number(base.billSavingsPct.toFixed(1)),
    },
    {
      id: 'tariff-up',
      labelAr: 'ارتفاع التعرفة +15%',
      labelEn: 'Tariff +15% Stress',
      annualCost: Math.round(sTariffUp.euac),
      npv: Math.round(sTariffUp.npv),
      savingsPct: Number(sTariffUp.billSavingsPct.toFixed(1)),
    },
    {
      id: 'outage',
      labelAr: 'اختبار انقطاع الشبكة',
      labelEn: 'Grid Outage Stress',
      annualCost: Math.round(sOutage.euac),
      npv: Math.round(sOutage.npv),
      savingsPct: Number(sOutage.billSavingsPct.toFixed(1)),
    },
  ];

  // Sensitivity Tornado (±20% swings on 5 key variables)
  const rawTornado: TornadoItem[] = [
    {
      factorAr: 'تعرفة الكهرباء المتدرجة (±20%)',
      factorEn: 'Tiered Electricity Tariff (±20%)',
      lowNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier * 0.8, discountRatePct).npv,
      highNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier * 1.2, discountRatePct).npv,
      baseNpv: base.npv,
      spread: 0,
    },
    {
      factorAr: 'التكلفة الرأسمالية CAPEX (±20%)',
      factorEn: 'System CAPEX (±20%)',
      lowNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct, 1.2).npv,
      highNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct, 0.8).npv,
      baseNpv: base.npv,
      spread: 0,
    },
    {
      factorAr: 'مستوى الأحمال الكهربائية (±15%)',
      factorEn: 'Facility Load Demand (±15%)',
      lowNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct, 1, 0.85).npv,
      highNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct, 1, 1.15).npv,
      baseNpv: base.npv,
      spread: 0,
    },
    {
      factorAr: 'كفاءة المنظومة والتخزين (±8%)',
      factorEn: 'PV & Battery Efficiency (±8%)',
      lowNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct, 1, 1, 0.92).npv,
      highNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, discountRatePct, 1, 1, 1.08).npv,
      baseNpv: base.npv,
      spread: 0,
    },
    {
      factorAr: 'معدل الخصم المالي (±2%)',
      factorEn: 'Discount Rate (±2%)',
      lowNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, Math.min(20, discountRatePct + 2)).npv,
      highNpv: evaluateCoreEconomics(pvKw, bessKwh, scenario, tariffMultiplier, Math.max(2, discountRatePct - 2)).npv,
      baseNpv: base.npv,
      spread: 0,
    },
  ]
    .map((item) => ({
      ...item,
      spread: Math.abs(item.highNpv - item.lowNpv),
    }))
    .sort((a, b) => b.spread - a.spread);

  // Deterministic seeded Monte Carlo (600 trials) for NPV Risk CDF/Histogram
  const trials = 600;
  const samples: number[] = [];
  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const randNorm = () => {
    const u1 = Math.max(1e-6, rand());
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  for (let i = 0; i < trials; i++) {
    const tariffShock = 1 + randNorm() * 0.08;
    const capexShock = 1 + randNorm() * 0.07;
    const effShock = 1 + randNorm() * 0.04;
    const simNpv =
      base.npv +
      (tariffShock - 1) * base.baselineAnnualBill * 4.2 -
      (capexShock - 1) * base.capex +
      (effShock - 1) * base.capex * 0.55;
    samples.push(simNpv);
  }
  samples.sort((a, b) => a - b);

  const mcP10 = samples[Math.floor(trials * 0.1)];
  const mcP50 = samples[Math.floor(trials * 0.5)];
  const mcP90 = samples[Math.floor(trials * 0.9)];
  const mcProbPositive = (samples.filter((v) => v > 0).length / trials) * 100;

  const minS = samples[0];
  const maxS = samples[samples.length - 1];
  const binCount = 10;
  const step = Math.max(100, (maxS - minS) / binCount);
  let cum = 0;
  const mcBuckets: MonteCarloBucket[] = Array.from({ length: binCount }, (_, bi) => {
    const bMin = minS + bi * step;
    const bMax = bi === binCount - 1 ? maxS + 1 : bMin + step;
    const count = samples.filter((s) => s >= bMin && s < bMax).length;
    cum += count;
    return {
      minNpv: bMin,
      maxNpv: bMax,
      midNpv: (bMin + bMax) / 2,
      count,
      cdfPct: (cum / trials) * 100,
    };
  });

  // Reliability Curve R(t) over 0 -> 10,000 hrs
  const reliabilityCurve = [0, 1000, 2000, 3500, 5000, 6500, 8000, 10000].map((hrs) => ({
    hours: hrs,
    rSystemPct: Number((Math.exp(-hrs / mtbfHrs) * 100).toFixed(1)),
    rPvPct: Number((Math.exp(-hrs / mtbfPv) * 100).toFixed(1)),
    rInverterPct: Number((Math.exp(-hrs / mtbfInv) * 100).toFixed(1)),
  }));

  return {
    ...base,
    availabilityPct,
    mtbfHrs,
    eensKwhYr,
    scenarios,
    tornado: rawTornado,
    mcBuckets,
    mcP10,
    mcP50,
    mcP90,
    mcProbPositive,
    reliabilityCurve,
  };
}

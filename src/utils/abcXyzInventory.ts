export type AbcClass = 'A' | 'B' | 'C';
export type XyzClass = 'X' | 'Y' | 'Z';
export type AbcXyzCode =
  | 'AX'
  | 'AY'
  | 'AZ'
  | 'BX'
  | 'BY'
  | 'BZ'
  | 'CX'
  | 'CY'
  | 'CZ';

export interface AbcXyzPolicyMeta {
  code: AbcXyzCode;
  abc: AbcClass;
  xyz: XyzClass;
  serviceLevel: number;
  titleAr: string;
  titleEn: string;
  reviewPolicyAr: string;
  reviewPolicyEn: string;
  cycleCountAr: string;
  cycleCountEn: string;
  guidanceAr: string;
  guidanceEn: string;
}

export interface AbcXyzSkuInput {
  sku: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  unitCost: number;
  leadTimeDays: number;
  leadTimeStdDev: number;
  availableStock: number;
  monthlyDemand: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number
  ];
}

export interface AbcXyzEvaluatedSku extends AbcXyzSkuInput {
  annualDemand: number;
  annualValue: number;
  cumulativePct: number;
  abcClass: AbcClass;
  monthlyMean: number;
  monthlySd: number;
  cv: number;
  xyzClass: XyzClass;
  code: AbcXyzCode;
  serviceLevel: number;
  zScore: number;
  dailyMean: number;
  dailySd: number;
  safetyStock: number;
  rop: number;
  varianceGap: number;
  status: 'ORDER NOW' | 'OK';
}

export interface AbcXyzPolicyConfig {
  abcACutoff: number; // default 0.80
  abcBCutoff: number; // default 0.95
  xyzXCutoff: number; // default 0.50
  xyzYCutoff: number; // default 1.00
  operatingDaysPerYear: number; // default 300
  operatingDaysPerMonth: number; // default 25
}

export const DEFAULT_ABC_XYZ_CONFIG: AbcXyzPolicyConfig = {
  abcACutoff: 0.8,
  abcBCutoff: 0.95,
  xyzXCutoff: 0.5,
  xyzYCutoff: 1.0,
  operatingDaysPerYear: 300,
  operatingDaysPerMonth: 25,
};

/**
 * Acklam's inverse standard normal CDF approximation (error < 1.15e-9).
 */
export function normalInv(p: number): number {
  const clamped = Math.min(0.999999, Math.max(0.000001, p));
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (clamped < pLow) {
    const q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (clamped <= pHigh) {
    const q = clamped - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - clamped));
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

export const ABC_XYZ_POLICIES: AbcXyzPolicyMeta[] = [
  {
    code: 'AX',
    abc: 'A',
    xyz: 'X',
    serviceLevel: 0.99,
    titleAr: 'قيمة مرتفعة · طلب مستقر',
    titleEn: 'High Value · Stable Demand',
    reviewPolicyAr: 'مراجعة مستمرة (Q) / توريد JIT',
    reviewPolicyEn: 'Continuous (Q) / JIT Replenishment',
    cycleCountAr: 'جرد أسبوعي + ضبط SLA المورد',
    cycleCountEn: 'Weekly Cycle Count · Tight Supplier SLA',
    guidanceAr:
      'العمود الفقري للتدفق المالي. يحقق أعلى عائد بأقل مخزون أمان نسبي عبر التوريد المتكرر والربط الآلي بنقطة إعادة الطلب.',
    guidanceEn:
      'Backbone of working-capital efficiency. High forecastability enables low relative safety stock with frequent scheduled deliveries.',
  },
  {
    code: 'AY',
    abc: 'A',
    xyz: 'Y',
    serviceLevel: 0.98,
    titleAr: 'قيمة مرتفعة · طلب متذبذب',
    titleEn: 'High Value · Fluctuating Demand',
    reviewPolicyAr: 'مراجعة مستمرة (Q) + ROP ديناميكي',
    reviewPolicyEn: 'Continuous (Q) + Dynamic ROP',
    cycleCountAr: 'جرد نصف شهري + مراجعة تنبؤ موسمية',
    cycleCountEn: 'Bi-Weekly Count · Seasonal Forecast Update',
    guidanceAr:
      'يتطلب موازنة دقيقة بين خطر النفاد وتجميد السيولة. حدّث معلمات التنبؤ شهرياً وقلّل زمن التوريد عبر اتفاقيات مسبقة.',
    guidanceEn:
      'Requires tight balance between stockout cost and tied-up cash. Refresh demand forecasts monthly and compress supplier lead times.',
  },
  {
    code: 'AZ',
    abc: 'A',
    xyz: 'Z',
    serviceLevel: 0.95,
    titleAr: 'قيمة مرتفعة · طلب متقطع حاد',
    titleEn: 'High Value · Erratic Demand',
    reviewPolicyAr: 'طلب عند الاحتياج / مخزون بإدارة المورد (VMI)',
    reviewPolicyEn: 'Order-on-Demand / Consignment / VMI',
    cycleCountAr: 'جرد أسبوعي دقيق + إشراف هندسي مباشر',
    cycleCountEn: 'Weekly Precision Count · Engineering Review',
    guidanceAr:
      'تجنّب تكديسه دون طلب مؤكد. اعتمد التوريد بالاتفاق الإطاري (Blanket PO) أو التصنيع حسب الطلب (MTO) مع هامش أمان مدروس.',
    guidanceEn:
      'Avoid speculative inventory buildup. Prefer vendor consignment, blanket POs, or Make-to-Order triggers tied to confirmed schedules.',
  },
  {
    code: 'BX',
    abc: 'B',
    xyz: 'X',
    serviceLevel: 0.96,
    titleAr: 'قيمة متوسطة · طلب مستقر',
    titleEn: 'Medium Value · Stable Demand',
    reviewPolicyAr: 'مراجعة مستمرة (Q) / EOQ آلي',
    reviewPolicyEn: 'Continuous (Q) / Automated EOQ',
    cycleCountAr: 'جرد شهري + طلب آلي عبر ERP',
    cycleCountEn: 'Monthly Count · Auto-Triggered EOQ',
    guidanceAr:
      'مرشح مثالي للأتمتة الكاملة باستخدام معادلة EOQ ونقطة إعادة الطلب الثابتة دون تدخل يومي من فريق المشتريات.',
    guidanceEn:
      'Ideal candidate for full ERP automation using standard EOQ lot sizes and static reorder points.',
  },
  {
    code: 'BY',
    abc: 'B',
    xyz: 'Y',
    serviceLevel: 0.93,
    titleAr: 'قيمة متوسطة · طلب متذبذب',
    titleEn: 'Medium Value · Fluctuating Demand',
    reviewPolicyAr: 'مراجعة دورية (P) أو سياسة (Min-Max)',
    reviewPolicyEn: 'Periodic Review (P) or Min-Max',
    cycleCountAr: 'جرد شهري + تدقيق ربع سنوي للمعاملات',
    cycleCountEn: 'Monthly Count · Quarterly Parameter Tune',
    guidanceAr:
      'ادمج طلباته ضمن دورات شراء مجمعة مع المورد نفسه لخفض تكلفة أوامر الشراء والنقل.',
    guidanceEn:
      'Consolidate replenishment in fixed periodic review cycles with shared suppliers to reduce order and freight overhead.',
  },
  {
    code: 'BZ',
    abc: 'B',
    xyz: 'Z',
    serviceLevel: 0.9,
    titleAr: 'قيمة متوسطة · طلب متقطع',
    titleEn: 'Medium Value · Erratic Demand',
    reviewPolicyAr: 'مراجعة دورية (P) / احتياطي محدود',
    reviewPolicyEn: 'Periodic (P) / Capped Buffer or MTO',
    cycleCountAr: 'جرد ربع سنوي + مراقبة التقادم',
    cycleCountEn: 'Quarterly Count · Obsolescence Screening',
    guidanceAr:
      'راقب الأصناف الراكدة وتأكد من عدم تضخم مخزون الأمان فوق القيمة الاقتصادية عند ارتفاع CV عن 1.0.',
    guidanceEn:
      'Monitor slow-moving exposure so high CV does not inflate safety stock beyond economic justification.',
  },
  {
    code: 'CX',
    abc: 'C',
    xyz: 'X',
    serviceLevel: 0.92,
    titleAr: 'قيمة منخفضة · طلب مستقر',
    titleEn: 'Low Value · Stable Demand',
    reviewPolicyAr: 'نظام الصندوقين (Kanban) / شراء مجمع',
    reviewPolicyEn: 'Two-Bin Kanban / Bulk Periodic Order',
    cycleCountAr: 'جرد نصف سنوي مبسط',
    cycleCountEn: 'Semi-Annual Simplified Count',
    guidanceAr:
      'بسّط الإدارة التشغيلية عبر الشراء بكميات تغطي 3–6 أشهر أو نظام الصندوقين لتقليل تكلفة المعالجة الإدارية.',
    guidanceEn:
      'Minimize administrative cost via Two-Bin Kanban or multi-month bulk replenishment batches.',
  },
  {
    code: 'CY',
    abc: 'C',
    xyz: 'Y',
    serviceLevel: 0.88,
    titleAr: 'قيمة منخفضة · طلب متذبذب',
    titleEn: 'Low Value · Fluctuating Demand',
    reviewPolicyAr: 'مراجعة دورية مجمعة / احتياطي بسيط',
    reviewPolicyEn: 'Bulk Periodic Review / Low-Cost Buffer',
    cycleCountAr: 'جرد سنوي + طلب مجمع',
    cycleCountEn: 'Annual Count · Consolidated Ordering',
    guidanceAr:
      'لا تهدر وقت المشتريات في التتبع اليومي؛ اعتمد هامش أمان منخفض التكلفة يغطي تقلبات الطلب الدورية.',
    guidanceEn:
      'Avoid daily buyer intervention; maintain an inexpensive buffer sized within consolidated supplier orders.',
  },
  {
    code: 'CZ',
    abc: 'C',
    xyz: 'Z',
    serviceLevel: 0.85,
    titleAr: 'قيمة منخفضة · طلب متقطع جداً',
    titleEn: 'Low Value · Highly Erratic Demand',
    reviewPolicyAr: 'طلب عند الحاجة فقط (لا تخزين دائم)',
    reviewPolicyEn: 'Order-on-Demand (Zero Permanent Stock)',
    cycleCountAr: 'جرد سنوي / استثناءات وتصفية الراكد',
    cycleCountEn: 'Annual / Exception & Dead-Stock Purge',
    guidanceAr:
      'أكثر فئة قابلة للتحول إلى مخزون ميت. ألغِ التخزين الدائم متى أمكن التوريد السريع، أو فعّل التصفية الدورية.',
    guidanceEn:
      'Highest risk of dead stock. Eliminate standing inventory wherever rapid local sourcing is feasible.',
  },
];

export const ABC_XYZ_SAMPLE_SKUS: AbcXyzSkuInput[] = [
  {
    sku: 'SKU-01',
    nameAr: 'محور دوران CNC عالي العزم',
    nameEn: 'High-Torque CNC Spindle Bearing',
    categoryAr: 'ميكانيكا دقيقة',
    categoryEn: 'Precision Mech',
    unitCost: 420,
    leadTimeDays: 10,
    leadTimeStdDev: 2.0,
    availableStock: 42,
    monthlyDemand: [118, 122, 115, 125, 120, 119, 124, 121, 116, 123, 120, 117],
  },
  {
    sku: 'SKU-02',
    nameAr: 'محرك مؤازر صناعي 5 كيلوواط',
    nameEn: 'Industrial Servo Drive 5kW',
    categoryAr: 'أتمتة وتحكم',
    categoryEn: 'Automation',
    unitCost: 680,
    leadTimeDays: 14,
    leadTimeStdDev: 3.0,
    availableStock: 35,
    monthlyDemand: [15, 72, 20, 88, 35, 12, 82, 28, 18, 76, 40, 64],
  },
  {
    sku: 'SKU-03',
    nameAr: 'دفاعة تيتانيوم للمضخات',
    nameEn: 'Titanium Pump Impeller Assembly',
    categoryAr: 'معدات دوارة',
    categoryEn: 'Rotating Equip',
    unitCost: 1250,
    leadTimeDays: 21,
    leadTimeStdDev: 5.0,
    availableStock: 18,
    monthlyDemand: [2, 0, 4, 48, 3, 0, 52, 2, 1, 0, 44, 4],
  },
  {
    sku: 'SKU-04',
    nameAr: 'مجمع صمامات هيدروليكي',
    nameEn: 'Hydraulic Valve Manifold Block',
    categoryAr: 'هيدروليك',
    categoryEn: 'Hydraulics',
    unitCost: 185,
    leadTimeDays: 9,
    leadTimeStdDev: 1.5,
    availableStock: 75,
    monthlyDemand: [68, 72, 66, 74, 70, 69, 73, 71, 67, 72, 70, 68],
  },
  {
    sku: 'SKU-05',
    nameAr: 'وحدة استشعار ضغط صناعية',
    nameEn: 'Industrial Pressure Transmitter',
    categoryAr: 'أجهزة قياس',
    categoryEn: 'Instrumentation',
    unitCost: 95,
    leadTimeDays: 8,
    leadTimeStdDev: 1.5,
    availableStock: 32,
    monthlyDemand: [92, 98, 95, 102, 90, 96, 100, 94, 97, 93, 99, 94],
  },
  {
    sku: 'SKU-06',
    nameAr: 'طقم موانع تسرب حرارية',
    nameEn: 'Thermal Mechanical Seal Kit',
    categoryAr: 'قطع غيار وقائية',
    categoryEn: 'PM Spares',
    unitCost: 110,
    leadTimeDays: 12,
    leadTimeStdDev: 2.5,
    availableStock: 54,
    monthlyDemand: [20, 95, 32, 110, 28, 18, 105, 42, 24, 98, 36, 72],
  },
  {
    sku: 'SKU-07',
    nameAr: 'مبادل حراري لوحي مدمج',
    nameEn: 'Compact Brazed Plate Exchanger',
    categoryAr: 'تبادل حراري',
    categoryEn: 'Thermal Systems',
    unitCost: 160,
    leadTimeDays: 16,
    leadTimeStdDev: 4.0,
    availableStock: 26,
    monthlyDemand: [4, 0, 88, 6, 0, 95, 2, 0, 102, 3, 0, 80],
  },
  {
    sku: 'SKU-08',
    nameAr: 'قاعدة قاطع كهربائي 400 أمبير',
    nameEn: '400A Molded Breaker Chassis',
    categoryAr: 'توزيع كهربائي',
    categoryEn: 'Electrical',
    unitCost: 95,
    leadTimeDays: 10,
    leadTimeStdDev: 2.0,
    availableStock: 45,
    monthlyDemand: [22, 85, 30, 95, 25, 18, 88, 35, 20, 90, 32, 60],
  },
  {
    sku: 'SKU-09',
    nameAr: 'خرطوشة فلتر زيت هيدروليكي',
    nameEn: 'Hydraulic Return Filter Cartridge',
    categoryAr: 'مستهلكات صيانة',
    categoryEn: 'Consumables',
    unitCost: 18,
    leadTimeDays: 6,
    leadTimeStdDev: 1.0,
    availableStock: 120,
    monthlyDemand: [210, 225, 205, 230, 215, 220, 212, 228, 218, 222, 214, 221],
  },
  {
    sku: 'SKU-10',
    nameAr: 'طقم سيور نقل مقواة',
    nameEn: 'Reinforced Conveyor Belt Set',
    categoryAr: 'نقل ومناولة',
    categoryEn: 'Material Handling',
    unitCost: 60,
    leadTimeDays: 11,
    leadTimeStdDev: 2.0,
    availableStock: 29,
    monthlyDemand: [12, 72, 20, 80, 18, 10, 75, 28, 16, 78, 22, 49],
  },
  {
    sku: 'SKU-11',
    nameAr: 'حساس اهتزاز خاص للطوارئ',
    nameEn: 'Specialty Tri-Axial Vibration Probe',
    categoryAr: 'صيانة تنبؤية',
    categoryEn: 'CBM Sensors',
    unitCost: 115,
    leadTimeDays: 18,
    leadTimeStdDev: 3.5,
    availableStock: 8,
    monthlyDemand: [0, 2, 45, 0, 3, 52, 0, 0, 48, 0, 0, 0],
  },
  {
    sku: 'SKU-12',
    nameAr: 'أداة معايرة ليزرية موسمية',
    nameEn: 'Seasonal Laser Alignment Shim Pack',
    categoryAr: 'معايرة متخصصة',
    categoryEn: 'Calibration',
    unitCost: 60,
    leadTimeDays: 15,
    leadTimeStdDev: 3.0,
    availableStock: 24,
    monthlyDemand: [0, 0, 55, 0, 0, 48, 0, 0, 0, 57, 0, 0],
  },
];

export function computeCombinedSafetyStock(params: {
  zScore: number;
  dailyMean: number;
  dailySd: number;
  leadTimeDays: number;
  leadTimeStdDev: number;
}): { safetyStock: number; rop: number } {
  const { zScore, dailyMean, dailySd, leadTimeDays, leadTimeStdDev } = params;
  const varianceTerm =
    Math.max(0, leadTimeDays) * dailySd * dailySd +
    dailyMean * dailyMean * (Math.max(0, leadTimeStdDev) * Math.max(0, leadTimeStdDev));
  const ss = Math.ceil(Math.max(0, zScore) * Math.sqrt(varianceTerm));
  const rop = Math.ceil(Math.max(0, dailyMean) * Math.max(0, leadTimeDays) + ss);
  return { safetyStock: ss, rop };
}

export function evaluateAbcXyzPortfolio(
  skus: AbcXyzSkuInput[],
  config: AbcXyzPolicyConfig = DEFAULT_ABC_XYZ_CONFIG
): AbcXyzEvaluatedSku[] {
  const policyMap = new Map<AbcXyzCode, AbcXyzPolicyMeta>(
    ABC_XYZ_POLICIES.map((p) => [p.code, p])
  );

  const enriched = skus
    .map((item) => {
      const annualDemand = item.monthlyDemand.reduce((acc, v) => acc + v, 0);
      const annualValue = annualDemand * item.unitCost;
      const monthlyMean = annualDemand / item.monthlyDemand.length;
      const variance =
        item.monthlyDemand.reduce((acc, v) => acc + (v - monthlyMean) ** 2, 0) /
        Math.max(1, item.monthlyDemand.length - 1);
      const monthlySd = Math.sqrt(variance);
      const cv = monthlyMean > 0 ? monthlySd / monthlyMean : 0;
      return {
        ...item,
        annualDemand,
        annualValue,
        monthlyMean,
        monthlySd,
        cv,
      };
    })
    .sort((a, b) => b.annualValue - a.annualValue);

  const totalPortfolioValue = Math.max(
    1,
    enriched.reduce((acc, row) => acc + row.annualValue, 0)
  );

  let runningValue = 0;
  return enriched.map((row) => {
    runningValue += row.annualValue;
    const cumulativePct = runningValue / totalPortfolioValue;
    const abcClass: AbcClass =
      cumulativePct <= config.abcACutoff
        ? 'A'
        : cumulativePct <= config.abcBCutoff
        ? 'B'
        : 'C';
    const xyzClass: XyzClass =
      row.cv < config.xyzXCutoff
        ? 'X'
        : row.cv <= config.xyzYCutoff
        ? 'Y'
        : 'Z';
    const code = `${abcClass}${xyzClass}` as AbcXyzCode;
    const policy = policyMap.get(code)!;
    const zScore = normalInv(policy.serviceLevel);
    const dailyMean = row.annualDemand / config.operatingDaysPerYear;
    const dailySd = row.monthlySd / Math.sqrt(config.operatingDaysPerMonth);
    const { safetyStock, rop } = computeCombinedSafetyStock({
      zScore,
      dailyMean,
      dailySd,
      leadTimeDays: row.leadTimeDays,
      leadTimeStdDev: row.leadTimeStdDev,
    });
    const varianceGap = row.availableStock - rop;
    const status: 'ORDER NOW' | 'OK' =
      row.availableStock <= rop ? 'ORDER NOW' : 'OK';

    return {
      ...row,
      cumulativePct,
      abcClass,
      xyzClass,
      code,
      serviceLevel: policy.serviceLevel,
      zScore,
      dailyMean,
      dailySd,
      safetyStock,
      rop,
      varianceGap,
      status,
    };
  });
}

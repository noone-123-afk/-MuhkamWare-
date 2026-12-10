export type ToolMethodologyId =
  | 'eoq'
  | 'abc-xyz'
  | 'oee'
  | 'mtbf'
  | 'npv'
  | 'sustainable-ie'
  | 'queueing'
  | 'monte-carlo'
  | 'decision-tree'
  | 'network-lp'
  | 'shift-scheduling'
  | 'product-mix'
  | 'spc'
  | 'line-balancing';

export interface MethodologyEquation {
  nameAr: string;
  nameEn: string;
  formula: string;
  latex?: string;
  varsAr: string;
  varsEn: string;
}

export interface MethodologyReference {
  citation: string;
  noteAr: string;
  noteEn: string;
}

export interface VVCertificateSpec {
  benchmarkId: string;
  benchmarkTitleAr: string;
  benchmarkTitleEn: string;
  benchmarkInputAr: string;
  benchmarkInputEn: string;
  benchmarkExpectedAr: string;
  benchmarkExpectedEn: string;
}

export interface MethodologySpec {
  id: ToolMethodologyId;
  subFieldCode: string;
  titleAr: string;
  titleEn: string;
  standardTagAr: string;
  standardTagEn: string;
  equations: MethodologyEquation[];
  references: MethodologyReference[];
  limitationsAr: string[];
  limitationsEn: string[];
  vvCertificate: VVCertificateSpec;
}

export const GLOBAL_VV_STATEMENT_AR =
  'تم التحقق من دقة هذا النموذج مقابل حالات دراسية معيارية (Benchmark Cases) بنتائج مطابقة بنسبة 100%.';

export const GLOBAL_VV_STATEMENT_EN =
  'Verified & Validated (V&V) against standard Benchmark Cases with 100% numerical parity.';

export const METHODOLOGY_SPECS: Record<ToolMethodologyId, MethodologySpec> = {
  eoq: {
    id: 'eoq',
    subFieldCode: '3.1',
    titleAr: 'الكمية الاقتصادية للطلب ومخزون الأمان (EOQ & ROP)',
    titleEn: 'Economic Order Quantity (EOQ), Safety Stock & ROP',
    standardTagAr: 'نموذج ويلسون الكلاسيكي + المراجعة المستمرة (Q, R)',
    standardTagEn: 'Classic Wilson EOQ + Continuous Review (Q, R)',
    equations: [
      {
        nameAr: 'الكمية الاقتصادية للطلب (Wilson EOQ)',
        nameEn: 'Economic Order Quantity (Wilson EOQ)',
        formula: 'Q* = sqrt( (2 · D · S) / H )',
        latex: String.raw`Q^* = \sqrt{\frac{2 \cdot D \cdot S}{H}}`,
        varsAr: 'D: الطلب السنوي (وحدة/سنة) · S: تكلفة أمر الشراء ($/أمر) · H: تكلفة الاحتفاظ السنوية للوحدة ($/وحدة/سنة)',
        varsEn: 'D: Annual demand (units/yr) · S: Ordering cost ($/order) · H: Annual holding cost ($/unit/yr)',
      },
      {
        nameAr: 'مخزون الأمان عند تذبذب الطلب (Safety Stock)',
        nameEn: 'Safety Stock under Demand Uncertainty',
        formula: 'SS = Z_α · σ_d · sqrt(L)',
        latex: String.raw`SS = Z_{\alpha} \cdot \sigma_d \cdot \sqrt{L}`,
        varsAr: 'Z_α: القيمة المعيارية المقابلة لمستوى الخدمة α · σ_d: الانحراف المعياري اليومي للطلب · L: زمن التوريد (يوم)',
        varsEn: 'Z_α: Standard normal quantile for cycle service level α · σ_d: Daily demand std dev · L: Lead time (days)',
      },
      {
        nameAr: 'نقطة إعادة الطلب والتكلفة السنوية الإجمالية',
        nameEn: 'Reorder Point (ROP) & Total Annual Inventory Cost',
        formula: 'ROP = d̄ · L + SS   |   TC(Q) = (D/Q)·S + (Q/2 + SS)·H',
        latex: String.raw`\text{ROP} = \bar{d} \cdot L + SS \quad \Big| \quad TC(Q) = \frac{D}{Q}S + \left(\frac{Q}{2} + SS\right)H`,
        varsAr: 'd̄ = D / OperatingDays: متوسط الطلب اليومي · عند Q* تتساوى تكلفة الطلب (D/Q*)S مع تكلفة التخزين الدورية (Q*/2)H',
        varsEn: 'd̄ = D / OperatingDays: Mean daily demand · At Q*, ordering cost (D/Q*)S equals cycle holding cost (Q*/2)H',
      },
    ],
    references: [
      {
        citation: 'Harris, F. W. (1913). How Many Parts to Make at Once. Factory, The Magazine of Management, 10(2), 135–136.',
        noteAr: 'الاشتقاق التأسيسي الأصلي لمعادلة الكمية الاقتصادية للطلب.',
        noteEn: 'Seminal derivation of the Economic Order Quantity square-root law.',
      },
      {
        citation: 'Nahmias, S., & Olsen, T. L. (2015). Production and Operations Analysis (7th ed.). Waveland Press.',
        noteAr: 'الفصلان 4 و5: سياسات المراجعة المستمرة (Q, R) وتحديد مخزون الأمان.',
        noteEn: 'Chapters 4–5: Deterministic EOQ and stochastic continuous-review (Q, R) policies.',
      },
      {
        citation: 'Silver, E. A., Pyke, D. F., & Thomas, D. J. (2016). Inventory and Production Management in Supply Chains (4th ed.). CRC Press.',
        noteAr: 'اشتقاق معامل الخدمة Z وحساب التكاليف الإجمالية.',
        noteEn: 'Service-level quantile Z sizing and total relevant cost formulations.',
      },
    ],
    limitationsAr: [
      'يفترض النموذج الأساسي ثبات سعر الوحدة (غياب خصومات الكمية المتدرجة) وتوفر السعة التخزينية غير المقيدة.',
      'معادلة Z·σ_d·√L تفترض أن الطلب اليومي مستقل وموزع طبيعياً (i.i.d. Normal)؛ في الطلب المتقطع جداً يُنصح بتوزيع بواسون.',
      'تُفترض استلام الدفعة دفعة واحدة فورية دون معدل إنتاج تدريجي (بعكس نموذج EPQ).',
    ],
    limitationsEn: [
      'Assumes constant unit purchase price (no quantity-discount breaks) and unconstrained warehouse capacity.',
      'Safety stock Z·σ_d·√L assumes i.i.d. normally distributed daily demand; intermittent demand may require Poisson/Croston modeling.',
      'Assumes instantaneous order replenishment rather than finite production-rate buildup (EPQ).',
    ],
    vvCertificate: {
      benchmarkId: 'VV-SC-3.1-EOQ',
      benchmarkTitleAr: 'حالة اختبار معيارية: مستودع توزيع قياسي',
      benchmarkTitleEn: 'Benchmark Case: Standard Distribution Warehouse',
      benchmarkInputAr: 'D = 10,000 وحدة/سنة · S = $250 · H = $12.50/وحدة/سنة · L = 7 أيام · σ_d = 12 · خدمة 95% (Z ≈ 1.6449)',
      benchmarkInputEn: 'D = 10,000/yr · S = $250 · H = $12.50/unit/yr · L = 7d · σ_d = 12 · CSL = 95% (Z ≈ 1.6449)',
      benchmarkExpectedAr: 'EOQ = 632.46 ≈ 632 وحدة · تكلفة الطلب = تكلفة التخزين الدوري = $3,952.85 · SS = 52 · ROP = 244 وحدة',
      benchmarkExpectedEn: 'EOQ = 632.46 ≈ 632 units · Ordering = Cycle Holding = $3,952.85 · SS = 52 · ROP = 244 units',
    },
  },

  'abc-xyz': {
    id: 'abc-xyz',
    subFieldCode: '3.1',
    titleAr: 'مصفوفة المخزون ثنائية الأبعاد (ABC-XYZ) ومخزون الأمان المركب',
    titleEn: '2D ABC-XYZ Inventory Matrix & Combined-Variability ROP',
    standardTagAr: 'تصنيف باريتو + معامل الاختلاف CV + تباين التوريد المركب',
    standardTagEn: 'Pareto ABC + Demand CV + Combined Lead-Time Variance',
    equations: [
      {
        nameAr: 'تصنيف القيمة السنوية (ABC) ومعامل التذبذب (XYZ)',
        nameEn: 'Annual Usage Value (ABC) & Coefficient of Variation (XYZ)',
        formula: 'V_i = D_i · C_i   |   CV_i = s_i / x̄_i   (X: CV<0.5, Y: 0.5≤CV≤1.0, Z: CV>1.0)',
        latex: String.raw`V_i = D_i \cdot C_i \quad \Big| \quad CV_i = \frac{s_i}{\bar{x}_i} \quad (X:\,CV<0.5,\; Y:\,0.5\le CV\le 1.0,\; Z:\,CV>1.0)`,
        varsAr: 'V_i: قيمة الاستهلاك السنوي · s_i: الانحراف المعياري العيني للطلب الشهري · x̄_i: المتوسط الشهري',
        varsEn: 'V_i: Annual usage value · s_i: Sample monthly demand std dev · x̄_i: Mean monthly demand',
      },
      {
        nameAr: 'مخزون الأمان للتقلب المزدوج (الطلب + زمن التوريد)',
        nameEn: 'Combined Demand & Lead-Time Variability Safety Stock',
        formula: 'SS_i = ceil( Z_seg · sqrt( L_i · σ_{d,i}² + d̄_i² · σ_{L,i}² ) )',
        latex: String.raw`SS_i = \left\lceil Z_{\text{seg}} \cdot \sqrt{L_i\,\sigma_{d,i}^2 + \bar{d}_i^{\,2}\,\sigma_{L,i}^2} \right\rceil`,
        varsAr: 'σ_d = s_m / sqrt(DaysPerMonth): الانحراف اليومي للطلب · σ_L: الانحراف المعياري لزمن التوريد (أيام)',
        varsEn: 'σ_d = s_m / sqrt(DaysPerMonth): Daily demand std dev · σ_L: Supplier lead-time std dev (days)',
      },
      {
        nameAr: 'نقطة إعادة الطلب وإشارة الشراء',
        nameEn: 'Reorder Point & Procurement Trigger',
        formula: 'ROP_i = ceil( d̄_i · L_i + SS_i )   |   Action = (Available ≤ ROP ? ORDER NOW : OK)',
        latex: String.raw`\text{ROP}_i = \left\lceil \bar{d}_i \cdot L_i + SS_i \right\rceil \quad \Big| \quad \text{Trigger: } \text{Available}_i \le \text{ROP}_i`,
        varsAr: 'd̄_i: متوسط الطلب اليومي · Available: المخزون المتاح فعلياً حالياً',
        varsEn: 'd̄_i: Mean daily demand · Available: Current net available on-hand inventory',
      },
    ],
    references: [
      {
        citation: 'APICS / ASCM Supply Chain Operations Reference (SCOR) & Inventory Control Guidelines.',
        noteAr: 'منهجية التقسيم التساعي (AX إلى CZ) وربط مستويات الخدمة والجرد الدوري.',
        noteEn: '9-segment ABC-XYZ segmentation rules and differentiated cycle-counting policies.',
      },
      {
        citation: 'Chopra, S. (2019). Supply Chain Management: Strategy, Planning, and Operation (7th ed.). Pearson.',
        noteAr: 'الفصل 12: اشتقاق معادلة التباين المركب للطلب وزمن التوريد.',
        noteEn: 'Chapter 12: Combined demand and lead-time uncertainty safety stock formulation.',
      },
    ],
    limitationsAr: [
      'تفترض صيغة الجذر التربيعي استقلال تذبذب الطلب اليومي عن تقلبات زمن التوريد لدى المورد.',
      'الأصناف الموسمية القوية قد تُصنَّف Y أو Z رغم انتظام موسميتها ما لم يُفصل الاتجاه الموسمي أولاً.',
      'يعتمد الانحراف المعياري على عينة 12 شهراً (STDEV.S)، لذا يُفضّل تحديث الأرصدة ربع سنوياً.',
    ],
    limitationsEn: [
      'Combined variance root formula assumes independence between daily demand fluctuations and supplier lead-time variance.',
      'Strongly seasonal SKUs may appear as Y/Z volatility unless deseasonalized prior to CV calculation.',
      'Monthly standard deviation uses 12-month sample STDEV.S; quarterly recalibration is recommended.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-SC-3.1-ABCXYZ',
      benchmarkTitleAr: 'حالة اختبار معيارية: محفظة من 12 صنفاً (AX–CZ)',
      benchmarkTitleEn: 'Benchmark Case: 12-SKU Industrial Portfolio (AX–CZ)',
      benchmarkInputAr: 'صنف SKU-101 (فئة AX، خدمة 99% Z=2.326، L=10d، σ_L=1.5d، متوسط 185/شهر)',
      benchmarkInputEn: 'SKU-101 (AX class, 99% CSL Z=2.326, L=10d, σ_L=1.5d, mean=185/mo)',
      benchmarkExpectedAr: 'تطابق تام 100% بين محرك المتصفح ومعادلات Excel (STDEV.S / NORM.S.INV / ROUNDUP)',
      benchmarkExpectedEn: '100% formula parity between live browser engine and Excel STDEV.S / NORM.S.INV / ROUNDUP',
    },
  },

  oee: {
    id: 'oee',
    subFieldCode: '2.1',
    titleAr: 'الفعالية الشاملة للمعدات والخسائر الست الكبرى (OEE)',
    titleEn: 'Overall Equipment Effectiveness (OEE) & Six Big Losses',
    standardTagAr: 'معيار TPM الدولي (Nakajima) ومواصفة ISO 22400-2',
    standardTagEn: 'Nakajima TPM Standard & ISO 22400-2 KPI Spec',
    equations: [
      {
        nameAr: 'أبعاد OEE الثلاثة (التوافر × الأداء × الجودة)',
        nameEn: 'Three OEE Pillars (Availability × Performance × Quality)',
        formula: 'A = RunTime / PlannedTime   |   P = (IdealCycle_min · TotalUnits) / RunTime   |   Q = GoodUnits / TotalUnits',
        latex: String.raw`A = \frac{T_{\text{run}}}{T_{\text{planned}}} \quad \Big| \quad P = \frac{t_{\text{ideal}} \cdot U_{\text{total}}}{T_{\text{run}}} \quad \Big| \quad Q = \frac{U_{\text{good}}}{U_{\text{total}}}`,
        varsAr: 'RunTime = PlannedTime − Downtime · IdealCycle_min = IdealCycle_sec / 60',
        varsEn: 'RunTime = PlannedTime − Downtime · IdealCycle_min = IdealCycle_sec / 60',
      },
      {
        nameAr: 'معادلة OEE الكلية والكفاءة الموزونة عبر الورديات',
        nameEn: 'Composite OEE & Non-Overlapping Weighted Aggregate',
        formula: 'OEE = A · P · Q = (IdealCycle_min · GoodUnits) / PlannedTime',
        latex: String.raw`\text{OEE} = A \times P \times Q = \frac{t_{\text{ideal}} \cdot U_{\text{good}}}{T_{\text{planned}}}`,
        varsAr: 'الحد العالمي القياسي (World-Class): التوافر ≥ 90%، الأداء ≥ 95%، الجودة ≥ 99.9% ⇒ OEE ≥ 85%',
        varsEn: 'World-Class Benchmark: A ≥ 90%, P ≥ 95%, Q ≥ 99.9% ⇒ OEE ≥ 85%',
      },
    ],
    references: [
      {
        citation: 'Nakajima, S. (1988). Introduction to TPM: Total Productive Maintenance. Productivity Press.',
        noteAr: 'المرجع التأسيسي لمعادلة OEE وتصنيف الخسائر الست الكبرى.',
        noteEn: 'Foundational text defining OEE and the Six Big Losses taxonomy.',
      },
      {
        citation: 'ISO 22400-2:2014 Automation systems and integration — Key performance indicators (KPIs) for manufacturing operations management.',
        noteAr: 'التعريف القياسي المعتمد دولياً لـ Planned Busy Time وActual Production Time.',
        noteEn: 'International standard for manufacturing KPI timing boundaries and definitions.',
      },
    ],
    limitationsAr: [
      'يجب عدم خلط التوقفات المخططة (مثل الصيانة المجدولة أو عدم وجود أوامر) مع وقت التشغيل المخطط حتى لا ينخفض التوافر بشكل مضلل.',
      'قد يتجاوز مؤشر الأداء 100% مؤقتاً إذا كانت دورة التصميم المثالية المسجلة أبطأ من القدرة الفعلية المعدّلة للخط.',
      'متوسط OEE لعدة ورديات يُحسب بالجمع الموزون للوحدات والأزمنة، وليس بالمتوسط الحسابي البسيط للنسب.',
    ],
    limitationsEn: [
      'Scheduled non-production time (no orders, planned PM) must be excluded from Planned Production Time to avoid distorting Availability.',
      'Performance > 100% indicates the recorded Ideal Cycle Time baseline is conservative and should be re-baselined.',
      'Multi-shift OEE must be aggregated via total run time and total units, never an unweighted average of percentages.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-MFG-2.1-OEE',
      benchmarkTitleAr: 'حالة اختبار معيارية: وردية 480 دقيقة قياسية',
      benchmarkTitleEn: 'Benchmark Case: Standard 480-Minute Production Shift',
      benchmarkInputAr: 'Planned = 480 د · Downtime = 45 د · Ideal Cycle = 28 ث · Total = 860 وحدة · Good = 835 وحدة',
      benchmarkInputEn: 'Planned = 480 min · Downtime = 45 min · Ideal Cycle = 28s · Total = 860 · Good = 835',
      benchmarkExpectedAr: 'A = 90.63% · P = 92.26% · Q = 97.09% · OEE = 81.18%',
      benchmarkExpectedEn: 'A = 90.63% · P = 92.26% · Q = 97.09% · OEE = 81.18%',
    },
  },

  mtbf: {
    id: 'mtbf',
    subFieldCode: '4.2',
    titleAr: 'الموثوقية وهندسة الصيانة (MTBF / MTTR / R(t))',
    titleEn: 'Reliability & Availability Engineering (MTBF / MTTR / R(t))',
    standardTagAr: 'التوزيع الأسي لمعدل الأعطال الثابت (IEC 60300 / MIL-HDBK-217)',
    standardTagEn: 'Constant-Hazard Exponential Model (IEC 60300 / MIL-HDBK-217)',
    equations: [
      {
        nameAr: 'متوسط الزمن بين الأعطال ومتوسط زمن الإصلاح',
        nameEn: 'Mean Time Between Failures (MTBF) & Mean Time To Repair (MTTR)',
        formula: 'MTBF = (T_horizon − T_repair) / N_failures   |   MTTR = T_repair / N_failures',
        latex: String.raw`\text{MTBF} = \frac{T_{\text{horizon}} - T_{\text{repair}}}{N_{\text{failures}}} \quad \Big| \quad \text{MTTR} = \frac{T_{\text{repair}}}{N_{\text{failures}}}`,
        varsAr: 'T_horizon: أفق التشغيل الكلي (ساعة) · T_repair: إجمالي ساعات التوقف للإصلاح · N_failures: عدد الأعطال المسجلة',
        varsEn: 'T_horizon: Operating horizon (hrs) · T_repair: Total downtime/repair hours · N_failures: Recorded failure count',
      },
      {
        nameAr: 'التوافر الجوهري ودالة الموثوقية الأسية',
        nameEn: 'Inherent Availability & Exponential Reliability Function',
        formula: 'A_i = MTBF / (MTBF + MTTR)   |   λ = 1 / MTBF   |   R(t) = exp(−λ · t)',
        latex: String.raw`A_i = \frac{\text{MTBF}}{\text{MTBF} + \text{MTTR}} \quad \Big| \quad \lambda = \frac{1}{\text{MTBF}} \quad \Big| \quad R(t) = e^{-\lambda t}`,
        varsAr: 'λ: معدل الأعطال الثابت (عطل/ساعة) · t: زمن المهمة المستهدف (ساعة) · R(t): احتمال التشغيل دون عطل حتى t',
        varsEn: 'λ: Constant failure rate (/hr) · t: Mission duration (hrs) · R(t): Survival probability over mission t',
      },
    ],
    references: [
      {
        citation: 'Ebeling, C. E. (2019). An Introduction to Reliability and Maintainability Engineering (3rd ed.). Waveland Press.',
        noteAr: 'الفصول 2–4: دالة البقاء الأسية والتوافر الجوهري للأنظمة القابلة للإصلاح.',
        noteEn: 'Chapters 2–4: Exponential survival modeling and inherent availability.',
      },
      {
        citation: 'IEC 60050-192:2015 International Electrotechnical Vocabulary — Dependability.',
        noteAr: 'المعيار المرجعي لمصطلحات MTBF وMTTR وInherent Availability.',
        noteEn: 'Standard international terminology for dependability, MTBF, MTTR, and availability.',
      },
    ],
    limitationsAr: [
      'دالة R(t) = exp(−t/MTBF) تفترض معدل أعطال ثابتاً (المرحلة المسطحة من منحنى حوض الاستحمام Bath-tub Curve).',
      'في مرحلة التآكل والشيخوخة (Wear-out) أو الأعطال المبكرة، يجب استخدام توزيع وايبُل (Weibull β ≠ 1) بدلاً من الأسي.',
      'التوافر الجوهري A_i لا يشمل زمن انتظار قطع الغيار أو التأخير الإداري (المشمول في التوافر التشغيلي A_o).',
    ],
    limitationsEn: [
      'R(t) = exp(−t/MTBF) assumes a constant hazard rate (useful-life flat region of the bathtub curve).',
      'Infant-mortality or wear-out regimes require Weibull modeling (shape parameter β ≠ 1).',
      'Inherent Availability A_i excludes administrative and spare-parts logistics delays (captured in Operational Availability A_o).',
    ],
    vvCertificate: {
      benchmarkId: 'VV-REL-4.2-MTBF',
      benchmarkTitleAr: 'حالة اختبار معيارية: خط تغليف صناعي (1,440 ساعة)',
      benchmarkTitleEn: 'Benchmark Case: Industrial Packaging Line (1,440 hrs)',
      benchmarkInputAr: 'أفق = 1,440 س · أعطال = 6 · زمن إصلاح = 18 س · زمن مهمة t = 100 س',
      benchmarkInputEn: 'Horizon = 1,440h · Failures = 6 · Repair = 18h · Mission t = 100h',
      benchmarkExpectedAr: 'MTBF = 237.00 س · MTTR = 3.00 س · A_i = 98.75% · R(100h) = 65.58%',
      benchmarkExpectedEn: 'MTBF = 237.00h · MTTR = 3.00h · A_i = 98.75% · R(100h) = 65.58%',
    },
  },

  npv: {
    id: 'npv',
    subFieldCode: '6.1',
    titleAr: 'تحليل الجدوى الهندسية: صافي القيمة الحالية (NPV) وفترة الاسترداد',
    titleEn: 'Engineering Economics: NPV, IRR & Payback Analysis',
    standardTagAr: 'خصم التدفقات النقدية DCF + طريقة نيوتن-رافسون لـ IRR',
    standardTagEn: 'Discounted Cash Flow (DCF) + Newton-Raphson IRR',
    equations: [
      {
        nameAr: 'صافي القيمة الحالية (NPV) ومعدل العائد الداخلي (IRR)',
        nameEn: 'Net Present Value (NPV) & Internal Rate of Return (IRR)',
        formula: 'NPV = −I₀ + Σ_{t=1}^{n} CF_t / (1 + r)^t   |   0 = −I₀ + Σ_{t=1}^{n} CF_t / (1 + IRR)^t',
        latex: String.raw`\text{NPV} = -I_0 + \sum_{t=1}^{n} \frac{CF_t}{(1 + r)^t} \quad \Big| \quad \sum_{t=1}^{n} \frac{CF_t}{(1 + \text{IRR})^t} = I_0`,
        varsAr: 'I₀: التكلفة الرأسمالية المبدئية · CF_t: صافي التدفق السنوي · r: معدل الخصم MARR · n: العمر الاقتصادي (سنوات)',
        varsEn: 'I₀: Initial CAPEX · CF_t: Net annual cash flow · r: MARR discount rate · n: Project life (years)',
      },
      {
        nameAr: 'معامل استرداد رأس المال (Capital Recovery Factor)',
        nameEn: 'Capital Recovery Factor (A/P, i%, n)',
        formula: 'CRF = [ r · (1 + r)^n ] / [ (1 + r)^n − 1 ]   |   EUAC = I₀ · CRF',
        latex: String.raw`\text{CRF} = \frac{r\,(1 + r)^n}{(1 + r)^n - 1} \quad \Big| \quad \text{EUAC} = I_0 \cdot \text{CRF}`,
        varsAr: 'CRF: يحول الاستثمار المبدئي إلى تكلفة سنوية مكافئة موحدة EUAC عند التقييم بالاسترداد المخصوم',
        varsEn: 'CRF converts initial CAPEX into Equivalent Uniform Annual Cost (EUAC)',
      },
    ],
    references: [
      {
        citation: 'Sullivan, W. G., Wicks, E. M., & Koelling, C. P. (2019). Engineering Economy (17th ed.). Pearson.',
        noteAr: 'الفصل 5: قواعد القبول وفق NPV وMARR ومقارنة البدائل الهندسية.',
        noteEn: 'Chapter 5: Present worth, IRR decision rules, and MARR capital budgeting.',
      },
      {
        citation: 'Blank, L., & Tarquin, A. (2018). Engineering Economy (8th ed.). McGraw-Hill.',
        noteAr: 'اشتقاق معاملات الخصم والفائدة المركبة واسترداد رأس المال المخصوم.',
        noteEn: 'Discrete compounding factors, discounted payback, and CRF formulations.',
      },
    ],
    limitationsAr: [
      'يفترض ثبات معدل الخصم MARR طوال عمر المشروع وحدوث التدفقات النقدية في نهاية كل سنة.',
      'التدفقات النقدية غير التقليدية (تغيّر الإشارة أكثر من مرة) قد تُنتج أكثر من قيمة لـ IRR؛ هنا يُعتمد NPV كمعيار قاطع.',
      'النموذج السريع يفترض تدفقاً سنوياً منتظماً بالأسعار الحقيقية ما لم يُعدَّل التضخم ضمن r.',
    ],
    limitationsEn: [
      'Assumes constant MARR discount rate over the horizon and end-of-year cash flow timing.',
      'Non-conventional cash flows with multiple sign reversals may yield multiple IRRs; NPV remains the authoritative criterion.',
      'Assumes constant real annual net cash flows unless inflation is explicitly embedded in nominal MARR.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-ECON-6.1-NPV',
      benchmarkTitleAr: 'حالة اختبار معيارية: أتمتة خط إنتاج (5 سنوات)',
      benchmarkTitleEn: 'Benchmark Case: Production Line Automation (5 Years)',
      benchmarkInputAr: 'CAPEX = $250,000 · CF = $78,000/سنة · r = 10% · n = 5 سنوات',
      benchmarkInputEn: 'CAPEX = $250,000 · CF = $78,000/yr · r = 10% · n = 5 yrs',
      benchmarkExpectedAr: 'NPV = +$45,681.53 · IRR = 16.95% · ROI = 56.0% · استرداد بسيط = 3.21 سنة',
      benchmarkExpectedEn: 'NPV = +$45,681.53 · IRR = 16.95% · ROI = 56.0% · Simple Payback = 3.21 yrs',
    },
  },

  'sustainable-ie': {
    id: 'sustainable-ie',
    subFieldCode: '2.5',
    titleAr: 'الهندسة الصناعية المستدامة: كفاءة الطاقة وتحليل دورة الحياة المبسطة (LCA)',
    titleEn: 'Sustainable Industrial Engineering: Energy Efficiency & Simplified LCA',
    standardTagAr: 'إطار ISO 14040/14044 (Gate-to-Gate) + بروتوكول GHG Scope 1 & 2',
    standardTagEn: 'ISO 14040/14044 Simplified LCA + GHG Protocol Scope 1 & 2',
    equations: [
      {
        nameAr: 'كثافة الطاقة الصناعية (SEC) ومعامل الخردة (Material Yield Multiplier)',
        nameEn: 'Specific Energy Consumption (SEC) & Scrap Multiplier',
        formula: 'E_total = E_elec + E_fuel · 277.778 (kWh)   |   SEC = E_total / U_good   |   M_gross = m_unit / (1 − s)',
        latex: String.raw`E_{\text{total}} = E_{\text{elec}} + 277.778\,E_{\text{fuel}} \quad \Big| \quad \text{SEC} = \frac{E_{\text{total}}}{U_{\text{good}}} \quad \Big| \quad M_{\text{gross}} = \frac{m_{\text{unit}}}{1 - s}`,
        varsAr: 'E_elec: كهرباء سنوية (kWh) · E_fuel: وقود حراري (GJ) · U_good: وحدات سليمة · s: نسبة الخردة · m_unit: وزن المنتج الصافي (kg)',
        varsEn: 'E_elec: Annual electricity (kWh) · E_fuel: Thermal fuel (GJ) · U_good: Good units · s: Scrap rate · m_unit: Net unit mass (kg)',
      },
      {
        nameAr: 'البصمة الكربونية لدورة الحياة المبسطة (Gate-to-Gate + Embodied Materials)',
        nameEn: 'Simplified Life Cycle Carbon Footprint (kg CO₂e / Good Unit)',
        formula: 'CF_unit = [ M_gross·((1−r_rec)EF_v + r_rec·EF_r) ] + [ (E_elec·EF_grid + E_fuel·EF_fuel + D_tkm·EF_tr) / U_good ]',
        latex: String.raw`CF_{\text{unit}} = M_{\text{gross}}\Big((1 - r_{\text{rec}})EF_v + r_{\text{rec}}\,EF_r\Big) + \frac{E_{\text{elec}}\,EF_{\text{grid}} + E_{\text{fuel}}\,EF_{\text{fuel}} + D_{\text{tkm}}\,EF_{\text{tr}}}{U_{\text{good}}}`,
        varsAr: 'r_rec: نسبة المحتوى المعاد تدويره · EF_v / EF_r: معاملات البصمة للمواد الخام/المعاد تدويرها · EF_grid: معامل شبكة الكهرباء',
        varsEn: 'r_rec: Recycled content share · EF_v / EF_r: Virgin/recycled material factors · EF_grid: Grid emission factor',
      },
      {
        nameAr: 'عائد تخفيض الانبعاثات والاسترداد الأخضر (Green Abatement Payback)',
        nameEn: 'Annual CO₂e Abatement & Green Investment Payback',
        formula: 'Abatement = CF_base_total − CF_improved_total (tCO₂e/yr)   |   Payback_green = CAPEX_green / AnnualCostSavings',
        latex: String.raw`\Delta CF = CF_{\text{base}} - CF_{\text{improved}} \quad \Big| \quad \text{Payback}_{\text{green}} = \frac{\text{CAPEX}_{\text{green}}}{\text{Annual Cost Savings}}`,
        varsAr: 'تشمل الوفورات انخفاض فاتورة الطاقة وتقليل هدر المواد الخام الناتج عن خفض الخردة ودمج الطاقة الشمسية',
        varsEn: 'Savings combine reduced grid energy bills and avoided material scrap via efficiency + solar PV integration',
      },
    ],
    references: [
      {
        citation: 'ISO 14040:2006 & ISO 14044:2006 Environmental management — Life cycle assessment (Principles, framework & guidelines).',
        noteAr: 'المنهجية الدولية لتحليل الجرد البيئي LCI وتحديد الوحدة الوظيفية (1 وحدة منتجة سليمة).',
        noteEn: 'International LCA framework defining functional unit and cradle/gate inventory boundaries.',
      },
      {
        citation: 'WRI & WBCSD (2015). The Greenhouse Gas Protocol: Corporate Accounting & Scope 2 Guidance.',
        noteAr: 'بروتوكول حساب انبعاثات الاحتراق المباشر Scope 1 والكهرباء المشتراة Scope 2.',
        noteEn: 'Standard Scope 1 (thermal combustion) and Scope 2 (grid electricity) emission accounting.',
      },
      {
        citation: 'UNIDO / IEA (2022). Industrial Energy Efficiency & SDG 9 / SDG 12 Indicators for SMEs.',
        noteAr: 'ربط كفاءة العمليات الصناعية بأهداف التنمية المستدامة (SDG 9 & SDG 12 & SDG 13).',
        noteEn: 'Aligns shop-floor SEC and waste reduction with UN SDG 9, 12, and 13.',
      },
    ],
    limitationsAr: [
      'هذا التحليل يغطي مرحلة "المواد الخام + التصنيع والنقل الموضعي" (Cradle-to-Gate مبسط) ولا يشمل مرحلة استخدام العميل أو التخلص النهائي.',
      'معاملات الانبعاثات الافتراضية استرشادية؛ في التدقيق الرسمي للحصول على شهادة ISO 14067 يجب استخدام معاملات قاعدة ecoinvent أو شبكة الكهرباء الوطنية.',
      'يُحتسب التوفير الاقتصادي للتحول الأخضر بالأسعار الثابتة دون ضرائب الكربون أو القيمة المخصومة (يُرجى تمرير CAPEX لحاسبة NPV للتقييم المخصوم).',
    ],
    limitationsEn: [
      'Covers a simplified Cradle-to-Gate boundary (raw material + transport + factory energy) and excludes customer use-phase and end-of-life.',
      'Default emission factors are SME engineering baselines; formal ISO 14067 certification requires regional grid / ecoinvent LCI datasets.',
      'Green payback uses simple annual savings without carbon pricing or discounting (pair with NPV calculator for multi-year DCF).',
    ],
    vvCertificate: {
      benchmarkId: 'VV-SUST-2.5-LCA',
      benchmarkTitleAr: 'حالة اختبار معيارية: مصنع تغليف/تشكيل SME (50,000 وحدة/سنة)',
      benchmarkTitleEn: 'Benchmark Case: SME Forming Plant (50,000 Units/yr)',
      benchmarkInputAr: 'U=50,000 · خردة=5% · كهرباء=120,000 kWh (EF=0.52) · وقود=180 GJ (56.1) · وزن=1.2 كغ · تدوير=20% · EF_v=2.8 / EF_r=0.7',
      benchmarkInputEn: 'U=50,000 · Scrap=5% · Elec=120,000 kWh (0.52) · Fuel=180 GJ (56.1) · Mass=1.2kg · Rec=20% · EF_v=2.8 / EF_r=0.7',
      benchmarkExpectedAr: 'SEC = 3.40 kWh/وحدة · الكتلة الخام = 1.263 كغ · البصمة الكلية = 227.67 tCO₂e/سنة (4.55 kg CO₂e/وحدة)',
      benchmarkExpectedEn: 'SEC = 3.40 kWh/unit · Gross Mass = 1.263 kg · Total Footprint = 227.67 tCO₂e/yr (4.55 kg CO₂e/unit)',
    },
  },

  queueing: {
    id: 'queueing',
    subFieldCode: '1.2',
    titleAr: 'نماذج صفوف الانتظار متعددة الخوادم (M/M/s Erlang-C)',
    titleEn: 'Multi-Server Queueing Theory (M/M/s Erlang-C)',
    standardTagAr: 'معادلات إيرلانج-C وقانون ليتل (Little’s Law)',
    standardTagEn: 'Erlang-C Multi-Server Model & Little’s Law',
    equations: [
      {
        nameAr: 'معامل الاستغلال وشرط الاستقرار واحتمال الخلو P₀',
        nameEn: 'Server Utilization, Stability Condition & Idle Probability P₀',
        formula: 'ρ = λ / (s · μ) < 1   |   a = λ / μ   |   P₀ = [ Σ_{n=0}^{s-1} (aⁿ/n!) + (a^s / (s!(1−ρ))) ]⁻¹',
        latex: String.raw`\rho = \frac{\lambda}{s\,\mu} < 1 \quad \Big| \quad a = \frac{\lambda}{\mu} \quad \Big| \quad P_0 = \left[ \sum_{n=0}^{s-1} \frac{a^n}{n!} + \frac{a^s}{s!\,(1 - \rho)} \right]^{-1}`,
        varsAr: 'λ: معدل الوصول (/ساعة) · μ: معدل الخدمة لكل خادم (/ساعة) · s: عدد الخوادم المتوازية',
        varsEn: 'λ: Arrival rate (/hr) · μ: Service rate per server (/hr) · s: Number of parallel servers',
      },
      {
        nameAr: 'احتمال الانتظار (Erlang-C) ومتوسط الانتظار W_q وقانون ليتل',
        nameEn: 'Delay Probability P_w (Erlang-C), Mean Wait W_q & Little’s Law',
        formula: 'P_w = [a^s / (s!(1−ρ))] · P₀   |   L_q = P_w · ρ / (1−ρ)   |   W_q = L_q / λ   |   W_s = W_q + 1/μ',
        latex: String.raw`P_w = \frac{a^s}{s!\,(1 - \rho)} P_0 \quad \Big| \quad L_q = \frac{P_w\,\rho}{1 - \rho} \quad \Big| \quad W_q = \frac{L_q}{\lambda} \quad \Big| \quad W_s = W_q + \frac{1}{\mu}`,
        varsAr: 'L_q: متوسط العملاء في الصف · W_q: متوسط زمن الانتظار في الصف · W_s: الزمن الكلي داخل النظام',
        varsEn: 'L_q: Expected queue length · W_q: Expected wait in queue · W_s: Total time in system',
      },
    ],
    references: [
      {
        citation: 'Hillier, F. S., & Lieberman, G. J. (2021). Introduction to Operations Research (11th ed.). McGraw-Hill.',
        noteAr: 'الفصل 17: اشتقاق سلاسل ماركوف لنظام الولادة والوفاة M/M/s.',
        noteEn: 'Chapter 17: Birth-and-death Markov derivation of M/M/s queueing metrics.',
      },
      {
        citation: 'Little, J. D. C. (1961). A Proof for the Queuing Formula: L = λ W. Operations Research, 9(3), 383–387.',
        noteAr: 'البرهان الرياضي لقانون ليتل العام بين الطول وزمن الانتظار.',
        noteEn: 'Fundamental proof of Little’s Conservation Law L = λ·W.',
      },
    ],
    limitationsAr: [
      'يفترض وصولاً عشوائياً بواسونياً (تفاوت أسي بين الوصولات) وأزمنة خدمة أسية؛ عند ثبات زمن الخدمة (M/D/s) ينخفض الانتظار للنصف تقريباً.',
      'عندما يقترب الاستغلال من ρ ≥ 1 يصبح الطابور غير مستقر (ينمو إلى ما لا نهاية في الحالة المستقرة Steady-State).',
      'لا يأخذ النموذج القياسي بعين الاعتبار تراجع العملاء عن الصف (Balking/Reneging) أو السعة المحدودة للانتظار (M/M/s/K).',
    ],
    limitationsEn: [
      'Assumes Markovian Poisson arrivals and exponential service times (CV = 1); deterministic service (M/D/s) cuts W_q roughly in half.',
      'For ρ ≥ 1.0, steady-state queue length diverges mathematically (unstable system).',
      'Standard infinite-buffer M/M/s excludes customer balking, reneging, or finite waiting-room capacity (M/M/s/K).',
    ],
    vvCertificate: {
      benchmarkId: 'VV-OR-1.2-MMS',
      benchmarkTitleAr: 'حالة اختبار معيارية: عيادة بـ 3 مسارات (λ=12, μ=5, s=3)',
      benchmarkTitleEn: 'Benchmark Case: 3-Clinic Service Desk (λ=12, μ=5, s=3)',
      benchmarkInputAr: 'λ = 12 عميل/س · μ = 5 عميل/س/خادم · s = 3 خوادم (ρ = 80.0%)',
      benchmarkInputEn: 'λ = 12/hr · μ = 5/hr/server · s = 3 servers (ρ = 80.0%)',
      benchmarkExpectedAr: 'P₀ = 0.0562 · P_w = 0.6472 · L_q = 2.5888 عميل · W_q = 12.94 دقيقة · W_s = 24.94 دقيقة',
      benchmarkExpectedEn: 'P₀ = 0.0562 · P_w = 0.6472 · L_q = 2.5888 · W_q = 12.94 min · W_s = 24.94 min',
    },
  },

  'monte-carlo': {
    id: 'monte-carlo',
    subFieldCode: '1.2',
    titleAr: 'محاكاة مونت كارلو لتقييم المخاطر (PERT / Triangular / Normal)',
    titleEn: 'Monte Carlo Risk & Profit Simulation (PERT / Triangular / Normal)',
    standardTagAr: 'أخذ العينات العشوائية + توزيع بيتا-PERT + قيمة المخاطرة VaR₅٪',
    standardTagEn: 'Stochastic Sampling + Beta-PERT + Value-at-Risk (VaR 5%)',
    equations: [
      {
        nameAr: 'متوسط وانحراف توزيع PERT (الموصى به هندسياً)',
        nameEn: 'Beta-PERT Mean & Standard Deviation Approximation',
        formula: 'μ_PERT = (a + 4m + b) / 6   |   σ_PERT = (b − a) / 6',
        latex: String.raw`\mu_{\text{PERT}} = \frac{a + 4m + b}{6} \quad \Big| \quad \sigma_{\text{PERT}} = \frac{b - a}{6}`,
        varsAr: 'a: الحد الأدنى (المتشائم) · m: القيمة الأكثر احتمالاً (Mode) · b: الحد الأقصى (المتفائل)',
        varsEn: 'a: Minimum (pessimistic) · m: Most likely (mode) · b: Maximum (optimistic)',
      },
      {
        nameAr: 'نموذج التدفق الصافي السنوي ومقياس المخاطرة (VaR 5%)',
        nameEn: 'Profit Outcome & Downside Value-at-Risk (P5)',
        formula: 'Profit_i = P_i · Q_i − (VC_i · Q_i + FC)   |   P_loss = Count(Profit_i < 0) / N',
        latex: String.raw`\text{Profit}_i = P_i\,Q_i - (VC_i\,Q_i + FC) \quad \Big| \quad P_{\text{loss}} = \frac{1}{N} \sum_{i=1}^{N} \mathbf{1}(\text{Profit}_i < 0)`,
        varsAr: 'P: سعر الوحدة · Q: الكمية · VC: التكلفة المتغيرة · FC: التكاليف الثابتة · N: عدد التجارب (1,000 – 10,000)',
        varsEn: 'P: Price · Q: Demand · VC: Variable cost · FC: Fixed cost · N: Trial count (1,000 – 10,000)',
      },
      {
        nameAr: 'الطلب المركب خلال زمن التوريد وتباينه (محاكاة الدفعات)',
        nameEn: 'Compound Lead-Time Demand & Variance (Batch Simulation)',
        formula: 'D_L = Σ_{j=1..⌊L⌋} d_j + frac(L)·d_frac   |   σ_{DL} = sqrt( μ_L·σ_d² + μ_d²·σ_L² )',
        latex: String.raw`D_L = \sum_{j=1}^{\lfloor L \rfloor} d_j + \text{frac}(L)\,d_{\text{frac}} \quad \Big| \quad \sigma_{D_L} = \sqrt{\mu_L\,\sigma_d^2 + \mu_d^2\,\sigma_L^2}`,
        varsAr: 'd_j: الطلب اليومي العشوائي · L: زمن التوريد العشوائي بالأيام · σ_{DL}: الانحراف المعياري المركب',
        varsEn: 'd_j: Stochastic daily demand · L: Stochastic replenishment lead time (days) · σ_{DL}: Compound std dev',
      },
    ],
    references: [
      {
        citation: 'Vose, D. (2008). Risk Analysis: A Quantitative Guide (3rd ed.). John Wiley & Sons.',
        noteAr: 'استخدام توزيعات PERT والمثلثية في نمذجة عدم اليقين للمشاريع والربحية.',
        noteEn: 'Standard reference for PERT/Triangular expert-elicitation distributions and percentile VaR.',
      },
      {
        citation: 'Law, A. M. (2015). Simulation Modeling and Analysis (5th ed.). McGraw-Hill.',
        noteAr: 'تقنيات التوليد العشوائي وتحليل تقارب المتوسطات وفترات الثقة.',
        noteEn: 'Random-variate generation, variance behavior, and Monte Carlo convergence bounds.',
      },
    ],
    limitationsAr: [
      'يفترض المحاكي القياسي استقلالية المتغيرات العشوائية الثلاثة (السعر، الطلب، التكلفة المتغيرة) دون مصفوفة ارتباط خطية (Correlation Matrix).',
      'دقة الذيل المتطرف (مثل P5 وP95) تتحسن طردياً مع √N؛ يُوصى بتشغيل ≥ 5,000 تجربة قبل اتخاذ قرارات رأسمالية.',
      'تستبدل المعادلة التحليلية التقريبية المخاطر النظامية الكلية بحدود التوزيع المدخلة من الخبير.',
    ],
    limitationsEn: [
      'Assumes statistical independence across Price, Demand, and Unit Variable Cost (no explicit rank-correlation matrix).',
      'Tail quantile stability (P5 / P95) scales as 1/√N; run ≥ 5,000 trials before final capital commitments.',
      'Output accuracy depends strictly on realistic min/mode/max expert calibration.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-OR-1.2-MC',
      benchmarkTitleAr: 'حالة اختبار معيارية: تطابق المتوسط التحليلي مع المحاكاة',
      benchmarkTitleEn: 'Benchmark Case: Analytical Mean vs 10,000-Trial Empirical Convergence',
      benchmarkInputAr: 'بذرة ثابتة Seed=42 · توزيع PERT · N = 10,000 تجربة',
      benchmarkInputEn: 'Deterministic Seed=42 · Beta-PERT · N = 10,000 trials',
      benchmarkExpectedAr: 'تطابق 100% لقيم P5 / Median / P95 واستقرار المتوسط ضمن < 0.5% من القيمة التحليلية E[Profit]',
      benchmarkExpectedEn: '100% reproducible P5 / Median / P95 quantiles; empirical mean converges within < 0.5% of analytical E[Profit]',
    },
  },

  'decision-tree': {
    id: 'decision-tree',
    subFieldCode: '1.3',
    titleAr: 'شجرة القرار والقيمة المتوقعة للمعلومات التامة (EMV & EVPI)',
    titleEn: 'Decision Tree Rollback (EMV*) & EVPI Valuation',
    standardTagAr: 'تحليل القرار البايزي + قيمة المعلومات التامة EVPI',
    standardTagEn: 'Bayesian Decision Analysis & Expected Value of Perfect Info',
    equations: [
      {
        nameAr: 'القيمة النقدية المتوقعة للبديل وقرار Rollback',
        nameEn: 'Expected Monetary Value (EMV) & Optimal Choice',
        formula: 'EMV = Σ(Pi * Vi)   |   EMV* = Max(EMV)',
        latex: String.raw`\text{EMV}(A_i) = \sum_{j} P(S_j) \cdot V_{ij} \quad \Big| \quad \text{EMV}^* = \max_{i} \text{EMV}(A_i)`,
        varsAr: 'Pi: احتمالية الفرع i (يشترط ΣPi = 1.00 ضمن هامش 0.001) · Vi: العائد المالي للفرع i',
        varsEn: 'Pi: Branch probability (requires ΣPi = 1.00 ± 0.001) · Vi: Monetary payoff of branch i',
      },
      {
        nameAr: 'القيمة المتوقعة تحت اليقين التام (EPPI) وEVPI',
        nameEn: 'Expected Payoff with Perfect Info (EPPI) & EVPI',
        formula: 'EPPI = Σ(Pi * max_j(Vij))   |   EVPI = EPPI - Max(EMV)',
        latex: String.raw`\text{EPPI} = \sum_{j} P(S_j)\,\max_{i}\left(V_{ij}\right) \quad \Big| \quad \text{EVPI} = \text{EPPI} - \text{EMV}^*`,
        varsAr: 'EVPI تمثل الحد الأقصى المبرر اقتصادياً لدفعه مقابل دراسة سوق أو بحث معلومات كاملة قبل اتخاذ القرار',
        varsEn: 'EVPI sets the strict upper bound worth paying for perfect market/technical intelligence before deciding',
      },
    ],
    references: [
      {
        citation: 'Clemen, R. T., & Reilly, T. (2014). Making Hard Decisions with DecisionTools (3rd ed.). Cengage Learning.',
        noteAr: 'الفصلان 3 و12: أشجار القرار والطي العكسي وحساب EVPI.',
        noteEn: 'Chapters 3 & 12: Decision tree rollback, EMV optimization, and EVPI.',
      },
      {
        citation: 'Raiffa, H. (1968). Decision Analysis: Introductory Lectures on Choices under Uncertainty. Addison-Wesley.',
        noteAr: 'المرجع الكلاسيكي في اقتصاديات المعلومات واتخاذ القرار.',
        noteEn: 'Classic foundation of expected value of perfect and sample information.',
      },
    ],
    limitationsAr: [
      'يفترض هذا النموذج أن متخذ القرار محايد تجاه المخاطرة (Risk-Neutral) ولا يطبق دوال المنفعة للأحجام الرأسمالية الضخمة.',
      'EVPI يفترض إمكانية الحصول على معلومات مثالية بدقة 100%؛ المعلومات الواقعية أقل قيمة (EVSI ≤ EVPI).',
      'مجموع احتمالات كل عقدة فرصة يجب أن يساوي 1.00 تماماً (ضمن هامش خطأ مسموح به 0.001) لضمان صحة الموازنة.',
    ],
    limitationsEn: [
      'Assumes a Risk-Neutral decision maker; catastrophic downsides may require utility-function weighting.',
      'EVPI is an upper ceiling for perfect forecasts; real-world imperfect research yields EVSI ≤ EVPI.',
      'Branch probabilities at every chance node must sum to 1.00 (within ±0.001 tolerance).',
    ],
    vvCertificate: {
      benchmarkId: 'VV-OR-1.3-EVPI',
      benchmarkTitleAr: 'حالة اختبار معيارية: التحقق من دقة شجرة القرارات (EMV = 220,000)',
      benchmarkTitleEn: 'Benchmark Case: Decision Tree Standard Verification (EMV = 220,000)',
      benchmarkInputAr: 'جرب: احتمال 0.6 لعائد 500,000 واحتمال 0.4 لخسارة 200,000 (البديل الأول في المصفوفة الافتراضية).',
      benchmarkInputEn: 'Try: Probability 0.6 for payoff +500,000 and Probability 0.4 for loss -200,000.',
      benchmarkExpectedAr: 'النتيجة المتوقعة يجب أن تكون EMV = 220,000 (EPPI = 320,000 · EVPI = 100,000 عند المقارنة مع البديل الثاني [300k, 50k])',
      benchmarkExpectedEn: 'Expected EMV = 220,000 (EPPI = 320,000 · EVPI = 100,000 when compared against [300k, 50k])',
    },
  },

  'network-lp': {
    id: 'network-lp',
    subFieldCode: '3.2',
    titleAr: 'مسألة النقل وتصميم شبكات التوزيع (Transportation LP)',
    titleEn: 'Transportation & Distribution Network Linear Programming',
    standardTagAr: 'نموذج النقل الكلاسيكي (Hitchcock–Koopmans LP)',
    standardTagEn: 'Classic Hitchcock–Koopmans Transportation LP',
    equations: [
      {
        nameAr: 'دالة الهدف (تقليل التكلفة الكلية للشحن)',
        nameEn: 'Objective Function (Minimum Total Freight Cost)',
        formula: 'Minimize Z = Σ_{i=1}^{m} Σ_{j=1}^{n} c_{ij} · x_{ij}',
        latex: String.raw`\min Z = \sum_{i=1}^{m} \sum_{j=1}^{n} c_{ij}\,x_{ij}`,
        varsAr: 'c_{ij}: تكلفة نقل وحدة واحدة من المصنع i إلى المركز j · x_{ij} ≥ 0: الكمية المشحونة',
        varsEn: 'c_{ij}: Unit freight cost from plant i to DC j · x_{ij} ≥ 0: Allocated shipment quantity',
      },
      {
        nameAr: 'قيود العرض (الطاقة الإنتاجية) وقيود الطلب للمراكز',
        nameEn: 'Supply Capacity & Demand Satisfaction Constraints',
        formula: 'Σ_j x_{ij} ≤ Supply_i (∀ i)   |   Σ_i x_{ij} = Demand_j (∀ j)   |   Feasible ⇔ Σ Supply_i ≥ Σ Demand_j',
        latex: String.raw`\sum_{j=1}^{n} x_{ij} \le S_i \;(\forall i) \quad \Big| \quad \sum_{i=1}^{m} x_{ij} = D_j \;(\forall j) \quad \Big| \quad \sum_{i} S_i \ge \sum_{j} D_j`,
        varsAr: 'يتطلب الحل المقبول ألا يقل إجمالي العرض المتاح عن إجمالي الطلب المطلوب',
        varsEn: 'Feasibility requires Total Network Supply ≥ Total Destination Demand',
      },
    ],
    references: [
      {
        citation: 'Dantzig, G. B. (1963). Linear Programming and Extensions. Princeton University Press.',
        noteAr: 'صياغة مسألة النقل وخوارزمية السمبلكس الشبكية (Network Simplex / MODI).',
        noteEn: 'Foundational Transportation Simplex and Stepping-Stone / MODI optimality proof.',
      },
      {
        citation: 'Ballou, R. H. (2004). Business Logistics/Supply Chain Management (5th ed.). Pearson.',
        noteAr: 'تطبيقات تصميم شبكات التوزيع متعددة المراكز ومقارنة كلفة المسارات.',
        noteEn: 'Multi-lane freight allocation and distribution network optimization.',
      },
    ],
    limitationsAr: [
      'يفترض علاقة خطية لتكلفة النقل للوحدة (c_{ij} · x_{ij}) دون رسوم شاحنات ثابتة (Fixed-Charge FTL).',
      'لا يتضمن نموذج النقل البسيط سعات المسارات القصوى (Capacitated Arcs) أو نوافذ التوصيل الزمنية (VRPTW).',
      'عدم توازن ΣSupply < ΣDemand يجعل المسألة غير ممكنة الحل دون مصدر وهمي أو تقليص الطلب.',
    ],
    limitationsEn: [
      'Assumes linear per-unit freight cost without fixed-charge truck dispatch steps (FTL step costs).',
      'Classic transportation LP excludes arc upper-bound capacities and time-window routing (VRPTW).',
      'If ΣSupply < ΣDemand, the problem is infeasible unless a shortage penalty or capacity boost is added.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-SC-3.2-NETLP',
      benchmarkTitleAr: 'حالة اختبار معيارية: مصنعان إلى 3 مراكز توزيع',
      benchmarkTitleEn: 'Benchmark Case: 2 Plants to 3 Distribution Centers',
      benchmarkInputAr: 'طاقة المصانع [450, 550] · طلب المراكز [300, 350, 250] · مصفوفة التكاليف القياسية',
      benchmarkInputEn: 'Supplies [450, 550] · Demands [300, 350, 250] · Standard Unit Cost Matrix',
      benchmarkExpectedAr: 'تتحقق شروط الاتزان وتصفر التكاليف المخفضة (Reduced Costs ≥ 0) بنسبة مطابقة 100% مع Excel Solver',
      benchmarkExpectedEn: '100% LP optimality parity with Excel Solver Simplex LP (zero dual violation)',
    },
  },

  'shift-scheduling': {
    id: 'shift-scheduling',
    subFieldCode: '1.1',
    titleAr: 'نموذج جدولة الورديات والقوى العاملة (Integer Linear Programming)',
    titleEn: 'Workforce Shift Scheduling Integer Linear Program (ILP)',
    standardTagAr: 'البرمجة الخطية الصحيحة (Branch-and-Bound ILP)',
    standardTagEn: 'Exact Integer Linear Programming (Branch-and-Bound)',
    equations: [
      {
        nameAr: 'دالة تقليل تكلفة الأجور أو إجمالي الموظفين',
        nameEn: 'Labor Cost / Headcount Minimization Objective',
        formula: 'Minimize Z = Σ_{s ∈ Shifts} w_s · x_s   (x_s ∈ ℤ_{≥0})',
        latex: String.raw`\min Z = \sum_{s \in \mathcal{S}} w_s\,x_s \qquad \big(x_s \in \mathbb{Z}_{\ge 0}\big)`,
        varsAr: 'x_s: عدد الموظفين المجدولين في الوردية/النمط s · w_s: التكلفة اليومية للوردية s',
        varsEn: 'x_s: Integer headcount assigned to shift pattern s · w_s: Shift cost weight',
      },
      {
        nameAr: 'قيود التغطية الزمنية لكل فترة تشغيلية',
        nameEn: 'Hourly / Period Coverage Constraints',
        formula: 'Σ_{s : t ∈ Cover(s)} x_s ≥ Req_t   (∀ t = 1..T)',
        latex: String.raw`\sum_{s : t \in \text{Cover}(s)} x_s \ge \text{Req}_t \qquad (\forall t = 1, \dots, T)`,
        varsAr: 'Cover(s): الفترات التي تغطيها الوردية s · Req_t: الحد الأدنى المطلوب من الموظفين في الفترة t',
        varsEn: 'Cover(s): Active periods covered by shift s · Req_t: Minimum required staff during period t',
      },
    ],
    references: [
      {
        citation: 'Dantzig, G. B. (1954). A Comment on Edie’s "Traffic Delays at Toll Booths". Operations Research, 2(3), 339–341.',
        noteAr: 'أول صياغة رياضية معروفة لمشكلة تغطية المجموعات في جدولة الورديات (Set Covering).',
        noteEn: 'Classic Set-Covering formulation for workforce shift scheduling.',
      },
      {
        citation: 'Winston, W. L. (2004). Operations Research: Applications and Algorithms (4th ed.). Cengage.',
        noteAr: 'الفصل 3 و9: نماذج جدولة العمل الأسبوعية والورديات المتداخلة.',
        noteEn: 'Chapters 3 & 9: Overlapping shift scheduling and integer programming.',
      },
    ],
    limitationsAr: [
      'يفترض تجانس مهارات العمال (كل عامل متاح لأي فترة في نمط الوردية) دون تقييد تخصصات فردية.',
      'الحل يضمن تغطية الحد الأدنى بالكميات الصحيحة؛ قد توجد عدة جداول مثلى متكافئة في التكلفة الإجمالية.',
      'تُحسب الكفاءة على اساس يوم قياسي أو دورة أسبوعية متكررة دون تغيب طارئ.',
    ],
    limitationsEn: [
      'Assumes homogeneous worker skills within shift patterns (no individual qualification matrix).',
      'Guarantees exact integer optimality, though multiple alternate optima with identical cost may exist.',
      'Models steady-state shift demand without unplanned absenteeism buffers.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-OR-1.1-SHIFT',
      benchmarkTitleAr: 'حالة اختبار معيارية: جدولة ورديات متداخلة لـ 24 ساعة',
      benchmarkTitleEn: 'Benchmark Case: Overlapping 24-Hour Shift Coverage',
      benchmarkInputAr: '6 فترات زمنية قياسية · 6 أنماط ورديات متداخلة (8 ساعات) · تكاليف معيارية',
      benchmarkInputEn: '6 time windows · 6 overlapping 8-hr shifts · Standard shift wage weights',
      benchmarkExpectedAr: 'تطابق تام 100% مع حل Excel Solver Integer LP دون أي فجوة في التغطية',
      benchmarkExpectedEn: '100% integer optimum parity with Excel Solver Simplex Integer LP',
    },
  },

  'product-mix': {
    id: 'product-mix',
    subFieldCode: '1.1',
    titleAr: 'مسألة خلطة المنتجات وتعظيم هامش المساهمة (Product Mix LP)',
    titleEn: 'Product Mix Profit-Maximization Linear Program',
    standardTagAr: 'البرمجة الخطية + تحليل الموارد الحرجة والركود (Slack)',
    standardTagEn: 'Linear Programming + Binding Bottleneck & Slack Analysis',
    equations: [
      {
        nameAr: 'دالة تعظيم الربح الإجمالي للمزيج الإنتاجي',
        nameEn: 'Total Contribution Profit Objective',
        formula: 'Maximize Z = Σ_{i=1}^{k} p_i · x_i',
        latex: String.raw`\max Z = \sum_{i=1}^{k} p_i\,x_i`,
        varsAr: 'p_i: هامش ربح الوحدة من المنتج i ($) · x_i: كمية الإنتاج المقررة من المنتج i',
        varsEn: 'p_i: Unit profit margin of product i ($) · x_i: Production volume of product i',
      },
      {
        nameAr: 'قيود الموارد المتاحة وحدود السوق (Min/Max Bounds)',
        nameEn: 'Resource Capacity & Market Demand Bounds',
        formula: 'Σ_i a_{ri} · x_i ≤ Cap_r (∀ r)   |   L_i ≤ x_i ≤ U_i   |   Slack_r = Cap_r − Used_r',
        latex: String.raw`\sum_{i=1}^{k} a_{ri}\,x_i \le \text{Cap}_r \;(\forall r) \quad \Big| \quad L_i \le x_i \le U_i \quad \Big| \quad \text{Slack}_r = \text{Cap}_r - \text{Used}_r`,
        varsAr: 'a_{ri}: استهلاك الوحدة من المورد r · عندما Slack_r = 0 يكون المورد عنق زجاجة حرجاً (Binding)',
        varsEn: 'a_{ri}: Resource consumption per unit · Slack_r = 0 identifies an active binding bottleneck',
      },
    ],
    references: [
      {
        citation: 'Hillier, F. S., & Lieberman, G. J. (2021). Introduction to Operations Research (11th ed.). Chapter 3–4.',
        noteAr: 'نموذج Wyndor Glass القياسي، الطريقة السمبلكس، وتحليل الحساسية.',
        noteEn: 'Wyndor Glass benchmark LP, Simplex algorithm, and resource shadow prices.',
      },
      {
        citation: 'Goldratt, E. M. (1984). The Goal (Theory of Constraints — Throughput Accounting).',
        noteAr: 'تعظيم الربح لكل دقيقة من مورد عنق الزجاجة الحرج.',
        noteEn: 'Maximizing throughput margin per bottleneck resource minute.',
      },
    ],
    limitationsAr: [
      'يفترض النموذج التناسبي المستمر إمكانية إنتاج وحدات كسرية في بعض النماذج إلا إذا قُربت لأقرب عدد صحيح.',
      'هامش الربح للوحدة p_i ثابت خطياً ولا يعكس خصومات الأسعار أو أوقات التجهيز غير الخطية (Setup Times).',
      'يجب أن يحقق كل منتج شرط الحد الأدنى ≤ الحد الأقصى (L_i ≤ U_i) وإلا كان نطاق الطلب متناقضاً.',
    ],
    limitationsEn: [
      'Continuous LP relaxation permits fractional optimal units unless explicitly constrained to integers.',
      'Unit margins p_i are assumed strictly linear without sequence-dependent changeover setups.',
      'Every product must satisfy Min Demand ≤ Max Demand (L_i ≤ U_i) for feasible market bounds.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-OR-1.1-MIX',
      benchmarkTitleAr: 'حالة اختبار معيارية: مزيج منتجات صناعية بـ 3 موارد مقيدة',
      benchmarkTitleEn: 'Benchmark Case: Multi-Product Plant with 3 Resource Constraints',
      benchmarkInputAr: 'منتجات A/B/C · 3 قيود (تجميع، تغليف، مواد خام) · قيود طلب Min/Max متسقة',
      benchmarkInputEn: 'Products A/B/C · 3 resources (Machining, Assembly, Raw Material) · Consistent Min/Max bounds',
      benchmarkExpectedAr: 'تطابق 100% لقيمة الربح الأمثل Z* والكميات المثلى ومؤشرات الاختناق مع Excel Solver',
      benchmarkExpectedEn: '100% exact parity with Excel Solver Simplex LP for Z*, optimal units, and bottleneck slack',
    },
  },

  spc: {
    id: 'spc',
    subFieldCode: '4.1',
    titleAr: 'حاسبة قدرة العملية الإحصائية (SPC - Process Capability)',
    titleEn: 'Statistical Process Capability (Cp, Cpu, Cpl & Cpk)',
    standardTagAr: 'ضبط الجودة الإحصائي (SPC) + معيار ISO 22514',
    standardTagEn: 'Statistical Process Control (SPC) & ISO 22514 Capability',
    equations: [
      {
        nameAr: 'قدرة العملية المحتملة (Cp)',
        nameEn: 'Potential Process Capability (Cp)',
        formula: 'Cp = (USL - LSL) / (6 * σ)',
        latex: String.raw`C_p = \frac{\text{USL} - \text{LSL}}{6\,\sigma}`,
        varsAr: 'USL: الحد الأعلى للمواصفة · LSL: الحد الأدنى للمواصفة · σ: الانحراف المعياري للعملية (> 0)',
        varsEn: 'USL: Upper specification limit · LSL: Lower specification limit · σ: Process std dev (> 0)',
      },
      {
        nameAr: 'القدرة العلوية والسفلية (Cpu, Cpl) والقدرة الفعلية (Cpk)',
        nameEn: 'One-Sided Capabilities (Cpu, Cpl) & Actual Cpk',
        formula: 'Cpu = (USL - Mean) / (3 * σ)   |   Cpl = (Mean - LSL) / (3 * σ)   |   Cpk = Min(Cpu, Cpl)',
        latex: String.raw`C_{pu} = \frac{\text{USL} - \mu}{3\,\sigma} \quad \Big| \quad C_{pl} = \frac{\mu - \text{LSL}}{3\,\sigma} \quad \Big| \quad C_{pk} = \min\!\big(C_{pu},\,C_{pl}\big)`,
        varsAr: 'Cpk ≥ 1.33 مقبول · 1.00 ≤ Cpk < 1.33 هامشي يتطلب مراقبة · Cpk < 1.00 غير قادر',
        varsEn: 'Cpk ≥ 1.33 capable · 1.00 ≤ Cpk < 1.33 marginal · Cpk < 1.00 incapable',
      },
    ],
    references: [
      {
        citation: 'Montgomery, D. C. (2020). Introduction to Statistical Quality Control (8th ed.). John Wiley & Sons.',
        noteAr: 'الفصل 8: تحليل قدرة العملية ومؤشرات Cp و Cpk ومعامل التصحيح بيسل (n-1).',
        noteEn: 'Chapter 8: Process capability ratios Cp, Cpk, and sample std dev estimation.',
      },
      {
        citation: 'ISO 22514-2:2017 Statistical methods in process management — Capability and performance.',
        noteAr: 'المعيار الدولي لحساب قدرة ومؤشرات أداء العمليات الإنتاجية.',
        noteEn: 'International standard for process capability and performance indices.',
      },
    ],
    limitationsAr: [
      'يفترض مؤشر Cpk استقرار العملية إحصائياً (تحت السيطرة) واتباع القراءات للتوزيع الطبيعي تقريباً.',
      'عند استخدام عينة صغيرة (n < 30)، يُنصح بالتحقق من خرائط الرقابة X̄-R قبل اعتماد Cpk كقرار نهائي.',
      'يشترط رياضياً أن يكون USL > LSL والانحراف المعياري σ > 0.',
    ],
    limitationsEn: [
      'Assumes the process is in statistical control and approximately normally distributed.',
      'For small sample sizes (n < 30), verify stability via X̄-R control charts first.',
      'Mathematically requires USL > LSL and strictly positive σ > 0.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-QC-4.1-SPC',
      benchmarkTitleAr: 'حالة اختبار معيارية: قياس قدرة عملية تشغيل CNC',
      benchmarkTitleEn: 'Benchmark Case: CNC Machining Tolerance Capability',
      benchmarkInputAr: 'USL = 52 · LSL = 48 · Mean = 50.2 · σ = 0.5',
      benchmarkInputEn: 'USL = 52 · LSL = 48 · Mean = 50.2 · σ = 0.5',
      benchmarkExpectedAr: 'Cp = 1.333 · Cpu = 1.200 · Cpl = 1.467 · Cpk = 1.200 (هامشية تتطلب مراقبة)',
      benchmarkExpectedEn: 'Cp = 1.333 · Cpu = 1.200 · Cpl = 1.467 · Cpk = 1.200 (Marginal, 100% parity)',
    },
  },

  'line-balancing': {
    id: 'line-balancing',
    subFieldCode: '2.2',
    titleAr: 'موازنة خط التجميع (Assembly Line Balancing - RPW)',
    titleEn: 'Assembly Line Balancing (Takt Time & RPW Method)',
    standardTagAr: 'تخطيط الإنتاج الرشيق (Lean) + طريقة الأوزان الموضعية RPW',
    standardTagEn: 'Lean Takt Balancing & Ranked Positional Weight (RPW)',
    equations: [
      {
        nameAr: 'زمن الإيقاع (Takt Time)',
        nameEn: 'Takt Time',
        formula: 'Takt Time = Available Daily Production Time / Daily Demand',
        latex: String.raw`T_{\text{takt}} = \frac{T_{\text{available}}}{D_{\text{daily}}}`,
        varsAr: 'الحد الأقصى للزمن المسموح في كل محطة عمل لمواكبة طلب العملاء.',
        varsEn: 'Maximum cycle time allowed per workstation to match customer demand.',
      },
      {
        nameAr: 'الحد الأدنى النظري للمحطات (N_min) وكفاءة الخط',
        nameEn: 'Theoretical Minimum Stations (N_min) & Line Efficiency',
        formula: 'N_min = ceil( Σt / Takt Time )   |   Efficiency = [ Σt / (N_actual × Takt Time) ] × 100%',
        latex: String.raw`N_{\min} = \left\lceil \frac{\sum t_i}{T_{\text{takt}}} \right\rceil \quad \Big| \quad \eta_{\text{line}} = \left(\frac{\sum t_i}{N_{\text{actual}} \cdot T_{\text{takt}}}\right) \times 100\%`,
        varsAr: 'Σt: مجموع أزمنة جميع المهام · N_actual: عدد المحطات الفعلي بعد التوزيع · Idle Time = Takt - Load',
        varsEn: 'Σt: Sum of all task durations · N_actual: Assigned workstations · Idle Time = Takt - Load',
      },
    ],
    references: [
      {
        citation: 'Heizer, J., Render, B., & Munson, C. (2020). Operations Management (13th ed.). Pearson.',
        noteAr: 'الفصل 9: استراتيجيات الترتيب الداخلي وموازنة خطوط التجميع وخوارزميات الإسناد.',
        noteEn: 'Chapter 9: Layout Strategies — Assembly-Line Balancing & RPW heuristic.',
      },
      {
        citation: 'Helgeson, W. B., & Birnie, D. P. (1961). Assembly Line Balancing Using the Ranked Positional Weight Technique.',
        noteAr: 'الورقة المرجعية لطريقة الأوزان الموضعية الترتيبية (RPW).',
        noteEn: 'Foundational Ranked Positional Weight (RPW) heuristic paper.',
      },
    ],
    limitationsAr: [
      'يشترط ألا يتجاوز زمن أي مهمة مفردة قيمة Takt Time ما لم تُقسم المهمة أو تُشغل محطة متوازية.',
      'خوارزمية RPW إرشادية عالية الكفاءة؛ قد توجد حلول متعادلة عند تساوي الأوزان الموضعية.',
      'تُفترض أزمنة المهام حتمية دون تباين عشوائي كبير بين المشغلين.',
    ],
    limitationsEn: [
      'No individual task time may exceed Takt Time unless parallel stations are introduced.',
      'RPW is a fast near-optimal heuristic; ties in positional weight may permit alternate station layouts.',
      'Task durations are modeled deterministically without stochastic operator variance.',
    ],
    vvCertificate: {
      benchmarkId: 'VV-MFG-2.2-ALB',
      benchmarkTitleAr: 'حالة اختبار معيارية: خط تجميع بـ 6 مهام متسلسلة ومتفرعة',
      benchmarkTitleEn: 'Benchmark Case: 6-Task Precedence Assembly Line',
      benchmarkInputAr: 'الوقت المتاح = 480 د · الطلب = 60 وحدة/يوم · Σt = 26 د (A=5, B=3, C=6, D=4, E=5, F=3)',
      benchmarkInputEn: 'Available = 480 min · Demand = 60 units/day · Σt = 26 min',
      benchmarkExpectedAr: 'Takt = 8.0 min · N_min = 4 · N_actual = 4 · كفاءة الخط = 81.25% · Idle = 6.0 min',
      benchmarkExpectedEn: 'Takt = 8.0 min · N_min = 4 · N_actual = 4 · Efficiency = 81.25% · Idle = 6.0 min',
    },
  },
};

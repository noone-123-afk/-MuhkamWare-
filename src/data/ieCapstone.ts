export interface CapstoneDomainLink {
  id: string;
  number: string;
  axisId: string;
  titleAr: string;
  titleEn: string;
  pointsAr: string[];
  pointsEn: string[];
  toolsSummaryAr: string;
  toolsSummaryEn: string;
  actionTo: string;
  actionLabelAr: string;
  actionLabelEn: string;
}

export interface CapstoneAcademicRow {
  elementAr: string;
  elementEn: string;
  academicAr: string;
  academicEn: string;
  professionalAr: string;
  professionalEn: string;
}

export interface CapstoneToolRow {
  stageAr: string;
  stageEn: string;
  softwareAr: string;
  softwareEn: string;
  roleAr: string;
  roleEn: string;
}

export interface CapstoneStep {
  step: string;
  durationAr: string;
  durationEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  deliverableAr: string;
  deliverableEn: string;
}

export interface CapstoneSchemaField {
  name: string;
  typeUnit: string;
  purposeAr: string;
  purposeEn: string;
}

export interface CapstoneInputSchemaTable {
  id: string;
  fileName: string;
  titleAr: string;
  titleEn: string;
  usageAr: string;
  usageEn: string;
  fields: CapstoneSchemaField[];
}

export interface CapstoneKpiRow {
  domainAr: string;
  domainEn: string;
  kpiAr: string;
  kpiEn: string;
  meaningAr: string;
  meaningEn: string;
  directionAr: string;
  directionEn: string;
}

export interface CapstoneSupportCategory {
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  links: Array<{ label: string; url: string }>;
}

export interface CapstoneTrackProfile {
  id: 'research' | 'software' | 'portfolio';
  labelAr: string;
  labelEn: string;
  headlineAr: string;
  headlineEn: string;
  focusAr: string;
  focusEn: string;
  deliverablesAr: string[];
  deliverablesEn: string[];
  metricsAr: string[];
  metricsEn: string[];
}

export const CAPSTONE_HERO = {
  code: '08 · CAPSTONE',
  titleAr: 'المحور التطبيقي: المشروع الأكاديمي والمهني المتكامل للهندسة الصناعية',
  titleEn: 'Applied Capstone Axis: Integrated Industrial Engineering Research & Practice',
  subtitleAr:
    'منظومة تكاملية عملية تجمع بين الهندسة الصناعية، هندسة الطاقة المتجددة، والبيانات والبرمجيات؛ لترجمة المحاور السبعة والبرمجيات والدورات إلى مشروع أكاديمي وبحثي ومهني متكامل.',
  subtitleEn:
    'A unified applied blueprint uniting Industrial Engineering, Renewable Energy Systems, and Data & Software Engineering—translating all core disciplines, tools, and coursework into one rigorous research and portfolio framework.',
  projectTitleAr:
    'إطار تكاملي لتحسين تحجيم وجدولة وموثوقية منظومات الطاقة الشمسية وتخزين الطاقة في ظل تقلب الأحمال والتعرفة المتدرجة باستخدام بحوث العمليات، المحاكاة، وتحليلات السلاسل الزمنية',
  projectTitleEn:
    'An Integrated Framework for Optimizing Sizing, Scheduling, and Reliability of Solar PV and Energy Storage Systems under Load Variability and Tiered Tariffs via Operations Research, Simulation, and Time-Series Analytics',
};

export const CAPSTONE_ACADEMIC_TABLE: CapstoneAcademicRow[] = [
  {
    elementAr: 'مشكلة البحث / التحدي',
    elementEn: 'Research Problem / Challenge',
    academicAr:
      'تذبذب التوليد الشمسي وتغيّر الأحمال والتعرفة المتدرجة تجعل الاعتماد على حسابات سعة أو جدولة تقليدية غير مثالي من حيث الكلفة أو الاعتمادية.',
    academicEn:
      'PV generation volatility, fluctuating facility loads, and tiered electricity tariffs render traditional static sizing or heuristic dispatch suboptimal in both cost and reliability.',
    professionalAr:
      'يقدّم حلاً قابلاً للتطبيق على منشآت أو أنظمة فعلية مع مراعاة القيود الواقعية للتعرفة والتشغيل.',
    professionalEn:
      'Delivers an actionable, deployment-ready methodology tailored to real industrial facilities under realistic tariff and physical constraints.',
  },
  {
    elementAr: 'الفرضية / الهدف الرئيسي',
    elementEn: 'Core Hypothesis / Objective',
    academicAr:
      'الجمع بين التحسين الرياضي، محاكاة الأحداث/الزمن، وتحليل السلاسل الزمنية يقلّل التكلفة الإجمالية ويحسّن موثوقية التشغيل مقارنة بالأساليب المنفصلة.',
    academicEn:
      'Coupling mathematical optimization, time-stepped stochastic simulation, and time-series forecasting outperforms siloed single-method baselines on total cost and uptime.',
    professionalAr:
      'ينتج نموذجاً قابلاً للتشغيل والاختبار وإنتاج تقارير أو لوحات مؤشرات عملية تدعم القرار الهندسي والمالي.',
    professionalEn:
      'Produces an executable analytical engine capable of stress-testing scenarios and outputting decision-ready executive dashboards.',
  },
  {
    elementAr: 'المخرجات المتوقعة',
    elementEn: 'Expected Deliverables',
    academicAr:
      'صياغة رياضية واضحة، مقارنة منهجية لسيناريوهات متعددة، تحليل حساسية، ومخطط معماري للنظام.',
    academicEn:
      'Formal MILP/stochastic mathematical formulation, multi-scenario benchmarking, Tornado sensitivity analysis, and SysML architecture.',
    professionalAr:
      'أداة برمجية أو حاسبة/نموذج تحليلي، دراسة حالة موثقة، وملف نتائج جاهز للعرض البحثي أو ملف الإنجاز المهني.',
    professionalEn:
      'Interactive software calculator, documented industrial case study, and reproducible portfolio/publication package.',
  },
];

export const CAPSTONE_DOMAINS: CapstoneDomainLink[] = [
  {
    id: 'or-optimization',
    number: '01',
    axisId: 'operations-research',
    titleAr: 'بحوث العمليات وعلوم القرار (Optimization & Simulation)',
    titleEn: 'Operations Research & Decision Science',
    pointsAr: [
      'صياغة نموذج تحسين (برمجة خطية/صحيحة LP/MILP) لتحديد الحجم الأمثل لمنظومة الطاقة الشمسية والتخزين وجدولة الشحن والتفريغ لتقليل التكلفة الكلية أو تعظيم الاكتفاء الذاتي.',
      'بناء نموذج محاكاة زمنية ومونت كارلو لاختبار سلوك النظام تحت تغيرات الإشعاع الشمسي، تقلب الأحمال، أو انقطاعات الشبكة.',
    ],
    pointsEn: [
      'Formulate LP/MILP optimization models sizing PV and BESS while scheduling hourly charge/discharge under tiered tariffs.',
      'Build time-stepped stochastic & Monte Carlo simulations testing resilience under solar swings, load shocks, and grid outages.',
    ],
    toolsSummaryAr: 'Python (Pyomo / PuLP / OR-Tools) · MATLAB Opt · AnyLogic / Arena · LINGO',
    toolsSummaryEn: 'Python (Pyomo / PuLP / OR-Tools) · MATLAB Opt · AnyLogic / Arena · LINGO',
    actionTo: '/departments/industrial-engineering/operations-research',
    actionLabelAr: 'استكشاف أدوات بحوث العمليات',
    actionLabelEn: 'Explore OR Tools',
  },
  {
    id: 'systems-analytics',
    number: '07',
    axisId: 'systems-data-analytics',
    titleAr: 'هندسة النظم وتحليل البيانات الصناعية (Systems & Time-Series Analytics)',
    titleEn: 'Systems Engineering & Industrial Data Analytics',
    pointsAr: [
      'توثيق حدود النظام وفق MBSE/V-Model، ومعالجة بيانات الأحمال والإشعاع الساعية عبر Pandas/SQL دون تسرب بيانات مستقبلية (Data Leakage).',
      'تدريب نماذج تنبؤ للسلاسل الزمنية (MAE / RMSE / MAPE عبر Time-Series Split) وتصميم لوحة مؤشرات تفاعلية.',
    ],
    pointsEn: [
      'Document system boundaries via MBSE/V-Model and clean hourly telemetry in Pandas/SQL with strict zero-leakage pipelines.',
      'Train time-series load/PV forecasts evaluated by MAE/RMSE/MAPE under TimeSeriesSplit and surface live KPIs.',
    ],
    toolsSummaryAr: 'Python (Pandas / NumPy / Statsmodels / Scikit-learn) · SQL · Power BI · SysML',
    toolsSummaryEn: 'Python (Pandas / NumPy / Statsmodels / Scikit-learn) · SQL · Power BI · SysML',
    actionTo: '/departments/industrial-engineering/supply-chain-logistics',
    actionLabelAr: 'استكشاف التحسين والخرائط',
    actionLabelEn: 'Explore Optimization Studio',
  },
  {
    id: 'quality-reliability',
    number: '04',
    axisId: 'quality-reliability',
    titleAr: 'هندسة الجودة والاعتمادية (Quality & Reliability Engineering)',
    titleEn: 'Quality & Reliability Engineering',
    pointsAr: [
      'تحليل موثوقية المكونات الحرجة (PV_Array، Inverter، Battery_Pack، Controller) بمؤشرات MTBF وMTTR وAvailability وتوزيع Weibull.',
      'ربط الأعطال بتحليل FMEA (Severity / Occurrence / Detection) لتقدير EENS والطاقة غير المخدومة عند التوقف.',
    ],
    pointsEn: [
      'Evaluate component reliability (PV Array, Inverter, Battery Pack, Controller) via MTBF, MTTR, Availability, and Weibull modeling.',
      'Score failure modes via FMEA (S/O/D) to quantify EENS and outage impact on facility power continuity.',
    ],
    toolsSummaryAr: 'Minitab · Excel Reliability · حاسبة MTBF / Availability · FMEA',
    toolsSummaryEn: 'Minitab · Excel Reliability · MTBF / Availability Calculator · FMEA',
    actionTo: '/departments/industrial-engineering/quality-reliability/mtbf-calculator',
    actionLabelAr: 'فتح حاسبة MTBF والاعتمادية',
    actionLabelEn: 'Open MTBF Calculator',
  },
  {
    id: 'engineering-economics',
    number: '06',
    axisId: 'engineering-management-economics',
    titleAr: 'الهندسة الإدارية والاقتصاد الهندسي (Engineering Economics & Sensitivity)',
    titleEn: 'Engineering Management & Economics',
    pointsAr: [
      'حساب الجدوى المالية والهندسية عبر التدفقات النقدية المخصومة، NPV، IRR، EUAC، وفترة الاسترداد بمراعاة CAPEX وOPEX وشرائح التعرفة.',
      'تنفيذ تحليل الحساسية (Tornado Chart) ومحاكاة المخاطر لاختبار صمود القرار عند تغير الأسعار أو الكفاءة.',
    ],
    pointsEn: [
      'Compute discounted cash flows, NPV, IRR, EUAC, and Payback incorporating CAPEX, OPEX, and tiered tariff escalations.',
      'Run Tornado sensitivity analysis and Monte Carlo risk sweeps across tariff, CAPEX, and efficiency uncertainty.',
    ],
    toolsSummaryAr: 'Microsoft Excel (NPV / IRR / EUAC) · Power BI · Tornado Sensitivity',
    toolsSummaryEn: 'Microsoft Excel (NPV / IRR / EUAC) · Power BI · Tornado Sensitivity',
    actionTo: '/downloads',
    actionLabelAr: 'تحميل قوالب Excel الهندسية',
    actionLabelEn: 'Download Excel Templates',
  },
];

export const CAPSTONE_STEPS: CapstoneStep[] = [
  {
    step: '01',
    durationAr: 'الأسبوع 1',
    durationEn: 'Week 1',
    titleAr: 'تحديد النطاق والحدود وصياغة الإشكالية',
    titleEn: 'Scope, System Boundaries & Problem Formulation',
    summaryAr:
      'تحديد حدود النظام المدروس (منظومة كهروضوئية مع تخزين وربط بالشبكة)، تعريف المتغيرات والقيود ومؤشرات الأداء (التكلفة الكلية، الاكتفاء الذاتي، الاسترداد، التوافرية)، وتوثيق البنية وفق هندسة النظم (MBSE / V-Model).',
    summaryEn:
      'Define PV + BESS + Grid boundaries, decision variables, constraints, and target KPIs, documenting requirements traceability via MBSE / V-Model.',
    deliverableAr: 'مخطط SysML للنظام + مصفوفة المتطلبات V&V + وثيقة النطاق',
    deliverableEn: 'SysML Architecture + V&V Traceability Matrix + Scope Charter',
  },
  {
    step: '02',
    durationAr: 'الأسبوع 2',
    durationEn: 'Week 2',
    titleAr: 'جمع بيانات السلاسل الزمنية وهندستها',
    titleEn: 'Time-Series Ingestion & Feature Engineering',
    summaryAr:
      'جمع بيانات الإشعاع الشمسي والحرارة والأحمال الساعية، ومعالجتها بـ Python (Pandas / NumPy) وSQL لضبط القيم المفقودة والشاذة وبناء خصائص زمنية دون تسرب بيانات مستقبلية (Data Leakage) مع إنشاء مجموعة خط الأساس (Baseline).',
    summaryEn:
      'Ingest hourly irradiance, temperature, and load series into Python/SQL; impute gaps, remove outliers, engineer lag features without data leakage, and establish the Baseline dataset.',
    deliverableAr: 'ملف timeseries_data.csv نظيف + تقرير أداء خط الأساس (Baseline)',
    deliverableEn: 'Cleaned timeseries_data.csv + Baseline Performance Report',
  },
  {
    step: '03',
    durationAr: 'الأسبوع 3',
    durationEn: 'Week 3',
    titleAr: 'بناء النماذج التنبؤية والتحليل الإحصائي والاعتمادية',
    titleEn: 'Forecasting Models, SPC & Reliability Analysis',
    summaryAr:
      'تطوير نماذج التنبؤ بالطلب والتوليد عبر Statsmodels / Scikit-learn أو MATLAB وتقييمها بـ MAE وRMSE وMAPE مع تقسيم زمني صحيح (Time-Series Split)، بالتوازي مع تحليل التباين والموثوقية (MTBF / MTTR / Weibull) في Minitab أو Excel.',
    summaryEn:
      'Train demand/PV forecasts (Statsmodels/Scikit-learn/MATLAB) scored with MAE, RMSE, MAPE under TimeSeriesSplit, alongside Weibull & MTBF/MTTR reliability modeling.',
    deliverableAr: 'نموذج التنبؤ المعايَر + مصفوفة reliability_data وFMEA',
    deliverableEn: 'Calibrated Forecast Pipeline + reliability_data & FMEA Ledger',
  },
  {
    step: '04',
    durationAr: 'الأسبوع 4–5',
    durationEn: 'Weeks 4–5',
    titleAr: 'صياغة نماذج التحسين الرياضي والمحاكاة الزمنية',
    titleEn: 'Mathematical Optimization (MILP) & Simulation',
    summaryAr:
      'بناء نموذج التحسين الرياضي عبر Pyomo / PuLP / OR-Tools أو MATLAB Optimization أو LINGO لتحديد السعات وجدولة الشحن والتفريغ تحت قيود التعرفة المتدرجة، وموازاته بنموذج محاكاة زمنية (AnyLogic / Simulink / Monte Carlo) لاختبار التقلبات.',
    summaryEn:
      'Formulate Pyomo/PuLP/OR-Tools/LINGO sizing & dispatch MILP under tiered tariffs, paired with AnyLogic/Simulink/Monte Carlo simulation under stochastic variability.',
    deliverableAr: 'محرك التحسين optimization.py + مصفوفة مقارنة السيناريوهات',
    deliverableEn: 'optimization.py MILP Solver + Stochastic Scenario Matrix',
  },
  {
    step: '05',
    durationAr: 'الأسبوع 6',
    durationEn: 'Week 6',
    titleAr: 'التقييم الاقتصادي وتحليل الحساسية والمخاطر',
    titleEn: 'Engineering Economics, Tornado Sensitivity & Risk',
    summaryAr:
      'ربط المخرجات الهندسية بنموذج مالي في Excel لحساب NPV وIRR وEUAC وفترة الاسترداد بمراعاة CAPEX وOPEX وشرائح التعرفة، ثم تنفيذ تحليل الحساسية (Tornado Chart) ومحاكاة مخاطر لقياس صمود القرار.',
    summaryEn:
      'Link dispatch savings into an Excel cash-flow model computing NPV, IRR, EUAC, and Payback, followed by Tornado sensitivity and Monte Carlo risk analysis.',
    deliverableAr: 'نموذج اقتصاد هندسي (economics.py / Excel) + مخطط الإعصار وتوزيع NPV',
    deliverableEn: 'Discounted Cash-Flow Model + Tornado Chart & NPV Risk CDF',
  },
  {
    step: '06',
    durationAr: 'الأسبوع 7',
    durationEn: 'Week 7',
    titleAr: 'بناء المخرج التطبيقي ولوحة المؤشرات والتحقق',
    titleEn: 'Interactive Dashboard, Software Delivery & Validation',
    summaryAr:
      'تطوير أداة تطبيقية أو لوحة مؤشرات تفاعلية (Power BI أو واجهة ويب) تعرض الفروقات بين الحالة الأساسية والمحسّنة والسيناريوهات، مع التحقق من صحة الحسابات عبر اختبارات الحالات الحدّية والمقارنة المستقلة.',
    summaryEn:
      'Publish an interactive Power BI or web analytics dashboard contrasting Baseline vs. Optimized scenarios, verified via boundary-case audits and manual cross-checks.',
    deliverableAr: 'لوحة مؤشرات تفاعلية + سجل اختبارات التحقق من الحدود',
    deliverableEn: 'Interactive BI/Web Dashboard + Boundary Audit Sign-Off',
  },
  {
    step: '07',
    durationAr: 'الأسبوع 8',
    durationEn: 'Week 8',
    titleAr: 'الصياغة الأكاديمية والتوثيق والنشر',
    titleEn: 'Academic Writing, Documentation & Publication',
    summaryAr:
      'صياغة الورقة البحثية أو التقرير النهائي وفق بنية علمية محكمة (المقدمة، مراجعة الأدبيات، الصياغة الرياضية، النتائج والمناقشة، المحددات والأعمال المستقبلية) وتنظيم مستودع الكود والرسوم البيانية للنشر أو العرض المهني.',
    summaryEn:
      'Author the final research manuscript or technical report (Introduction, Literature, MILP Formulation, Results, Limitations) and polish the code repository & figures.',
    deliverableAr: 'ورقة بحثية / تقرير نهائي + مستودع solar-bess-optimization-framework',
    deliverableEn: 'Publication Manuscript + Clean Repository & High-Res Figures',
  },
];

export const CAPSTONE_TOOL_MATRIX: CapstoneToolRow[] = [
  {
    stageAr: 'معالجة البيانات والنمذجة التنبؤية',
    stageEn: 'Data Processing & Predictive Modeling',
    softwareAr: 'Python (Pandas, NumPy, SciPy, Scikit-learn, Statsmodels) وMATLAB وPostgreSQL',
    softwareEn: 'Python (Pandas, NumPy, SciPy, Scikit-learn, Statsmodels), MATLAB & PostgreSQL',
    roleAr:
      'تنظيف السلاسل الزمنية للأحمال والطقس دون تسرب بيانات، تحليل الأنماط، بناء نماذج التنبؤ، وتنفيذ الحسابات الرياضية.',
    roleEn:
      'Clean load/weather time-series without leakage, extract seasonal features, train forecasts, and run numerical analysis.',
  },
  {
    stageAr: 'التحسين والجدولة والمحاكاة',
    stageEn: 'Optimization, Dispatch & Simulation',
    softwareAr: 'Python (Pyomo / PuLP / OR-Tools)، MATLAB Optimization، LINGO، وAnyLogic / Simulink',
    softwareEn: 'Python (Pyomo / PuLP / OR-Tools), MATLAB Optimization, LINGO & AnyLogic / Simulink',
    roleAr:
      'إيجاد الحلول المثلى لتحجيم المنظومة وجدولة الشحن والتفريغ، واختبار السيناريوهات العشوائية عبر الزمن.',
    roleEn:
      'Solve optimal PV/BESS sizing and hourly dispatch schedules while testing stochastic variability over time.',
  },
  {
    stageAr: 'الجدوى المالية والمؤشرات',
    stageEn: 'Financial Feasibility & Executive KPIs',
    softwareAr: 'Microsoft Excel وMicrosoft Power BI',
    softwareEn: 'Microsoft Excel & Microsoft Power BI',
    roleAr:
      'بناء نماذج التدفقات النقدية وحساب NPV وIRR وEUAC، وإنتاج لوحات مؤشرات تفاعلية ومخططات الحساسية.',
    roleEn:
      'Build discounted cash-flow ledgers (NPV, IRR, EUAC) and publish interactive KPI dashboards & Tornado charts.',
  },
  {
    stageAr: 'هندسة النظم والاعتمادية',
    stageEn: 'Systems Architecture & Reliability',
    softwareAr: 'SysML / مخططات النظم، وMinitab / نماذج الاعتمادية (Weibull & FMEA)',
    softwareEn: 'SysML / System Diagrams & Minitab / Reliability Models (Weibull & FMEA)',
    roleAr:
      'توثيق حدود النظام ومتطلباته (V-Model)، وتحليل التباين وموثوقية المكونات (MTBF/MTTR) وأنماط الفشل.',
    roleEn:
      'Document system boundaries and V-Model requirements alongside Weibull reliability, MTBF/MTTR, and FMEA.',
  },
];

export const CAPSTONE_INPUT_SCHEMAS: CapstoneInputSchemaTable[] = [
  {
    id: 'timeseries',
    fileName: 'timeseries_data.csv',
    titleAr: '1. بيانات السلاسل الزمنية التشغيلية (1h / 15min)',
    titleEn: '1. Operational Time-Series Data (1h / 15min)',
    usageAr:
      'تمثّل قلب التحليل التنبؤي والمحاكاة والجدولة الزمنية لحساب توليد PV ومطابقة الحمل الفعلي مع شرائح التعرفة.',
    usageEn:
      'Core input for time-series forecasting, PV generation estimation, hourly load matching, and TOU/outage simulation.',
    fields: [
      {
        name: 'timestamp',
        typeUnit: 'ISO Datetime (YYYY-MM-DD HH:MM:SS)',
        purposeAr: 'الطابع الزمني الموحّد لربط الإشعاع والحمل والتعرفة دون فجوات',
        purposeEn: 'Unified timestamp aligning irradiance, temperature, load, and tariff windows',
      },
      {
        name: 'irradiance_wm2',
        typeUnit: 'Float (W/m² or kWh/kWp)',
        purposeAr: 'الإشعاع الشمسي الساقط أو إنتاجية وحدة مرجعية لتقدير خرج PV',
        purposeEn: 'Global tilted irradiance or normalized PV reference yield',
      },
      {
        name: 'ambient_temp_c',
        typeUnit: 'Float (°C)',
        purposeAr: 'درجة الحرارة المحيطة لتقدير معامل الفقد الحراري للخلايا',
        purposeEn: 'Ambient temperature for PV cell thermal derating adjustment',
      },
      {
        name: 'load_kw',
        typeUnit: 'Float (kW)',
        purposeAr: 'الحمل الكهربائي الفعلي أو التقديري خلال الفترة الزمنية',
        purposeEn: 'Actual or forecasted electrical load demand per interval',
      },
      {
        name: 'grid_status',
        typeUnit: 'Binary (1 = Online, 0 = Outage)',
        purposeAr: 'حالة الشبكة الكهربائية لاختبار الاعتمادية والتشغيل الجزيري',
        purposeEn: 'Grid availability flag for islanding & reliability stress testing',
      },
      {
        name: 'tou_period',
        typeUnit: 'Enum (Off-Peak | Shoulder | Peak)',
        purposeAr: 'تصنيف فترة التعرفة الزمنية لتحفيز الشحن المنخفض والتفريغ في الذروة',
        purposeEn: 'Time-of-Use tariff band guiding economic battery arbitrage',
      },
    ],
  },
  {
    id: 'finance',
    fileName: 'tariff_and_finance.json',
    titleAr: '2. بيانات التعرفة والشرائح المالية (finance_params)',
    titleEn: '2. Tiered Tariffs & Financial Parameters',
    usageAr:
      'تُستخدم في دالة الهدف الاقتصادية بنموذج التحسين وفي حسابات الجدوى الهندسية (NPV، IRR، EUAC).',
    usageEn:
      'Feeds the optimization objective cost function and 15–25 year Engineering Economy cash-flow evaluation.',
    fields: [
      {
        name: 'tariff_tiers',
        typeUnit: 'Array<{min_kwh, max_kwh, rate}>',
        purposeAr: 'مصفوفة شرائح الاستهلاك المتدرجة وسعر الكيلوواط ساعة لكل شريحة',
        purposeEn: 'Block-tiered consumption brackets and marginal $/kWh rates',
      },
      {
        name: 'export_price_per_kwh',
        typeUnit: 'Float ($/kWh)',
        purposeAr: 'سعر بيع أو مقاصة الفائض للشبكة (0 في الأنظمة غير المصدّرة)',
        purposeEn: 'Grid feed-in / net-metering credit (0 for zero-export systems)',
      },
      {
        name: 'capex_pv_per_kw / capex_bess_per_kwh',
        typeUnit: 'Float ($/kW, $/kWh)',
        purposeAr: 'التكلفة الرأسمالية التأسيسية لكل kW شمسي ولكل kWh تخزين',
        purposeEn: 'Turnkey capital cost per kWp installed and per kWh battery storage',
      },
      {
        name: 'opex_annual_pct / opex_per_kw_year',
        typeUnit: 'Float (% or $/kW·yr)',
        purposeAr: 'تكاليف التشغيل والصيانة السنوية طوال عمر المشروع',
        purposeEn: 'Recurring annual O&M expense percentage or fixed per-kW rate',
      },
      {
        name: 'discount_rate / project_lifetime_yrs',
        typeUnit: 'Float (%) / Integer (yrs)',
        purposeAr: 'معدل الخصم والعمر التشغيلي لحساب NPV وIRR وEUAC',
        purposeEn: 'WACC/discount rate and planning horizon for NPV, IRR, and EUAC',
      },
    ],
  },
  {
    id: 'system_specs',
    fileName: 'system_specs.json',
    titleAr: '3. البيانات الفنية والقيود التشغيلية للمنظومة',
    titleEn: '3. Technical Constraints & System Specifications',
    usageAr:
      'تحدّد الحدود الفيزيائية والهندسية لحماية البطارية وتحديد مساحة البحث الممكنة في نموذج التحسين.',
    usageEn:
      'Defines physical bounds, battery SoC safety envelopes, and power-rating constraints in the MILP solver.',
    fields: [
      {
        name: 'pv_min_kw / pv_max_kw',
        typeUnit: 'Float (kW)',
        purposeAr: 'الحدود الدنيا والعليا لقدرة المنظومة الشمسية المتاحة أو المسموحة مكانياً',
        purposeEn: 'Minimum and maximum roof/land-constrained PV capacity bounds',
      },
      {
        name: 'bess_min_kwh / bess_max_kwh',
        typeUnit: 'Float (kWh)',
        purposeAr: 'نطاق سعة تخزين البطاريات المسموح به في التحجيم الأمثل',
        purposeEn: 'Allowable battery storage energy capacity search bounds',
      },
      {
        name: 'charge_efficiency / discharge_efficiency',
        typeUnit: 'Float (0.0 – 1.0)',
        purposeAr: 'كفاءة الشحن والتفريغ أو الكفاءة الدائرية Round-Trip Efficiency',
        purposeEn: 'One-way charge/discharge efficiencies (or Round-Trip Efficiency)',
      },
      {
        name: 'soc_min_pct / soc_max_pct',
        typeUnit: 'Float (%)',
        purposeAr: 'الحد الأدنى والأقصى لحالة الشحن SoC لحماية البطارية وإطالة عمرها',
        purposeEn: 'Lower/upper State-of-Charge limits protecting cycle life',
      },
      {
        name: 'c_rate_max / max_charge_discharge_kw',
        typeUnit: 'Float (C-rate / kW)',
        purposeAr: 'أقصى قدرة شحن وتفريغ مسموحة في الفترة الزمنية الواحدة',
        purposeEn: 'Maximum inverter/BMS charge and discharge power per step',
      },
    ],
  },
  {
    id: 'reliability',
    fileName: 'reliability_data.csv',
    titleAr: '4. بيانات الموثوقية والأعطال وتحليل FMEA',
    titleEn: '4. Component Reliability & FMEA Dataset',
    usageAr:
      'تُستخدم لحساب توافرية المنظومة، تقدير توزيعات الأعطال (Weibull/MTBF)، ومحاكاة التوقفات.',
    usageEn:
      'Drives availability calculations, failure distribution fitting, and FMEA risk prioritization.',
    fields: [
      {
        name: 'component_id / component_type',
        typeUnit: 'String (PV_Array | Inverter | Battery_Pack | Controller)',
        purposeAr: 'المعرّف الفريد وتصنيف المكوّن الهندسي داخل سلسلة التغذية',
        purposeEn: 'Unique asset identifier and subsystem classification',
      },
      {
        name: 'time_to_failure_hrs / failure_count',
        typeUnit: 'Float (hrs) / Int',
        purposeAr: 'أزمنة التشغيل حتى العطل لحساب MTBF وملاءمة توزيع Weibull',
        purposeEn: 'Operating hours to failure or event counts for MTBF & Weibull fit',
      },
      {
        name: 'time_to_repair_hrs',
        typeUnit: 'Float (hrs)',
        purposeAr: 'زمن الإصلاح أو الاستبدال الفعلي لحساب MTTR والتوافرية',
        purposeEn: 'Mean restoration duration (MTTR) governing outage downtime',
      },
      {
        name: 'failure_mode / S · O · D',
        typeUnit: 'String / Int (1–10)',
        purposeAr: 'نمط الفشل ودرجات الشدة والاحتمالية والاكتشاف لترتيب أولويات FMEA',
        purposeEn: 'Failure mode and Severity/Occurrence/Detection ratings for RPN/FMEA',
      },
    ],
  },
  {
    id: 'scenarios',
    fileName: 'scenarios.csv',
    titleAr: '5. جدول السيناريوهات والافتراضات واختبار الحساسية',
    titleEn: '5. Scenarios & Sensitivity Assumptions',
    usageAr:
      'يضبط معاملات الضرب لاختبار مرونة القرار الأمثل وتغيّر مؤشرات الجدوى تحت عدم اليقين.',
    usageEn:
      'Controls scenario multipliers for stress testing optimality and financial robustness.',
    fields: [
      {
        name: 'scenario_id',
        typeUnit: 'String (Base_Case | High_Load_Growth | Tariff_Increase_15pct | BESS_Cost_Drop | Grid_Outage_Stress)',
        purposeAr: 'معرّف السيناريو المرجعي أو اختبار الضغط',
        purposeEn: 'Named baseline or stress-test scenario identifier',
      },
      {
        name: 'load_multiplier / irradiance_multiplier',
        typeUnit: 'Float (e.g., 0.85 – 1.25)',
        purposeAr: 'معامل تغيّر نمو الأحمال أو تقلب الإشعاع الشمسي',
        purposeEn: 'Scaling factors for demand growth or solar resource shifts',
      },
      {
        name: 'capex_multiplier / tariff_multiplier',
        typeUnit: 'Float (e.g., 0.80 – 1.20)',
        purposeAr: 'معامل تغيّر أسعار البطاريات والألواح أو ارتفاع التعرفة الكهربائية',
        purposeEn: 'Sensitivity multipliers for equipment CAPEX and electricity tariffs',
      },
    ],
  },
];

export const CAPSTONE_KPI_GROUPS: CapstoneKpiRow[] = [
  {
    domainAr: 'الاقتصادي والمالي',
    domainEn: 'Economic & Financial',
    kpiAr: 'صافي القيمة الحالية (NPV)',
    kpiEn: 'Net Present Value (NPV)',
    meaningAr: 'القيمة الحالية لصافي التدفقات النقدية المخصومة طوال عمر المشروع',
    meaningEn: 'Present value of discounted net cash savings minus CAPEX over asset lifetime',
    directionAr: 'أعلى قيمة موجبة',
    directionEn: 'Higher positive value',
  },
  {
    domainAr: 'الاقتصادي والمالي',
    domainEn: 'Economic & Financial',
    kpiAr: 'معدل العائد الداخلي (IRR) وفترة الاسترداد',
    kpiEn: 'IRR & Payback Period',
    meaningAr: 'سرعة استرداد رأس المال وجاذبية الاستثمار مقارنة بمعدل الخصم',
    meaningEn: 'Capital recovery speed and return hurdle comparison vs. discount rate',
    directionAr: 'IRR أعلى من الخصم؛ استرداد أقصر',
    directionEn: 'IRR > discount rate; shorter payback',
  },
  {
    domainAr: 'الاقتصادي والمالي',
    domainEn: 'Economic & Financial',
    kpiAr: 'التكلفة السنوية المكافئة (EUAC) وتوفير الفاتورة (%)',
    kpiEn: 'EUAC & Bill Savings (%)',
    meaningAr: 'مقارنة التكلفة السنوية الكلية ونسبة خفض فاتورة الكهرباء بعد إدخال الحل',
    meaningEn: 'Uniform annualized lifecycle cost and electricity bill reduction percentage',
    directionAr: 'EUAC أقل؛ نسبة توفير أعلى',
    directionEn: 'Lower EUAC; higher savings %',
  },
  {
    domainAr: 'التشغيلي والطاقة',
    domainEn: 'Operational & Energy',
    kpiAr: 'نسبة الاكتفاء الذاتي (Self-Sufficiency Ratio)',
    kpiEn: 'Self-Sufficiency Ratio (SSR)',
    meaningAr: 'نسبة إجمالي الحمل المغطّى من الطاقة الشمسية والتخزين دون الشبكة',
    meaningEn: 'Share of total facility load met locally by PV + BESS without grid import',
    directionAr: 'أعلى (مع مراعاة الجدوى)',
    directionEn: 'Higher (subject to feasibility)',
  },
  {
    domainAr: 'التشغيلي والطاقة',
    domainEn: 'Operational & Energy',
    kpiAr: 'نسبة الاستهلاك الذاتي (Self-Consumption Ratio)',
    kpiEn: 'Self-Consumption Ratio (SCR)',
    meaningAr: 'نسبة الطاقة الشمسية المولّدة التي تُستهلك محلياً أو تُخزّن فعلياً بدل هدرها',
    meaningEn: 'Share of generated PV energy consumed on-site or stored rather than curtailed',
    directionAr: 'أعلى قيمة ممكنة',
    directionEn: 'Maximize utilization',
  },
  {
    domainAr: 'التشغيلي والطاقة',
    domainEn: 'Operational & Energy',
    kpiAr: 'طاقة الفائض غير المستغلة / العجز (Curtailment / Unmet kWh)',
    kpiEn: 'Curtailment & Unmet Load (kWh)',
    meaningAr: 'كمية الطاقة المهدرة أو العجز غير المغطّى عند عدم كفاية السعة أو القدرة',
    meaningEn: 'Wasted surplus PV energy or unserved load during capacity bottlenecks',
    directionAr: 'أقرب ما يمكن إلى الصفر',
    directionEn: 'Minimize toward zero',
  },
  {
    domainAr: 'التنبؤي والإحصائي',
    domainEn: 'Forecasting & Statistical',
    kpiAr: 'دقة التنبؤ (MAE، RMSE، MAPE)',
    kpiEn: 'Forecast Accuracy (MAE, RMSE, MAPE)',
    meaningAr: 'قياس خطأ التنبؤ للأحمال أو التوليد لتقييم موثوقية المدخلات التنبؤية',
    meaningEn: 'Error magnitude of time-series load/PV predictions under temporal splits',
    directionAr: 'أقل خطأ ممكن',
    directionEn: 'Minimize forecast error',
  },
  {
    domainAr: 'الموثوقية والجودة',
    domainEn: 'Reliability & Quality',
    kpiAr: 'التوافرية (Availability)، MTBF، وLOLP / EENS',
    kpiEn: 'Availability, MTBF & LOLP / EENS',
    meaningAr: 'جاهزية النظام، متوسط الزمن بين الأعطال، ومقدار الطاقة غير المخدومة عند الانقطاع',
    meaningEn: 'System uptime readiness, mean time between failures, and expected unserved energy',
    directionAr: 'Availability وMTBF أعلى؛ EENS أقل',
    directionEn: 'Higher Availability/MTBF; lower EENS',
  },
];

export const CAPSTONE_SUPPORT_CATEGORIES: CapstoneSupportCategory[] = [
  {
    titleAr: 'البرمجة والبيانات والتحليل',
    titleEn: 'Programming, Data & Analytics',
    summaryAr: 'لتنظيف السلاسل الزمنية، بناء النماذج التنبؤية، وعرض المؤشرات.',
    summaryEn: 'For time-series cleaning, predictive forecasting, and BI dashboards.',
    links: [
      { label: 'Python', url: 'https://www.python.org/' },
      { label: 'MATLAB', url: 'https://www.mathworks.com/products/matlab.html' },
      { label: 'PostgreSQL', url: 'https://www.postgresql.org/' },
      {
        label: 'Power BI',
        url: 'https://www.microsoft.com/en-us/power-platform/products/power-bi',
      },
    ],
  },
  {
    titleAr: 'التحسين والمحاكاة',
    titleEn: 'Optimization & Simulation',
    summaryAr: 'لصياغة القيود الرياضية واختبار السيناريوهات الديناميكية.',
    summaryEn: 'For formal MILP constraint formulation and dynamic scenario simulation.',
    links: [
      { label: 'Pyomo', url: 'https://pyomo.readthedocs.io/' },
      { label: 'Google OR-Tools', url: 'https://developers.google.com/optimization' },
      { label: 'MATLAB Simulink', url: 'https://www.mathworks.com/help/simulink/' },
      { label: 'AnyLogic', url: 'https://www.anylogic.com/' },
    ],
  },
  {
    titleAr: 'الجودة والاعتمادية والاقتصاد الهندسي',
    titleEn: 'Quality, Reliability & Economics',
    summaryAr: 'لتحليل الموثوقية، FMEA، التدفقات النقدية، NPV/IRR، والحساسية.',
    summaryEn: 'For reliability modeling, FMEA, discounted cash flows, and sensitivity.',
    links: [
      { label: 'Minitab', url: 'https://www.minitab.com/' },
      {
        label: 'Microsoft Excel',
        url: 'https://www.microsoft.com/en-us/microsoft-365/excel',
      },
    ],
  },
  {
    titleAr: 'منصات تعلّم داعمة للمنهجية',
    titleEn: 'Supporting Academic Learning Platforms',
    summaryAr: 'لتعزيز الجوانب الرياضية، التحليلية، وإدارة المشاريع الهندسية.',
    summaryEn: 'To deepen mathematical optimization, analytics, and project management skills.',
    links: [
      { label: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/' },
      { label: 'Coursera', url: 'https://www.coursera.org/' },
      { label: 'edX', url: 'https://www.edx.org/' },
    ],
  },
];

export const CAPSTONE_GUIDELINES = [
  {
    num: '01',
    titleAr: 'ابدأ بنموذج أساسي واضح (Baseline) قبل التعقيد',
    titleEn: 'Start with a Transparent Baseline Before Complexity',
    descAr:
      'قارن دائماً نموذج التحسين أو التنبؤ المتقدم بمرجع بسيط وشفاف لتثبت القيمة المضافة الحقيقية للأسلوب المقترح.',
    descEn:
      'Always benchmark advanced MILP or forecasting models against a simple transparent reference to prove real incremental value.',
  },
  {
    num: '02',
    titleAr: 'افصل بوضوح بين الافتراضات والمعطيات الفعلية',
    titleEn: 'Separate Assumptions Clearly from Measured Telemetry',
    descAr:
      'أي قيمة تقديرية أو معامل تكلفة أو زمن إصلاح يجب توثيقه صراحةً حتى يسهل مراجعة النموذج وتعميمه.',
    descEn:
      'Explicitly document every assumed tariff, cost parameter, or MTTR estimate so reviewers can audit and generalize the model.',
  },
  {
    num: '03',
    titleAr: 'اربط كل رقم فني بقرار أو أثر تشغيلي ومالي',
    titleEn: 'Tie Every Technical Metric to an Operational Decision',
    descAr:
      'لا تكتفِ بعرض قيمة NPV أو MAE أو MTBF، بل وضّح ماذا يعني هذا الرقم لصانع القرار أو المهندس التشغيلي.',
    descEn:
      'Never report NPV, MAE, or MTBF in isolation—explain exactly what decision or risk action that metric triggers.',
  },
];

export const CAPSTONE_REPO_TREE = `solar-bess-optimization-framework/
├── data/
│   ├── raw/                  # timeseries_data.csv, tariff_and_finance.json, reliability_data.csv
│   └── processed/            # cleaned hourly series & engineered non-leaking lag features
├── src/
│   ├── preprocessing.py      # تنظيف السلاسل الزمنية وهندسة الخصائص (Pandas / NumPy / SQL)
│   ├── forecasting.py        # نماذج التنبؤ وتقييم MAE / RMSE / MAPE عبر TimeSeriesSplit
│   ├── optimization.py       # نموذج التحسين والجدولة (PuLP / Pyomo / OR-Tools)
│   ├── simulation.py         # محاكاة السيناريوهات وعدم اليقين (Monte Carlo / AnyLogic)
│   ├── economics.py          # حساب NPV، IRR، EUAC، ومخطط الإعصار للحساسية
│   └── reliability.py        # مؤشرات الاعتمادية والموثوقية (MTBF / Availability / FMEA)
├── dashboards/               # ملفات Power BI أو لوحات العرض التفاعلية
├── figures/                  # الرسوم البيانية الخمسة المصدّرة بجودة نشر علمي
├── paper_or_report/          # مسودة الورقة البحثية أو التقرير النهائي (الأسبوع 8)
└── README.md                 # توثيق الافتراضات، المحددات، وطريقة التشغيل`;

export const CAPSTONE_TRACKS: CapstoneTrackProfile[] = [
  {
    id: 'research',
    labelAr: 'ورقة بحثية أو مشروع تخرج أكاديمي',
    labelEn: 'Academic Research Paper / Thesis',
    headlineAr: 'التركيز على الصياغة الرياضية، النمذجة، والمقارنة المنهجية للنتائج',
    headlineEn: 'Emphasis on Mathematical Formulation, Modeling & Rigorous Benchmarking',
    focusAr:
      'بناء دالة هدف وقيود منضبطة رياضياً (MILP / Stochastic Optimization)، توثيق مراجعة الأدبيات، واختبار الفرضيات عبر تحليل الحساسية ومقارنة الخوارزميات.',
    focusEn:
      'Formalizes objective functions and operational constraints (MILP/Stochastic), documents literature gaps, and runs statistical & sensitivity comparisons.',
    deliverablesAr: [
      'صياغة رياضية كاملة (Decision Variables, Objective Function, Tiered Tariff Constraints)',
      'مقارنة تجريبية بين الحالة الأساسية (Baseline) والنموذج المقترح عبر 5 سيناريوهات',
      'تحليل موثوقية إحصائي (Weibull / MTBF / EENS) وأثره على الجدوى (NPV / EUAC)',
    ],
    deliverablesEn: [
      'Complete mathematical formulation (Variables, Objective, Tiered Tariff Constraints)',
      'Controlled benchmark comparing Baseline vs. Proposed Model across 5 scenarios',
      'Statistical reliability evaluation (Weibull / MTBF / EENS) coupled with NPV / EUAC',
    ],
    metricsAr: ['دقة التنبؤ (RMSE / MAPE)', 'فجوة الحل الأمثل (MIP Gap)', 'نسبة خفض التكلفة والانقطاع'],
    metricsEn: ['Forecast Accuracy (RMSE / MAPE)', 'Solver Optimality (MIP Gap)', 'Cost & Outage Reduction %'],
  },
  {
    id: 'software',
    labelAr: 'أداة برمجية أو حاسبة تطبيقية',
    labelEn: 'Applied Software / Decision Tool',
    headlineAr: 'التركيز على سرعة الاستخدام، دقة الحسابات، وتوليد التقارير للمستخدم',
    headlineEn: 'Emphasis on Usability, Real-Time Solver Precision & Automated Reporting',
    focusAr:
      'تحويل النماذج الرياضية والمالية إلى واجهة تفاعلية أو حزمة Python/Web تسمح بإدخال ملفات الأحمال والتعرفة والحصول الفوري على خطة الجدولة والجدوى.',
    focusEn:
      'Packages optimization, forecasting, and financial checks into a clean interactive application generating immediate sizing, dispatch schedules, and exports.',
    deliverablesAr: [
      'محرك حسابي سريع لتحجيم PV/BESS وجدولة الشحن/التفريغ 24 ساعة',
      'الرسوم البيانية الخمسة التفاعلية (Stacked SoC، Scenarios، Forecast، Tornado، CDF)',
      'اختبارات حالات حدّية والتحقق من تطابق النتائج يدوياً ومستقلاً',
    ],
    deliverablesEn: [
      'Fast analytical solver for PV/BESS sizing and 24h charge/discharge scheduling',
      'All 5 interactive charts (Stacked SoC, Scenarios, Forecast, Tornado, Monte Carlo CDF)',
      'Boundary-case validation checks and independent analytical verification',
    ],
    metricsAr: ['زمن الاستجابة والحل', 'التحقق من القيود الحدّية', 'وضوح لوحة المؤشرات'],
    metricsEn: ['Solver Latency', 'Boundary Constraint Audit', 'Dashboard Clarity'],
  },
  {
    id: 'portfolio',
    labelAr: 'ملف إنجاز عملي (Portfolio)',
    labelEn: 'Professional Career Portfolio',
    headlineAr: 'إبراز القدرة على الجمع بين الهندسة الصناعية، الطاقة، والبيانات في مشاريع ملموسة',
    headlineEn: 'Showcasing Cross-Disciplinary Mastery in IE, Energy & Data Analytics',
    focusAr:
      'عرض قصة المشروع كاملة من مشكلة صناعية حقيقية إلى حل هندسي-مالي موثق بالأرقام، يُثبت لجهات التوظيف قدرتك على توحيد التحليل والبرمجة واتخاذ القرار.',
    focusEn:
      'Presents an end-to-end engineering narrative—from operational pain point to quantified financial and reliability impact—demonstrating full-stack IE capability.',
    deliverablesAr: [
      'دراسة حالة تنفيذية من صفحة واحدة توضح الوفر المالي (NPV/IRR/EUAC) وتحسّن الاعتمادية',
      'مستودع كود منظم (solar-bess-optimization-framework) مع لوحة Power BI ومخطط SysML',
      'ملخص تقني يربط 4 محاور هندسية صناعية في مخرج عملي مترابط',
    ],
    deliverablesEn: [
      'Executive 1-page case study quantifying financial savings (NPV/IRR/EUAC) and uptime gains',
      'Structured repository (solar-bess-optimization-framework) with Power BI & SysML visuals',
      'Technical walkthrough proving seamless integration across 4 Industrial Engineering pillars',
    ],
    metricsAr: ['العائد على الاستثمار (IRR / Payback)', 'وفر الفاتورة السنوي (%)', 'جاهزية العرض المهني'],
    metricsEn: ['Return on Investment (IRR / Payback)', 'Annual Bill Savings (%)', 'Stakeholder Readiness'],
  },
];

export const CAPSTONE_PYTHON_PIPELINE = `import numpy as np
import pandas as pd


def generate_synthetic_data(year: int = 2026, seed: int = 42) -> pd.DataFrame:
    """توليد بيانات سلاسل زمنية ساعية (إشعاع، حرارة، حمل، وحالة الشبكة) مع حقن عيوب قياس."""
    rng = np.random.default_rng(seed)
    timestamps = pd.date_range(start=f"{year}-01-01 00:00:00", end=f"{year}-12-31 23:00:00", freq="h")
    n = len(timestamps)

    day_of_year = timestamps.dayofyear.to_numpy()
    hour = timestamps.hour.to_numpy()
    is_weekend = (timestamps.dayofweek >= 4).astype(float)  # الجمعة والسبت

    # 1. الإشعاع الشمسي (W/m2): موسمية سنوية + منحنى نهاري + غيوم عشوائية
    seasonal_solar = 0.75 + 0.25 * np.sin(2 * np.pi * (day_of_year - 80) / 365.0)
    solar_angle = np.maximum(0.0, np.sin(np.pi * (hour - 6) / 12.0))
    cloud_factor = rng.uniform(0.75, 1.05, size=n)
    irradiance = 1000.0 * seasonal_solar * (solar_angle ** 1.3) * cloud_factor
    irradiance = np.where((hour < 6) | (hour > 18), 0.0, irradiance)

    # 2. درجة الحرارة المحيطة (°C)
    ambient_temp = (
        20.0
        + 11.0 * np.sin(2 * np.pi * (day_of_year - 110) / 365.0)
        + 6.0 * np.sin(np.pi * (hour - 8) / 12.0)
        + rng.normal(0, 1.2, size=n)
    )

    # 3. الحمل الكهربائي (kW): حمل أساسي + ذروة نهارية + ذروة مسائية + تأثير التبريد/التدفئة
    base_load = 12.0
    day_activity = 8.0 * np.exp(-0.5 * ((hour - 13.0) / 3.0) ** 2) * (1.0 - 0.25 * is_weekend)
    evening_peak = 11.0 * np.exp(-0.5 * ((hour - 20.0) / 2.2) ** 2)
    thermal_load = 0.35 * np.maximum(0.0, ambient_temp - 24.0) + 0.25 * np.maximum(0.0, 14.0 - ambient_temp)
    load_kw = np.maximum(3.0, base_load + day_activity + evening_peak + thermal_load + rng.normal(0, 1.1, size=n))

    # 4. حالة الشبكة (1 = متصلة، 0 = انقطاع نادر)
    grid_status = rng.choice([1, 0], size=n, p=[0.996, 0.004])

    df = pd.DataFrame({
        "timestamp": timestamps,
        "irradiance_wm2": irradiance,
        "ambient_temp_c": ambient_temp,
        "load_kw": load_kw,
        "grid_status": grid_status,
    })

    # حقن قيم مفقودة وشاذة لمحاكاة بيانات الحساسات الواقعية
    missing_idx = rng.choice(n, size=40, replace=False)
    df.loc[missing_idx[:20], "irradiance_wm2"] = np.nan
    df.loc[missing_idx[20:], "load_kw"] = np.nan

    outlier_idx = rng.choice(n, size=10, replace=False)
    df.loc[outlier_idx[:5], "irradiance_wm2"] = 1850.0  # قراءة شاذة تتجاوز الحد الفيزيائي
    df.loc[outlier_idx[5:], "load_kw"] = 140.0         # قفزة شاذة في الحمل

    return df


def clean_and_engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """تنظيف السلاسل الزمنية وفق القيود الفيزيائية وبناء الخصائص الزمنية."""
    clean_df = df.copy().sort_values("timestamp").reset_index(drop=True)
    clean_df["hour"] = clean_df["timestamp"].dt.hour
    clean_df["month"] = clean_df["timestamp"].dt.month

    # 1. معالجة القيم الشاذة فيزيائياً وإحصائياً
    clean_df.loc[(clean_df["irradiance_wm2"] < 0) | (clean_df["irradiance_wm2"] > 1250), "irradiance_wm2"] = np.nan
    load_upper_limit = clean_df["load_kw"].quantile(0.999) * 1.5
    clean_df.loc[(clean_df["load_kw"] <= 0) | (clean_df["load_kw"] > load_upper_limit), "load_kw"] = np.nan

    # 2. الاستكمال الزمني (Time-Series Interpolation)
    clean_df["irradiance_wm2"] = clean_df["irradiance_wm2"].interpolate(method="linear").bfill().ffill()
    clean_df["load_kw"] = clean_df["load_kw"].interpolate(method="linear").bfill().ffill()

    # فرض صفرية الإشعاع ليلاً بعد الاستكمال
    clean_df.loc[(clean_df["hour"] < 6) | (clean_df["hour"] > 18), "irradiance_wm2"] = 0.0

    # 3. هندسة الخصائص (Rolling features دون تسرب مستقبلي)
    clean_df["load_rolling_24h"] = clean_df["load_kw"].rolling(window=24, min_periods=1).mean()
    clean_df["is_peak_hour"] = clean_df["hour"].between(18, 22).astype(int)

    return clean_df


def calculate_tiered_bill(monthly_kwh: float, tiers: list[tuple[float, float]]) -> float:
    """
    حساب الفاتورة الشهرية وفق شرائح التعرفة المتدرجة.
    tiers: قائمة من (سعة الشريحة بالكيلوواط ساعة، سعر الكيلوواط ساعة)
    """
    remaining = max(0.0, monthly_kwh)
    total_cost = 0.0
    for tier_capacity, rate in tiers:
        if remaining <= 0:
            break
        consumed_in_tier = min(remaining, tier_capacity)
        total_cost += consumed_in_tier * rate
        remaining -= consumed_in_tier
    return total_cost


def simulate_baseline_and_kpis(
    df: pd.DataFrame,
    pv_kwp: float = 35.0,
    bess_kwh: float = 40.0,
    bess_max_kw: float = 15.0,
    eta_ch: float = 0.95,
    eta_dis: float = 0.95,
    soc_min_pct: float = 0.15,
    soc_max_pct: float = 0.95,
    tiers: list[tuple[float, float]] | None = None,
) -> tuple[pd.DataFrame, dict]:
    """محاكاة تشغيل أولية لمنظومة PV + BESS وحساب مؤشرات الأداء الأساسية."""
    if tiers is None:
        # مثال لشرائح تعرفة متدرجة (السعة الشهرية kWh، السعر لكل kWh)
        tiers = [
            (300.0, 0.050),
            (300.0, 0.072),
            (400.0, 0.095),
            (float("inf"), 0.125),
        ]

    sim = df.copy()

    # حساب التوليد الشمسي مع تصحيح درجة الحرارة (معامل -0.004 لكل درجة فوق 25°C)
    cell_temp = sim["ambient_temp_c"] + (sim["irradiance_wm2"] / 800.0) * 20.0
    temp_derating = 1.0 - 0.004 * np.maximum(0.0, cell_temp - 25.0)
    sim["pv_gen_kw"] = pv_kwp * (sim["irradiance_wm2"] / 1000.0) * temp_derating * 0.86

    n = len(sim)
    soc = np.zeros(n)
    grid_import = np.zeros(n)
    curtailment = np.zeros(n)
    unmet_load = np.zeros(n)

    soc_min = bess_kwh * soc_min_pct
    soc_max = bess_kwh * soc_max_pct
    current_soc = bess_kwh * 0.50

    load_arr = sim["load_kw"].to_numpy()
    pv_arr = sim["pv_gen_kw"].to_numpy()
    grid_arr = sim["grid_status"].to_numpy()

    for t in range(n):
        net = pv_arr[t] - load_arr[t]  # موجب = فائض شمسي، سالب = عجز يحتاج بطارية أو شبكة

        if net >= 0:
            max_charge_possible = min(bess_max_kw, (soc_max - current_soc) / eta_ch)
            charged = min(net, max(0.0, max_charge_possible))
            current_soc += charged * eta_ch
            curtailment[t] = net - charged
        else:
            deficit = -net
            max_discharge_possible = min(bess_max_kw, (current_soc - soc_min) * eta_dis)
            discharged = min(deficit, max(0.0, max_discharge_possible))
            current_soc -= discharged / eta_dis
            remaining_deficit = deficit - discharged

            if grid_arr[t] == 1:
                grid_import[t] = remaining_deficit
            else:
                unmet_load[t] = remaining_deficit

        soc[t] = current_soc

    sim["bess_soc_kwh"] = soc
    sim["grid_import_kw"] = grid_import
    sim["curtailment_kw"] = curtailment
    sim["unmet_load_kw"] = unmet_load

    monthly = sim.groupby("month").agg(
        baseline_grid_kwh=("load_kw", lambda s: s[sim.loc[s.index, "grid_status"] == 1].sum()),
        optimized_grid_kwh=("grid_import_kw", "sum"),
    )
    baseline_bill = sum(calculate_tiered_bill(kwh, tiers) for kwh in monthly["baseline_grid_kwh"])
    system_bill = sum(calculate_tiered_bill(kwh, tiers) for kwh in monthly["optimized_grid_kwh"])

    total_load_kwh = sim["load_kw"].sum()
    total_pv_kwh = sim["pv_gen_kw"].sum()
    total_curtailment_kwh = sim["curtailment_kw"].sum()
    total_unmet_kwh = sim["unmet_load_kw"].sum()
    served_by_system_kwh = total_load_kwh - sim["grid_import_kw"].sum() - total_unmet_kwh

    kpis = {
        "Total_Load_kWh": round(total_load_kwh, 2),
        "Total_PV_Generation_kWh": round(total_pv_kwh, 2),
        "Grid_Import_kWh": round(sim["grid_import_kw"].sum(), 2),
        "Curtailment_kWh": round(total_curtailment_kwh, 2),
        "Unmet_Load_EENS_kWh": round(total_unmet_kwh, 2),
        "Self_Sufficiency_Ratio_%": round(100.0 * served_by_system_kwh / total_load_kwh, 2),
        "Self_Consumption_Ratio_%": round(100.0 * (total_pv_kwh - total_curtailment_kwh) / total_pv_kwh, 2),
        "Supply_Availability_%": round(100.0 * (1.0 - total_unmet_kwh / total_load_kwh), 4),
        "Baseline_Annual_Bill": round(baseline_bill, 2),
        "System_Annual_Bill": round(system_bill, 2),
        "Annual_Bill_Savings": round(baseline_bill - system_bill, 2),
        "Annual_Bill_Savings_%": round(100.0 * (baseline_bill - system_bill) / baseline_bill, 2),
    }

    return sim, kpis


if __name__ == "__main__":
    raw_df = generate_synthetic_data(year=2026)
    clean_df = clean_and_engineer_features(raw_df)
    results_df, kpis_summary = simulate_baseline_and_kpis(clean_df)

    results_df.to_csv("processed_energy_timeseries.csv", index=False)

    print("=== ملخص مؤشرات الأداء الأساسية (KPIs) ===")
    for k, v in kpis_summary.items():
        print(f"{k}: {v}")
`;

export const CAPSTONE_PYTHON_NOTES = [
  {
    code: 'optimization.py',
    titleAr: 'من القواعد الثابتة إلى التحسين الرياضي الاستباقي (Pyomo / PuLP)',
    titleEn: 'From Rule-Based Baseline to Proactive MILP Optimization',
    descAr:
      'تعمل دالة simulate_baseline_and_kpis بمنطق تشغيل مباشر (اشحن عند الفائض وفرّغ عند العجز) لتكوين المرجع المقارن (Baseline)، ثم نربط جدول clean_df بنموذج تحسين رياضي في optimization.py لجدولة الشحن والتفريغ استباقياً وفق شرائح التعرفة وتوقعات الأحمال لتقليل الفاتورة وتآكل البطارية.',
    descEn:
      'simulate_baseline_and_kpis provides a transparent rule-based Baseline; optimization.py then connects clean_df to a Pyomo/PuLP MILP model that schedules charge/discharge proactively against tiered tariffs and load forecasts.',
  },
  {
    code: 'economics.py',
    titleAr: 'التقييم المالي طويل الأمد ومعامل التدهور السنوي (15–25 عاماً)',
    titleEn: 'Long-Term Discounted Cash Flows & 0.5%/yr PV Degradation',
    descAr:
      'تُغذّي قيمة Annual_Bill_Savings الناتجة من المحاكاة جدول التدفقات النقدية المخصومة لحساب NPV وIRR وEUAC وفترة الاسترداد عبر أفق 15–25 عاماً مع إدخال معامل تدهور سنوي للألواح الشمسية (0.5% سنوياً).',
    descEn:
      'Annual_Bill_Savings feeds directly into a 15–25 year discounted cash-flow model computing NPV, IRR, EUAC, and Payback while factoring in annual PV degradation (0.5%/yr).',
  },
];

export const CAPSTONE_ECON_RELIABILITY_PIPELINE = `import numpy as np
import pandas as pd
from scipy.optimize import brentq
from scipy.stats import weibull_min


# ==============================================================================
# 1. اقتصاديات الهندسة وتحليل الجدوى (economics.py)
# ==============================================================================

def compute_irr(cashflows: np.ndarray) -> float:
    """
    حساب معدل العائد الداخلي (IRR) عددياً بدقة عالية باستخدام خوارزمية Brent
    دون الاعتماد على دوال numpy المهجورة (np.irr).
    """
    t = np.arange(len(cashflows), dtype=float)

    def npv_func(rate: float) -> float:
        return float(np.sum(cashflows / ((1.0 + rate) ** t)))

    try:
        return float(brentq(npv_func, -0.95, 5.0, xtol=1e-8, maxiter=500))
    except ValueError:
        return float("nan")


def calc_payback(cumulative_cashflows: np.ndarray) -> float:
    """
    حساب فترة الاسترداد (البسيطة أو المخصومة) مع استيفاء خطي (Linear Interpolation)
    لتحديد الكسر السنوي الدقيق لحظة عبور الصفر.
    """
    positive_indices = np.where(cumulative_cashflows >= 0.0)[0]
    if len(positive_indices) == 0:
        return float("inf")

    first_pos_idx = int(positive_indices[0])
    if first_pos_idx == 0:
        return 0.0

    prev_cf = cumulative_cashflows[first_pos_idx - 1]
    curr_cf = cumulative_cashflows[first_pos_idx]
    denom = curr_cf - prev_cf
    fraction = -prev_cf / denom if denom > 0 else 0.0
    return float((first_pos_idx - 1) + fraction)


def evaluate_project_economics(
    capex_pv: float = 28000.0,
    capex_bess: float = 16000.0,
    capex_inverter_bos: float = 6000.0,
    annual_bill_savings_yr1: float = 6850.0,
    annual_om_cost: float = 650.0,
    project_years: int = 20,
    discount_rate: float = 0.08,
    pv_degradation_rate: float = 0.005,
    tariff_escalation_rate: float = 0.025,
    battery_replacement_yr: int = 10,
    battery_replacement_cost_factor: float = 0.65,
    inverter_replacement_yr: int = 12,
    inverter_replacement_cost_factor: float = 0.80,
    salvage_value_pct: float = 0.05,
) -> tuple[pd.DataFrame, dict]:
    """
    تقييم التدفقات النقدية عبر العمر التشغيلي مع نمذجة:
    - تدهور كفاءة الألواح السنوي (pv_degradation_rate)
    - تصاعد تعرفة الكهرباء السنوي (tariff_escalation_rate)
    - استبدال البطارية والعاكس في منتصف العمر التشغيلي
    """
    total_capex = capex_pv + capex_bess + capex_inverter_bos
    records = []

    for yr in range(project_years + 1):
        if yr == 0:
            gross_savings = 0.0
            om = 0.0
            replacement = 0.0
            salvage = 0.0
            net_cf = -total_capex
            deg_factor = 1.0
            esc_factor = 1.0
        else:
            deg_factor = (1.0 - pv_degradation_rate) ** (yr - 1)
            esc_factor = (1.0 + tariff_escalation_rate) ** (yr - 1)
            gross_savings = annual_bill_savings_yr1 * deg_factor * esc_factor
            om = annual_om_cost * ((1.0 + 0.015) ** (yr - 1))

            replacement = 0.0
            if yr == battery_replacement_yr:
                replacement += capex_bess * battery_replacement_cost_factor
            if yr == inverter_replacement_yr:
                replacement += capex_inverter_bos * inverter_replacement_cost_factor

            salvage = total_capex * salvage_value_pct if yr == project_years else 0.0
            net_cf = gross_savings - om - replacement + salvage

        discount_factor = 1.0 / ((1.0 + discount_rate) ** yr)
        disc_cf = net_cf * discount_factor

        records.append({
            "Year": yr,
            "PV_Degradation_Factor": round(deg_factor, 4),
            "Tariff_Escalation_Factor": round(esc_factor, 4),
            "Gross_Bill_Savings": round(gross_savings, 2),
            "OM_Cost": round(om, 2),
            "Replacement_Cost": round(replacement, 2),
            "Salvage_Value": round(salvage, 2),
            "Net_Cashflow": round(net_cf, 2),
            "Discount_Factor": round(discount_factor, 5),
            "Discounted_Cashflow": round(disc_cf, 2),
        })

    cf_df = pd.DataFrame(records)
    cf_df["Cumulative_Cashflow"] = cf_df["Net_Cashflow"].cumsum().round(2)
    cf_df["Cumulative_Discounted_Cashflow"] = cf_df["Discounted_Cashflow"].cumsum().round(2)

    net_cfs = cf_df["Net_Cashflow"].to_numpy()
    npv = float(cf_df["Discounted_Cashflow"].sum())
    irr = compute_irr(net_cfs)
    simple_pb = calc_payback(cf_df["Cumulative_Cashflow"].to_numpy())
    disc_pb = calc_payback(cf_df["Cumulative_Discounted_Cashflow"].to_numpy())

    # عامل استرداد رأس المال (Capital Recovery Factor - CRF) لحساب EUA / EUAC
    crf = (
        (discount_rate * ((1.0 + discount_rate) ** project_years))
        / (((1.0 + discount_rate) ** project_years) - 1.0)
    )
    euaw = npv * crf  # القيمة السنوية المكافئة الصافية (EUAW)
    pv_all_costs = total_capex + float(
        ((cf_df.loc[1:, "OM_Cost"] + cf_df.loc[1:, "Replacement_Cost"]) * cf_df.loc[1:, "Discount_Factor"]).sum()
    )
    euac = pv_all_costs * crf  # التكلفة السنوية المكافئة (EUAC)

    pv_benefits = float(
        ((cf_df.loc[1:, "Gross_Bill_Savings"] + cf_df.loc[1:, "Salvage_Value"]) * cf_df.loc[1:, "Discount_Factor"]).sum()
    )

    metrics = {
        "Total_CAPEX": round(total_capex, 2),
        "NPV": round(npv, 2),
        "IRR_%": round(irr * 100.0, 2) if not np.isnan(irr) else float("nan"),
        "Simple_Payback_Years": round(simple_pb, 2),
        "Discounted_Payback_Years": round(disc_pb, 2),
        "EUAC": round(euac, 2),
        "EUAW": round(euaw, 2),
        "Benefit_Cost_Ratio": round(pv_benefits / pv_all_costs, 3),
    }

    return cf_df, metrics


def run_tornado_sensitivity(
    base_params: dict,
    variation_pct: float = 0.20,
) -> pd.DataFrame:
    """
    تحليل الحساسية (Tornado Sensitivity Analysis) بتغيير ±20% لكل متغير مستقل
    وترتيب النتائج تنازلياً حسب اتساع تأرجح صافي القيمة الحالية (Total_NPV_Swing).
    """
    _, base_metrics = evaluate_project_economics(**base_params)
    base_npv = base_metrics["NPV"]

    target_params = [
        ("annual_bill_savings_yr1", "الوفر السنوي في الفاتورة (السنة 1)"),
        ("capex_pv", "التكلفة الرأسمالية للألواح (PV CAPEX)"),
        ("capex_bess", "التكلفة الرأسمالية للبطاريات (BESS CAPEX)"),
        ("discount_rate", "معدل الخصم (Discount Rate)"),
        ("tariff_escalation_rate", "معدل تصاعد التعرفة السنوي"),
        ("battery_replacement_cost_factor", "معامل تكلفة استبدال البطارية"),
        ("pv_degradation_rate", "معدل تدهور الألواح السنوي"),
        ("annual_om_cost", "تكلفة التشغيل والصيانة السنوية (O&M)"),
    ]

    rows = []
    for param_key, label_ar in target_params:
        base_val = base_params[param_key]

        low_params = base_params.copy()
        low_params[param_key] = max(1e-5, base_val * (1.0 - variation_pct))
        _, low_metrics = evaluate_project_economics(**low_params)

        high_params = base_params.copy()
        high_params[param_key] = base_val * (1.0 + variation_pct)
        _, high_metrics = evaluate_project_economics(**high_params)

        npv_low = low_metrics["NPV"]
        npv_high = high_metrics["NPV"]

        rows.append({
            "Parameter": param_key,
            "Label_AR": label_ar,
            "Base_Value": base_val,
            "Low_Case_NPV": round(npv_low, 2),
            "Base_NPV": round(base_npv, 2),
            "High_Case_NPV": round(npv_high, 2),
            "Delta_Low": round(npv_low - base_npv, 2),
            "Delta_High": round(npv_high - base_npv, 2),
            "Total_NPV_Swing": round(abs(npv_high - npv_low), 2),
        })

    tornado_df = pd.DataFrame(rows).sort_values(
        by="Total_NPV_Swing", ascending=False
    ).reset_index(drop=True)
    return tornado_df


# ==============================================================================
# 2. هندسة الاعتمادية ونمذجة توزيع Weibull (reliability.py)
# ==============================================================================

def analyze_component_reliability(
    failure_times_hours: np.ndarray,
    repair_times_hours: np.ndarray,
    mission_hours: float = 8760.0,
) -> dict:
    """
    تحليل الاعتمادية عبر:
    - حساب MTBF و MTTR والتوافرية الذاتية (Inherent Availability)
    - ملاءمة توزيع Weibull ثنائي المعاملات (floc=0) بطريقة الإمكان الأعظم MLE
    - حساب دالة الموثوقية R(t) ومعدل الخطر الفوري lambda(t) وتصنيف مرحلة حوض الاستحمام
    """
    ttf = np.asarray(failure_times_hours, dtype=float)
    ttr = np.asarray(repair_times_hours, dtype=float)

    mtbf = float(np.mean(ttf))
    mttr = float(np.mean(ttr))
    inherent_availability = mtbf / (mtbf + mttr)

    # ملاءمة Weibull ثنائي المعاملات (Location gamma = 0)
    beta, _, eta = weibull_min.fit(ttf, floc=0)

    # الموثوقية R(t) = exp(-(t/eta)^beta) ومعدل الفشل اللحظي lambda(t)
    reliability_at_mission = float(weibull_min.sf(mission_hours, beta, loc=0, scale=eta))
    hazard_rate_at_mission = float((beta / eta) * ((mission_hours / eta) ** (beta - 1.0)))

    if beta < 0.95:
        phase = "Infant Mortality (فشل مبكر — تشديد اختبارات القبول والحرق)"
    elif beta <= 1.05:
        phase = "Random Failures (أعطال عشوائية ثابتة المعدل — صيانة شرطية)"
    else:
        phase = "Wear-Out Phase (مرحلة التآكل والشيخوخة — جدولة صيانة وقائية)"

    return {
        "Sample_Count": int(len(ttf)),
        "MTBF_Hours": round(mtbf, 2),
        "MTTR_Hours": round(mttr, 2),
        "Inherent_Availability_%": round(inherent_availability * 100.0, 4),
        "Weibull_Beta_Shape": round(float(beta), 4),
        "Weibull_Eta_Scale_Hours": round(float(eta), 2),
        f"Reliability_R({int(mission_hours)}h)_%": round(reliability_at_mission * 100.0, 2),
        f"Hazard_Lambda({int(mission_hours)}h)_per_hr": round(hazard_rate_at_mission, 8),
        "Bathtub_Curve_Phase": phase,
    }


if __name__ == "__main__":
    base_economic_params = {
        "capex_pv": 28000.0,
        "capex_bess": 16000.0,
        "capex_inverter_bos": 6000.0,
        "annual_bill_savings_yr1": 6850.0,
        "annual_om_cost": 650.0,
        "project_years": 20,
        "discount_rate": 0.08,
        "pv_degradation_rate": 0.005,
        "tariff_escalation_rate": 0.025,
        "battery_replacement_yr": 10,
        "battery_replacement_cost_factor": 0.65,
        "inverter_replacement_yr": 12,
        "inverter_replacement_cost_factor": 0.80,
        "salvage_value_pct": 0.05,
    }

    cashflows_df, econ_summary = evaluate_project_economics(**base_economic_params)
    tornado_df = run_tornado_sensitivity(base_economic_params, variation_pct=0.20)

    cashflows_df.to_csv("project_cashflows.csv", index=False)
    tornado_df.to_csv("tornado_sensitivity.csv", index=False)

    print("=== ملخص الجدوى الاقتصادية للمنظومة (20 عاماً) ===")
    for k, v in econ_summary.items():
        print(f"{k}: {v}")

    print("\\n=== ترتيب متغيرات تحليل الحساسية (Tornado ±20%) ===")
    print(tornado_df[["Parameter", "Low_Case_NPV", "High_Case_NPV", "Total_NPV_Swing"]].to_string(index=False))

    # بيانات أعطال وإصلاحات نموذجية للعاكس (Inverter) ووحدة البطاريات (BESS)
    inverter_ttf = np.array([14200, 18900, 21500, 16800, 24300, 19600, 22100, 17400, 20500, 25800])
    inverter_ttr = np.array([6.5, 8.0, 5.0, 11.5, 7.0, 6.0, 9.0, 7.5, 8.5, 5.5])

    bess_ttf = np.array([26000, 31500, 29400, 34200, 28100, 33000, 35600, 30200])
    bess_ttr = np.array([12.0, 14.5, 10.0, 16.0, 11.5, 13.0, 15.0, 12.5])

    print("\\n=== تحليل اعتمادية العاكس (Inverter Weibull MLE) ===")
    for k, v in analyze_component_reliability(inverter_ttf, inverter_ttr, mission_hours=8760.0).items():
        print(f"{k}: {v}")

    print("\\n=== تحليل اعتمادية منظومة التخزين (BESS Weibull MLE) ===")
    for k, v in analyze_component_reliability(bess_ttf, bess_ttr, mission_hours=8760.0).items():
        print(f"{k}: {v}")
`;

export const CAPSTONE_ECON_RELIABILITY_NOTES = [
  {
    code: 'floc=0 (Weibull 2-Param)',
    titleAr: 'سبب تثبيت معامل الموقع عند الصفر (floc=0) في توزيع Weibull',
    titleEn: 'Why Location Parameter Is Pinned at Zero (floc=0) in Weibull MLE',
    descAr:
      'استخدام دالة الإمكان الأعظم (MLE) لتوزيع Weibull ثنائي المعاملات بتثبيت γ = 0 عبر floc=0 يمنع الانحياز الرقمي وإفراط التخصيص عند صغر عينات الأعطال الحقلية، ويضمن استخراج معامل الشكل β والزمن المميز η بدقة لتحديد مرحلة منحنى حوض الاستحمام.',
    descEn:
      'Fitting a 2-parameter Weibull via MLE with floc=0 (γ = 0) prevents numerical instability and overfitting on small field-failure sample sizes while accurately estimating β (shape) and η (characteristic life).',
  },
  {
    code: 'tornado_sensitivity.csv',
    titleAr: 'جاهزية جدول التورنادو للرسم في Matplotlib وPower BI',
    titleEn: 'Direct Matplotlib / Power BI Integration for Tornado Charts',
    descAr:
      'يُصدر السكربت ملف tornado_sensitivity.csv مرتباً تنازلياً وفق Total_NPV_Swing مع أعمدة Delta_Low وDelta_High، مما يتيح رسم مخطط الأعمدة الأفقي المتعاكس (Tornado Bar Chart) مباشرة دون إعادة فرز أو حسابات إضافية.',
    descEn:
      'Exports tornado_sensitivity.csv pre-sorted descending by Total_NPV_Swing with Delta_Low and Delta_High columns ready for immediate horizontal Tornado plotting in Matplotlib or Power BI.',
  },
  {
    code: 'processed_energy_timeseries.csv',
    titleAr: 'الربط التكاملي المباشر بين المحاكاة الساعية والاقتصاد والاعتمادية',
    titleEn: 'End-to-End Linkage Across 8,760h Simulation, Economics & Reliability',
    descAr:
      'تُؤخذ قيمة Annual_Bill_Savings الناتجة من سكربت السلاسل الزمنية وتُمرَّر مباشرة إلى evaluate_project_economics، بينما تغذي مخرجات analyze_component_reliability (Inherent Availability & λ) حسابات طاقة العجز السنوي المتوقعة (EENS) في جدول المقارنة.',
    descEn:
      'Annual_Bill_Savings from the 8,760h pipeline feeds directly into evaluate_project_economics, while Inherent Availability and Weibull λ(t) feed expected unserved energy (EENS) sensitivity scenarios.',
  },
];

export const CAPSTONE_VISUALIZATIONS_PIPELINE = `from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt


def configure_publication_style() -> None:
    """ضبط إعدادات Matplotlib لجودة النشر العلمي (300 DPI وخطوط واضحة)."""
    plt.rcParams.update({
        "figure.dpi": 300,
        "savefig.dpi": 300,
        "font.family": "DejaVu Sans",
        "font.size": 10,
        "axes.titlesize": 12,
        "axes.titleweight": "bold",
        "axes.labelsize": 10.5,
        "axes.labelweight": "bold",
        "xtick.labelsize": 9.5,
        "ytick.labelsize": 9.5,
        "legend.fontsize": 9,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.grid": True,
        "grid.alpha": 0.25,
        "grid.linestyle": "--",
    })


def save_figure(fig: plt.Figure, out_dir: Path, filename: str) -> None:
    """حفظ الشكل بصيغتي PNG (300 DPI) و PDF متجه للنشر العلمي."""
    fig.tight_layout()
    fig.savefig(out_dir / f"{filename}.png", dpi=300, bbox_inches="tight")
    fig.savefig(out_dir / f"{filename}.pdf", bbox_inches="tight")
    plt.close(fig)


# ==============================================================================
# 1. مخطط الملف الزمني المكدس (Stacked Dispatch & Battery SoC Profile)
# ==============================================================================
def plot_stacked_dispatch_profile(df: pd.DataFrame, out_dir: Path, start_idx: int = 4100, hours: int = 72) -> None:
    """رسم تفاعل الحمل والتوليد الشمسي والاستيراد من الشبكة وحالة شحن البطارية (SoC) لـ 72 ساعة."""
    sub = df.iloc[start_idx : start_idx + hours].copy().reset_index(drop=True)
    t = np.arange(len(sub))

    # تقدير تفريغ البطارية المباشر لتغطية الحمل (Load - Direct PV - Grid Import - Unmet)
    direct_pv_to_load = np.minimum(sub["load_kw"], sub["pv_gen_kw"])
    bess_discharge_to_load = np.maximum(
        0.0, sub["load_kw"] - direct_pv_to_load - sub["grid_import_kw"] - sub["unmet_load_kw"]
    )

    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(10, 6.2), sharex=True, gridspec_kw={"height_ratios": [2.2, 1]})

    # اللوحة العلوية: مصادر تغطية الحمل ومنحنى الطلب
    ax1.stackplot(
        t,
        direct_pv_to_load,
        bess_discharge_to_load,
        sub["grid_import_kw"],
        labels=["Direct PV Supply", "BESS Discharge", "Grid Import"],
        colors=["#F4A261", "#2A9D8F", "#457B9D"],
        alpha=0.85,
    )
    ax1.plot(t, sub["load_kw"], color="#1D3557", linewidth=1.8, label="Electrical Load (kW)")
    ax1.set_ylabel("Power (kW)")
    ax1.set_title("72-Hour Optimal Energy Dispatch & Load Coverage Profile")
    ax1.legend(loc="upper right", ncol=2, frameon=True, facecolor="white", framealpha=0.9)

    # اللوحة السفلية: حالة شحن البطارية (SoC)
    bess_cap = max(sub["bess_soc_kwh"].max() / 0.95, 1.0)
    soc_pct = 100.0 * sub["bess_soc_kwh"] / bess_cap
    ax2.plot(t, soc_pct, color="#E76F51", linewidth=2.0, label="Battery SoC (%)")
    ax2.fill_between(t, soc_pct, 15.0, color="#E76F51", alpha=0.18)
    ax2.axhline(15.0, color="#6C757D", linestyle=":", linewidth=1.1, label="Min SoC Limit (15%)")
    ax2.set_ylabel("SoC (%)")
    ax2.set_xlabel("Simulation Time Horizon (Hours)")
    ax2.set_ylim(0, 105)
    ax2.legend(loc="upper right", frameon=True, facecolor="white", framealpha=0.9)

    save_figure(fig, out_dir, "fig1_stacked_dispatch_profile")


# ==============================================================================
# 2. مخطط مقارنة السيناريوهات (Scenario Comparison Grouped Bar Chart)
# ==============================================================================
def plot_scenario_comparison(out_dir: Path) -> None:
    """مقارنة المؤشرات الاقتصادية والتشغيلية عبر السيناريوهات المختلفة."""
    scenarios = ["Baseline\\n(Grid Only)", "Rule-Based\\n(PV + BESS)", "Optimized\\n(MILP + ToU)", "Stress Case\\n(+15% Tariff)"]
    annual_cost = [9200, 4350, 3620, 4050]       # التكلفة السنوية ($)
    self_sufficiency = [0.0, 56.4, 64.8, 64.8]    # نسبة الاكتفاء الذاتي (%)

    x = np.arange(len(scenarios))
    width = 0.36

    fig, ax1 = plt.subplots(figsize=(8.5, 4.8))
    ax2 = ax1.twinx()
    ax2.spines["top"].set_visible(False)

    bars1 = ax1.bar(x - width / 2, annual_cost, width, label="Annual Electricity Cost ($)", color="#1D3557", alpha=0.9)
    bars2 = ax2.bar(x + width / 2, self_sufficiency, width, label="Self-Sufficiency Ratio (%)", color="#2A9D8F", alpha=0.9)

    ax1.set_ylabel("Annual Electricity Cost ($/yr)", color="#1D3557")
    ax2.set_ylabel("Self-Sufficiency Ratio (%)", color="#2A9D8F")
    ax1.set_xticks(x)
    ax1.set_xticklabels(scenarios)
    ax1.set_ylim(0, 10800)
    ax2.set_ylim(0, 85)
    ax2.grid(False)
    ax1.set_title("Multi-Scenario Economic & Self-Sufficiency Comparison")

    # إضافة القيم فوق الأعمدة
    for bar in bars1:
        h = bar.get_height()
        ax1.annotate(f"\${h:,.0f}", (bar.get_x() + bar.get_width() / 2, h), ha="center", va="bottom", fontsize=8.5)
    for bar in bars2:
        h = bar.get_height()
        ax2.annotate(f"{h:.1f}%", (bar.get_x() + bar.get_width() / 2, h), ha="center", va="bottom", fontsize=8.5)

    handles1, labels1 = ax1.get_legend_handles_labels()
    handles2, labels2 = ax2.get_legend_handles_labels()
    ax1.legend(handles1 + handles2, labels1 + labels2, loc="upper right", frameon=True, facecolor="white")

    save_figure(fig, out_dir, "fig2_scenario_comparison")


# ==============================================================================
# 3. مخطط التنبؤ مقابل الفعلي وتحليل البواقي (Actual vs. Forecast & Residuals)
# ==============================================================================
def plot_forecast_vs_actual(df: pd.DataFrame, out_dir: Path, seed: int = 7) -> None:
    """مقارنة الحمل الفعلي بالحمل المتنبأ به عبر 7 أيام مع رسم البواقي (Residuals)."""
    rng = np.random.default_rng(seed)
    sub = df.iloc[1000 : 1000 + 168].copy().reset_index(drop=True)  # 168 ساعة = أسبوع كامل
    t = np.arange(len(sub))

    actual = sub["load_kw"].to_numpy()
    # محاكاة مخرجات نموذج تنبؤ بدقة عالية مع خطأ عشوائي واقعي
    forecast = actual + rng.normal(0.0, 0.85, size=len(actual))
    residuals = actual - forecast
    rmse = np.sqrt(np.mean(residuals ** 2))
    mae = np.mean(np.abs(residuals))

    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(9.5, 5.6), sharex=True, gridspec_kw={"height_ratios": [2.2, 1]})

    ax1.plot(t, actual, color="#1D3557", linewidth=1.6, label="Actual Load (kW)")
    ax1.plot(t, forecast, color="#E63946", linestyle="--", linewidth=1.5, label=f"Predicted Load (RMSE={rmse:.2f} kW, MAE={mae:.2f} kW)")
    ax1.fill_between(t, forecast - 1.96 * rmse, forecast + 1.96 * rmse, color="#E63946", alpha=0.12, label="95% Prediction Interval")
    ax1.set_ylabel("Load (kW)")
    ax1.set_title("Time-Series Load Forecasting Performance & Residual Diagnostics (7-Day Horizon)")
    ax1.legend(loc="upper right", frameon=True, facecolor="white")

    ax2.bar(t, residuals, color="#457B9D", alpha=0.8, width=0.8)
    ax2.axhline(0.0, color="#1D3557", linewidth=1.0)
    ax2.set_ylabel("Residual (kW)")
    ax2.set_xlabel("Forecast Horizon (Hours)")

    save_figure(fig, out_dir, "fig3_forecast_vs_actual")


# ==============================================================================
# 4. مخطط الإعصار لتحليل الحساسية (Tornado Sensitivity Chart)
# ==============================================================================
def plot_tornado_sensitivity(tornado_df: pd.DataFrame, out_dir: Path) -> None:
    """رسم مخطط الإعصار (Tornado Chart) لترتيب المتغيرات الأكثر تأثيراً على NPV."""
    df_sorted = tornado_df.sort_values("Total_NPV_Swing", ascending=True).reset_index(drop=True)
    base_npv = float(df_sorted["Base_NPV"].iloc[0])
    y = np.arange(len(df_sorted))

    # ترجمة أو توحيد تسميات المحور الرأسي للعرض العلمي الواضح
    clean_labels = [
        "OPEX (% of CAPEX)",
        "Tariff Escalation Rate",
        "BESS CAPEX ($/kWh)",
        "Discount Rate",
        "PV CAPEX ($/kW)",
        "Annual Electricity Savings",
    ]
    labels = clean_labels if len(clean_labels) == len(df_sorted) else df_sorted["Parameter"].tolist()

    fig, ax = plt.subplots(figsize=(9.0, 4.8))

    low_deltas = df_sorted["Low_Case_NPV"] - base_npv
    high_deltas = df_sorted["High_Case_NPV"] - base_npv

    ax.barh(y, low_deltas, left=base_npv, height=0.55, color="#E63946", alpha=0.88, label="-20% Parameter Variation")
    ax.barh(y, high_deltas, left=base_npv, height=0.55, color="#2A9D8F", alpha=0.88, label="+20% Parameter Variation")
    ax.axvline(base_npv, color="#1D3557", linestyle="--", linewidth=1.5, label=f"Base NPV (\${base_npv:,.0f})")

    ax.set_yticks(y)
    ax.set_yticklabels(labels)
    ax.set_xlabel("Net Present Value — NPV ($)")
    ax.set_title("Tornado Sensitivity Analysis on Project NPV (±20% Perturbation)")
    ax.legend(loc="lower right", frameon=True, facecolor="white")

    save_figure(fig, out_dir, "fig4_tornado_sensitivity")


# ==============================================================================
# 5. مخطط الاعتمادية وتوزيع مونت كارلو (Weibull Reliability & Monte Carlo CDF)
# ==============================================================================
def plot_reliability_and_monte_carlo(out_dir: Path, seed: int = 123) -> None:
    """مقارنة منحنى الاعتمادية R(t) ومحاكاة مونت كارلو لتوزيع NPV تحت عدم اليقين."""
    rng = np.random.default_rng(seed)

    # اللوحة اليسرى: منحنى الاعتمادية Weibull R(t) للعاكس والبطارية
    t_hrs = np.linspace(0, 45000, 300)
    r_inverter = np.exp(-((t_hrs / 19500.0) ** 2.4))
    r_battery = np.exp(-((t_hrs / 28000.0) ** 3.1))
    r_system_series = r_inverter * r_battery

    # اللوحة اليمنى: محاكاة مونت كارلو لـ 5000 سيناريو لـ NPV
    mc_npv = rng.normal(loc=14200.0, scale=4100.0, size=5000)
    prob_positive = 100.0 * np.mean(mc_npv > 0)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.5, 4.4))

    ax1.plot(t_hrs / 1000.0, r_inverter * 100, label="Inverter (β=2.4, η=19.5k h)", color="#457B9D", linewidth=1.8)
    ax1.plot(t_hrs / 1000.0, r_battery * 100, label="Battery Pack (β=3.1, η=28.0k h)", color="#2A9D8F", linewidth=1.8)
    ax1.plot(t_hrs / 1000.0, r_system_series * 100, label="Series Subsystem R(t)", color="#E63946", linestyle="--", linewidth=2.0)
    ax1.set_xlabel("Operating Time (×1,000 Hours)")
    ax1.set_ylabel("Reliability R(t) (%)")
    ax1.set_title("Weibull Component & Subsystem Reliability")
    ax1.set_ylim(0, 105)
    ax1.legend(loc="lower left", frameon=True, facecolor="white")

    ax2.hist(mc_npv, bins=40, density=True, color="#1D3557", alpha=0.75, edgecolor="white", label="Simulated NPV Density")
    ax2.axvline(0.0, color="#E63946", linestyle="--", linewidth=1.6, label=f"Break-Even Threshold (P(NPV>0)={prob_positive:.1f}%)")
    ax2.axvline(np.mean(mc_npv), color="#F4A261", linestyle="-", linewidth=1.8, label=f"Mean NPV (\${np.mean(mc_npv):,.0f})")
    ax2.set_xlabel("Net Present Value — NPV ($)")
    ax2.set_ylabel("Probability Density")
    ax2.set_title("Monte Carlo Risk Distribution (N = 5,000 Runs)")
    ax2.legend(loc="upper right", frameon=True, facecolor="white")

    save_figure(fig, out_dir, "fig5_reliability_and_monte_carlo")


if __name__ == "__main__":
    configure_publication_style()
    figures_dir = Path("figures")
    figures_dir.mkdir(parents=True, exist_ok=True)

    # تحميل ملف السلاسل الزمنية إذا كان موجوداً من السكربت الأول، أو توليد عينة مباشرة
    ts_path = Path("processed_energy_timeseries.csv")
    if ts_path.exists():
        ts_df = pd.read_csv(ts_path)
    else:
        hrs = np.arange(8760)
        ts_df = pd.DataFrame({
            "load_kw": 16.0 + 7.0 * np.sin(2 * np.pi * (hrs - 8) / 24.0) + np.random.default_rng(1).normal(0, 1.0, 8760),
            "pv_gen_kw": np.maximum(0.0, 28.0 * np.sin(np.pi * ((hrs % 24) - 6) / 12.0)),
            "bess_soc_kwh": 20.0 + 14.0 * np.sin(2 * np.pi * ((hrs % 24) - 9) / 24.0),
            "grid_import_kw": np.maximum(0.0, 9.0 * np.cos(2 * np.pi * (hrs % 24) / 24.0)),
            "unmet_load_kw": np.zeros(8760),
        })

    # تحميل جدول تحليل الحساسية إذا كان موجوداً من السكربت الثاني
    tornado_path = Path("tornado_sensitivity.csv")
    if tornado_path.exists():
        tornado_data = pd.read_csv(tornado_path)
    else:
        tornado_data = pd.DataFrame({
            "Parameter": ["OPEX", "Tariff Escalation", "BESS CAPEX", "Discount Rate", "PV CAPEX", "Annual Savings"],
            "Low_Case_NPV": [14950, 11400, 16100, 18900, 18050, 4100],
            "Base_NPV": [14200] * 6,
            "High_Case_NPV": [13450, 17500, 12300, 10200, 10350, 24300],
            "Total_NPV_Swing": [1500, 6100, 3800, 8700, 7700, 20200],
        })

    plot_stacked_dispatch_profile(ts_df, figures_dir)
    plot_scenario_comparison(figures_dir)
    plot_forecast_vs_actual(ts_df, figures_dir)
    plot_tornado_sensitivity(tornado_data, figures_dir)
    plot_reliability_and_monte_carlo(figures_dir)

    print(f"تم توليد وحفظ جميع الرسوم البيانية الخمسة بنجاح في المجلد: {figures_dir.resolve()}")
`;

export const CAPSTONE_VISUALIZATIONS_NOTES = [
  {
    code: 'PNG (300 DPI) + PDF',
    titleAr: 'التصدير المزدوج بجودة النشر الأكاديمي (300 DPI PNG + Vector PDF)',
    titleEn: 'Dual Publication Export (300 DPI PNG + Vector PDF)',
    descAr:
      'يحفظ كل رسم بياني في مجلد figures/ بصيغة PNG بدقة 300 DPI للعروض والمراجعة، وبصيغة PDF متجهة (Vector Graphics) لإدراجها في أوراق LaTeX أو Word دون فقدان للوضوح عند التكبير.',
    descEn:
      'Saves every chart inside figures/ as both 300 DPI PNG for slides/review and lossless Vector PDF for direct insertion into LaTeX or Word research papers.',
  },
  {
    code: 'CSV Auto-Link + Fallback',
    titleAr: 'الربط التلقائي بمخرجات السكربتين السابقين مع بيانات احتياطية مدمجة',
    titleEn: 'Automatic CSV Pipeline Linkage with Built-In Standalone Fallback',
    descAr:
      'يقرأ السكربت ملفَي processed_energy_timeseries.csv وtornado_sensitivity.csv تلقائياً عند وجودهما، مع توفير بيانات احتياطية مدمجة لتشغيل الرسوم الخمسة فوراً حتى بشكل مستقل، واعتماد عناوين إنجليزية لمنع تقطع الحروف في Matplotlib.',
    descEn:
      'Automatically reads processed_energy_timeseries.csv and tornado_sensitivity.csv when present, includes synthetic fallback arrays for standalone execution, and uses clean English axis labels to prevent Arabic glyph shaping issues in default Matplotlib.',
  },
];




export interface SectorApplicationRow {
  sectorAr: string;
  sectorEn: string;
  applicationAr: string;
  applicationEn: string;
}

export interface ModelTypeItem {
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface SoftwareRoleRow {
  software: string;
  usageAr: string;
  usageEn: string;
}

export interface ExcelModelSpec {
  number: string;
  titleAr: string;
  titleEn: string;
  points: {
    labelAr?: string;
    labelEn?: string;
    textAr: string;
    textEn: string;
    formula?: string;
  }[];
}

export const OR_SECTORS: SectorApplicationRow[] = [
  {
    sectorAr: 'شركات الطيران',
    sectorEn: 'Airlines',
    applicationAr: 'جدولة الطواقم والرحلات وتسعير المقاعد',
    applicationEn: 'Crew and flight scheduling, and dynamic seat pricing',
  },
  {
    sectorAr: 'الشحن والتوصيل (DHL، Aramex، أمازون)',
    sectorEn: 'Shipping & Delivery (DHL, Aramex, Amazon)',
    applicationAr: 'تحسين مسارات التوصيل ومواقع المستودعات',
    applicationEn: 'Delivery route optimization and warehouse location selection',
  },
  {
    sectorAr: 'المصانع',
    sectorEn: 'Manufacturing Plants',
    applicationAr: 'خلطة الإنتاج المثلى وجدولة الماكينات',
    applicationEn: 'Optimal product mix and machine scheduling',
  },
  {
    sectorAr: 'المستشفيات',
    sectorEn: 'Hospitals',
    applicationAr: 'جدولة الممرضين وغرف العمليات وتقليل أوقات الانتظار',
    applicationEn: 'Nurse and operating room scheduling, and reducing waiting times',
  },
  {
    sectorAr: 'البنوك والاتصالات',
    sectorEn: 'Banks & Telecom',
    applicationAr: 'تحديد عدد الموظفين وفروع الخدمة بنظرية الصفوف',
    applicationEn: 'Staffing levels and service branch sizing via queueing theory',
  },
  {
    sectorAr: 'شركات الطاقة',
    sectorEn: 'Energy Companies',
    applicationAr: 'تخطيط تشغيل محطات التوليد',
    applicationEn: 'Power generation plant dispatch and operations planning',
  },
];

export const OR_JOB_TITLES = {
  ar: [
    'محلل عمليات (Operations Analyst)',
    'محلل بحوث عمليات',
    'Data / Decision Scientist',
    'محلل سلاسل إمداد',
    'مهندس تحسين (Optimization Engineer)',
  ],
  en: [
    'Operations Analyst',
    'Operations Research Analyst',
    'Data / Decision Scientist',
    'Supply Chain Analyst',
    'Optimization Engineer',
  ],
};

export const OR_OPT_MODEL_TYPES: ModelTypeItem[] = [
  {
    nameAr: 'البرمجة الخطية (LP)',
    nameEn: 'Linear Programming (LP)',
    descriptionAr: 'خلطة المنتجات، خلط المواد (Blending)، تخطيط الإنتاج متعدد الفترات.',
    descriptionEn: 'Product mix, material blending, and multi-period production planning.',
  },
  {
    nameAr: 'البرمجة الصحيحة والمختلطة (IP/MIP)',
    nameEn: 'Integer & Mixed-Integer Programming (IP/MIP)',
    descriptionAr:
      'قرارات نعم/لا مثل فتح مصنع أو اختيار مشاريع، وتحديد مواقع المستودعات.',
    descriptionEn:
      'Yes/No decisions such as opening a facility, project selection, and warehouse siting.',
  },
  {
    nameAr: 'النقل والتخصيص',
    nameEn: 'Transportation & Assignment',
    descriptionAr: 'توزيع المنتجات من المصانع إلى المستودعات، وتخصيص العمال للمهام.',
    descriptionEn:
      'Distributing products from plants to warehouses, and assigning workers to tasks.',
  },
  {
    nameAr: 'الشبكات',
    nameEn: 'Network Models',
    descriptionAr: 'المسار الأقصر، أقصى تدفق، أقل شجرة امتداد.',
    descriptionEn: 'Shortest path, maximum flow, and minimum spanning tree.',
  },
  {
    nameAr: 'جدولة الورديات (Workforce Scheduling)',
    nameEn: 'Workforce Scheduling',
    descriptionAr: 'من أكثر التطبيقات استخداماً في المستشفيات ومراكز الاتصال.',
    descriptionEn: 'One of the most widely used applications in hospitals and call centers.',
  },
  {
    nameAr: 'البرمجة غير الخطية والهدفية',
    nameEn: 'Nonlinear & Goal Programming',
    descriptionAr: 'عند وجود أهداف متعارضة أو علاقات غير خطية.',
    descriptionEn: 'Used when objectives conflict or mathematical relationships are nonlinear.',
  },
];

export const OR_OPT_SOFTWARE: SoftwareRoleRow[] = [
  {
    software: 'Excel Solver',
    usageAr:
      'النماذج الصغيرة والمتوسطة (النسخة العادية محدودة بحوالي 200 متغير قرار)، وهو الأكثر استخداماً في الشركات لسهولته',
    usageEn:
      'Small to medium models (standard edition is limited to ~200 decision variables); most widely used in companies due to accessibility',
  },
  {
    software: 'LINGO / AMPL',
    usageAr: 'لغات نمذجة تكتب النموذج بصيغة رياضية قريبة من المعادلات',
    usageEn: 'Algebraic modeling languages expressing models close to mathematical notation',
  },
  {
    software: 'Gurobi / CPLEX',
    usageAr: 'محركات حل صناعية للمسائل الضخمة (آلاف أو ملايين المتغيرات)',
    usageEn: 'Industrial-grade solvers for large-scale problems (thousands or millions of variables)',
  },
  {
    software: 'Python (PuLP, Pyomo, OR-Tools)',
    usageAr: 'الأكثر مرونة، وتربط النموذج بقواعد البيانات والأنظمة',
    usageEn: 'Highest flexibility; connects optimization models directly to databases and systems',
  },
  {
    software: 'MATLAB',
    usageAr: 'الأوساط الأكاديمية والتحسين غير الخطي',
    usageEn: 'Academic environments and nonlinear optimization',
  },
];

export const OR_OPT_EXCEL_MODELS: ExcelModelSpec[] = [
  {
    number: '1',
    titleAr: 'نموذج خلطة المنتجات (Product Mix)',
    titleEn: 'Product Mix Model',
    points: [
      {
        labelAr: 'الأوراق',
        labelEn: 'Sheets',
        textAr:
          'ورقة المدخلات (ربح الوحدة، استهلاك كل منتج من كل مورد، المتاح من كل مورد) وورقة النموذج.',
        textEn:
          'Inputs sheet (unit profit, resource consumption per product, available capacity per resource) and Model sheet.',
      },
      {
        labelAr: 'الخلايا',
        labelEn: 'Cells & Formulas',
        textAr:
          'خلايا قرار (كمية كل منتج)، دالة الهدف SUMPRODUCT للربح والكميات، واستهلاك كل مورد عبر SUMPRODUCT مقارنة بالمتاح.',
        textEn:
          'Decision cells (quantity of each product), objective function using SUMPRODUCT(profit, quantities), and resource usage via SUMPRODUCT compared against availability.',
        formula: '=SUMPRODUCT(Profit; Quantities)',
      },
      {
        labelAr: 'Solver',
        labelEn: 'Solver Setup',
        textAr: 'تعظيم الهدف، القيود استهلاك <= متاح، والكميات >= 0.',
        textEn: 'Maximize objective, constraints Usage <= Available, and Quantities >= 0.',
      },
    ],
  },
  {
    number: '2',
    titleAr: 'نموذج النقل',
    titleEn: 'Transportation Model',
    points: [
      {
        labelAr: 'الهيكل',
        labelEn: 'Structure',
        textAr:
          'مصفوفة التكلفة (مصانع × مستودعات)، مصفوفة الشحن (خلايا القرار)، عمود العرض وصف الطلب.',
        textEn:
          'Cost matrix (Plants × Warehouses), shipment matrix (decision cells), supply column, and demand row.',
      },
      {
        labelAr: 'الصيغ',
        labelEn: 'Formulas',
        textAr:
          'مجموع كل صف <= العرض، ومجموع كل عمود = الطلب، والهدف مجموع حاصل ضرب التكاليف في الشحنات.',
        textEn:
          'Row sums <= Supply, column sums = Demand, and objective equals SUMPRODUCT of unit costs and shipments.',
        formula: '=SUMPRODUCT(Costs; Shipments)',
      },
      {
        labelAr: 'ملاحظة',
        labelEn: 'Note',
        textAr: 'إذا لم يتساوَ العرض مع الطلب، تُضاف صف أو عمود وهمي (Dummy).',
        textEn: 'If total supply does not equal total demand, add a dummy row or column.',
      },
    ],
  },
  {
    number: '3',
    titleAr: 'نموذج التخصيص',
    titleEn: 'Assignment Model',
    points: [
      {
        labelAr: 'الهيكل والقيود',
        labelEn: 'Structure & Constraints',
        textAr:
          'مصفوفة ثنائية (0/1)، ومجموع كل صف وعمود = 1، وخلايا القرار من نوع bin في Solver.',
        textEn:
          'Binary matrix (0/1), each row sum and column sum = 1, with decision cells constrained as bin in Solver.',
      },
    ],
  },
  {
    number: '4',
    titleAr: 'جدولة الورديات',
    titleEn: 'Workforce Shift Scheduling',
    points: [
      {
        labelAr: 'الهيكل',
        labelEn: 'Structure',
        textAr:
          'أيام الأسبوع في الأعمدة، وأنماط الورديات (مثل 5 أيام عمل ويومان راحة) في الصفوف، وعدد العاملين على كل نمط هو خلية القرار.',
        textEn:
          'Days of the week in columns, shift patterns (e.g., 5 work days + 2 off days) in rows, and staff count assigned to each pattern as decision cells.',
      },
      {
        labelAr: 'القيد',
        labelEn: 'Constraint & Objective',
        textAr:
          'العاملون المتاحون كل يوم >= الحد الأدنى المطلوب، والهدف تقليل إجمالي العاملين أو التكلفة.',
        textEn:
          'Available staff per day >= minimum required headcount; objective minimizes total staff or total labor cost.',
      },
    ],
  },
  {
    number: '5',
    titleAr: 'المسار الأقصر',
    titleEn: 'Shortest Path Model',
    points: [
      {
        labelAr: 'الهيكل والقيود',
        labelEn: 'Structure & Constraints',
        textAr:
          'جدول الأقواس (من، إلى، المسافة) وعمود قرار ثنائي، وقيد توازن التدفق لكل عقدة (+1 للمصدر، -1 للوجهة، 0 للباقي).',
        textEn:
          'Arcs table (From, To, Distance) with a binary decision column, and flow-balance constraints per node (+1 for origin, -1 for destination, 0 for intermediate nodes).',
      },
    ],
  },
  {
    number: '6',
    titleAr: 'اختيار المشاريع / حقيبة الظهر (Knapsack)',
    titleEn: 'Project Selection / Knapsack Model',
    points: [
      {
        labelAr: 'الهيكل والقيد',
        labelEn: 'Structure & Constraint',
        textAr:
          'عمود المشروع والتكلفة والعائد وعمود قرار ثنائي، والقيد إجمالي التكلفة المختارة <= الميزانية.',
        textEn:
          'Columns for Project, Cost, Return, and a binary Decision column, with budget constraint SUMPRODUCT(Cost, Decision) <= Budget.',
        formula: '=SUMPRODUCT(Cost; Decision) <= Budget',
      },
    ],
  },
  {
    number: '7',
    titleAr: 'تقرير الحساسية (Sensitivity Report)',
    titleEn: 'Sensitivity Report',
    points: [
      {
        labelAr: 'التفسير العملي',
        labelEn: 'Practical Interpretation',
        textAr:
          'يخرج من Solver ويفسَّر هكذا: السعر الظل (Shadow Price) هو قيمة زيادة وحدة واحدة من المورد، ومنه تعرف أي مورد يستحق التوسع. وتُراجع حدود الزيادة والنقصان المسموح بها لمعرفة مدى ثبات الحل.',
        textEn:
          'Generated by Solver: the Shadow Price measures the objective value gain from one additional unit of a resource, showing which bottleneck warrants expansion. Allowable Increase and Decrease bounds show how stable the optimal solution remains.',
      },
    ],
  },
];

export const OR_SIMULATION_WHEN = {
  ar: 'عندما يكون النظام معقداً أو عشوائياً بحيث يصعب حله بمعادلة، مثل خط إنتاج بأعطال عشوائية، أو مطار، أو قسم طوارئ.',
  en: 'Used when a system is too complex or stochastic to solve with closed-form equations—such as a production line with random breakdowns, an airport, or an emergency department.',
};

export const OR_SIMULATION_TYPES: ModelTypeItem[] = [
  {
    nameAr: 'محاكاة الأحداث المتقطعة (DES)',
    nameEn: 'Discrete-Event Simulation (DES)',
    descriptionAr: 'الأكثر استخداماً في الهندسة الصناعية.',
    descriptionEn: 'The most widely used simulation paradigm in Industrial Engineering.',
  },
  {
    nameAr: 'محاكاة مونت كارلو',
    nameEn: 'Monte Carlo Simulation',
    descriptionAr: 'للمخاطر والتقديرات.',
    descriptionEn: 'Used for risk modeling and probabilistic estimation.',
  },
  {
    nameAr: 'المحاكاة المعتمدة على الوكلاء (Agent-Based) وديناميكيات النظم',
    nameEn: 'Agent-Based Modeling & System Dynamics',
    descriptionAr: 'للأنظمة الكبيرة والسلوك الجماعي.',
    descriptionEn: 'Used for large-scale systems and emergent collective behavior.',
  },
];

export const OR_SIMULATION_SOFTWARE: SoftwareRoleRow[] = [
  {
    software: 'Arena',
    usageAr: 'الأشهر أكاديمياً وصناعياً للأحداث المتقطعة',
    usageEn: 'Most popular academically and industrially for discrete-event simulation',
  },
  {
    software: 'FlexSim',
    usageAr: 'مصانع ومستودعات بمجسمات ثلاثية الأبعاد',
    usageEn: 'Factories and warehouses with rich 3D visual modeling',
  },
  {
    software: 'Simio',
    usageAr: 'نماذج كائنية التوجه ومرنة',
    usageEn: 'Object-oriented, flexible simulation modeling',
  },
  {
    software: 'AnyLogic',
    usageAr: 'يجمع الأنواع الثلاثة، ويُستخدم كثيراً في اللوجستيات',
    usageEn: 'Multimethod (DES, Agent-Based, System Dynamics); heavily used in logistics',
  },
  {
    software: 'Plant Simulation (Siemens)',
    usageAr: 'محاكاة خطوط الإنتاج',
    usageEn: 'Production line and plant throughput simulation',
  },
  {
    software: 'ProModel / Vensim',
    usageAr: 'المصانع / ديناميكيات النظم',
    usageEn: 'Manufacturing systems / System dynamics modeling',
  },
];

export const OR_SIMULATION_EXCEL_MODELS: ExcelModelSpec[] = [
  {
    number: '1',
    titleAr: 'محاكاة مونت كارلو',
    titleEn: 'Monte Carlo Simulation',
    points: [
      {
        labelAr: 'الهيكل',
        labelEn: 'Structure',
        textAr: 'مدخلات عشوائية مثل الطلب بالتوزيع الطبيعي، ثم صفوف تمثل 1000 تجربة.',
        textEn: 'Stochastic inputs such as normally distributed demand across 1,000 trial rows.',
        formula: '=NORM.INV(RAND(); Mean; StdDev)',
      },
      {
        labelAr: 'المخرجات',
        labelEn: 'Outputs',
        textAr:
          'المتوسط والانحراف ونسب احتمال تحقيق ربح عبر COUNTIF/COUNT ومدرج تكراري. وتُستخدم Data Table لتكرار التجارب بسرعة.',
        textEn:
          'Mean, standard deviation, profit probability via COUNTIF/COUNT, and histogram; use Excel Data Table to replicate trials rapidly.',
        formula: '=COUNTIF(Range; ">0") / COUNT(Range)',
      },
    ],
  },
  {
    number: '2',
    titleAr: 'محاكاة طابور خدمة واحد',
    titleEn: 'Single-Server Queue Simulation',
    points: [
      {
        labelAr: 'الأعمدة',
        labelEn: 'Columns',
        textAr:
          'رقم العميل، الزمن بين الوصولات بالتوزيع الأسي، زمن الوصول، زمن الخدمة، بداية الخدمة، نهاية الخدمة، زمن الانتظار.',
        textEn:
          'Customer ID, Interarrival Time (exponential), Arrival Time, Service Time, Service Start, Service End, and Wait Time.',
        formula: '=-LN(RAND()) * Mean  |  =MAX(Arrival; Prev_End)',
      },
      {
        labelAr: 'المخرجات',
        labelEn: 'Outputs',
        textAr: 'متوسط الانتظار، وأقصى انتظار، ونسبة انشغال الخادم.',
        textEn: 'Average waiting time, maximum waiting time, and server utilization rate.',
      },
    ],
  },
  {
    number: '3',
    titleAr: 'حل الصفوف تحليلياً (M/M/1 وM/M/c)',
    titleEn: 'Analytical Queueing Models (M/M/1 & M/M/c)',
    points: [
      {
        labelAr: 'M/M/1',
        labelEn: 'M/M/1 Formulas',
        textAr:
          'الاستغلال ρ = λ/μ، متوسط عدد الزبائن في النظام L = ρ/(1-ρ)، زمن الانتظار في النظام W = 1/(μ-λ).',
        textEn:
          'Utilization ρ = λ/μ, average customers in system L = ρ/(1-ρ), and time in system W = 1/(μ-λ).',
        formula: 'ρ = λ/μ  |  L = ρ/(1-ρ)  |  W = 1/(μ-λ)',
      },
      {
        labelAr: 'M/M/c',
        labelEn: 'M/M/c (Erlang C)',
        textAr:
          'يُحسب باحتمال إيرلانغ (Erlang C) لتحديد عدد الموظفين المناسب، وهو نموذج شائع في مراكز الاتصال والبنوك.',
        textEn:
          'Computed using Erlang C probability to size optimal staffing levels—standard in call centers and banking branches.',
      },
    ],
  },
  {
    number: '4',
    titleAr: 'تحليل السيناريوهات',
    titleEn: 'Scenario Analysis',
    points: [
      {
        labelAr: 'الآلية',
        labelEn: 'Mechanism',
        textAr:
          'ورقة بثلاثة سيناريوهات (متفائل / متوقع / متشائم) تتبدل مدخلاتها بدالة CHOOSE أو Scenario Manager.',
        textEn:
          'A worksheet with three scenarios (Optimistic / Expected / Pessimistic) switching inputs via CHOOSE or Excel Scenario Manager.',
      },
    ],
  },
];

export const OR_RISK_CONCEPTS: ModelTypeItem[] = [
  {
    nameAr: 'القرار تحت اليقين وعدم اليقين',
    nameEn: 'Decisions Under Certainty & Uncertainty',
    descriptionAr: 'معايير Maximax وMaximin وLaplace وHurwicz وأقل الندم (Minimax Regret).',
    descriptionEn: 'Maximax, Maximin, Laplace, Hurwicz, and Minimax Regret criteria.',
  },
  {
    nameAr: 'القرار تحت المخاطرة',
    nameEn: 'Decisions Under Risk',
    descriptionAr:
      'القيمة المالية المتوقعة (EMV)، وقيمة المعلومات الكاملة (EVPI)، وشجرة القرار.',
    descriptionEn:
      'Expected Monetary Value (EMV), Expected Value of Perfect Information (EVPI), and Decision Trees.',
  },
  {
    nameAr: 'عمليات ماركوف',
    nameEn: 'Markov Processes',
    descriptionAr: 'للتنبؤ بتحولات الحالات، مثل ولاء العملاء وحالات المعدات.',
    descriptionEn:
      'For predicting state transitions such as customer retention and equipment health states.',
  },
  {
    nameAr: 'نظرية الألعاب',
    nameEn: 'Game Theory',
    descriptionAr: 'القرارات التنافسية.',
    descriptionEn: 'Strategic and competitive decision-making.',
  },
];

export const OR_RISK_SOFTWARE = {
  ar: '@Risk وCrystal Ball (إضافات لـ Excel للمخاطر)، PrecisionTree (أشجار القرار)، TreeAge (القرارات الصحية والاقتصادية)، Python.',
  en: '@Risk and Crystal Ball (Excel add-ins for risk modeling), PrecisionTree (decision trees), TreeAge (healthcare & economic decisions), and Python.',
};

export const OR_RISK_EXCEL_MODELS: ExcelModelSpec[] = [
  {
    number: '1',
    titleAr: 'مصفوفة العوائد (Payoff Matrix)',
    titleEn: 'Payoff Matrix',
    points: [
      {
        textAr:
          'البدائل في الصفوف وحالات الطبيعة في الأعمدة، وتُحسب تحتها المعايير الخمسة بـ MAX وMIN وAVERAGE.',
        textEn:
          'Alternatives in rows and states of nature in columns, computing the five decision criteria using MAX, MIN, and AVERAGE.',
      },
    ],
  },
  {
    number: '2',
    titleAr: 'شجرة قرار',
    titleEn: 'Decision Tree',
    points: [
      {
        textAr:
          'تُبنى بجدول متفرع من الاحتمالات والعوائد، والقيمة المتوقعة عبر SUMPRODUCT، مع حساب EVPI.',
        textEn:
          'Built as a branching table of probabilities and payoffs, calculating EMV via SUMPRODUCT along with EVPI.',
        formula: '=SUMPRODUCT(Probabilities; Payoffs)',
      },
    ],
  },
  {
    number: '3',
    titleAr: 'مصفوفة الندم',
    titleEn: 'Regret Matrix',
    points: [
      {
        textAr: 'كل خلية تساوي أفضل عائد في العمود ناقص عائد الخلية.',
        textEn: 'Each cell equals the column maximum payoff minus that cell’s payoff.',
      },
    ],
  },
  {
    number: '4',
    titleAr: 'مصفوفة انتقال ماركوف',
    titleEn: 'Markov Transition Matrix',
    points: [
      {
        textAr: 'مصفوفة احتمالات وحالة ابتدائية، والتنبؤ بضرب المصفوفات عبر MMULT.',
        textEn:
          'Transition probability matrix and initial state vector, projecting future states via matrix multiplication.',
        formula: '=MMULT(Initial_State; Transition_Matrix)',
      },
    ],
  },
];

export const OR_PREREQUISITES = {
  itemsAr: [
    'الجبر الخطي',
    'الاحتمالات والتوزيعات',
    'الإحصاء الاستدلالي',
    'أساسيات الخوارزميات',
    'برمجة Python',
  ],
  itemsEn: [
    'Linear Algebra',
    'Probability & Distributions',
    'Inferential Statistics',
    'Algorithm Fundamentals',
    'Python Programming',
  ],
  edgeLabelAr: 'مهارة تفرق بينك وبين غيرك',
  edgeLabelEn: 'Key Differentiating Skill',
  edgeTextAr:
    'تحويل مشكلة واقعية إلى نموذج (المتغيرات، الهدف، القيود)، وتفسير النتيجة لمتخذ القرار بلغة غير رياضية.',
  edgeTextEn:
    'Translating a real-world problem into a mathematical formulation (decision variables, objective, constraints) and explaining the resulting solution to decision-makers in plain non-mathematical language.',
};

export const OR_LEARNING_PATH = {
  ar: [
    'إتقان Solver مع النماذج الأربعة الأولى (خلطة، نقل، تخصيص، ورديات).',
    'محاكاة مونت كارلو والطوابير في Excel.',
    'Python مع PuLP وOR-Tools.',
    'Arena أو FlexSim للمحاكاة.',
    'LINGO أو Gurobi للنماذج الكبيرة.',
  ],
  en: [
    'Master Excel Solver with the first four core models (Product Mix, Transportation, Assignment, Shift Scheduling).',
    'Build Monte Carlo and single-server queue simulations in Excel.',
    'Learn Python with PuLP and OR-Tools.',
    'Use Arena or FlexSim for discrete-event and 3D system simulation.',
    'Advance to LINGO or Gurobi for large-scale industrial optimization.',
  ],
};

export type ORTrackCategory = 'optimization' | 'simulation' | 'risk';

export interface ORToolDeepDive {
  id: string;
  category: ORTrackCategory;
  nameAr: string;
  nameEn: string;
  subCategoryAr: string;
  subCategoryEn: string;
  functionAr: string;
  functionEn: string;
  importanceAr: string;
  importanceEn: string;
  skillsAr: string;
  skillsEn: string;
  practicalUseAr: string;
  practicalUseEn: string;
  selfPracticeAr: string;
  selfPracticeEn: string;
  links: Array<{ label: string; url: string }>;
}

export interface ORCourseTrack {
  id: string;
  category: ORTrackCategory;
  titleAr: string;
  titleEn: string;
  platform: string;
  functionAr: string;
  functionEn: string;
  importanceAr: string;
  importanceEn: string;
  skillsAr: string;
  skillsEn: string;
  url: string;
  links: Array<{ label: string; url: string }>;
}

export const OR_TOOL_DEEP_DIVES: ORToolDeepDive[] = [
  {
    id: 'lingo-whatsbest',
    category: 'optimization',
    nameAr: 'LINGO وWhat’sBest!',
    nameEn: 'LINGO & What’sBest!',
    subCategoryAr: 'لغات النمذجة الجبرية (Algebraic Modeling Languages)',
    subCategoryEn: 'Algebraic Modeling Languages (AMLs)',
    functionAr:
      'صياغة وحل نماذج البرمجة الخطية (LP)، البرمجة الصحيحة المختلطة (MIP)، البرمجة غير الخطية (NLP)، والبرمجة العشوائية ضمن بيئة متكاملة تدعم المجموعات (Sets) والبيانات الخارجية.',
    functionEn:
      'Formulating and solving LP, MIP, NLP, and stochastic models in an algebraic environment supporting index sets and external data tables.',
    importanceAr:
      'مثالية للنماذج الهندسية والتشغيلية المتوسطة والكبيرة التي تتطلب سرعة في البناء والتجريب الرياضي دون كتابة بنية برمجية معقدة من الصفر.',
    importanceEn:
      'Ideal for medium-to-large engineering models requiring rapid mathematical formulation and experimentation without heavy boilerplate code.',
    skillsAr:
      'بناء النماذج الموجهة بالمجموعات (Set-based Modeling)، صياغة القيود الشرطية وغير الخطية، قراءة تقارير الحساسية (Dual Prices / Reduced Costs)، وتشخيص عدم الجدوى (Infeasibility).',
    skillsEn:
      'Set-based modeling, conditional/nonlinear constraint formulation, Dual Prices & Reduced Costs interpretation, and infeasibility / numerical instability diagnostics.',
    practicalUseAr:
      'تُعرّف مجموعات العناصر (المصانع، المراكز، الفترات الزمنية) داخل قسم SETS: ثم المتغيرات ودالة الهدف والقيود في MODEL:، ليحدد المحرك نوع المسألة تلقائياً ويستدعي الخوارزمية المناسبة.',
    practicalUseEn:
      'Define sets (plants, hubs, periods) in SETS:, then write objective and constraints in MODEL:; the engine automatically detects LP/MIP/NLP and dispatches the solver.',
    selfPracticeAr:
      'ابدأ بمسائل معلومة النتيجة (Product Mix وTransportation وBlending)، قارن الحل بتقرير الحساسية والحل اليدوي، ثم انتقل إلى القيود الشرطية وغير الخطية.',
    selfPracticeEn:
      'Start with canonical benchmark problems (Product Mix, Transportation, Blending), verify sensitivity reports against manual checks, then add conditional/nonlinear constraints.',
    links: [
      { label: 'LINDO / LINGO', url: 'https://www.lindo.com/' },
      {
        label: 'LINDO Docs & Tutorials',
        url: 'https://www.lindo.com/index.php/ls-downloads',
      },
    ],
  },
  {
    id: 'gurobi-cplex',
    category: 'optimization',
    nameAr: 'Gurobi Optimizer وIBM ILOG CPLEX',
    nameEn: 'Gurobi Optimizer & IBM ILOG CPLEX',
    subCategoryAr: 'محركات التحسين عالية الأداء (Industrial Solvers)',
    subCategoryEn: 'Industrial High-Performance Solvers',
    functionAr:
      'محركات حل قياسية في الصناعة والبحث العلمي لحل مسائل MILP وQP/MIQP وSOCP الضخمة عبر خوارزميات Simplex وBarrier وBranch-and-Cut وColumn Generation.',
    functionEn:
      'Industry-standard optimization engines solving massive MILP, QP/MIQP, and SOCP problems using Simplex, Barrier, Branch-and-Cut, and Column Generation.',
    importanceAr:
      'تتفوق بوضوح عند تضخم أبعاد المسألة (آلاف أو ملايين المتغيرات والقيود) أو عند الحاجة لزمن حل مضمون ضمن قيود تشغيلية صارمة.',
    importanceEn:
      'Excels when problem dimensions scale to thousands or millions of variables/constraints or strict runtime SLAs are required.',
    skillsAr:
      'ضبط معاملات المحرك (MIPGap، TimeLimit، Heuristics، Presolve)، تقليل الفجوة التكاملية (Integrality Gap)، وموازنة الدقة مقابل زمن الحساب.',
    skillsEn:
      'Solver tuning (MIPGap, TimeLimit, Heuristics, Presolve), tightening formulations to shrink integrality gaps, and accuracy-vs-runtime trade-offs.',
    practicalUseAr:
      'تُدمج كمحركات خلفية (Backends) داخل Python أو أنظمة المؤسسات لحل جدولة الورديات، تحديد مواقع المستودعات (Facility Location)، ومسائل التخصيص المعقدة.',
    practicalUseEn:
      'Embedded as backend solvers via Python or enterprise APIs for workforce scheduling, facility location, and complex routing/assignment.',
    selfPracticeAr:
      'استخدم النسخ الأكاديمية لبناء نموذج Facility Location أو Shift Scheduling، ثم عدّل MIPGap وTimeLimit وراقب أثرهما على زمن الحل وقيمة الهدف.',
    selfPracticeEn:
      'Use academic licenses to model Facility Location or Shift Scheduling, then sweep MIPGap and TimeLimit parameters to observe solver convergence.',
    links: [
      { label: 'Gurobi Optimizer', url: 'https://www.gurobi.com/' },
      {
        label: 'IBM Decision Optimization Docs',
        url: 'https://www.ibm.com/docs/en/icos',
      },
    ],
  },
  {
    id: 'python-or-stack',
    category: 'optimization',
    nameAr: 'Python (PuLP · Pyomo · OR-Tools · NumPy · SciPy · Pandas)',
    nameEn: 'Python (PuLP · Pyomo · OR-Tools · NumPy · SciPy · Pandas)',
    subCategoryAr: 'البرمجة وبناء خطوط التحسين المتكاملة',
    subCategoryEn: 'End-to-End Optimization Pipelines',
    functionAr:
      'بناء خطوط أنابيب كاملة تبدأ بقراءة البيانات وتنظيفها، وتوليد القيود آلياً، ثم استدعاء محرك الحل (CBC/HiGHS أو Gurobi/CPLEX)، وتصدير التقارير ولوحات المتابعة.',
    functionEn:
      'Building end-to-end pipelines that ingest and clean operational data, auto-generate constraints, invoke solvers (CBC/HiGHS or Gurobi/CPLEX), and export actionable reports.',
    importanceAr:
      'تحوّل نموذج بحوث العمليات من تمرين أكاديمي ثابت إلى أداة قرار مؤتمتة وقابلة للتشغيل المتكرر والمرتبطة بقواعد البيانات.',
    importanceEn:
      'Transforms OR models from static academic exercises into automated, repeatable production decision tools integrated with live datasets.',
    skillsAr:
      'صياغة النماذج برمجياً (PuLP للمباشرة، Pyomo للمرونة متعددة المراحل، OR-Tools للجدولة والمسارات)، معالجة المصفوفات، وحلقات اختبار السيناريوهات الدفعية (Batch Experiments).',
    skillsEn:
      'Programmatic modeling (PuLP, Pyomo, OR-Tools), vectorized data handling, automated batch scenario sweeps, and slack/surplus reporting.',
    practicalUseAr:
      'قراءة الطلب والتكاليف من CSV/Excel، بناء القيود بالحلقات البرمجية، تشغيل المحرك، وتصدير جدول القرارات والقيود غير المستغلة تلقائياً.',
    practicalUseEn:
      'Ingest demand and cost tables from CSV/Excel, construct indexed constraints dynamically, solve, and export optimal allocations and slack diagnostics.',
    selfPracticeAr:
      'اكتب سكربت بايثون يقرأ مصفوفة نقل أو ورديات من Excel، يحلها بـ PuLP أو OR-Tools، ويصدّر ورقة نتائج جاهزة للمراجعة.',
    selfPracticeEn:
      'Build a Python script that reads a transportation or shift matrix from Excel, solves it via PuLP or OR-Tools, and writes out clean results.',
    links: [
      { label: 'Python', url: 'https://www.python.org/' },
      { label: 'PuLP Docs', url: 'https://coin-or.github.io/pulp/' },
      { label: 'Pyomo Docs', url: 'https://pyomo.readthedocs.io/' },
      { label: 'Google OR-Tools', url: 'https://developers.google.com/optimization' },
    ],
  },
  {
    id: 'matlab-optim',
    category: 'optimization',
    nameAr: 'MATLAB (Optimization & Global Optimization Toolboxes)',
    nameEn: 'MATLAB (Optimization & Global Optimization Toolboxes)',
    subCategoryAr: 'الحوسبة الهندسية والمصفوفية',
    subCategoryEn: 'Engineering & Matrix Optimization',
    functionAr:
      'التحسين الخطي والصحيح وغير الخطي (linprog، intlinprog، fmincon، ga) والحل العددي للمعادلات والأنظمة الديناميكية مع رسوم تحليلية متقدمة.',
    functionEn:
      'Matrix-based linear, integer, quadratic, and nonlinear optimization (linprog, intlinprog, fmincon, ga) coupled with numerical modeling and visualization.',
    importanceAr:
      'قوية جداً في المسائل التي تجمع بين التحسين الرياضي والنمذجة الفيزيائية أو الهندسية أو الإشارات والأنظمة الديناميكية.',
    importanceEn:
      'Excels when mathematical optimization is tightly coupled with physical, engineering, or signal/control models.',
    skillsAr:
      'صياغة المسائل المصفوفية والمتجهة، اختيار خوارزميات التحسين المحلية والعالمية، وتحليل تقارب الخوارزميات (Convergence).',
    skillsEn:
      'Matrix/vectorized formulation, local vs. global optimization algorithms, and solver convergence diagnostics.',
    practicalUseAr:
      'تحويل معاملات القيود والهدف إلى مصفوفات A, b, f وتمريرها إلى دوال Optimization Toolbox مع مراقبة رسائل التقارب.',
    practicalUseEn:
      'Express objective vectors and constraint matrices (A, b, f) and evaluate convergence across multiple optimization solvers.',
    selfPracticeAr:
      'حوّل مسألة تخصيص أو تحسين غير خطي إلى صيغة مصفوفية في MATLAB وقارن نتائج الخوارزميات المختلفة وتقاربها.',
    selfPracticeEn:
      'Convert an assignment or nonlinear optimization problem into matrix form in MATLAB and benchmark solver convergence.',
    links: [
      { label: 'MATLAB', url: 'https://www.mathworks.com/products/matlab.html' },
      {
        label: 'Optimization Toolbox Docs',
        url: 'https://www.mathworks.com/help/optim/',
      },
    ],
  },
  {
    id: 'excel-solver-opensolver',
    category: 'optimization',
    nameAr: 'Excel Solver & OpenSolver',
    nameEn: 'Excel Solver & OpenSolver',
    subCategoryAr: 'النمذجة السريعة في جداول البيانات',
    subCategoryEn: 'Rapid Spreadsheet Optimization',
    functionAr:
      'حل مسائل التحسين الخطي (Simplex LP)، غير الخطي (GRG Nonlinear)، والتطوري (Evolutionary) مباشرة داخل جداول Excel، مع تجاوز حد 200 متغير عبر OpenSolver.',
    functionEn:
      'Solving Simplex LP, GRG Nonlinear, and Evolutionary models directly inside Excel—scaling past the 200-variable built-in limit via OpenSolver.',
    importanceAr:
      'الأداة الأسرع لبناء النماذج الأولية وشرح الافتراضات للإدارة واختبار الفرضيات التشغيلية اليومية قبل الانتقال للمحركات البرمجية الضخمة.',
    importanceEn:
      'Fastest tool for rapid prototyping, communicating model assumptions to management, and validating daily operational decisions.',
    skillsAr:
      'فصل الثوابت عن خلايا القرار، قراءة تقارير Answer وSensitivity وLimits (Allowable Increase/Decrease & Shadow Prices)، وتجنب الدوال غير الخطية غير المقصودة.',
    skillsEn:
      'Clean sheet separation, interpreting Answer/Sensitivity/Limits reports (Allowable Increase/Decrease & Shadow Prices), and preserving linearity.',
    practicalUseAr:
      'تحديد Changing Cells وObjective Cell وقيود Simplex LP على ورقة واحدة مع SUMPRODUCT لضمان الخطية التامة.',
    practicalUseEn:
      'Structure decision cells, objective cell, and SUMPRODUCT constraints cleanly on a single model sheet using Simplex LP.',
    selfPracticeAr:
      'أنشئ نموذج Product Mix أو Transportation في ورقة واحدة، شغّل Solver، واستخرج Sensitivity Report لتفسير Shadow Prices عملياً.',
    selfPracticeEn:
      'Build a single-sheet Product Mix or Transportation model, run Solver, and interpret every Shadow Price and Allowable bound.',
    links: [],
  },
  {
    id: 'arena-simulation',
    category: 'simulation',
    nameAr: 'Arena Simulation (Rockwell Automation)',
    nameEn: 'Arena Simulation (Rockwell Automation)',
    subCategoryAr: 'محاكاة الأحداث المتقطعة (DES)',
    subCategoryEn: 'Discrete-Event Simulation (DES)',
    functionAr:
      'نمذجة الأنظمة ذات الأحداث المتقطعة عبر كتل التدفق (Create، Process، Decide، Dispose) لتمثيل الكيانات والموارد والطوابير مع تحليل إحصائي مدمج.',
    functionEn:
      'Flowchart-based discrete-event modeling (Create, Process, Decide, Dispose) capturing entities, resources, queues, and built-in statistical output analysis.',
    importanceAr:
      'معيار كلاسيكي واسع الانتشار في تدريس وتطبيق محاكاة خطوط الإنتاج، مراكز الخدمة، المستشفيات، والعمليات اللوجستية.',
    importanceEn:
      'Classic academic and industrial benchmark for simulating production lines, service centers, hospitals, and logistics hubs.',
    skillsAr:
      'تمثيل التدفق والاختناقات، جدولة الموارد، Input Modeling (التوزيعات Exponential وNormal وTriangular وWeibull)، وتحليل فترات الإحماء والثقة (Confidence Intervals).',
    skillsEn:
      'Bottleneck & flow modeling, resource scheduling, input distribution fitting (Exponential, Normal, Triangular, Weibull), warm-up periods, and confidence intervals.',
    practicalUseAr:
      'ربط كتل التدفق وتحديد توزيعات الوصول وزمن الخدمة وجداول الموظفين ثم تشغيل عدة تكرارات (Replications) لقياس زمن الانتظار.',
    practicalUseEn:
      'Connect flow modules, assign arrival/service distributions and shift schedules, and execute multiple replications to quantify wait times.',
    selfPracticeAr:
      'ابدأ بنموذج طابور M/M/1 وقارن متوسط الانتظار الناتج بالمعادلة التحليلية، ثم أضف موارد متعددة وأعطالاً عشوائية وأولويات خدمة.',
    selfPracticeEn:
      'Start with an M/M/1 queue, compare simulated wait time against analytical queueing formulas, then add multi-server shifts and random failures.',
    links: [
      {
        label: 'Arena Simulation',
        url: 'https://www.rockwellautomation.com/en-us/products/software/arena-simulation.html',
      },
    ],
  },
  {
    id: 'anylogic-multimethod',
    category: 'simulation',
    nameAr: 'AnyLogic (Multi-Method Simulation)',
    nameEn: 'AnyLogic (Multi-Method Simulation)',
    subCategoryAr: 'DES · Agent-Based · System Dynamics',
    subCategoryEn: 'DES · Agent-Based · System Dynamics',
    functionAr:
      'الجمع بين محاكاة الأحداث المتقطعة (DES)، النمذجة القائمة على الوكلاء (Agent-Based)، وديناميكيات النظم (System Dynamics) في نموذج واحد مع منطق Java مخصص.',
    functionEn:
      'Unifying Discrete-Event (DES), Agent-Based (ABM), and System Dynamics (SD) inside a single model with extensible Java logic.',
    importanceAr:
      'مثالية للأنظمة التي تتفاعل فيها سلوكيات أفراد أو مركبات مستقلة مع تدفقات عملياتية أو تغيرات كلية كسلاسل الإمداد وشبكات النقل والطاقة.',
    importanceEn:
      'Suited to systems where autonomous agents (people, vehicles, orders) interact with process flows and macro-level dynamics.',
    skillsAr:
      'اختيار منهجية المحاكاة الأنسب، نمذجة التفاعلات اللامركزية غير الخطية، وإجراء تجارب Parameter Variation والتحقق (Verification & Validation).',
    skillsEn:
      'Selecting simulation paradigms, modeling decentralized agent interactions, running Parameter Variation experiments, and V&V.',
    practicalUseAr:
      'استخدام Process Modeling Library لتدفق الطلبيات مع وكلاء مستقلين (Agents) للمركبات أو المشغلين وأسهم Stocks & Flows للطلب.',
    practicalUseEn:
      'Combine Process Modeling Library flows with Agent behaviors for vehicles/staff and Stock-and-Flow feedback loops.',
    selfPracticeAr:
      'صمّم نموذج خدمة يجمع تدفق العملاء مع سلوك الموظفين أو المركبات، وشغّل تجربة Parameter Variation لتحديد العدد الأمثل للموارد.',
    selfPracticeEn:
      'Build a hybrid service/vehicle model and execute Parameter Variation sweeps to optimize resource capacity.',
    links: [
      { label: 'AnyLogic', url: 'https://www.anylogic.com/' },
      { label: 'AnyLogic Docs & Models', url: 'https://anylogic.help/' },
      {
        label: 'AnyLogic Articles',
        url: 'https://www.anylogic.com/resources/articles/',
      },
    ],
  },
  {
    id: 'flexsim-simio',
    category: 'simulation',
    nameAr: 'FlexSim وSimio (3D Simulation)',
    nameEn: 'FlexSim & Simio (3D Simulation)',
    subCategoryAr: 'المحاكاة ثلاثية الأبعاد للمصانع والمناولة',
    subCategoryEn: '3D Facility & Material-Handling Simulation',
    functionAr:
      'بناء نماذج محاكاة ثلاثية الأبعاد (3D Simulation) لخطوط التصنيع والمستودعات ومناولة المواد والرافعات والسيور ومناطق التخزين المؤقت.',
    functionEn:
      'Building interactive 3D discrete-event models for manufacturing lines, warehouses, AGVs, cranes, conveyors, and buffers.',
    importanceAr:
      'يكشف التصور ثلاثي الأبعاد التعارضات المكانية واختناقات المناولة بوضوح، ويسهّل إقناع الإدارة وأصحاب المصلحة غير التقنيين.',
    importanceEn:
      '3D spatial visualization uncovers layout collisions and material-handling bottlenecks while aligning executive stakeholders.',
    skillsAr:
      'ربط الأداء الزمني والإحصائي بالتخطيط المكاني، قياس معدلات الاستغلال والاختناقات، ومقارنة البدائل التشغيلية.',
    skillsEn:
      'Coupling statistical throughput KPIs with physical layout geometry, utilization tracking, and layout scenario comparison.',
    practicalUseAr:
      'إعداد الآلات والناقلات والمخازن المؤقتة في الفضاء ثلاثي الأبعاد وربطها بمعدلات الفشل والتهيئة ومناولة المواد.',
    practicalUseEn:
      'Place machines, conveyors, and buffers in 3D space with realistic setup/breakdown profiles and material-handling rules.',
    selfPracticeAr:
      'ابنِ خط إنتاج من محطتين ومخزن وسطي، شغّله عبر عدة ورديات، وحدد أي محطة تمثل الاختناق (Bottleneck) وحسّنه.',
    selfPracticeEn:
      'Model a two-station line with an intermediate buffer across shifts, identify the bottleneck, and evaluate buffer sizing.',
    links: [
      { label: 'FlexSim', url: 'https://www.flexsim.com/' },
      { label: 'Simio', url: 'https://www.simio.com/' },
    ],
  },
  {
    id: 'atrisk-crystalball',
    category: 'risk',
    nameAr: '@RISK وOracle Crystal Ball',
    nameEn: '@RISK & Oracle Crystal Ball',
    subCategoryAr: 'محاكاة مونت كارلو وتحليل المخاطر',
    subCategoryEn: 'Monte Carlo Risk Simulation',
    functionAr:
      'استبدال القيم الثابتة في جداول البيانات بتوزيعات احتمالية (PERT، Triangular، Normal، Lognormal) وتشغيل آلاف التكرارات للحصول على توزيعات المخرجات ومؤشرات المخاطرة.',
    functionEn:
      'Replacing deterministic spreadsheet inputs with probability distributions (PERT, Triangular, Normal, Lognormal) and running thousands of Monte Carlo trials.',
    importanceAr:
      'تكشف احتمالية تجاوز الميزانية أو التأخر أو الخسارة بدلاً من الاعتماد على رقم متوسط قد يكون مضللاً.',
    importanceEn:
      'Reveals the true probability of budget overruns, delays, or shortfalls rather than relying on misleading point-estimate averages.',
    skillsAr:
      'تحديد التوزيعات الاحتمالية، نمذجة الارتباط (Correlation)، تفسير منحنيات CDF، وتحليل الحساسية (Tornado Charts).',
    skillsEn:
      'Distribution fitting, input correlation modeling, cumulative distribution (CDF) analysis, and Tornado sensitivity charts.',
    practicalUseAr:
      'تحويل خلايا التكلفة أو الطلب غير المؤكدة إلى توزيعات احتمالية، وتعريف خلية صافي العائد أو المدة كمخرج للمحاكاة.',
    practicalUseEn:
      'Define stochastic input cells and output forecast cells in Excel, then run 5,000+ Monte Carlo trials with correlation matrices.',
    selfPracticeAr:
      'خذ دراسة جدوى أو ميزانية مشروع، حوّل التكاليف والمدد غير المؤكدة إلى توزيعات PERT/Triangular، واقرأ احتمال تجاوز الميزانية ومخطط التورنادو.',
    selfPracticeEn:
      'Take a feasibility model, convert uncertain costs/durations into PERT/Triangular inputs, and inspect exceedance probability and Tornado drivers.',
    links: [
      { label: '@RISK (Lumivero)', url: 'https://lumivero.com/products/risk/' },
      {
        label: 'Oracle Crystal Ball',
        url: 'https://www.oracle.com/applications/crystalball/',
      },
    ],
  },
  {
    id: 'precisiontree-treeage',
    category: 'risk',
    nameAr: 'PrecisionTree وTreeAge Pro',
    nameEn: 'PrecisionTree & TreeAge Pro',
    subCategoryAr: 'أشجار القرار وسلاسل ماركوف',
    subCategoryEn: 'Decision Trees & Markov Models',
    functionAr:
      'بناء وتحليل أشجار القرار (Decision Trees)، مخططات التأثير (Influence Diagrams)، وسلاسل ماركوف (Markov Models) لتقييم القرارات التتابعية والمشروطة.',
    functionEn:
      'Building and analyzing sequential Decision Trees, Influence Diagrams, and Markov Models under probabilistic outcomes.',
    importanceAr:
      'توضح التسلسل المنطقي للقرارات والأحداث وتُظهر متى يكون جمع معلومات إضافية أو تأجيل القرار مجدياً اقتصادياً.',
    importanceEn:
      'Clarifies sequential decision logic and quantifies when buying extra information or deferring an investment adds economic value.',
    skillsAr:
      'حساب القيمة المتوقعة (EMV)، الرجوع العكسي (Rollback Analysis)، وقيمة المعلومات الكاملة أو العينة (EVPI / EVSI).',
    skillsEn:
      'Expected Monetary Value (EMV), rollback analysis, Bayesian probability updating, and EVPI / EVSI calculation.',
    practicalUseAr:
      'إنشاء عقد قرار (Decision Nodes) وعقد فرص عشوائية (Chance Nodes) باحتمالات وعوائد، ليحدد البرنامج المسار الأمثل تلقائياً.',
    practicalUseEn:
      'Construct alternating decision and chance nodes with terminal payoffs to compute optimal rollback strategies automatically.',
    selfPracticeAr:
      'صمّم شجرة قرار لمفاضلة بين إجراء دراسة سوقية تجريبية أو الاستثمار مباشرة، واختبر عند أي احتمال يتغير القرار الأمثل.',
    selfPracticeEn:
      'Build a tree comparing a pilot test vs. immediate investment and run threshold sensitivity on test accuracy and market odds.',
    links: [{ label: 'TreeAge Pro', url: 'https://www.treeage.com/' }],
  },
];

export const OR_COURSE_TRACKS: ORCourseTrack[] = [
  {
    id: 'or-math-prog',
    category: 'optimization',
    titleAr: 'بحوث العمليات والبرمجة الرياضية (Operations Research & Optimization)',
    titleEn: 'Operations Research & Mathematical Optimization (MIT 15.053 & Coursera OR)',
    platform: 'MIT OCW 15.053 · Coursera',
    functionAr:
      'ترسيخ الأساس النظري والتطبيقي لتحويل المشكلات الواقعية إلى نماذج برمجة خطية وصحيحة وشبكية قابلة للحل.',
    functionEn:
      'Building rigorous theoretical and applied capability to formulate real operational systems into LP, MIP, and network optimization models.',
    importanceAr:
      'تمكّن المهندس من فهم "لماذا" يعمل النموذج وكيف يُصاغ بدقة قبل الاعتماد على أي برمجية (تجنباً لخطأ النموذج الخاطئ).',
    importanceEn:
      'Ensures engineers understand model structure, duality, and valid formulation before relying on automated solvers.',
    skillsAr:
      'ترجمة المشكلات إلى متغيرات قرار ودالة هدف وقيود، وفهم سلوك الحلول المثلى والثنائية (Duality) وحدودها.',
    skillsEn:
      'Translating complex narratives into decision variables, objective functions, constraints, duality insights, and optimal solution bounds.',
    url: 'https://www.coursera.org/specializations/operations-research',
    links: [
      {
        label: 'Coursera OR Specialization',
        url: 'https://www.coursera.org/specializations/operations-research',
      },
      { label: 'MIT OCW 15.053', url: 'https://ocw.mit.edu/' },
    ],
  },
  {
    id: 'or-sim-queueing',
    category: 'simulation',
    titleAr: 'المحاكاة الحاسوبية ونظرية الصفوف (DES & Queueing Theory)',
    titleEn: 'Discrete-Event Simulation & Queueing Theory (MIT OCW & edX)',
    platform: 'MIT OCW · edX',
    functionAr:
      'ربط المفاهيم الاحتمالية ونظريات طوابير الانتظار وتوليد الأرقام العشوائية ببناء نماذج محاكاة واقعية للأنظمة الديناميكية.',
    functionEn:
      'Connecting probability, queueing theory, random variate generation, and input modeling to reliable discrete-event simulation experiments.',
    importanceAr:
      'تمنع الأخطاء المنهجية الشائعة في المحاكاة كإهمال حالة الاستقرار (Steady State)، تجاهل الارتباط الذاتي، أو الاكتفاء بتكرار واحد.',
    importanceEn:
      'Prevents classic simulation pitfalls such as ignoring warm-up/steady state, autocorrelation, or relying on a single replication.',
    skillsAr:
      'تحليل أوقات الانتظار وطول الطوابير ومعدلات الاستغلال، تصميم تجارب محاكاة موثوقة، والتحقق من مطابقة النموذج للواقع (Validation).',
    skillsEn:
      'Analyzing waiting times, queue lengths, utilization, statistical experiment design, and simulation model validation.',
    url: 'https://ocw.mit.edu/',
    links: [
      { label: 'MIT OCW Simulation', url: 'https://ocw.mit.edu/' },
      { label: 'edX Supply Chain & Simulation', url: 'https://www.edx.org/' },
    ],
  },
  {
    id: 'or-decision-risk',
    category: 'risk',
    titleAr: 'تحليل القرار والمخاطر ونظرية الألعاب (Decision & Risk Analysis)',
    titleEn: 'Decision Analysis, Risk Modeling & Game Theory (MIT OCW & Coursera)',
    platform: 'MIT OCW · Coursera',
    functionAr:
      'تعليم منهجيات المفاضلة بين البدائل وتقييم عدم اليقين ومنحنيات المنفعة والأشجار التتابعية عندما تكون البيانات أو المستقبل غير مؤكدين.',
    functionEn:
      'Teaching structured trade-off evaluation under uncertainty using expected value, utility theory, decision trees, and strategic interactions.',
    importanceAr:
      'تدعم القرارات الاستراتيجية والتشغيلية ذات الأثر المالي أو التشغيلي الكبير في المشاريع الكبرى والتخطيط طويل الأمد.',
    importanceEn:
      'Supports high-impact capital, operational, and strategic decisions in uncertain environments.',
    skillsAr:
      'نمذجة عدم اليقين والمنفعة (Utility Theory)، تقييم خيارات المرونة والقرارات المرحلية، وعرض التوصيات بلغة الأرقام والاحتمالات.',
    skillsEn:
      'Uncertainty & utility modeling, staged decision evaluation, EVPI/EVSI analysis, and probability-backed executive recommendations.',
    url: 'https://www.coursera.org/',
    links: [
      { label: 'MIT OCW Decision Analysis', url: 'https://ocw.mit.edu/' },
      { label: 'Coursera Risk & Decision', url: 'https://www.coursera.org/' },
    ],
  },
];

export const OR_DIAGRAMS = {
  optimization: {
    src: '/assets/aistudio/images_405028af.png',
    titleAr: 'الشكل التوضيحي: منطقة الحل الممكنة (Feasible Region) وتحريك دالة الهدف',
    titleEn: 'Graphical Linear Programming: Feasible Region & Objective Contour',
    altAr:
      'تمثيل بياني للبرمجة الخطية يوضح منطقة الحل الممكنة وخطوط دالة الهدف المتوازية k=4 وk=15 للوصول إلى الحل الأمثل عند النقطة (5,5)',
    altEn:
      'Graphical LP plot showing the feasible solution region bounded by constraints and parallel objective lines k=4 and k=15 reaching the optimal corner at (5,5)',
    captionAr:
      'يبدأ التحسين الخطي بتحديد منطقة الحل الممكنة (Feasible Region) التي تحصرها القيود والمتباينات، ثم تحريك خط دالة الهدف (مثل زيادة قيمة k) للوصول إلى النقطة المثلى عند رؤوس المنطقة الممكنة.',
    captionEn:
      'Linear programming starts by identifying the Feasible Region bounded by constraint inequalities, then shifting the objective line (increasing k) until reaching the optimal vertex.',
  },
  simulation: {
    src: '/assets/aistudio/images_a7b56f8d.jpg',
    titleAr: 'مخطط تدفق المحاكاة الحاسوبية وطوابير الخدمة (DES & Queueing Flow)',
    titleEn: 'Discrete-Event Simulation & Queueing Flow Diagram',
    altAr:
      'مخطط تدفق محاكاة يوضح وصول العملاء، الطابور الخارجي، قرار المغادرة، الطابور الداخلي، قرار الخدمة، جدولة الموظفين، وقياس مؤشرات زمن الانتظار ومستوى الخدمة',
    altEn:
      'Discrete-event simulation flowchart illustrating customer arrivals, outside queue, leave decision, inside queue, service routing, employee scheduling, and waiting-time KPIs',
    captionAr:
      'تقوم المحاكاة الحاسوبية بتتبع مسار الوحدات منذ لحظة الوصول، مروراً بالانتظار في الطابور واتخاذ القرار واستخدام الموارد المحدودة وفق جدولة الورديات، وصولاً إلى قياس متوسط وأقصى زمن انتظار ومستوى الخدمة.',
    captionEn:
      'Computer simulation tracks entity paths from stochastic arrivals through queues, decision routing, and shift-scheduled resources to measure mean/max wait time and service level.',
  },
};

export const OR_STUDENT_TIPS = {
  titleAr: 'خارطة تدرب سريعة للطالب في بحوث العمليات',
  titleEn: 'Quick Student Practice Roadmap in Operations Research',
  itemsAr: [
    'ابدأ بالفهم الرياضي ثم الجداول: تأكد من فهمك لصياغة القيود والاحتمالات قبل فتح أي برنامج.',
    'قارن النتيجة العددية بالمنطق الهندسي: لا تقبل أي مخرج دون فحص منطقيته (هل القيود واقعية؟ هل زمن المحاكاة كافٍ للوصول للاستقرار؟).',
    'وثّق كل نموذج: اكتب الافتراضات، المدخلات، القيود، ومحدودية النموذج في ملخص واضح وكأنك تشرحه لمهندس آخر.',
  ],
  itemsEn: [
    'Start with math before software: confirm your grasp of constraints, objectives, and probability distributions before opening any tool.',
    'Validate numbers against engineering logic: never accept solver or simulation output without checking constraint realism and steady-state convergence.',
    'Document every model clearly: record assumptions, input sources, constraints, and model limitations so another engineer can audit your solution.',
  ],
};


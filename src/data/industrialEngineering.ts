export interface IESubField {
  code: string;
  titleAr: string;
  titleEn: string;
  scientificAr: string[];
  scientificEn: string[];
  softwareAr: string[];
  softwareEn: string[];
  excelModelsAr: string[];
  excelModelsEn: string[];
}

export interface IESoftwareGroup {
  groupAr: string;
  groupEn: string;
  detailsAr: string;
  detailsEn: string;
  links?: Array<{ label: string; url: string }>;
}

export interface IEAxisVisualDiagram {
  src: string;
  altAr: string;
  altEn: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
}

export interface IEAxisToolGuide {
  id: string;
  categoryAr: string;
  categoryEn: string;
  toolNameAr: string;
  toolNameEn: string;
  practicalUseAr: string;
  practicalUseEn: string;
  selfPracticeAr: string;
  selfPracticeEn: string;
  links?: Array<{ label: string; url: string }>;
}

export interface IEAxisCourseTrack {
  id: string;
  titleAr: string;
  titleEn: string;
  platform: string;
  functionAr: string;
  functionEn: string;
  importanceAr: string;
  importanceEn: string;
  skillsAr: string;
  skillsEn: string;
  links?: Array<{ label: string; url: string }>;
}

export interface IEAxisProfile {
  importancePointsAr: string[];
  importancePointsEn: string[];
  dailyTasksAr: string[];
  dailyTasksEn: string[];
  workEnvironmentAr: string[];
  workEnvironmentEn: string[];
  softwareGroups: IESoftwareGroup[];
  certificationsAr: string[];
  certificationsEn: string[];
  certificationLinks?: Array<{ label: string; url: string }>;
  visualDiagrams?: IEAxisVisualDiagram[];
  toolGuides?: IEAxisToolGuide[];
  courseTracks?: IEAxisCourseTrack[];
}

export interface IEAxis {
  id: string;
  number: string;
  titleAr: string;
  titleEn: string;
  functionAr: string;
  functionEn: string;
  objectivesAr: string;
  objectivesEn: string;
  importanceAr: string;
  importanceEn: string;
  profile?: IEAxisProfile;
  subFields: IESubField[];
}

export interface IESharedExcelSkill {
  categoryAr: string;
  categoryEn: string;
  itemsAr: string[];
  itemsEn: string[];
}

export interface IESummaryRow {
  axisAr: string;
  axisEn: string;
  softwareAr: string;
  softwareEn: string;
}

export const IE_GENERAL_DEFINITION = {
  ar: 'الهندسة الصناعية تخصص يجمع بين الهندسة والإدارة والرياضيات وعلوم البيانات، لتصميم الأنظمة المتكاملة (الأفراد، المواد، المعدات، المعلومات، الطاقة) وتحسينها، بهدف رفع الكفاءة والجودة وخفض التكلفة والهدر.',
  en: 'Industrial Engineering is a discipline that combines engineering, management, mathematics, and data science to design and optimize integrated systems (people, materials, equipment, information, and energy) in order to improve efficiency and quality while reducing cost and waste.',
};

export const IE_SCIENTIFIC_FOUNDATION = {
  ar: [
    'التفاضل والتكامل',
    'الجبر الخطي',
    'الاحتمالات والإحصاء',
    'الفيزياء',
    'الاقتصاد الهندسي',
    'أساسيات البرمجة (Python وVBA)',
    'قواعد البيانات (SQL)',
  ],
  en: [
    'Calculus',
    'Linear Algebra',
    'Probability & Statistics',
    'Physics',
    'Engineering Economics',
    'Programming Fundamentals (Python & VBA)',
    'Databases (SQL)',
  ],
};

export const IE_AXES: IEAxis[] = [
  {
    id: 'operations-research',
    number: '01',
    titleAr: 'المحور الأول: بحوث العمليات وعلوم القرار',
    titleEn: 'Axis 1: Operations Research & Decision Science',
    functionAr:
      'تحويل المشكلات التشغيلية أو الإدارية أو الهندسية المعقدة إلى نماذج رياضية وإحصائية أو محاكاة حاسوبية لاختبار السيناريوهات وإيجاد أفضل الحلول الممكنة.',
    functionEn:
      'Transforming complex operational, managerial, or engineering problems into mathematical, statistical, or computer simulation models to test scenarios and identify optimal solutions.',
    objectivesAr:
      'تحقيق الاستخدام الأمثل (Optimization) للموارد المحدودة (الوقت، رأس المال، الطاقة، المواد، أو الكوادر) وتقليل التكاليف أو المخاطر وتعظيم الكفاءة والعائد في ظل قيود واقعية.',
    objectivesEn:
      'Achieving optimal utilization of scarce resources (time, capital, energy, materials, or workforce), minimizing costs and risks, and maximizing efficiency and return under real-world constraints.',
    importanceAr:
      'يشكّل «العقل التحليلي» الذي يعتمد عليه صناع القرار عندما تصبح التجربة والخطأ في الواقع مكلفة أو خطيرة أو بطيئة، ويربط بين النظرية الرياضية والتطبيق الميداني.',
    importanceEn:
      'Serves as the analytical core decision-makers rely on when real-world trial-and-error is costly, risky, or slow, bridging mathematical theory with field execution.',
    profile: {
      importancePointsAr: [
        'يشكّل "العقل التحليلي" الذي يعتمد عليه صناع القرار عندما تصبح التجربة والخطأ في الواقع مكلفة أو خطيرة أو بطيئة.',
        'يربط بين النظرية الرياضية والتطبيق الميداني، مما يجعله أساسياً في الأنظمة المعقدة (مثل جدولة الرحلات، توزيع الطاقة، إدارة المستشفيات، أو جدولة خطوط الإنتاج).',
      ],
      importancePointsEn: [
        'Serves as the analytical backbone relied upon by decision-makers whenever real-world trial and error becomes too costly, risky, or slow.',
        'Bridges mathematical theory with practical field execution across complex systems such as flight scheduling, power dispatch, hospital management, and production-line scheduling.',
      ],
      dailyTasksAr: [
        'صياغة النماذج الرياضية (مثل البرمجة الخطية، البرمجة الصحيحة، أو البرمجة العشوائية) وتحديد المتغيرات والقيود ودالة الهدف.',
        'بناء نماذج المحاكاة (Simulation) لمحاكاة سلوك الأنظمة عبر الزمن واختبار أثر تغيير السياسات أو الموارد.',
        'إجراء تحليل الحساسية (Sensitivity Analysis) لمعرفة مدى تأثر الحل الأمثل بتغير المعطيات أو الظروف.',
        'تطوير خوارزميات أو أدوات تحليلية لدعم اتخاذ القرار، وتقديم التوصيات بوضوح للإدارة أو الفرق الهندسية.',
      ],
      dailyTasksEn: [
        'Formulating mathematical models (Linear, Integer, or Stochastic Programming) by defining decision variables, constraints, and objective functions.',
        'Building computer simulation models to replicate system behavior over time and test policy or resource changes prior to rollout.',
        'Conducting sensitivity analysis to measure how changes in inputs or operating conditions impact the optimal solution.',
        'Developing decision-support algorithms and analytical tools, and communicating clear recommendations to management and engineering teams.',
      ],
      workEnvironmentAr: [
        'مكاتب التخطيط والتحليل الهندسي أو مراكز البيانات والعمليات، مع زيارات ميدانية دورية لفهم طبيعة العمليات الفعلية وجمع البيانات من أرض الواقع.',
        'يعمل غالباً ضمن فرق متعددة التخصصات تضم مهندسين، محللي بيانات، ومديري عمليات أو مشاريع.',
      ],
      workEnvironmentEn: [
        'Engineering planning offices, analytics hubs, or operations control centers, paired with periodic field visits to observe actual workflows and gather ground-truth data.',
        'Frequently collaborates within cross-functional teams alongside engineers, data analysts, and operations or project managers.',
      ],
      softwareGroups: [
        {
          groupAr: 'بيئات البرمجة والحوسبة الهندسية',
          groupEn: 'Programming & Engineering Computing',
          detailsAr:
            'Python (مكتبات PuLP، Pyomo، Google OR-Tools، NumPy، SciPy، Pandas) وMATLAB (Optimization & Global Optimization Toolboxes) لبناء خطوط أنابيب التحسين وأتمتة السيناريوهات.',
          detailsEn:
            'Python (PuLP, Pyomo, Google OR-Tools, NumPy, SciPy, Pandas) and MATLAB (Optimization & Global Optimization Toolboxes) for end-to-end optimization pipelines and scenario automation.',
          links: [
            { label: 'Python', url: 'https://www.python.org/' },
            { label: 'MATLAB', url: 'https://www.mathworks.com/products/matlab.html' },
            { label: 'PuLP Docs', url: 'https://coin-or.github.io/pulp/' },
            { label: 'Pyomo Docs', url: 'https://pyomo.readthedocs.io/' },
            { label: 'Google OR-Tools', url: 'https://developers.google.com/optimization' },
          ],
        },
        {
          groupAr: 'أدوات النمذجة الجبرية ومحركات التحسين الرياضي',
          groupEn: 'Algebraic Modeling & Optimization Solvers',
          detailsAr:
            'LINGO وWhat’sBest! وIBM ILOG CPLEX وGurobi Optimizer وExcel Solver (مع OpenSolver) لحل مسائل LP وMIP وNLP وقراءة تقارير الحساسية والظلال السعرية.',
          detailsEn:
            'LINGO, What’sBest!, IBM ILOG CPLEX, Gurobi Optimizer, and Excel Solver (with OpenSolver) for LP, MIP, NLP, sensitivity reports, and shadow prices.',
          links: [
            { label: 'LINGO', url: 'https://www.lindo.com/' },
            { label: 'Gurobi', url: 'https://www.gurobi.com/' },
            { label: 'IBM CPLEX Docs', url: 'https://www.ibm.com/docs/en/icos' },
          ],
        },
        {
          groupAr: 'برامج المحاكاة الحاسوبية للأنظمة الديناميكية',
          groupEn: 'Discrete-Event & Multi-Method Simulation',
          detailsAr:
            'Arena Simulation وAnyLogic (DES + Agent-Based + System Dynamics) وFlexSim وSimio (محاكاة ثلاثية الأبعاد 3D) لنمذجة الطوابير والاختناقات.',
          detailsEn:
            'Arena Simulation, AnyLogic (DES, Agent-Based & System Dynamics), FlexSim, and Simio (3D simulation) for modeling queues, bottlenecks, and stochastic throughput.',
          links: [
            {
              label: 'Arena Simulation',
              url: 'https://www.rockwellautomation.com/en-us/products/software/arena-simulation.html',
            },
            { label: 'AnyLogic', url: 'https://www.anylogic.com/' },
            { label: 'FlexSim', url: 'https://www.flexsim.com/' },
            { label: 'Simio', url: 'https://www.simio.com/' },
          ],
        },
        {
          groupAr: 'أدوات تحليل المخاطر والقرار تحت عدم اليقين',
          groupEn: 'Risk & Decision Analysis Tools',
          detailsAr:
            '@RISK وOracle Crystal Ball (محاكاة مونت كارلو) وPrecisionTree وTreeAge Pro (أشجار القرار وسلاسل ماركوف وحساب EMV وEVPI/EVSI).',
          detailsEn:
            '@RISK and Oracle Crystal Ball (Monte Carlo simulation), plus PrecisionTree and TreeAge Pro (Decision Trees, Markov Models, EMV & EVPI/EVSI).',
          links: [
            { label: '@RISK', url: 'https://lumivero.com/products/risk/' },
            {
              label: 'Oracle Crystal Ball',
              url: 'https://www.oracle.com/applications/crystalball/',
            },
            { label: 'TreeAge Pro', url: 'https://www.treeage.com/' },
          ],
        },
      ],
      certificationsAr: [
        'شهادة محترف التحليلات المعتمد (CAP / aCAP) من INFORMS، ودورات متخصصة في بحوث العمليات والبرمجة الرياضية.',
        'دورات المحاكاة الحاسوبية ونظرية الصفوف (DES & Queueing Theory) وتحليل القرار والمخاطر (Monte Carlo & Decision Trees) عبر MIT OCW وCoursera وedX.',
      ],
      certificationsEn: [
        'Certified Analytics Professional (CAP / aCAP) from INFORMS and specialized coursework in Operations Research & Mathematical Optimization.',
        'Courses in Discrete-Event Simulation & Queueing Theory, and Risk/Decision Analysis via MIT OpenCourseWare, Coursera, and edX.',
      ],
      certificationLinks: [
        {
          label: 'Coursera OR Specialization',
          url: 'https://www.coursera.org/specializations/operations-research',
        },
        { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
        { label: 'edX', url: 'https://www.edx.org/' },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/images_405028af.png',
          titleAr: 'التمثيل الهندسي للبرمجة الخطية ومنطقة الحل الممكنة',
          titleEn: 'Graphical Linear Programming: Feasible Region & Optimal Vertex',
          altAr:
            'رسم بياني للبرمجة الخطية يوضح منطقة الحل الممكنة المحصورة بالقيود وخطوط دالة الهدف k=4 وk=15 الملامسة للنقطة المثلى (5,5)',
          altEn:
            'Linear programming graphical chart illustrating the feasible solution region bounded by constraints and objective function lines k=4 and k=15 reaching optimal corner (5,5)',
          captionAr:
            'يبدأ التحسين الخطي بتحديد منطقة الحل الممكنة المحصورة بالقيود والمتباينات، ثم تحريك خط دالة الهدف (مثل زيادة قيمة k) للوصول إلى النقطة المثلى عند رؤوس المنطقة الممكنة.',
          captionEn:
            'Linear optimization defines the feasible solution region bounded by constraint inequalities and shifts the objective contour (increasing k) until reaching the optimal vertex.',
        },
        {
          src: '/assets/aistudio/images_a7b56f8d.jpg',
          titleAr: 'مخطط تدفق المحاكاة الحاسوبية ونظرية الصفوف (DES & Queueing)',
          titleEn: 'Discrete-Event Simulation & Queueing Flow Diagram',
          altAr:
            'مخطط تدفق محاكاة الأحداث المتقطعة يوضح وصول العملاء، الطابور الخارجي، قرار المغادرة، الطابور الداخلي، المحطات والخدمة مع جدولة الموظفين، وقياس مؤشرات زمن الانتظار ومستوى الخدمة',
          altEn:
            'Discrete-event simulation flowchart showing customer arrivals, outside queue, balking decision, inside queue, service routing with employee shift scheduling, and KPI outputs',
          captionAr:
            'تتبع المحاكاة الحاسوبية مسار الكيانات من لحظة الوصول مروراً بالطوابير وقرارات التفرع وتخصيص الموارد المجدولة، لقياس متوسط وأقصى زمن انتظار ومستوى الخدمة.',
          captionEn:
            'Computer simulation tracks entity flow from stochastic arrivals through queues, routing decisions, and scheduled resources to measure mean/max wait times and service level.',
        },
      ],
    },
    subFields: [
      {
        code: '1.1',
        titleAr: 'التحسين والبرمجة الرياضية',
        titleEn: 'Optimization & Mathematical Programming',
        scientificAr: [
          'البرمجة الخطية والصحيحة',
          'مسائل النقل والتخصيص',
          'تحليل الشبكات',
          'تحليل الحساسية',
        ],
        scientificEn: [
          'Linear & Integer Programming',
          'Transportation & Assignment Problems',
          'Network Analysis',
          'Sensitivity Analysis',
        ],
        softwareAr: [
          'LINGO',
          'Gurobi',
          'CPLEX',
          'AMPL',
          'MATLAB',
          'Python (PuLP وSciPy وOR-Tools)',
          'Excel Solver',
        ],
        softwareEn: [
          'LINGO',
          'Gurobi',
          'CPLEX',
          'AMPL',
          'MATLAB',
          'Python (PuLP, SciPy, OR-Tools)',
          'Excel Solver',
        ],
        excelModelsAr: [
          'نموذج Solver للبرمجة الخطية',
          'نموذج النقل',
          'نموذج التخصيص',
          'تقرير الحساسية',
          'نموذج المسار الأقصر',
        ],
        excelModelsEn: [
          'Linear Programming Solver Model',
          'Transportation Model',
          'Assignment Model',
          'Sensitivity Report',
          'Shortest Path Model',
        ],
      },
      {
        code: '1.2',
        titleAr: 'المحاكاة الحاسوبية',
        titleEn: 'Computer Simulation',
        scientificAr: [
          'التوزيعات الاحتمالية',
          'توليد الأرقام العشوائية',
          'نمذجة الأحداث المتقطعة',
          'نظرية الصفوف',
          'تحليل المخرجات',
        ],
        scientificEn: [
          'Probability Distributions',
          'Random Number Generation',
          'Discrete-Event Modeling',
          'Queueing Theory',
          'Output Analysis',
        ],
        softwareAr: [
          'Arena',
          'Simio',
          'FlexSim',
          'AnyLogic',
          'ProModel',
          'Plant Simulation',
        ],
        softwareEn: [
          'Arena',
          'Simio',
          'FlexSim',
          'AnyLogic',
          'ProModel',
          'Plant Simulation',
        ],
        excelModelsAr: [
          'محاكاة مونت كارلو',
          'محاكاة طابور بسيط',
          'تحليل سيناريوهات',
        ],
        excelModelsEn: [
          'Monte Carlo Simulation',
          'Simple Queue Simulation',
          'Scenario Analysis',
        ],
      },
      {
        code: '1.3',
        titleAr: 'تحليل المخاطر واتخاذ القرار تحت عدم اليقين',
        titleEn: 'Risk Analysis & Decision Making Under Uncertainty',
        scientificAr: [
          'نظرية القرار',
          'شجرة القرار',
          'القيمة المتوقعة',
          'نظرية الألعاب',
          'عمليات ماركوف',
        ],
        scientificEn: [
          'Decision Theory',
          'Decision Trees',
          'Expected Value',
          'Game Theory',
          'Markov Processes',
        ],
        softwareAr: ['@Risk', 'Crystal Ball', 'PrecisionTree', 'TreeAge', 'Excel'],
        softwareEn: ['@Risk', 'Crystal Ball', 'PrecisionTree', 'TreeAge', 'Excel'],
        excelModelsAr: [
          'شجرة قرار',
          'مصفوفة العوائد (Payoff)',
          'محاكاة مخاطر بمونت كارلو',
        ],
        excelModelsEn: [
          'Decision Tree',
          'Payoff Matrix',
          'Monte Carlo Risk Simulation',
        ],
      },
    ],
  },
  {
    id: 'manufacturing-production',
    number: '02',
    titleAr: 'المحور الثاني: هندسة التصنيع والإنتاج',
    titleEn: 'Axis 2: Manufacturing & Production Engineering',
    functionAr:
      'تصميم وتخطيط وتشغيل وتحسين عمليات تحويل المواد الخام والأجزاء الأولية إلى منتجات نهائية وفق المواصفات المطلوبة.',
    functionEn:
      'Designing, planning, operating, and optimizing processes that transform raw materials and initial parts into finished products meeting exact specifications.',
    objectivesAr:
      'الالتزام بمواعيد تسليم العملاء (On-Time Delivery)، رفع كفاءة واستغلال الطاقة الإنتاجية، وتقليل الهدر والفاقد والمخزون تحت التشغيل (Work-in-Process / WIP).',
    objectivesEn:
      'Ensuring On-Time Delivery to customers, maximizing production capacity utilization, and minimizing waste, scrap, and Work-in-Process (WIP) inventory.',
    importanceAr:
      'يُعدّ العمود الفقري لأي منشأة إنتاجية أو مصنع، لأن كفاءة خط الإنتاج وتنظيم تدفق العمل فيه يحددان مباشرة تكلفة المنتج وسرعة توفره في السوق وقدرته التنافسية.',
    importanceEn:
      'Serves as the backbone of any manufacturing plant, because production-line efficiency and workflow organization directly determine unit cost, time-to-market, and competitiveness.',
    profile: {
      importancePointsAr: [
        'يُعدّ العمود الفقري لأي منشأة إنتاجية أو مصنع، لأن كفاءة خط الإنتاج وتنظيم تدفق العمل فيه يحددان مباشرة تكلفة المنتج وسرعة توفره في السوق وقدرته التنافسية.',
      ],
      importancePointsEn: [
        'Serves as the backbone of any manufacturing plant, as line efficiency and organized workflow directly dictate unit cost, market availability speed, and overall competitiveness.',
      ],
      dailyTasksAr: [
        'تخطيط ومراقبة الإنتاج (PPC): إعداد خطط الإنتاج الرئيسية (MPS)، حساب احتياجات المواد (MRP)، وجدولة العمليات والورديات لمتابعة الإنجاز اليومي.',
        'التصنيع الرشيق (Lean) وSix Sigma: رصد الهدر في العمليات (عبر خرائط تدفق القيمة VSM)، تطبيق منهجيات مثل 5S وKaizen وKanban، وتحليل أسباب التوقفات أو العيوب.',
        'دراسة العمل (الطرق والزمن): تحليل خطوات العمل، قياس الزمن الفعلي وحساب الزمن المعياري (Standard Time)، وموازنة خطوط التجميع (Line Balancing).',
        'تخطيط المنشآت وتطوير الإنتاج: تصميم تخطيط الماكينات ومسارات حركة المواد (Facility Layout)، ودعم مشاريع الأتمتة والتصنيع الذكي.',
      ],
      dailyTasksEn: [
        'Production Planning & Control (PPC): Preparing Master Production Schedules (MPS), computing Material Requirements (MRP), and scheduling shifts and operations to track daily execution.',
        'Lean Manufacturing & Six Sigma: Identifying process waste via Value Stream Mapping (VSM), applying 5S, Kaizen, and Kanban methodologies, and analyzing root causes of downtime and defects.',
        'Work Study (Methods & Time): Analyzing work steps, measuring observed times, calculating Standard Time, and executing assembly Line Balancing.',
        'Facility Planning & Production Engineering: Designing machine arrangements and material-handling flows (Facility Layout) while supporting automation and Smart Manufacturing initiatives.',
      ],
      workEnvironmentAr: [
        'يجمع بين الميدان داخل المصانع وخطوط الإنتاج (لملاحظة العمليات، قياس الأزمنة، ومعالجة الاختناقات) وبين المكاتب الهندسية والتخطيطية (لإعداد الجداول، تحليل البيانات، وبناء التقارير).',
        'يتعاون باستمرار مع مهندسي الصيانة، الجودة، المشتريات، ومشرفي خطوط الإنتاج.',
      ],
      workEnvironmentEn: [
        'Blends shop-floor presence on factory production lines (observing operations, conducting time studies, resolving bottlenecks) with engineering planning offices (scheduling, data analysis, reporting).',
        'Collaborates continuously with maintenance, quality, procurement engineers, and production line supervisors.',
      ],
      softwareGroups: [
        {
          groupAr: 'أنظمة تخطيط موارد المؤسسات (ERP) والجدولة',
          groupEn: 'ERP & Scheduling Systems',
          detailsAr:
            'SAP ERP (وحدة الإنتاج PP)، Oracle NetSuite، Odoo، وMicrosoft Project.',
          detailsEn:
            'SAP ERP (PP module), Oracle NetSuite, Odoo, and Microsoft Project.',
          links: [
            { label: 'SAP ERP', url: 'https://www.sap.com/products/erp.html' },
            { label: 'Oracle NetSuite', url: 'https://www.netsuite.com/' },
            { label: 'Odoo', url: 'https://www.odoo.com/' },
            {
              label: 'MS Project',
              url: 'https://www.microsoft.com/en-us/microsoft-365/project/project-management-software',
            },
          ],
        },
        {
          groupAr: 'تحليل العمليات والجودة',
          groupEn: 'Process & Quality Analytics',
          detailsAr:
            'Minitab، وMicrosoft Visio أو Lucidchart لرسم مخططات العمليات وتدفق القيمة.',
          detailsEn:
            'Minitab, plus Microsoft Visio or Lucidchart for process flowcharts and Value Stream Maps.',
          links: [
            { label: 'Minitab', url: 'https://www.minitab.com/' },
            {
              label: 'MS Visio',
              url: 'https://www.microsoft.com/en-us/microsoft-365/visio/flowchart-software',
            },
          ],
        },
        {
          groupAr: 'التصميم والتصنيع والمحاكاة',
          groupEn: 'CAD, CAM & Plant Simulation',
          detailsAr:
            'AutoCAD أو SolidWorks لتخطيط المساحات والمنتجات، وبرامج المحاكاة مثل FlexSim أو Arena لاختبار خطوط الإنتاج.',
          detailsEn:
            'AutoCAD or SolidWorks for layout and product modeling, alongside FlexSim or Arena to simulate production lines.',
          links: [
            {
              label: 'AutoCAD',
              url: 'https://www.autodesk.com/products/autocad/overview',
            },
            { label: 'SolidWorks', url: 'https://www.solidworks.com/' },
            { label: 'FlexSim', url: 'https://www.flexsim.com/' },
          ],
        },
        {
          groupAr: 'الإكسل التطبيقي',
          groupEn: 'Applied Industrial Excel',
          detailsAr:
            'جداول MPS وMRP، حاسبات كفاءة المعدات الشاملة (OEE)، موازنة الخطوط، ولوحات متابعة الإنتاج اليومي.',
          detailsEn:
            'MPS and MRP schedules, Overall Equipment Effectiveness (OEE) calculators, line balancing sheets, and daily production dashboards.',
        },
      ],
      certificationsAr: [
        'شهادات معتمدة في Lean Manufacturing وSix Sigma (Green Belt / Black Belt) من جهات مثل ASQ أو SME.',
        'شهادات في إدارة الإنتاج والمخزون مثل CPIM من ASCM.',
        'دورات متخصصة في Production Planning & Control (PPC)، Time & Motion Study، وIndustry 4.0 / Smart Manufacturing عبر منصات مثل Coursera أو edX أو MIT OpenCourseWare.',
      ],
      certificationsEn: [
        'Accredited Lean Manufacturing and Six Sigma (Green Belt / Black Belt) certifications from ASQ or SME.',
        'Production and inventory planning credentials such as CPIM from ASCM.',
        'Specialized courses in Production Planning & Control (PPC), Time & Motion Study, and Industry 4.0 / Smart Manufacturing via Coursera, edX, or MIT OpenCourseWare.',
      ],
      certificationLinks: [
        { label: 'ASQ', url: 'https://asq.org/' },
        { label: 'SME', url: 'https://www.sme.org/' },
        { label: 'ASCM (CPIM)', url: 'https://www.ascm.org/' },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
        { label: 'edX', url: 'https://www.edx.org/' },
        { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/licensed-image_e4110eb9.jpg',
          titleAr: 'المبادئ الخمسة للتفكير الرشيق (Lean Thinking Principles)',
          titleEn: 'The Five Principles of Lean Thinking',
          altAr:
            'مخطط المبادئ الخمسة للتفكير الرشيق: تحديد القيمة، رسم خريطة تدفق القيمة، تحقيق التدفق المستمر، تطبيق نظام السحب، والسعي نحو الكمال والتحسين المستمر',
          altEn:
            'Lean Thinking five-principle cycle: Value, Value Stream, Flow, Pull, and Perfection',
          captionAr:
            'يوضح دورة التفكير الرشيق الأساسية في هندسة التصنيع: تحديد القيمة من منظور العميل (Value)، رسم خريطة تدفق القيمة (Value Stream)، ضمان انسياب التدفق (Flow)، تطبيق نظام السحب (Pull / Kanban)، والسعي المستمر نحو الكمال (Perfection / Kaizen).',
          captionEn:
            'Illustrates the core Lean Manufacturing cycle: defining customer Value, mapping the Value Stream, creating continuous Flow, establishing Pull (Kanban), and pursuing Perfection (Kaizen).',
        },
      ],
    },
    subFields: [
      {
        code: '2.1',
        titleAr: 'التخطيط والتحكم في الإنتاج (PPC)',
        titleEn: 'Production Planning & Control (PPC)',
        scientificAr: [
          'التنبؤ بالطلب',
          'الخطة الإجمالية',
          'MPS وMRP وMRP II',
          'نظرية الجدولة',
          'S&OP',
        ],
        scientificEn: [
          'Demand Forecasting',
          'Aggregate Planning',
          'MPS, MRP & MRP II',
          'Scheduling Theory',
          'S&OP',
        ],
        softwareAr: [
          'SAP PP',
          'Oracle ERP / NetSuite',
          'Odoo',
          'Microsoft Project',
          'Lekin',
          'OR-Tools',
        ],
        softwareEn: [
          'SAP PP',
          'Oracle ERP / NetSuite',
          'Odoo',
          'Microsoft Project',
          'Lekin',
          'OR-Tools',
        ],
        excelModelsAr: [
          'خطة الإنتاج الرئيسية (MPS)',
          'جدول MRP',
          'نموذج التنبؤ (المتوسط المتحرك والتمهيد الأسي)',
          'مخطط Gantt للجدولة',
          'لوحة الإنتاج اليومي',
          'حاسبة OEE',
        ],
        excelModelsEn: [
          'Master Production Schedule (MPS)',
          'MRP Table',
          'Forecasting Model (Moving Average & Exponential Smoothing)',
          'Scheduling Gantt Chart',
          'Daily Production Dashboard',
          'OEE Calculator',
        ],
      },
      {
        code: '2.2',
        titleAr: 'التصنيع الرشيق وSix Sigma',
        titleEn: 'Lean Manufacturing & Six Sigma',
        scientificAr: [
          'الهدر السبعة',
          'VSM',
          '5S',
          'Kaizen',
          'Kanban',
          'SMED',
          'DMAIC',
          'تحليل السبب الجذري (5 Why)',
        ],
        scientificEn: [
          'Seven Wastes (Muda)',
          'Value Stream Mapping (VSM)',
          '5S',
          'Kaizen',
          'Kanban',
          'SMED',
          'DMAIC',
          'Root Cause Analysis (5 Whys)',
        ],
        softwareAr: ['Minitab', 'Lucidchart', 'Visio', 'Miro', 'eVSM'],
        softwareEn: ['Minitab', 'Lucidchart', 'Visio', 'Miro', 'eVSM'],
        excelModelsAr: [
          'خريطة تدفق القيمة',
          'قائمة تدقيق 5S',
          'لوحة Kanban',
          'تقرير A3',
          'حاسبة زمن Takt',
          'متابعة مشاريع Kaizen',
        ],
        excelModelsEn: [
          'Value Stream Map',
          '5S Audit Checklist',
          'Kanban Board',
          'A3 Report',
          'Takt Time Calculator',
          'Kaizen Project Tracker',
        ],
      },
      {
        code: '2.3',
        titleAr: 'تخطيط وتصميم المنشآت',
        titleEn: 'Facility Planning & Layout Design',
        scientificAr: [
          'تحليل العلاقات (REL)',
          'مخطط من-إلى (From-To)',
          'التخطيط الخطي والعملياتي والخلوي',
          'نماذج تحديد الموقع',
        ],
        scientificEn: [
          'Activity Relationship Analysis (REL)',
          'From-To Chart',
          'Product, Process & Cellular Layouts',
          'Facility Location Models',
        ],
        softwareAr: [
          'AutoCAD',
          'Revit',
          'SketchUp',
          'Visio',
          'FlexSim',
          'Arena',
          'CRAFT',
          'BLOCPLAN',
        ],
        softwareEn: [
          'AutoCAD',
          'Revit',
          'SketchUp',
          'Visio',
          'FlexSim',
          'Arena',
          'CRAFT',
          'BLOCPLAN',
        ],
        excelModelsAr: [
          'مصفوفة From-To',
          'مخطط علاقات الأنشطة',
          'حساب المساحات المطلوبة',
          'مقارنة المواقع بالأوزان (Factor Rating)',
          'تكلفة مناولة المواد',
        ],
        excelModelsEn: [
          'From-To Matrix',
          'Activity Relationship Chart',
          'Space Requirements Calculator',
          'Weighted Factor Rating Location Model',
          'Material Handling Cost Sheet',
        ],
      },
      {
        code: '2.4',
        titleAr: 'دراسة العمل (الطرق والزمن)',
        titleEn: 'Work Study (Methods & Time Measurement)',
        scientificAr: [
          'دراسة الحركة والزمن',
          'تقييم الأداء (Rating)',
          'أخذ العينات من العمل',
          'الزمن المعياري',
          'موازنة خطوط التجميع',
        ],
        scientificEn: [
          'Motion & Time Study',
          'Performance Rating',
          'Work Sampling',
          'Standard Time',
          'Assembly Line Balancing',
        ],
        softwareAr: ['تطبيقات توقيت', 'أدوات تحليل الفيديو', 'Visio'],
        softwareEn: ['Time-Study Applications', 'Video Analysis Tools', 'Visio'],
        excelModelsAr: [
          'ورقة دراسة الزمن',
          'حساب الزمن المعياري',
          'أخذ العينات من العمل',
          'مخطط تدفق العملية',
          'حساب موازنة الخط',
        ],
        excelModelsEn: [
          'Time Study Sheet',
          'Standard Time Calculator',
          'Work Sampling Sheet',
          'Process Flow Chart',
          'Line Balancing Calculator',
        ],
      },
      {
        code: '2.5',
        titleAr: 'التصنيع الذكي والصناعة 4.0',
        titleEn: 'Smart Manufacturing & Industry 4.0',
        scientificAr: [
          'الأتمتة والروبوتات',
          'إنترنت الأشياء الصناعي (IIoT)',
          'أنظمة MES',
          'CAD/CAM',
          'التوأم الرقمي',
        ],
        scientificEn: [
          'Automation & Robotics',
          'Industrial Internet of Things (IIoT)',
          'Manufacturing Execution Systems (MES)',
          'CAD/CAM',
          'Digital Twin',
        ],
        softwareAr: [
          'SolidWorks',
          'CATIA',
          'Siemens NX',
          'Siemens MindSphere',
          'Tecnomatix',
        ],
        softwareEn: [
          'SolidWorks',
          'CATIA',
          'Siemens NX',
          'Siemens MindSphere',
          'Tecnomatix',
        ],
        excelModelsAr: [
          'لوحة مؤشرات تشغيلية مربوطة بمصدر بيانات',
          'قاعدة بيانات الأعطال والتوقفات',
        ],
        excelModelsEn: [
          'Data-Connected Operational KPI Dashboard',
          'Breakdowns & Downtime Database',
        ],
      },
    ],
  },
  {
    id: 'supply-chain-logistics',
    number: '03',
    titleAr: 'المحور الثالث: سلاسل الإمداد واللوجستيات',
    titleEn: 'Axis 3: Supply Chain & Logistics',
    functionAr:
      'إدارة وتنسيق تدفق المواد الخام، المنتجات نصف المصنعة، المنتجات النهائية، المعلومات، والأموال عبر كامل الشبكة الممتدة من الموردين الأساسيين والمصانع والمستودعات ومراكز التوزيع وحتى وصول المنتج للعميل النهائي (بالإضافة إلى المرتجعات أو ما يُعرف بـ Reverse Logistics).',
    functionEn:
      'Managing and coordinating the flow of raw materials, semi-finished goods, finished products, information, and capital across the extended network from tier-1 suppliers, plants, and warehouses through to the end customer (including Reverse Logistics).',
    objectivesAr:
      'خفض إجمالي تكلفة النقل والتخزين والمناولة، رفع مستوى خدمة العملاء وتوفر المنتجات (Service Level / OTIF)، تقليل المخاطر والانقطاعات، وبناء سلسلة إمداد مرنة ومستدامة وقادرة على استيعاب التقلبات.',
    objectivesEn:
      'Reducing total transportation, warehousing, and handling costs, raising customer service and product availability (Service Level / OTIF), mitigating risks and disruptions, and building resilient, sustainable supply chains.',
    importanceAr:
      'يربط الإنتاج الفعلي بالسوق والطلب الحقيقي، ويمثّل في كثير من القطاعات نسبة كبيرة من تكلفة المنتج النهائي؛ وأي خلل أو تأخير أو فائض غير محسوب ينعكس مباشرة على الأرباح وسمعة العلامة التجارية واستمرارية العمل.',
    importanceEn:
      'Connects physical production to real market demand and represents a major portion of total landed product cost; any disruption, delay, or uncalculated surplus directly impacts profitability, brand reputation, and business continuity.',
    profile: {
      importancePointsAr: [
        'يربط الإنتاج الفعلي بالسوق والطلب الحقيقي، ويمثّل في كثير من القطاعات نسبة كبيرة من تكلفة المنتج النهائي.',
        'أي خلل أو تأخير أو فائض غير محسوب في سلسلة الإمداد ينعكس مباشرة على الأرباح، سمعة العلامة التجارية، واستمرارية العمل.',
      ],
      importancePointsEn: [
        'Connects actual manufacturing output to market demand and represents a substantial share of final product cost across most industries.',
        'Any disruption, delay, or unmanaged inventory surplus directly impacts profitability, brand reputation, and operational continuity.',
      ],
      dailyTasksAr: [
        'إدارة المخزون والمستودعات: حساب الكمية الاقتصادية للطلب (EOQ)، تحديد نقطة إعادة الطلب (Reorder Point) ومخزون الأمان (Safety Stock)، تصنيف الأصناف (تحليل ABC / XYZ)، وتحسين ترتيب المستودعات ومسارات الالتقاط (Picking).',
        'النقل والتوزيع: تصميم شبكات التوزيع، اختيار وسائط النقل، جدولة الشحنات وحل مسائل تحديد المسارات (VRP)، ومقارنة تكاليف الشحن والعبور.',
        'المشتريات وإدارة الموردين: تقييم واختيار الموردين، حساب التكلفة الإجمالية للملكية (TCO)، متابعة الالتزام بالمواعيد والجودة، والحد من أثر السوط (Bullwhip Effect) الناتج عن تضخّم تذبذبات الطلب عبر مراحل السلسلة.',
      ],
      dailyTasksEn: [
        'Inventory & Warehouse Management: Computing Economic Order Quantity (EOQ), setting Reorder Points (ROP) and Safety Stock, classifying SKUs (ABC / XYZ analysis), and optimizing warehouse slotting and Picking routes.',
        'Transportation & Distribution: Designing distribution networks, selecting transport modes, scheduling shipments, solving Vehicle Routing Problems (VRP), and benchmarking freight and transit costs.',
        'Procurement & Supplier Management: Evaluating and selecting vendors, calculating Total Cost of Ownership (TCO), monitoring supplier schedule/quality compliance, and damping the Bullwhip Effect across tiers.',
      ],
      workEnvironmentAr: [
        'يجمع بين المكاتب التخطيطية والتحليلية (لمراقبة المؤشرات، جدولة الطلبات، وتحليل التكاليف والمخاطر) وبين الميدان اللوجستي مثل المستودعات، مراكز التوزيع، الموانئ، أو نقاط الشحن والتسليم.',
        'يعمل بتنسيق وثيق مع فرق المشتريات، تخطيط الإنتاج، المبيعات، والعمليات اللوجستية.',
      ],
      workEnvironmentEn: [
        'Combines analytical planning offices (tracking KPIs, scheduling replenishment, and modeling cost and disruption risks) with logistics field environments such as warehouses, distribution hubs, ports, and fulfillment docks.',
        'Works in tight coordination with procurement, production planning, sales, and logistics operations teams.',
      ],
      softwareGroups: [
        {
          groupAr: 'أنظمة إدارة الموارد والمشتريات والمستودعات (ERP, Procurement & WMS)',
          groupEn: 'ERP, Procurement & WMS Systems',
          detailsAr:
            'SAP ERP (وحدات MM وEWM/WM)، Oracle NetSuite، Odoo (Inventory & Purchase)، وZoho Inventory لإدارة دورة Procure-to-Pay، المخزون المتعدد، وعمليات المستودع (FIFO/FEFO، Wave Picking، Slotting).',
          detailsEn:
            'SAP ERP (MM, EWM/WM), Oracle NetSuite, Odoo (Inventory & Purchase), and Zoho Inventory for Procure-to-Pay, multi-warehouse stock, Landed Cost, and WMS execution (FIFO/FEFO, Wave Picking, Slotting).',
          links: [
            { label: 'SAP Learning', url: 'https://learning.sap.com/' },
            { label: 'SAP Help Portal', url: 'https://help.sap.com/' },
            { label: 'Odoo Inventory Docs', url: 'https://www.odoo.com/documentation/' },
            { label: 'Oracle NetSuite', url: 'https://www.netsuite.com/' },
            { label: 'Zoho Inventory', url: 'https://www.zoho.com/inventory/' },
          ],
        },
        {
          groupAr: 'تصميم الشبكات وتحديد المسارات والمحاكاة اللوجستية',
          groupEn: 'Network Design, VRP & Logistics Simulation',
          detailsAr:
            'AnyLogic وFlexSim لمحاكاة الشبكات متعددة المستويات، وPython (Google OR-Tools، PuLP، Pyomo، وNetworkX) لمسائل Facility Location وتحديد مسارات المركبات (VRP).',
          detailsEn:
            'AnyLogic and FlexSim for multi-echelon network simulation, alongside Python (Google OR-Tools, PuLP, Pyomo, NetworkX) for Facility Location and Vehicle Routing (VRP).',
          links: [
            { label: 'AnyLogic', url: 'https://www.anylogic.com/' },
            { label: 'FlexSim', url: 'https://www.flexsim.com/' },
            {
              label: 'OR-Tools Routing',
              url: 'https://developers.google.com/optimization/routing',
            },
            { label: 'NetworkX Docs', url: 'https://networkx.org/' },
          ],
        },
        {
          groupAr: 'نمذجة المخزون والتنبؤ بالطلب وتحليلات سلسلة الإمداد',
          groupEn: 'Inventory, Forecasting & BI Analytics',
          detailsAr:
            'Microsoft Excel (EOQ، ROP، Safety Stock، ABC-XYZ)، وPython (Pandas، NumPy، Statsmodels، Scikit-learn لقياس MAE/RMSE/MAPE/Bias)، وMicrosoft Power BI لمراقبة OTIF ودوران المخزون وDOH.',
          detailsEn:
            'Microsoft Excel (EOQ, ROP, Safety Stock, ABC-XYZ), Python (Pandas, NumPy, Statsmodels, Scikit-learn for MAE/RMSE/MAPE/Bias), and Power BI for OTIF, Turnover, and DOH.',
          links: [
            {
              label: 'Excel Help & Learning',
              url: 'https://support.microsoft.com/en-us/excel',
            },
            { label: 'Statsmodels Docs', url: 'https://www.statsmodels.org/' },
            { label: 'Power BI Learning', url: 'https://learn.microsoft.com/en-us/power-bi/' },
          ],
        },
        {
          groupAr: 'التحليل المكاني ونظم المعلومات الجغرافية اللوجستية (GIS)',
          groupEn: 'GIS & Spatial Logistics Routing',
          detailsAr:
            'ArcGIS وQGIS لتحليل مواقع المستودعات ومراكز التوزيع، حساب المسافات وأزمنة الوصول الفعلية على شبكات الطرق، وتحديد مناطق التغطية (Service Areas).',
          detailsEn:
            'ArcGIS and QGIS for warehouse siting, real road-network distance/time analysis, and service-area coverage mapping.',
          links: [
            { label: 'QGIS Docs', url: 'https://docs.qgis.org/' },
            {
              label: 'Esri ArcGIS',
              url: 'https://www.esri.com/en-us/arcgis/about-arcgis/overview',
            },
          ],
        },
      ],
      certificationsAr: [
        'شهادات ومسارات ASCM (سابقاً APICS) — CSCP (سلسلة الإمداد الشاملة)، CPIM (تخطيط المواد والإنتاج)، وCLTD (اللوجستيات والنقل والتوزيع والمستودعات) لتوحيد المعايير المهنية وS&OP/IBP.',
        'دورات تحليلات سلاسل الإمداد واللوجستيات عبر edX (Supply Chain MicroMasters)، MIT OpenCourseWare، وCoursera لبناء سياسات توريد مرنة وموازنة تكاليف النقل والمخزون والخدمة.',
      ],
      certificationsEn: [
        'ASCM (formerly APICS) Credentials: CSCP (End-to-End Supply Chain), CPIM (Materials & Production Planning), and CLTD (Logistics, Transportation & Distribution) for S&OP/IBP excellence.',
        'Supply Chain Analytics & Logistics Courses via edX (Supply Chain MicroMasters), MIT OpenCourseWare, and Coursera for resilient sourcing and inventory-transport trade-offs.',
      ],
      certificationLinks: [
        { label: 'ASCM (CSCP / CPIM / CLTD)', url: 'https://www.ascm.org/' },
        { label: 'edX MicroMasters', url: 'https://www.edx.org/' },
        { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/licensed-image__1__d3205551.jpg',
          titleAr: 'شبكة سلسلة الإمداد المتكاملة من المورد وحتى المستهلك',
          titleEn: 'End-to-End Supply Chain Network Architecture',
          altAr:
            'مخطط شبكة سلسلة الإمداد يربط مصادر المواد الخام والموردين بالتصنيع ثم التوزيع والبيع بالتجزئة وصولاً إلى المستهلك النهائي',
          altEn:
            'Supply Chain Network diagram connecting Raw Material, Supplier, Manufacturing, Distribution, Retail, and Consumer',
          captionAr:
            'يوضح ترابط حلقات الشبكة من المواد الخام والموردين إلى التصنيع والتوزيع والتجزئة والمستهلك، حيث ينعكس أي تأخير أو اختلال في حلقة واحدة على كامل التكلفة والتدفق.',
          captionEn:
            'Shows interconnected network stages from Raw Materials and Suppliers through Manufacturing, Distribution, Retail, and Consumer, where upstream delays ripple across total cost and OTIF.',
        },
        {
          src: '/assets/aistudio/licensed-image__2__99e6729c.jpg',
          titleAr: 'دورة العمليات التشغيلية وحركة المواد داخل المستودع (WMS Flow)',
          titleEn: 'Integrated Warehouse Operations & Material Flow (WMS)',
          altAr:
            'رسم توضيحي لعمليات المستودع الداخلية: استلام البضائع Goods Receive، التسكين Putaway، التجديد Replenishment، الالتقاط والحزم Packing، ثم الشحن Shipment',
          altEn:
            'Warehouse isometric flow illustrating Goods Receive, Putaway, Replenishment, Picking & Packing, and outbound Shipment',
          captionAr:
            'يبيّن تكامل مسارات العمل داخل المستودع من الاستلام والتخزين والتجديد إلى الالتقاط والحزم والشحن؛ مما يجعل تحسين مواقع الأصناف (ABC Slotting) وتقليل مسافات المناولة عاملاً حاسماً في خفض الكلفة.',
          captionEn:
            'Illustrates integrated warehouse flow from Goods Receive and Putaway to Replenishment, Packing, and Shipment—making ABC Slotting and travel-path reduction critical cost drivers.',
        },
      ],
      toolGuides: [
        {
          id: 'sc-sap-mm-ewm',
          categoryAr: '1 · أنظمة إدارة الموارد والمشتريات والمستودعات',
          categoryEn: '1 · ERP, Procurement & WMS',
          toolNameAr: 'SAP ERP (وحدتا إدارة المواد MM وإدارة المستودعات EWM/WM)',
          toolNameEn: 'SAP ERP (MM & EWM/WM Modules)',
          practicalUseAr:
            'ينسّق دورة المشتريات (PR -> PO -> GR -> فحص الجودة -> مطابقة الفواتير) ويدير حركات المخزون والتقييم ومناطق الاستلام والتخزين والالتقاط (Putaway & Picking).',
          practicalUseEn:
            'Orchestrates Procure-to-Pay (PR -> PO -> GR -> Quality Inspection -> Invoice Verification), stock valuations, and Putaway/Picking bin movements.',
          selfPracticeAr:
            'تتبّع دورة Procure-to-Pay خطوة بخطوة وافهم أثر حالة المخزون (Unrestricted, Quality Inspection, Blocked) وأزمنة التوريد (Vendor Lead Time) على توافر المواد وحساب ROP.',
          selfPracticeEn:
            'Trace Procure-to-Pay step-by-step and analyze how Unrestricted/Quality Inspection/Blocked statuses and Vendor Lead Time drive material availability and ROP.',
          links: [
            { label: 'SAP Learning', url: 'https://learning.sap.com/' },
            { label: 'SAP Help Portal', url: 'https://help.sap.com/' },
          ],
        },
        {
          id: 'sc-netsuite-odoo',
          categoryAr: '1 · أنظمة إدارة الموارد والمشتريات والمستودعات',
          categoryEn: '1 · ERP, Procurement & WMS',
          toolNameAr: 'Oracle NetSuite وOdoo (وحدتا Inventory & Purchase)',
          toolNameEn: 'Oracle NetSuite & Odoo (Inventory & Purchase)',
          practicalUseAr:
            'إدارة المستودعات المتعددة، تتبع الدفعات والأرقام التسلسلية (Lot/Serial)، قواعد إعادة التوريد التلقائية، تقييم الموردين، وحساب Landed Cost (الشحن + الرسوم + المناولة).',
          practicalUseEn:
            'Multi-warehouse management, Lot/Serial traceability, automated Reordering Rules, vendor scorecards, and full Landed Cost allocation.',
          selfPracticeAr:
            'أنشئ مستودعين ومورّدين مختلفين لصنف واحد بزمن توريد وتكلفة شحن مختلفين، وراقب تغيّر ROP ومخزون الأمان والتكلفة الإجمالية للملكية (TCO).',
          selfPracticeEn:
            'Configure two warehouses and two vendors with distinct lead times and freight rates, then observe shifts in ROP, Safety Stock, and TCO.',
          links: [
            { label: 'Odoo Inventory Docs', url: 'https://www.odoo.com/documentation/' },
            { label: 'NetSuite Supply Chain', url: 'https://www.netsuite.com/' },
          ],
        },
        {
          id: 'sc-wms-slotting',
          categoryAr: '1 · أنظمة إدارة الموارد والمشتريات والمستودعات',
          categoryEn: '1 · ERP, Procurement & WMS',
          toolNameAr: 'أنظمة إدارة المستودعات (WMS) وتخطيط حركة المستودع',
          toolNameEn: 'WMS Execution & Warehouse Slotting Design',
          practicalUseAr:
            'تحسين السعة التخزينية وتوجيه الرافعات، وتطبيق FIFO وFEFO، وتقليل مسافات الالتقاط عبر Batch / Wave Picking وتخصيص المواقع حسب سرعة الدوران (ABC Slotting).',
          practicalUseEn:
            'Maximizing cube utilization, directing forklifts/pickers, enforcing FIFO/FEFO, and minimizing travel via Batch/Wave Picking and ABC Slotting.',
          selfPracticeAr:
            'حلّل قائمة طلبات يومية لأصناف متفاوتة الدوران، صمّم قواعد ترتيب المواقع (ABC Slotting)، واحسب نسبة الانخفاض في مسافة أو زمن الالتقاط مقارنة بالترتيب العشوائي.',
          selfPracticeEn:
            'Analyze daily pick lists with mixed SKU velocities, design ABC slotting zones, and quantify pick-distance savings versus random storage.',
        },
        {
          id: 'sc-anylogic-flexsim',
          categoryAr: '2 · تصميم الشبكات وتحديد المسارات والمحاكاة اللوجستية',
          categoryEn: '2 · Network Design, VRP & Simulation',
          toolNameAr: 'AnyLogic وFlexSim',
          toolNameEn: 'AnyLogic & FlexSim',
          practicalUseAr:
            'محاكاة شبكات التوزيع متعددة المستويات (Multi-Echelon) ومراكز الفرز والموانئ، واختبار تقلبات الطلب أو تأخر الشحن أو إغلاق مسار على زمن التسليم والنفاد.',
          practicalUseEn:
            'Simulating multi-echelon distribution networks, sortation hubs, ports, and disruption/surge scenarios on lead time and stockouts.',
          selfPracticeAr:
            'ابنِ نموذجاً يربط مصنعاً ومركز توزيع وعملاء بطلب عشوائي، وجرّب سياسات مخزون أمان وإعادة توريد مختلفة لمراقبة Fill Rate / OTIF.',
          selfPracticeEn:
            'Connect a factory, DC, and stochastic customer demand, then benchmark safety stock and replenishment policies via Fill Rate / OTIF.',
          links: [
            { label: 'AnyLogic', url: 'https://www.anylogic.com/' },
            { label: 'FlexSim Docs', url: 'https://www.flexsim.com/' },
          ],
        },
        {
          id: 'sc-python-vrp-network',
          categoryAr: '2 · تصميم الشبكات وتحديد المسارات والمحاكاة اللوجستية',
          categoryEn: '2 · Network Design, VRP & Simulation',
          toolNameAr: 'Python (Google OR-Tools · PuLP · Pyomo · NetworkX)',
          toolNameEn: 'Python (Google OR-Tools · PuLP · Pyomo · NetworkX)',
          practicalUseAr:
            'حل مسائل مواقع المنشآت وتصميم الشبكات (Facility Location)، ومسائل توجيه المركبات (VRP مع قيود السعة والنوافذ الزمنية) وتقليل تكلفة النقل الكلية.',
          practicalUseEn:
            'Solving Facility Location / Network Design and Capacitated Vehicle Routing Problems with Time Windows (CVRPTW).',
          selfPracticeAr:
            'ابدأ بمسألة VRP بسيطة بعدة نقاط تسليم ومركبات محدودة السعة، ثم أضف نوافذ زمنية وحدد أقصى زمن للمسار وقارن المسارات والتكلفة.',
          selfPracticeEn:
            'Solve a basic CVRP across multiple delivery drops, then introduce time windows and route-duration caps to compare total freight cost.',
          links: [
            {
              label: 'OR-Tools Routing Guide',
              url: 'https://developers.google.com/optimization/routing',
            },
            { label: 'NetworkX Docs', url: 'https://networkx.org/' },
          ],
        },
        {
          id: 'sc-excel-inventory',
          categoryAr: '3 · نمذجة المخزون والتنبؤ بالطلب وتحليلات سلسلة الإمداد',
          categoryEn: '3 · Inventory, Forecasting & Analytics',
          toolNameAr: 'Microsoft Excel (نماذج EOQ · ROP · Safety Stock · ABC/XYZ)',
          toolNameEn: 'Microsoft Excel (EOQ · ROP · Safety Stock · ABC/XYZ)',
          practicalUseAr:
            'بناء نماذج EOQ، نقطة إعادة الطلب (ROP)، ومخزون الأمان وفق انحراف الطلب وزمن التوريد ومستوى الخدمة (Z-score)، مع مصفوفة ABC-XYZ.',
          practicalUseEn:
            'Building EOQ, Reorder Point (ROP), demand/lead-time Safety Stock (Z-score), and combined value-volatility ABC-XYZ segmentation models.',
          selfPracticeAr:
            'خذ بيانات مبيعات لـ 15–20 صنفاً، احسب ABC (القيمة السنوية) وXYZ (معامل الاختلاف CV = σ / μ)، وصمّم سياسة مخزون مخصصة لكل فئة.',
          selfPracticeEn:
            'Segment 15–20 SKUs by annual value (ABC) and coefficient of variation (XYZ: CV = σ/μ), and assign tailored replenishment rules per cell.',
          links: [
            {
              label: 'Microsoft Excel Support',
              url: 'https://support.microsoft.com/en-us/excel',
            },
          ],
        },
        {
          id: 'sc-python-powerbi',
          categoryAr: '3 · نمذجة المخزون والتنبؤ بالطلب وتحليلات سلسلة الإمداد',
          categoryEn: '3 · Inventory, Forecasting & Analytics',
          toolNameAr: 'Python (Pandas · NumPy · Statsmodels · Scikit-learn) وPower BI',
          toolNameEn: 'Python (Pandas · NumPy · Statsmodels · Scikit-learn) & Power BI',
          practicalUseAr:
            'تنظيف السلاسل الزمنية، كشف الموسمية والاتجاه، قياس أخطاء التنبؤ (MAE، RMSE، MAPE، Bias) ببايثون، ومراقبة OTIF ودوران المخزون وDOH في Power BI.',
          practicalUseEn:
            'Time-series cleaning, seasonality/trend decomposition, forecast error scoring (MAE, RMSE, MAPE, Bias), and Power BI OTIF/Turnover/DOH dashboards.',
          selfPracticeAr:
            'طبّق تقسيم البيانات الزمنية Train/Test زمنياً دون خلط عشوائي للمستقبل، قارن دقة التنبؤ، وابنِ لوحة ترصد الأصناف المهددة بالنفاد أو الركود.',
          selfPracticeEn:
            'Perform strict chronological Train/Test splitting, benchmark forecast MAE/MAPE/Bias, and build a stockout/dead-stock risk dashboard.',
          links: [
            { label: 'Statsmodels Docs', url: 'https://www.statsmodels.org/' },
            {
              label: 'Power BI Guided Learning',
              url: 'https://learn.microsoft.com/en-us/power-bi/',
            },
          ],
        },
        {
          id: 'sc-gis-arcgis-qgis',
          categoryAr: '4 · التحليل المكاني ونظم المعلومات الجغرافية اللوجستية',
          categoryEn: '4 · GIS & Spatial Logistics',
          toolNameAr: 'ArcGIS وQGIS',
          toolNameEn: 'ArcGIS & QGIS',
          practicalUseAr:
            'تحليل المواقع الجغرافية للمستودعات ومراكز التوزيع، حساب المسافات والأزمنة الفعلية على شبكات الطرق، وتحديد مناطق التغطية (Service Areas).',
          practicalUseEn:
            'Spatial warehouse siting, real road-network drive-time/distance computation, service-area polygons, and market/supplier proximity analysis.',
          selfPracticeAr:
            'حدّد نقاط عملاء على خريطة في QGIS، اختبر موقعين محتملين لمركز توزيع، وقارن متوسط المسافة وزمن الوصول الفعلي إلى جميع النقاط.',
          selfPracticeEn:
            'Plot customer demand nodes in QGIS, evaluate two candidate DC sites, and compare average road distance and drive-time coverage.',
          links: [
            { label: 'QGIS Training Manual', url: 'https://docs.qgis.org/' },
            {
              label: 'Esri ArcGIS Resources',
              url: 'https://www.esri.com/en-us/arcgis/about-arcgis/overview',
            },
          ],
        },
      ],
      courseTracks: [
        {
          id: 'sc-ascm-track',
          titleAr: 'شهادات ومسارات ASCM (سابقاً APICS — CSCP، CPIM، وCLTD)',
          titleEn: 'ASCM Credentials & Tracks (CSCP, CPIM & CLTD)',
          platform: 'ASCM / APICS',
          functionAr:
            'تغطّي إدارة سلسلة الإمداد الشاملة (CSCP)، التخطيط الداخلي للمواد والإنتاج والمخزون (CPIM)، واللوجستيات والنقل والتوزيع والمستودعات (CLTD).',
          functionEn:
            'Covers end-to-end supply chains (CSCP), internal production & inventory planning (CPIM), and logistics, transportation & warehousing (CLTD).',
          importanceAr:
            'مرجع عالمي راسخ لتوحيد المصطلحات والمعايير والممارسات المهنية عبر سلاسل الإمداد واللوجستيات.',
          importanceEn:
            'Global industry benchmark standardizing supply chain terminology, metrics, and governance practices.',
          skillsAr:
            'تخطيط الطلب والمبيعات والعمليات (S&OP / IBP)، إدارة المخزون والمشتريات، تصميم شبكات التوزيع، وإدارة المخاطر والاستدامة اللوجستية.',
          skillsEn:
            'Demand planning, S&OP / IBP, inventory & procurement governance, distribution network design, and resilient/sustainable logistics.',
          links: [{ label: 'ASCM / APICS', url: 'https://www.ascm.org/' }],
        },
        {
          id: 'sc-analytics-track',
          titleAr: 'دورات تحليلات سلاسل الإمداد واللوجستيات (Supply Chain Analytics & Logistics)',
          titleEn: 'Supply Chain Analytics & Logistics Courses (MIT MicroMasters / edX / Coursera)',
          platform: 'edX MicroMasters · MIT OCW · Coursera',
          functionAr:
            'الجمع بين مفاهيم اللوجستيات والنماذج الكمية والبيانات لاتخاذ قرارات أدق في المخزون والشحن والتوريد.',
          functionEn:
            'Combines supply chain theory with quantitative optimization, forecasting, and analytics for inventory, freight, and sourcing.',
          importanceAr:
            'تسد الفجوة بين الفهم النظري لسلاسل الإمداد والقدرة العملية على تحليل البيانات وبناء النماذج.',
          importanceEn:
            'Bridges conceptual supply chain management with hands-on data analysis and mathematical modeling.',
          skillsAr:
            'موازنة تكاليف المخزون والنقل والخدمة، تقييم أثر تأخر الموردين، وبناء سياسات توريد مرنة.',
          skillsEn:
            'Balancing inventory, freight, and service-level trade-offs, quantifying vendor delay impact, and designing resilient sourcing policies.',
          links: [
            { label: 'edX Supply Chain', url: 'https://www.edx.org/' },
            { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
            { label: 'Coursera', url: 'https://www.coursera.org/' },
          ],
        },
      ],
    },
    subFields: [
      {
        code: '3.1',
        titleAr: 'إدارة المخزون والمستودعات',
        titleEn: 'Inventory & Warehouse Management',
        scientificAr: [
          'EOQ ونقطة إعادة الطلب (ROP) ومخزون الأمان (Z-score)',
          'تحليل ABC / XYZ (معامل الاختلاف CV = σ / μ)',
          'سياسات (Q,R) و(s,S) واستراتيجيات الصرف FIFO وFEFO',
          'تصميم المستودعات: Batch / Wave Picking وABC Slotting',
          'مؤشرات الأداء: OTIF، دوران المخزون، وأيام تغطية المخزون (DOH)',
        ],
        scientificEn: [
          'EOQ, Reorder Point (ROP) & Z-Score Safety Stock',
          'ABC / XYZ Segmentation (Coefficient of Variation CV = σ / μ)',
          '(Q,R) & (s,S) Policies, FIFO & FEFO Fulfillment',
          'Warehouse Slotting (ABC Slotting) & Batch / Wave Picking',
          'Inventory Turnover, Days on Hand (DOH) & OTIF',
        ],
        softwareAr: [
          'SAP MM & EWM/WM',
          'Oracle NetSuite',
          'Odoo Inventory',
          'Zoho Inventory',
          'Python (Statsmodels & Scikit-learn)',
          'Power BI',
        ],
        softwareEn: [
          'SAP MM & EWM/WM',
          'Oracle NetSuite',
          'Odoo Inventory',
          'Zoho Inventory',
          'Python (Statsmodels & Scikit-learn)',
          'Power BI',
        ],
        excelModelsAr: [
          'حاسبة EOQ ومخزون الأمان ونقطة الطلب',
          'تحليل ABC / XYZ (CV = σ / μ)',
          'نموذج التنبؤ وقياس أخطاء MAE/RMSE/MAPE/Bias',
          'بطاقة الصنف (Stock Card) وجدول الجرد الدوري',
        ],
        excelModelsEn: [
          'EOQ, Safety Stock & ROP Calculator',
          'ABC / XYZ Segmentation (CV = σ / μ)',
          'Demand Forecasting & Error Metrics (MAE/RMSE/MAPE/Bias)',
          'Item Stock Card & Cycle Count Sheet',
        ],
      },
      {
        code: '3.2',
        titleAr: 'النقل والتوزيع',
        titleEn: 'Transportation & Distribution',
        scientificAr: [
          'تصميم شبكات التوزيع متعددة المستويات (Multi-Echelon)',
          'مسائل تحديد المسارات (VRP / CVRPTW) وتحديد مواقع المستودعات',
          'التحليل المكاني لشبكات الطرق ومناطق التغطية (Service Areas)',
        ],
        scientificEn: [
          'Multi-Echelon Distribution Network Design',
          'Vehicle Routing Problems (VRP / CVRPTW) & Facility Location',
          'Spatial Road-Network & Service Area GIS Analysis',
        ],
        softwareAr: [
          'AnyLogic',
          'FlexSim',
          'Python (OR-Tools, PuLP, Pyomo, NetworkX)',
          'ArcGIS & QGIS',
          'Llamasoft/Coupa',
        ],
        softwareEn: [
          'AnyLogic',
          'FlexSim',
          'Python (OR-Tools, PuLP, Pyomo, NetworkX)',
          'ArcGIS & QGIS',
          'Llamasoft/Coupa',
        ],
        excelModelsAr: [
          'مقارنة تكلفة الشحن ومؤشرات Fill Rate',
          'مصفوفة النقل وتحديد المواقع',
          'تحسين المسارات البسيط',
        ],
        excelModelsEn: [
          'Freight Cost & Fill Rate Comparison',
          'Transportation & Siting Matrix',
          'Basic Route Optimization Sheet',
        ],
      },
      {
        code: '3.3',
        titleAr: 'المشتريات وإدارة الموردين',
        titleEn: 'Procurement & Supplier Management',
        scientificAr: [
          'دورة Procure-to-Pay (PR -> PO -> GR -> مطابقة الفواتير)',
          'تقييم الموردين والتفاوض وزمن التوريد (Vendor Lead Time)',
          'التكلفة الإجمالية للملكية (TCO) والتكلفة المضافة (Landed Cost)',
          'الحد من تأثير السوط (Bullwhip Effect)',
        ],
        scientificEn: [
          'Procure-to-Pay Cycle (PR -> PO -> GR -> Invoice Verification)',
          'Supplier Evaluation, Negotiation & Vendor Lead Time',
          'Total Cost of Ownership (TCO) & Landed Cost',
          'Bullwhip Effect Mitigation',
        ],
        softwareAr: ['SAP MM / Ariba / SCM', 'Oracle NetSuite / SCM', 'Odoo Purchase'],
        softwareEn: ['SAP MM / Ariba / SCM', 'Oracle NetSuite / SCM', 'Odoo Purchase'],
        excelModelsAr: [
          'بطاقة تقييم الموردين',
          'لوحة مؤشرات OTIF ودوران المخزون',
          'حاسبة TCO وLanded Cost',
          'مقارنة عروض الأسعار',
        ],
        excelModelsEn: [
          'Supplier Scorecard',
          'OTIF & Turnover Dashboard',
          'TCO & Landed Cost Calculator',
          'Quotation Comparison Matrix',
        ],
      },
    ],
  },
  {
    id: 'quality-reliability',
    number: '04',
    titleAr: 'المحور الرابع: هندسة الجودة والاعتمادية',
    titleEn: 'Axis 4: Quality & Reliability Engineering',
    functionAr:
      'وضع وتطبيق الأنظمة والأساليب الإحصائية والهندسية لضمان مطابقة المنتجات والعمليات والخدمات للمعايير والمواصفات المطلوبة، وقياس قدرة المعدات والأنظمة على العمل بكفاءة دون أعطال متكررة طوال عمرها التشغيلي المخطط.',
    functionEn:
      'Establishing and applying statistical and engineering systems to ensure products, processes, and services conform to specifications while measuring equipment reliability and failure-free capability across planned asset life.',
    objectivesAr:
      'منع حدوث العيوب والأعطال من جذورها (بدلاً من الاكتفاء باكتشافها بعد وقوعها)، تقليل التباين (Variation) في العمليات، رفع موثوقية الأنظمة ورضا العملاء، وتقليل تكاليف الجودة (كلفة المطابقة وكلفة عدم المطابقة / COPQ).',
    objectivesEn:
      'Preventing defects and breakdowns at the root cause rather than inspecting them out, reducing process variation, boosting system reliability and customer satisfaction, and minimizing total Cost of Quality (Conformance + COPQ).',
    importanceAr:
      'يحمي المؤسسة من الخسائر الناتجة عن المرتجعات، إعادة العمل (Rework)، توقف خطوط الإنتاج غير المخطط، أو فقدان الثقة والمصداقية لدى العملاء والجهات الرقابية؛ ويرتبط مباشرة بالسلامة والكفاءة التشغيلية خصوصاً في القطاعات الدوائية والغذائية والهندسية والطاقة.',
    importanceEn:
      'Protects the enterprise from losses caused by returns, rework, unplanned downtime, and loss of customer or regulatory trust; directly tied to safety and operational excellence in pharmaceutical, food, engineering, and energy sectors.',
    profile: {
      importancePointsAr: [
        'يحمي المؤسسة من الخسائر الناتجة عن المرتجعات، إعادة العمل (Rework)، توقف خطوط الإنتاج غير المخطط، أو فقدان الثقة والمصداقية لدى العملاء والجهات الرقابية.',
        'يرتبط مباشرة بالسلامة والكفاءة التشغيلية، خصوصاً في القطاعات الحساسة مثل الصناعات الدوائية، الغذائية، الهندسية، والطاقة.',
      ],
      importancePointsEn: [
        'Protects organizations against losses from customer returns, rework, unplanned line stoppages, and regulatory non-compliance.',
        'Directly governs operational safety and reliability, especially in regulated sectors such as pharmaceuticals, food processing, heavy engineering, and energy.',
      ],
      dailyTasksAr: [
        'الرقابة الإحصائية على الجودة (SQC): رسم وتحليل خرائط المراقبة الإحصائية (مثل X-bar / R وP-charts) ودراسة قدرة العمليات (مثل Cp وCpk) للتمييز بين التباين الطبيعي والتباين الناتج عن أسباب خاصة.',
        'تحليل الأعطال والأنظمة الهندسية: إعداد وتحديث تحليل أنماط الفشل وآثارها (FMEA)، تحليل شجرة الأخطاء (Fault Tree Analysis - FTA)، وتحليل السبب الجذري (RCA مثل 5 Whys وIshikawa / Fishbone).',
        'الاعتمادية والصيانة (Reliability & Maintenance): حساب مؤشرات الاعتمادية مثل متوسط الزمن بين الأعطال (MTBF)، متوسط زمن الإصلاح (MTTR)، ومعدلات الفشل، ودعم خطط الصيانة الوقائية والتنبؤية (Predictive Maintenance).',
        'إدارة الجودة والامتثال: بناء وتدقيق أنظمة إدارة الجودة وفق معايير مثل ISO 9001 أو المعايير القطاعية ذات الصلة، وتطبيق منهجيات Six Sigma (DMAIC) لتحسين العمليات.',
      ],
      dailyTasksEn: [
        'Statistical Quality Control (SQC): Building and interpreting control charts (X-bar / R, P-charts) and process capability indices (Cp / Cpk) to separate common-cause variation from special causes.',
        'Failure & Root Cause Engineering: Preparing and updating Failure Modes and Effects Analysis (FMEA), Fault Tree Analysis (FTA), and Root Cause Analysis (5 Whys & Ishikawa / Fishbone).',
        'Reliability & Maintenance: Computing reliability metrics such as MTBF, MTTR, and failure rates (λ) while supporting Preventive and Predictive Maintenance programs.',
        'Quality Management & Compliance: Implementing and auditing Quality Management Systems (QMS) aligned with ISO 9001 and industry standards alongside Six Sigma (DMAIC) improvements.',
      ],
      workEnvironmentAr: [
        'يجمع بين المكاتب والتحليل الإحصائي (لتحليل البيانات، إعداد التقارير، بناء خطط الجودة، وإدارة الوثائق والأنظمة) وبين الميدان الإنتاجي أو التشغيلي (لمعاينة العمليات، التحقق من القياسات والفحوصات، ومتابعة الأعطال أو حالات عدم المطابقة مع فرق الإنتاج والصيانة).',
        'يعمل بالتنسيق مع فرق الإنتاج، الصيانة، الهندسة، المشتريات، والامتثال/الرقابة.',
      ],
      workEnvironmentEn: [
        'Balances office statistical analytics (data analysis, quality reporting, QMS documentation) with production and plant-floor audits (witnessing measurements, inspecting processes, and resolving non-conformances with operations and maintenance).',
        'Collaborates closely with production, maintenance, engineering, procurement, and regulatory compliance teams.',
      ],
      softwareGroups: [
        {
          groupAr: '1 · التحليل الإحصائي وضبط الجودة وتحليل القياس وتصميم التجارب (SQC, MSA & DOE)',
          groupEn: '1 · SQC, Measurement System Analysis (MSA) & DOE',
          detailsAr:
            'Minitab وJMP لبناء خرائط التحكم (Xbar-R/S، I-MR، P/NP/C/U)، اختبارات الطبيعية، قدرة العملية (Cp/Cpk، Pp/Ppk)، دراسات Gage R&R، وتصميم التجارب (DOE / ANOVA)، مع Python (SciPy، Statsmodels، Pandas، NumPy) وMATLAB (Statistics Toolbox) لأتمتة الاختبارات ومعالجة الدفعات الكبيرة.',
          detailsEn:
            'Minitab and JMP for control charts (Xbar-R/S, I-MR, P/NP/C/U), normality tests, Cp/Cpk & Pp/Ppk capability, Gage R&R (MSA), and DOE/ANOVA, paired with Python (SciPy, Statsmodels, Pandas, NumPy) and MATLAB Statistics Toolbox for batch automation.',
          links: [
            { label: 'Minitab Guides', url: 'https://support.minitab.com/' },
            { label: 'JMP Resources', url: 'https://www.jmp.com/' },
            { label: 'SciPy Stats', url: 'https://docs.scipy.org/doc/scipy/reference/stats.html' },
            { label: 'Statsmodels', url: 'https://www.statsmodels.org/' },
            {
              label: 'MATLAB Statistics',
              url: 'https://www.mathworks.com/products/statistics.html',
            },
          ],
        },
        {
          groupAr: '2 · هندسة الاعتمادية ونمذجة الأعطال والصيانة (Reliability, Weibull & CMMS)',
          groupEn: '2 · Reliability Engineering, Weibull & CMMS',
          detailsAr:
            'ReliaSoft (Weibull++ / BlockSim) وMATLAB لتحليل أزمنة الفشل وتوزيع Weibull (معامل الشكل β والزمن المميز η) ومخططات الكتل (Series / Parallel RBD)، بالإضافة إلى أنظمة إدارة الصيانة IBM Maximo وSAP Plant Maintenance (PM) لإدارة الأصول وأوامر العمل وMTTR والتوافرية.',
          detailsEn:
            'ReliaSoft (Weibull++ / BlockSim) and MATLAB for Time-to-Failure Weibull modeling (shape β, scale η), R(t), λ(t), and Series/Parallel RBD, alongside IBM Maximo and SAP PM (CMMS) for asset registries, work orders, MTTR, and availability.',
          links: [
            { label: 'ReliaSoft KB', url: 'https://www.reliasoft.com/' },
            {
              label: 'NIST Reliability Handbook',
              url: 'https://www.itl.nist.gov/div898/handbook/',
            },
            {
              label: 'IBM Maximo Docs',
              url: 'https://www.ibm.com/docs/en/maximo-manage',
            },
            { label: 'SAP PM Portal', url: 'https://help.sap.com/' },
          ],
        },
        {
          groupAr: '3 · تحليل المخاطر وأنماط الفشل والسبب الجذري (FMEA, FTA & RCA)',
          groupEn: '3 · Failure Modes, Fault Tree & Root Cause (FMEA, FTA & RCA)',
          detailsAr:
            'نماذج Design FMEA وProcess FMEA لتقييم الشدة والتكرار والاكتشاف (S, O, D) وحساب RPN أو أولوية الإجراء (AP)، مع Microsoft Visio وLucidchart لرسم أشجار الأعطال (FTA) ومخططات عظمة السمكة (Ishikawa) و5 Whys.',
          detailsEn:
            'Design & Process FMEA (S, O, D, RPN & Action Priority AP) paired with Microsoft Visio and Lucidchart for Fault Tree Analysis (FTA), Fishbone/Ishikawa diagrams, and 5 Whys RCA.',
          links: [
            { label: 'ASQ FMEA', url: 'https://asq.org/quality-resources/fmea' },
            {
              label: 'ASQ Root Cause',
              url: 'https://asq.org/quality-resources/root-cause-analysis',
            },
            { label: 'Lucidchart Help', url: 'https://help.lucid.co/' },
          ],
        },
        {
          groupAr: '4 · أنظمة إدارة الجودة والامتثال المؤسسي (QMS, ISO 9001 & CAPA)',
          groupEn: '4 · QMS, ISO 9001, CAPA & COPQ Governance',
          detailsAr:
            'Microsoft Excel وSharePoint / Power BI وأنظمة eQMS لإدارة الإجراءات القياسية (SOPs)، التدقيق الداخلي، حالات عدم المطابقة (NCR)، الإجراءات التصحيحية والوقائية (CAPA)، ولوحات تكلفة سوء الجودة (COPQ: Scrap & Rework).',
          detailsEn:
            'Microsoft Excel, SharePoint / Power BI, and eQMS platforms managing SOPs, Internal Audits, NCRs, closed-loop CAPA, and Cost of Poor Quality (COPQ: Scrap, Rework, Returns).',
          links: [
            {
              label: 'ISO 9001 Resources',
              url: 'https://www.iso.org/iso-9001-quality-management.html',
            },
            {
              label: 'ASQ QMS Guide',
              url: 'https://asq.org/quality-resources/quality-management-system',
            },
          ],
        },
      ],
      certificationsAr: [
        'شهادات الجمعية الأمريكية للجودة ASQ — مهندس الجودة المعتمد (CQE)، مهندس الاعتمادية المعتمد (CRE)، والحزام الأخضر والأسود في Six Sigma (Green / Black Belt).',
        'دورات الجودة والاعتمادية التطبيقية في SPC وMSA وDOE وWeibull وFMEA/RCA ونظام ISO 9001 عبر Coursera وedX ودليل NIST/SEMATECH الإحصائي الهندسي.',
      ],
      certificationsEn: [
        'ASQ-accredited credentials: Certified Quality Engineer (CQE), Certified Reliability Engineer (CRE), and Six Sigma Green / Black Belt.',
        'Applied Quality & Reliability engineering tracks in SPC, MSA, DOE, Weibull, FMEA/RCA, and ISO 9001 via Coursera, edX, and the NIST Engineering Statistics Handbook.',
      ],
      certificationLinks: [
        { label: 'ASQ (CQE / CRE)', url: 'https://asq.org/' },
        {
          label: 'NIST Statistics Handbook',
          url: 'https://www.itl.nist.gov/div898/handbook/',
        },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
        { label: 'edX', url: 'https://www.edx.org/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/spc-control-chart-diagram.svg',
          titleAr: 'مخطط مراقبة العمليات الإحصائية (SPC) ومنحنى قدرة العملية (Cp / Cpk)',
          titleEn: 'Statistical Process Control (SPC) Chart & Process Capability (Cp / Cpk)',
          altAr:
            'رسم هندسي يوضح خريطة التحكم X-bar بحدودها العليا والدنيا UCL/LCL والانحراف غير الطبيعي عن السيطرة بجانب منحنى التوزيع الطبيعي وحدود المواصفة USL/LSL ومؤشرات Cp وCpk',
          altEn:
            'Engineering diagram of an X-bar SPC control chart with UCL, CL, LCL, special-cause signal, and normal process capability distribution between LSL and USL',
          captionAr:
            'ترتكز مراقبة العمليات الإحصائية (SPC) على تتبع سلوك المتغيرات ومؤشرات الجودة عبر الزمن لتمييز التباين العشوائي الطبيعي داخل الحدود عن الانحرافات غير الطبيعية (Special Causes) قبل إنتاج دفعات معيبة، مع مقارنة انتشار العملية (6σ) بحدود المواصفات (USL/LSL).',
          captionEn:
            'Statistical Process Control (SPC) tracks process variables over time to separate natural common-cause variation from special-cause out-of-control shifts before defects occur, paired with Process Capability (Cp/Cpk) benchmarking 6σ spread against USL/LSL tolerances.',
        },
      ],
      toolGuides: [
        {
          id: 'qr-minitab-jmp',
          categoryAr: '1 · التحليل الإحصائي وضبط الجودة وتحليل القياس وتصميم التجارب',
          categoryEn: '1 · SQC, MSA & DOE',
          toolNameAr: 'Minitab وJMP',
          toolNameEn: 'Minitab & JMP',
          practicalUseAr:
            'بناء خرائط التحكم للبيانات المتصلة (Xbar-R، Xbar-S، I-MR) والوصفية (P، NP، C، U)، اختبارات الطبيعية، دراسة قدرة العملية (Cp/Cpk وPp/Ppk)، دراسات نظام القياس (Gage R&R / MSA)، ومصفوفات تصميم التجارب (Factorial / Response Surface DOE) مع ANOVA.',
          practicalUseEn:
            'Building variable (Xbar-R, Xbar-S, I-MR) and attribute (P, NP, C, U) control charts, normality testing, Cp/Cpk & Pp/Ppk capability studies, Gage R&R (MSA), and Factorial/Response Surface DOE with ANOVA.',
          selfPracticeAr:
            'ابدأ ببيانات قياس لـ 25 عينة فرعية (قطر أو وزن أو زمن دورة)؛ ارسم Xbar-R Chart وتحقق من نقاط الخروج عن UCL/LCL ثم احسب Cpk؛ وبعدها نفّذ تمرين Gage R&R لثلاثة فاحصين على 10 قطع لتقييم دقة أداة القياس قبل الحكم على العملية.',
          selfPracticeEn:
            'Take 25 subgroups of measurement data (diameter, weight, or cycle time), plot an Xbar-R chart to inspect UCL/LCL signals, compute Cpk, and run a 3-appraiser × 10-part Gage R&R study to validate gauge precision.',
          links: [
            { label: 'Minitab Support', url: 'https://support.minitab.com/' },
            { label: 'JMP Resources', url: 'https://www.jmp.com/' },
          ],
        },
        {
          id: 'qr-python-matlab',
          categoryAr: '1 · التحليل الإحصائي وضبط الجودة وتحليل القياس وتصميم التجارب',
          categoryEn: '1 · SQC, MSA & DOE',
          toolNameAr: 'Python (SciPy · Statsmodels · Pandas · NumPy) وMATLAB Statistics',
          toolNameEn: 'Python (SciPy, Statsmodels, Pandas, NumPy) & MATLAB Statistics',
          practicalUseAr:
            'أتمتة حساب حدود التحكم، اختبارات الفرضيات (t-test، chi-square، Mann-Whitney)، تحليل التباين ANOVA، النماذج الخطية والمعممة، ومعالجة دفعات بيانات الجودة الكبيرة آلياً.',
          practicalUseEn:
            'Automating control limits, hypothesis tests (t-test, chi-square, Mann-Whitney), ANOVA, linear/GLM models, and large batch quality datasets beyond static spreadsheets.',
          selfPracticeAr:
            'اكتب سكربت يقرأ بيانات القياس، يحسب حدود التحكم وحالة الاستقرار، ويقارن بين خطين أو ورديتين إحصائياً مع طباعة قيمة الاحتمال (p-value) وفترات الثقة (Confidence Intervals).',
          selfPracticeEn:
            'Write a script reading measurement logs, computing SPC limits and stability flags, and running a two-line/shift hypothesis test printing p-values and Confidence Intervals.',
          links: [
            { label: 'SciPy Stats Docs', url: 'https://docs.scipy.org/doc/scipy/reference/stats.html' },
            { label: 'Statsmodels Docs', url: 'https://www.statsmodels.org/' },
            {
              label: 'MATLAB Statistics Toolbox',
              url: 'https://www.mathworks.com/products/statistics.html',
            },
          ],
        },
        {
          id: 'qr-reliasoft-weibull',
          categoryAr: '2 · هندسة الاعتمادية ونمذجة الأعطال والصيانة',
          categoryEn: '2 · Reliability, Weibull & CMMS',
          toolNameAr: 'ReliaSoft (Weibull++ / BlockSim) وMATLAB',
          toolNameEn: 'ReliaSoft (Weibull++ / BlockSim) & MATLAB',
          practicalUseAr:
            'تحليل أزمنة الفشل بتوزيع Weibull (β < 1 فشل مبكر متناقص، β = 1 فشل عشوائي ثابت، β > 1 اهتراء وتقادم Wear-out)، حساب دالة الاعتمادية R(t) ومعدل الفشل λ(t) وMTBF، ونمذجة الأنظمة المتسلسلة والمتوازية في BlockSim (RBD).',
          practicalUseEn:
            'Weibull Time-to-Failure modeling (shape β < 1 infant mortality, β = 1 random, β > 1 wear-out), R(t), hazard rate λ(t), MTBF, and Series/Parallel Reliability Block Diagrams (RBD) in BlockSim.',
          selfPracticeAr:
            'خذ سجل أعطال لمضخة أو مروحة، لائم توزيع Weibull على أزمنة الفشل، استخرج β والزمن المميز η، احسب احتمال البقاء R(t) لفترة تشغيل محددة، ثم قارن اعتمادية الترتيب على التوالي مقابل التوازي.',
          selfPracticeEn:
            'Fit a Weibull distribution to pump/fan failure times, extract β and characteristic life η, compute survival probability R(t), and compare Series vs Parallel RBD reliability.',
          links: [
            { label: 'ReliaSoft Knowledge Base', url: 'https://www.reliasoft.com/' },
            {
              label: 'NIST Reliability Engineering',
              url: 'https://www.itl.nist.gov/div898/handbook/',
            },
          ],
        },
        {
          id: 'qr-cmms-maximo-sap',
          categoryAr: '2 · هندسة الاعتمادية ونمذجة الأعطال والصيانة',
          categoryEn: '2 · Reliability, Weibull & CMMS',
          toolNameAr: 'أنظمة إدارة الصيانة المحوسبة (IBM Maximo وSAP Plant Maintenance - PM)',
          toolNameEn: 'CMMS Platforms (IBM Maximo & SAP Plant Maintenance - PM)',
          practicalUseAr:
            'إدارة سجل الأصول والمعدات (Asset Registry)، أوامر الصيانة الوقائية والتصحيحية (PM/CM Work Orders)، قوائم قطع الغيار، تواريخ الأعطال، ومتوسط زمن الإصلاح (MTTR) والتوافرية (Availability).',
          practicalUseEn:
            'Managing Asset Registries, Preventive/Corrective Work Orders (PM/CM), spare-parts BOMs, failure logs, MTTR, and operational Availability.',
          selfPracticeAr:
            'ابنِ هيكل أصل هندسي من 3 مستويات (منشأة ← خط أو نظام ← معدة فرعية)، سجّل سيناريو عطل وإصلاح مع زمن التوقف والإصلاح الفعلي، واحسب MTBF وMTTR والتوافرية لتحديد المعدات الأعلى توقفاً.',
          selfPracticeEn:
            'Structure a 3-tier asset hierarchy (Plant → Line → Sub-equipment), log failure and repair durations, and compute MTBF, MTTR, and Availability to rank top downtime drivers.',
          links: [
            { label: 'IBM Maximo Docs', url: 'https://www.ibm.com/docs/en/maximo-manage' },
            { label: 'SAP PM Help Portal', url: 'https://help.sap.com/' },
          ],
        },
        {
          id: 'qr-fmea-fta-rca',
          categoryAr: '3 · تحليل المخاطر وأنماط الفشل والسبب الجذري',
          categoryEn: '3 · FMEA, FTA & Root Cause Analysis',
          toolNameAr: 'نماذج DFMEA / PFMEA ومخططات Microsoft Visio وLucidchart',
          toolNameEn: 'DFMEA / PFMEA Worksheets & Visio / Lucidchart (FTA & RCA)',
          practicalUseAr:
            'تفكيك العملية إلى وظائف وتحديد أنماط الفشل وآثارها وأسبابها وضوابط المنع والكشف، وتقييم الشدة والتكرار والاكتشاف (S, O, D) لحساب RPN وأولوية الإجراء (AP)، مع رسم أشجار الأعطال (FTA) وعظمة السمكة و5 Whys.',
          practicalUseEn:
            'Functional breakdown of Failure Modes, Effects, Causes, and Controls scored by Severity (S), Occurrence (O), and Detection (D) for RPN / Action Priority (AP), alongside FTA, Fishbone, and 5 Whys charts.',
          selfPracticeAr:
            'اختر خطوة حساسة في عملية أو منتج، حدّد 4–5 أنماط فشل، قيّم S وO وD بموضوعية، صمّم إجراءً يقلّل التكرار أو يرفع الاكتشاف فعلياً، ثم أعد حساب RPN/AP ووثّق التحسن.',
          selfPracticeEn:
            'Select a critical process step, map 4–5 failure modes, score S/O/D objectively, implement a control lowering Occurrence or improving Detection, and document the reduced RPN/AP.',
          links: [
            { label: 'ASQ FMEA Resources', url: 'https://asq.org/quality-resources/fmea' },
            {
              label: 'ASQ RCA Guide',
              url: 'https://asq.org/quality-resources/root-cause-analysis',
            },
            { label: 'Lucidchart Help', url: 'https://help.lucid.co/' },
          ],
        },
        {
          id: 'qr-qms-iso-capa',
          categoryAr: '4 · أنظمة إدارة الجودة والامتثال المؤسسي',
          categoryEn: '4 · QMS, ISO 9001 & CAPA',
          toolNameAr: 'Microsoft Excel · SharePoint / Power BI · أنظمة eQMS',
          toolNameEn: 'Microsoft Excel · SharePoint / Power BI · eQMS',
          practicalUseAr:
            'إدارة الوثائق والإجراءات القياسية (SOPs)، سجلات التدقيق الداخلي، حالات عدم المطابقة (NCR)، الإجراءات التصحيحية والوقائية (CAPA)، ومؤشرات تكلفة سوء الجودة (COPQ: الخردة وإعادة العمل والمرتجعات).',
          practicalUseEn:
            'Controlling SOPs, Internal Audit logs, Non-Conformance Reports (NCR), closed-loop CAPA records, and Cost of Poor Quality (COPQ: Scrap, Rework, Returns).',
          selfPracticeAr:
            'صمّم نموذج CAPA يربط رصد الانحراف بالتحقق من السبب الجذري وتنفيذ الإجراء التصحيحي وقياس فاعليته بعد فترة زمنية، مع بناء لوحة متابعة لـ COPQ في Power BI أو Excel.',
          selfPracticeEn:
            'Build a closed-loop CAPA workflow linking deviation capture, RCA verification, corrective action, and effectiveness checks alongside a Power BI / Excel COPQ tracker.',
          links: [
            {
              label: 'ISO 9001 Quality',
              url: 'https://www.iso.org/iso-9001-quality-management.html',
            },
            {
              label: 'ASQ QMS Resources',
              url: 'https://asq.org/quality-resources/quality-management-system',
            },
          ],
        },
      ],
      courseTracks: [
        {
          id: 'qr-asq-track',
          titleAr: 'شهادات ASQ (CQE · CRE · Six Sigma Green / Black Belt)',
          titleEn: 'ASQ Credentials (CQE, CRE & Six Sigma Green / Black Belt)',
          platform: 'ASQ',
          functionAr:
            'تغطّي إدارة الجودة والأنظمة، الإحصاء وضبط العمليات، تحليل أنظمة القياس (MSA)، تصميم التجارب (DOE)، تحليل أنماط الفشل، وهندسة الاعتمادية والصيانة.',
          functionEn:
            'Covers Quality Management Systems, SPC, Measurement System Analysis (MSA), DOE, FMEA/FTA, and Reliability & Maintainability Engineering.',
          importanceAr:
            'مرجع دولي مرموق يثبت الإلمام المنهجي والعملي بمعايير الجودة والاعتمادية في مختلف القطاعات الصناعية والخدمية.',
          importanceEn:
            'Internationally recognized benchmark validating rigorous practical mastery of quality and reliability engineering standards.',
          skillsAr:
            'تطبيق SQC وDOE وMSA، بناء FMEA وFTA، تحليل بيانات الاعتمادية وWeibull، وإدارة مشاريع التحسين وفق منهجيات الجودة وDMAIC.',
          skillsEn:
            'Applying SQC, DOE & MSA, building FMEA & FTA, modeling Weibull reliability data, and leading DMAIC improvement projects.',
          links: [{ label: 'ASQ Certifications', url: 'https://asq.org/cert' }],
        },
        {
          id: 'qr-applied-courses',
          titleAr: 'دورات الجودة والاعتمادية التطبيقية ودليل NIST الإحصائي الهندسي',
          titleEn: 'Applied Quality, Reliability & Six Sigma Courses (+ NIST Handbook)',
          platform: 'Coursera · edX · NIST',
          functionAr:
            'تعميق التطبيق العملي للأساليب الإحصائية والهندسية في ضبط العمليات، تحليل الأعطال، وتحسين الموثوقية وفق المراجع المعيارية المفتوحة.',
          functionEn:
            'Deepens hands-on statistical and engineering proficiency in process control, failure modeling, and reliability verification.',
          importanceAr:
            'تساعد الطالب والمهندس على الانتقال من حفظ القوانين إلى قراءة البيانات واتخاذ قرارات تصحيحية مبنية على الدليل.',
          importanceEn:
            'Transitions engineers from formula memorization to evidence-based statistical diagnosis and corrective engineering action.',
          skillsAr:
            'قراءة خرائط التحكم ومؤشرات القدرة (Cp/Cpk)، تشخيص أسباب عدم الاستقرار أو الفشل، وبناء خطط تحسين قابلة للقياس.',
          skillsEn:
            'Interpreting control charts and Cp/Cpk, diagnosing special-cause instability or wear-out failures, and executing measurable CAPA plans.',
          links: [
            { label: 'NIST Handbook', url: 'https://www.itl.nist.gov/div898/handbook/' },
            { label: 'Coursera', url: 'https://www.coursera.org/' },
            { label: 'edX', url: 'https://www.edx.org/' },
          ],
        },
      ],
    },
    subFields: [
      {
        code: '4.1',
        titleAr: 'الرقابة الإحصائية والجودة الشاملة وأنظمة الامتثال (SQC, MSA, DOE, FMEA & QMS)',
        titleEn: 'SQC, MSA, DOE, FMEA/RCA & QMS Compliance',
        scientificAr: [
          'خرائط التحكم المتصلة والوصفية (Xbar-R/S، I-MR، P/NP/C/U)',
          'قدرة العملية (Cp/Cpk وPp/Ppk) واختبارات الطبيعية والفرضيات',
          'تحليل نظام القياس (Gage R&R / MSA) وتصميم التجارب (DOE & ANOVA)',
          'تحليل أنماط الفشل FMEA (S/O/D، RPN/AP) وشجرة الأخطاء FTA وRCA (5 Whys / Fishbone)',
          'نظام الجودة ISO 9001 وإدارة حالات عدم المطابقة NCR وCAPA وتكلفة سوء الجودة COPQ',
        ],
        scientificEn: [
          'Variable & Attribute Control Charts (Xbar-R/S, I-MR, P/NP/C/U)',
          'Process Capability (Cp/Cpk, Pp/Ppk), Normality & Hypothesis Tests',
          'Measurement System Analysis (Gage R&R) & Design of Experiments (DOE / ANOVA)',
          'DFMEA/PFMEA (S/O/D, RPN & Action Priority AP), FTA & RCA (5 Whys / Ishikawa)',
          'ISO 9001 QMS Governance, NCR, Closed-Loop CAPA & Cost of Poor Quality (COPQ)',
        ],
        softwareAr: [
          'Minitab',
          'JMP',
          'Python (SciPy, Statsmodels, Pandas, NumPy)',
          'MATLAB Statistics Toolbox',
          'Microsoft Visio / Lucidchart',
          'SharePoint / Power BI / eQMS',
        ],
        softwareEn: [
          'Minitab',
          'JMP',
          'Python (SciPy, Statsmodels, Pandas, NumPy)',
          'MATLAB Statistics Toolbox',
          'Microsoft Visio / Lucidchart',
          'SharePoint / Power BI / eQMS',
        ],
        excelModelsAr: [
          'خرائط التحكم (X̄-R وP وC) وحاسبة Cp/Cpk',
          'جدول DFMEA / PFMEA (RPN & AP) ومخطط باريتو وعظمة السمكة',
          'سجل عدم المطابقة NCR وإغلاق CAPA',
          'لوحة تحليل تكاليف الجودة (COPQ: Scrap & Rework)',
          'ورقة الفحص وجداول عينات القبول',
        ],
        excelModelsEn: [
          'Control Charts (X̄-R, P & C) & Cp/Cpk Capability Sheet',
          'DFMEA/PFMEA Worksheet (RPN & AP), Pareto & Fishbone',
          'NCR & Closed-Loop CAPA Effectiveness Tracker',
          'Cost of Poor Quality (COPQ: Scrap & Rework) Dashboard',
          'Inspection Check Sheet & Acceptance Sampling Tables',
        ],
      },
      {
        code: '4.2',
        titleAr: 'هندسة الاعتمادية ونمذجة الأعطال والصيانة (Weibull, RBD & CMMS)',
        titleEn: 'Reliability Engineering, Weibull Modeling & CMMS',
        scientificAr: [
          'توزيع Weibull (β < 1 فشل مبكر، β = 1 عشوائي، β > 1 اهتراء) والزمن المميز η',
          'دالة الاعتمادية R(t) ومعدل الفشل λ(t) ومتوسط زمن التشغيل MTBF والإصلاح MTTR',
          'مخططات كتل الاعتمادية Series / Parallel (RBD) والتوافرية Availability',
          'هندسة الصيانة المرتكزة على الاعتمادية RCM وTPM والصيانة التنبؤية',
          'تحليل شجرة الأعطال (FTA) وسجل الأصول الهندسي (Asset Registry)',
        ],
        scientificEn: [
          'Weibull Distribution (β < 1 infant, β = 1 random, β > 1 wear-out) & Scale η',
          'Reliability Function R(t), Hazard Rate λ(t), MTBF & MTTR',
          'Series / Parallel Reliability Block Diagrams (RBD) & Inherent Availability',
          'Reliability-Centered Maintenance (RCM), TPM & Predictive Maintenance',
          'Fault Tree Analysis (FTA) & 3-Tier Asset Registry Hierarchy',
        ],
        softwareAr: [
          'ReliaSoft (Weibull++ / BlockSim)',
          'MATLAB',
          'IBM Maximo',
          'SAP Plant Maintenance (PM)',
          'Fiix CMMS',
        ],
        softwareEn: [
          'ReliaSoft (Weibull++ / BlockSim)',
          'MATLAB',
          'IBM Maximo',
          'SAP Plant Maintenance (PM)',
          'Fiix CMMS',
        ],
        excelModelsAr: [
          'حاسبة MTBF / MTTR والتوافرية واعتمادية المهمة R(t)',
          'هيكل الأصول (منشأة ← خط ← معدة) وسجل الأعطال',
          'جدول أوامر الصيانة الوقائية والتصحيحية (PM/CM)',
          'تحليل تكلفة دورة الحياة (LCC)',
        ],
        excelModelsEn: [
          'MTBF / MTTR, Availability & Mission Reliability R(t) Calculator',
          '3-Tier Asset Registry & Failure Log',
          'Preventive & Corrective Maintenance (PM/CM) Schedule',
          'Life Cycle Cost (LCC) Analysis',
        ],
      },
    ],
  },
  {
    id: 'human-factors-hse',
    number: '05',
    titleAr: 'المحور الخامس: العوامل البشرية وبيئة العمل',
    titleEn: 'Axis 5: Human Factors & Ergonomics',
    functionAr:
      'دراسة وتصميم التفاعل بين الإنسان والآلات، الأدوات، البرمجيات، المهام، والبيئة المحيطة بالاعتماد على القياسات البشرية (Anthropometry)، الميكانيكا الحيوية (Biomechanics)، والقدرات الإدراكية والمعرفية.',
    functionEn:
      'Studying and designing interactions between humans, machines, tools, software, tasks, and the surrounding environment based on anthropometry, biomechanics, and cognitive capabilities.',
    objectivesAr:
      'تكييف النظام والعمل مع الإنسان (لا إجبار الإنسان على التكيّف مع تصميم مُرهِق أو غير آمن)، وذلك لرفع الإنتاجية والراحة وجودة الأداء، وتقليل الإجهاد العضلي والذهني، والوقاية من الاضطرابات العضلية الهيكلية (MSDs)، الأخطاء البشرية، وحوادث العمل وفق معايير ISO 45001 وOSHA.',
    objectivesEn:
      'Fitting work and systems to the human operator—rather than forcing people to adapt to strenuous or unsafe designs—to boost productivity and comfort, reduce physical and mental fatigue, and prevent musculoskeletal disorders (MSDs), human errors, and workplace incidents under ISO 45001 and OSHA.',
    importanceAr:
      'يحمي العنصر البشري — وهو أغلى مورد في أي منظومة — من الإصابات المزمنة والحوادث الحادة التي تسبب تغيّباً عن العمل أو انخفاضاً في الكفاءة، ويقلل التكاليف غير المباشرة مثل التعويضات الطبية، دوران العمالة، والغرامات التنظيمية في المصانع، المستشفيات، مراكز التحكم والطاقة، والواجهات الرقمية.',
    importanceEn:
      'Protects the most valuable asset in any system from chronic MSDs and acute accidents that drive absenteeism and productivity drops, while cutting indirect costs such as medical compensation, turnover, and regulatory penalties across factories, hospitals, control centers, and digital interfaces.',
    profile: {
      importancePointsAr: [
        'حماية العنصر البشري — أغلى مورد في المنظومة — من الإصابات العضلية الهيكلية المزمنة (MSDs) والحوادث الحادة المسببة للتغيب وتراجع الكفاءة.',
        'خفض التكاليف غير المباشرة كالتعويضات الطبية، دوران العمالة، تعطل التشغيل، والغرامات التنظيمية.',
        'تحقيق المواءمة الحيوية في محطات العمل (مثل ضبط زاوية الركبة والمرفق 90° ودعم أسفل القطن ومسافة الرؤية 18–24 بوصة) لمنع الإجهاد التراكمي.',
        'تعزيز السلامة والأداء الموثوق في البيئات الحساسة: المصانع، المستشفيات، مراكز التحكم والطاقة، والواجهات الرقمية.',
      ],
      importancePointsEn: [
        'Protects the human operator from chronic musculoskeletal disorders (MSDs) and acute workplace incidents that cause absenteeism and efficiency losses.',
        'Reduces indirect operational costs including medical claims, staff turnover, unplanned downtime, and regulatory fines.',
        'Aligns physical workstation geometry—such as 90° knee and elbow angles, lumbar support, and 18–24 in viewing distance—to prevent cumulative strain.',
        'Improves safety and error-free performance in high-consequence environments: factories, hospitals, control rooms, energy grids, and digital interfaces.',
      ],
      dailyTasksAr: [
        'الأرغونوميكس الفيزيائي وتصميم محطات العمل: تقييم أوضاع الجسم والحركة عبر معايير REBA وRULA ومعادلة NIOSH للرفع اليدوي، وتصميم محطات العمل والمقاعد والأدوات اليدوية وتقليل الحركات المتكررة.',
        'الأرغونوميكس المعرفي (Cognitive Ergonomics): تحليل الحمل الذهني وتقليل احتمالية الخطأ البشري، وتحسين واجهات الإنسان والآلة (HMI / UI) ولوحات التحكم والتنبيهات في الأنظمة المعقدة.',
        'بيئة العمل الفيزيائية والسلامة المهنية (HSE / OHS): قياس وتقييم مستويات الإضاءة والضوضاء والحرارة والتهوية، وتنفيذ خطوات تقييم المخاطر المنهجية (تحديد المخاطر، الفئات المعرضة، الأولويات، التنفيذ، والمراجعة)، وتحليل مخاطر المهام (JSA / HAZOP) والتحقيق في الحوادث والالتزام بـ ISO 45001 وOSHA.',
      ],
      dailyTasksEn: [
        'Physical Ergonomics & Workstation Design: Conducting posture and movement assessments using REBA, RULA, and the NIOSH Lifting Equation, optimizing workstations, seating, and hand tools while eliminating repetitive strain.',
        'Cognitive Ergonomics & HMI: Analyzing mental workload, reducing human-error probability, and improving Human-Machine Interfaces (HMI / UI), control-room displays, and warning signals.',
        'Physical Environment & HSE Management: Evaluating lighting, noise, thermal stress, and ventilation; executing the 5-step Risk Assessment cycle alongside JSA, HAZOP, incident investigations, and ISO 45001 / OSHA compliance.',
      ],
      workEnvironmentAr: [
        'تجمع بين العمل الميداني المباشر (داخل صالات الإنتاج، المستودعات، المختبرات، المستشفيات، أو المكاتب) لتقييم المهام وأوضاع العمل الفيزيائية، والعمل المكتبي لتحليل البيانات ونمذجة التصاميم المحسّنة.',
        'تعاون مستمر مع فرق العمليات، مهندسي التصميم، فرق السلامة المهنية (HSE)، الموارد البشرية، والمشغلين المباشرين على خطوط العمل.',
      ],
      workEnvironmentEn: [
        'Blends hands-on field assessments across shop floors, warehouses, laboratories, hospitals, and offices with office-based biomechanical modeling and risk analysis.',
        'Close cross-functional collaboration with operations leaders, product/facility designers, HSE teams, human resources, and frontline operators.',
      ],
      softwareGroups: [
        {
          groupAr: '1 · النمذجة البشرية الرقمية والمحاكاة الحركية (DHM & Biomechanics)',
          groupEn: '1 · Digital Human Modeling (DHM) & Musculoskeletal Biomechanics',
          detailsAr:
            'Siemens Tecnomatix Jack وSantos Human لاختبار القياسات البشرية (5th/50th/95th percentile) ونطاقات الوصول والرؤية وضغط أسفل الظهر L4/L5، مع AnyBody Modeling System وStanford OpenSim لتحليل الميكانيكا الحيوية وقوى المفاصل والجهد العضلي.',
          detailsEn:
            'Siemens Tecnomatix Jack and Santos Human for 5th/50th/95th percentile reach envelopes, vision cones, and L4/L5 spinal loads, alongside AnyBody Modeling System and Stanford OpenSim for musculoskeletal joint reaction forces and muscle effort.',
          links: [
            { label: 'Siemens PLM', url: 'https://plm.sw.siemens.com/' },
            { label: 'Santos Human', url: 'https://www.santoshumaninc.com/' },
            { label: 'AnyBody Modeling', url: 'https://www.anybodytech.com/' },
            { label: 'Stanford OpenSim', url: 'https://opensim.stanford.edu/' },
          ],
        },
        {
          groupAr: '2 · تقييم الأوضاع والرفع والقياسات البشرية (RULA, REBA, NIOSH & CAD)',
          groupEn: '2 · Posture, Lifting & Anthropometric Design (RULA, REBA, NIOSH & CAD)',
          detailsAr:
            'Microsoft Excel وAutoCAD / SolidWorks لتطبيق معادلة NIOSH لحساب RWL وLifting Index (LI = Load / RWL)، وجداول RULA وREBA (المجموعتان A وB)، وتطبيق مبادئ التصميم للأطراف أو القابلية للتعديل وفق القياسات البشرية.',
          detailsEn:
            'Microsoft Excel, AutoCAD, and SolidWorks for NIOSH Revised Lifting Equation (RWL & LI), RULA/REBA posture scoring (Groups A & B), and anthropometric workstation geometry (Design for Extreme / Adjustability).',
          links: [
            {
              label: 'NIOSH Ergonomics',
              url: 'https://www.cdc.gov/niosh/topics/ergonomics/',
            },
            { label: 'OSHA Ergonomics', url: 'https://www.osha.gov/ergonomics' },
            {
              label: 'AutoCAD',
              url: 'https://www.autodesk.com/products/autocad/overview',
            },
            { label: 'SolidWorks', url: 'https://www.solidworks.com/' },
          ],
        },
        {
          groupAr: '3 · العوامل البشرية المعرفية وواجهات التشغيل (Cognitive Ergonomics & HMI)',
          groupEn: '3 · Cognitive Ergonomics, HMI Design & Usability Testing',
          detailsAr:
            'Figma وMicrosoft Visio لتصميم واجهات غرف التحكم (HMI / SCADA) وتقليل العبء المعرفي وإرهاق الإنذارات (Alarm Fatigue)، مع أدوات تتبع الانتباه البصري (مثل Tobii Pro) لقياس زمن الاستجابة ودقة القراءة.',
          detailsEn:
            'Figma and Microsoft Visio for HMI / SCADA control-room interfaces minimizing cognitive load and alarm fatigue, paired with Tobii Pro eye-tracking and usability tests measuring reaction time and reading accuracy.',
          links: [
            { label: 'Figma Help', url: 'https://help.figma.com/' },
            {
              label: 'NN/g Usability & Cognitive Load',
              url: 'https://www.nngroup.com/articles/',
            },
          ],
        },
        {
          groupAr: '4 · السلامة والصحة المهنية وإدارة المخاطر (HSE, OHS & Risk Matrix)',
          groupEn: '4 · HSE, OHS, JSA & Hierarchy of Controls',
          detailsAr:
            'Microsoft Excel وPower BI وأنظمة EHS (مثل Intelex وSafetyCulture) لبناء مصفوفات المخاطر، تحليل سلامة المهام (JSA / JHA)، تتبع الوقائع الوشيكة (Near Misses)، وتطبيق تسلسل الضوابط (Hierarchy of Controls).',
          detailsEn:
            'Microsoft Excel, Power BI, and EHS software (Intelex, SafetyCulture) for Risk Matrices, Job Safety Analysis (JSA/JHA), Near-Miss tracking, TRIR metrics, and Hierarchy of Controls.',
          links: [
            { label: 'OSHA Topics', url: 'https://www.osha.gov/topics' },
            {
              label: 'HSE UK Risk Guidance',
              url: 'https://www.hse.gov.uk/simple-health-safety/risk/',
            },
          ],
        },
      ],
      certificationsAr: [
        'شهادات الأرغونوميكس الاحترافية: CPE وAEP من المجلس الأمريكي للأرغونوميكس المهني (BCPE) وجمعية HFES.',
        'شهادات ودورات السلامة والصحة المهنية والعوامل البشرية: CSP من BCSP، وNEBOSH IGC / Diploma، وOSHA 30-Hr، ومساقات عبر Coursera وedX.',
      ],
      certificationsEn: [
        'Professional Ergonomics Credentials: CPE & AEP (BCPE) and Human Factors & Ergonomics Society (HFES).',
        'Occupational Safety & HSE Credentials: CSP (BCSP), NEBOSH Diploma/IGC, OSHA 30-Hr, and applied tracks via Coursera & edX.',
      ],
      certificationLinks: [
        { label: 'BCPE (CPE / AEP)', url: 'https://bcpe.org/' },
        { label: 'HFES', url: 'https://www.hfes.org/' },
        { label: 'BCSP (CSP)', url: 'https://www.bcsp.org/' },
        { label: 'OSHA Education', url: 'https://www.osha.gov/training' },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
        { label: 'edX', url: 'https://www.edx.org/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/computer_workstation_variables_2_2f5b6d29.webp',
          titleAr: 'النموذج الهندسي لضبط متغيرات محطة العمل المكتبية',
          titleEn: 'Ergonomic Computer Workstation Variables',
          altAr:
            'رسم توضيحي لمتغيرات التصميم المريح لمحطة عمل الحاسوب: مسافة الرؤية 18-24 بوصة، استقامة المعصمين، دعامة أسفل الظهر، زاوية المرفق والركبة 90 درجة، ومسند القدمين',
          altEn:
            'Diagram illustrating ergonomic computer workstation posture: 18-24 inch viewing distance, straight wrists, lumbar support, 90-degree elbow and knee angles, adjustable seat height, and footrest',
          captionAr:
            'يوضح ضبط الزوايا والمسافات المرجعية للجسم (مسافة رؤية 18–24، استقامة المعصمين، زاوية المرفق والركبة 90°، دعامة القطن لأسفل الظهر، ومسند القدمين) للوقاية من الإجهاد التراكمي.',
          captionEn:
            'Illustrates reference posture angles and reach zones (18–24 in viewing distance, neutral wrists, 90° elbow/knee posture, lumbar support, and footrest) to prevent cumulative strain.',
        },
        {
          src: '/assets/aistudio/reba-posture-assessment-diagram.svg',
          titleAr: 'مخطط التقييم السريع للجسم بالكامل (REBA) ومعادلة NIOSH',
          titleEn: 'Rapid Entire Body Assessment (REBA) Scoring & NIOSH Lifting Flow',
          altAr:
            'مخطط هندسي يوضح تفكيك الجسم إلى المجموعة A والمجموعة B والدمج في جدول C مع عوامل الحمل والقبضة والنشاط لتحديد مستوى الخطورة الحركية',
          altEn:
            'Vector diagram breaking down REBA Group A and Group B scores through Table C plus Force, Coupling, and Activity scores into Final Risk Action Levels alongside NIOSH RWL/LI',
          captionAr:
            'يعتمد نموذج REBA على تفكيك الجسم إلى مجموعتين (A: الرقبة والجذع والأرجل؛ B: الذراع العلوي والسفلي والرسغ) ثم دمجها مع عوامل الحمل والقبضة والنشاط لتحديد الأولوية التصحيحية.',
          captionEn:
            'Breaks physical posture into Group A (neck, trunk, legs + load) and Group B (upper arm, forearm, wrist + coupling), combining them via Table C + Activity score into ergonomic action levels.',
        },
        {
          src: '/assets/aistudio/hmi-control-room-ergonomics.svg',
          titleAr: 'العوامل البشرية المعرفية وتنظيم شاشات غرف التحكم (HMI & ISO 11064)',
          titleEn: 'Cognitive Ergonomics & Multi-Screen Control Room HMI Hierarchy',
          altAr:
            'مخطط يوضح توزيع ثلاث شاشات في غرفة التحكم المركزية لمسافة رؤية 50-70 سم وزاوية نظر 15-30 درجة مع عزل الإنذارات الحرجة وتقليل التشتت البصري',
          altEn:
            'Diagram of a 3-monitor control console showing primary process/alarm display, grouped telemetry trends, checklists, 50-70cm viewing distance, and cognitive load guardrails',
          captionAr:
            'يتفاعل المشغّل في غرف التحكم مع شاشات ومعلومات متعددة في آنٍ واحد؛ لذا يضمن وضوح التسلسل البصري وتجميع المتغيرات وتقليل ضجيج الإنذارات منع الأخطاء البشرية.',
          captionEn:
            'Control-room operators monitor simultaneous telemetry streams; clear visual hierarchy, grouped trends, and prioritized alarms reduce cognitive overload and human error.',
        },
        {
          src: '/assets/aistudio/____-_____-_______-04_7afdd24d.webp',
          titleAr: 'دورة الخطوات الخمس المنهجية لتقييم المخاطر في بيئة العمل',
          titleEn: 'Five-Step Workplace Risk Assessment Framework',
          altAr:
            'مخطط الخطوات الخمس لتقييم المخاطر في بيئة العمل: تحديد المخاطر، تحديد من قد يتضرر وكيف، تقييم المخاطر وتحديد أولويات الإجراءات، تسجيل النتائج وتنفيذ الإجراءات، المراجعة والتحديث الدوري',
          altEn:
            'Five-step workplace risk assessment process: Hazard Identification, Identify Who Might Be Harmed and How, Evaluate Risks and Decide on Precautions, Record Findings and Implement, Review and Update',
          captionAr:
            'المنهجية النظامية المتكاملة لإدارة المخاطر المهنية: تحديد المخاطر -> تحديد المتضررين وكيفية الضرر -> تقييم المخاطر وأولويات الوقاية -> التسجيل والتنفيذ -> المراجعة والتحديث الدوري.',
          captionEn:
            'Structured HSE risk assessment lifecycle: Identify hazards -> Identify who may be harmed and how -> Evaluate risks & precautions -> Record & implement -> Review and update periodically.',
        },
      ],
      toolGuides: [
        {
          id: 'hf-jack-santos',
          categoryAr: '1 · النمذجة البشرية الرقمية والمحاكاة الحركية',
          categoryEn: '1 · Digital Human Modeling (DHM)',
          toolNameAr: 'Siemens Tecnomatix Jack وSantos Human',
          toolNameEn: 'Siemens Tecnomatix Jack & Santos Human',
          practicalUseAr:
            'إدراج مجسمات بشرية افتراضية بنسب قياسات بشرية محددة (5th، 50th، 95th percentile) داخل محطة عمل أو مركبة لحساب زوايا المفاصل، نطاقات الوصول (Reach Envelopes)، مخاريط الرؤية (Vision Cones)، معادلة NIOSH، وضغوط أسفل الظهر (L4/L5).',
          practicalUseEn:
            'Inserting 5th, 50th, and 95th percentile digital humans inside virtual workstations to evaluate joint angles, Reach Envelopes, Vision Cones, NIOSH limits, and L4/L5 lumbar compression.',
          selfPracticeAr:
            'ابنِ محطة تجميع أو لوحة تحكم افتراضية، اختبر وصول مجسم صغير الأبعاد (5th percentile) إلى أبعد مفتاح أو أداة، ثم اختبر مجسماً كبير الأبعاد (95th percentile) للتحقق من وجود خلوص كافٍ للركبتين والقدمين والرأس دون انحناء قسري.',
          selfPracticeEn:
            'Build a virtual assembly station: test reach to the farthest control using a 5th-percentile female/male manikin, then verify knee, foot, and headroom clearances with a 95th-percentile manikin.',
          links: [
            { label: 'Siemens PLM Docs', url: 'https://plm.sw.siemens.com/' },
            { label: 'Santos Human', url: 'https://www.santoshumaninc.com/' },
          ],
        },
        {
          id: 'hf-anybody-opensim',
          categoryAr: '1 · النمذجة البشرية الرقمية والمحاكاة الحركية',
          categoryEn: '1 · Musculoskeletal Biomechanics',
          toolNameAr: 'AnyBody Modeling System وStanford OpenSim',
          toolNameEn: 'AnyBody Modeling System & Stanford OpenSim',
          practicalUseAr:
            'تحليل الميكانيكا الحيوية العضلية الهيكلية عبر نمذجة العظام والمفاصل والعضلات لحساب قوى رد الفعل المفصلية (Joint Reaction Forces) والجهد العضلي (Muscle Activity) أثناء الرفع والدفع وتشغيل المعدات.',
          practicalUseEn:
            'Musculoskeletal biomechanical modeling of bones, joints, and muscles to compute Joint Reaction Forces and muscle activation envelopes during lifting, pushing, and tool operation.',
          selfPracticeAr:
            'تدرّب على قراءة نماذج حركة أساسية (رفع وزن من ارتفاع منخفض أو الوقوف بزاوية جذع مختلفة)، وراقب انخفاض الجهد العضلي والضغط على العمود الفقري عند تقريب الحمولة من الجسم أو تعديل الانحناء.',
          selfPracticeEn:
            'Analyze baseline lifting motion models at varying trunk flexion angles and observe spinal compression and muscle effort drops when bringing the load closer to the torso.',
          links: [
            { label: 'AnyBody Tutorials', url: 'https://www.anybodytech.com/' },
            { label: 'OpenSim Docs', url: 'https://opensim.stanford.edu/' },
          ],
        },
        {
          id: 'hf-rula-reba-niosh',
          categoryAr: '2 · تقييم الأوضاع والرفع والقياسات البشرية',
          categoryEn: '2 · RULA, REBA, NIOSH & Anthropometry',
          toolNameAr: 'Excel، AutoCAD / SolidWorks، ومعايير RULA وREBA وNIOSH',
          toolNameEn: 'Excel, AutoCAD / SolidWorks, RULA, REBA & NIOSH Lifting',
          practicalUseAr:
            'حساب الحد الموصى به لوزن الرفع RWL ومؤشر الرفع LI = Load / RWL بناءً على المسافة الأفقية H والارتفاع V والانتقال D والانحراف A والتكرار F والقبضة C، وتصميم محطات العمل في AutoCAD/SolidWorks بمبادئ Design for Extreme / Adjustability.',
          practicalUseEn:
            'Computing NIOSH Recommended Weight Limit (RWL) and Lifting Index (LI = Load / RWL) from H, V, D, A, F, C multipliers, scoring RULA/REBA postures, and sizing CAD benches using anthropometric percentiles.',
          selfPracticeAr:
            'صمّم حاسبة Excel لمعادلة NIOSH وجداول RULA/REBA وطبّقها على مناولة صندوق؛ جرّب تقليل المسافة الأفقية H (تقريب الصندوق من الجسم) وراقب ارتفاع RWL وهبوط LI إلى أقل من 1.0.',
          selfPracticeEn:
            'Build an Excel NIOSH & RULA/REBA workbook for a box-handling task; reduce horizontal distance H by pulling the load closer and watch RWL rise and LI drop below 1.0.',
          links: [
            {
              label: 'NIOSH Lifting Guide',
              url: 'https://www.cdc.gov/niosh/topics/ergonomics/',
            },
            { label: 'OSHA Ergonomics', url: 'https://www.osha.gov/ergonomics' },
          ],
        },
        {
          id: 'hf-cognitive-hmi',
          categoryAr: '3 · العوامل البشرية المعرفية وواجهات التشغيل',
          categoryEn: '3 · Cognitive Ergonomics, HMI & Usability',
          toolNameAr: 'Figma، Microsoft Visio، وأدوات تتبع الانتباه (Tobii Pro)',
          toolNameEn: 'Figma, Microsoft Visio & Eye-Tracking / Usability Tools',
          practicalUseAr:
            'تصميم واجهات التشغيل (HMI / SCADA / Control Panels) وفق نظرية العبء المعرفي (Cognitive Load)، إبراز الإنذارات الحرجة دون إرهاق بصري (Alarm Fatigue)، وتوحيد الترميز اللوني، وقياس زمن الاستجابة ودقة القراءة.',
          practicalUseEn:
            'Designing HMI/SCADA dashboards with strict Cognitive Load hierarchy, prioritized alarm banners preventing Alarm Fatigue, consistent color coding, and eye-tracking reaction-time testing.',
          selfPracticeAr:
            'صمّم واجهة تحكم أولية ثم نسخة محسّنة تراعي التسلسل البصري وتجميع المتغيرات المرتبطة، واطلب من زملائك تنفيذ مهمة استجابة سريعة لقياس الفرق في زمن القراءة ونسبة الخطأ.',
          selfPracticeEn:
            'Prototype a raw vs. ergonomically grouped control panel in Figma and run a timed peer reading/response trial to measure latency and error-rate reductions.',
          links: [
            { label: 'Figma Help Center', url: 'https://help.figma.com/' },
            {
              label: 'NN/g Cognitive Load',
              url: 'https://www.nngroup.com/articles/',
            },
          ],
        },
        {
          id: 'hf-hse-risk-jsa',
          categoryAr: '4 · السلامة والصحة المهنية وإدارة المخاطر',
          categoryEn: '4 · HSE, OHS & Risk Assessment',
          toolNameAr: 'Microsoft Excel، Power BI، وأنظمة EHS (JSA & Hierarchy of Controls)',
          toolNameEn: 'Microsoft Excel, Power BI & EHS Platforms',
          practicalUseAr:
            'بناء مصفوفات تقييم المخاطر (الاحتمالية × الشدة)، تحليل سلامة المهام (JSA/JHA)، تتبع الحوادث والوقائع الوشيكة (Near Misses)، وتطبيق تسلسل الضوابط (الاستبعاد ← الاستبدال ← الضوابط الهندسية ← الإدارية ← PPE).',
          practicalUseEn:
            'Building Likelihood × Severity Risk Matrices, Job Safety Analysis (JSA/JHA), Near-Miss & TRIR dashboards, and applying the Hierarchy of Controls (Elimination → Substitution → Engineering → Administrative → PPE).',
          selfPracticeAr:
            'اختر نشاطاً عملياً (صيانة معدة أو مناولة مواد)، اكتب خطواته في نموذج JSA، حدّد مخاطر كل خطوة، واقترح ضوابط مرتبة وفق Hierarchy of Controls مع توضيح سبب عدم الاكتفاء بـ PPE وحده.',
          selfPracticeEn:
            'Draft a step-by-step JSA for an equipment maintenance or material-handling task, assign ranked Hierarchy of Controls safeguards, and justify why PPE alone is insufficient.',
          links: [
            { label: 'OSHA Safety Topics', url: 'https://www.osha.gov/topics' },
            {
              label: 'HSE UK Risk Guidance',
              url: 'https://www.hse.gov.uk/simple-health-safety/risk/',
            },
          ],
        },
      ],
      courseTracks: [
        {
          id: 'hf-bcpe-hfes',
          titleAr: 'شهادات ومسارات العوامل البشرية والأرغونوميكس (BCPE - CPE / AEP وHFES)',
          titleEn: 'Human Factors & Ergonomics Credentials (BCPE CPE / AEP & HFES)',
          platform: 'BCPE · HFES',
          functionAr:
            'ترسيخ المعايير المهنية لتصميم النظم، المنتجات، والمهام الملائمة لقدرات وحدود الإنسان الفيزيائية والمعرفية.',
          functionEn:
            'Establishes professional engineering standards for designing workstations, products, and HMIs tailored to human physical and cognitive limits.',
          importanceAr:
            'تميّز المتخصص في العوامل البشرية عبر الربط العلمي بين القياسات البشرية، الميكانيكا الحيوية، الإدراك، وتصميم النظم.',
          importanceEn:
            'Distinguishes certified human factors practitioners by uniting anthropometry, biomechanics, cognitive psychology, and systems design.',
          skillsAr:
            'تقييم المخاطر العضلية الهيكلية (REBA/RULA/NIOSH)، تصميم محطات العمل والواجهات المعرفية، وتقليل الأخطاء البشرية.',
          skillsEn:
            'MSD biomechanical risk auditing, ergonomic workstation & HMI design, and human-error mitigation.',
          links: [
            { label: 'BCPE', url: 'https://bcpe.org/' },
            { label: 'HFES', url: 'https://www.hfes.org/' },
          ],
        },
        {
          id: 'hf-hse-ohs-courses',
          titleAr: 'شهادات ودورات السلامة المهنية والعوامل البشرية (CSP · NEBOSH · OSHA · Coursera/edX)',
          titleEn: 'OHS / HSE & Human Factors Courses (CSP, NEBOSH, OSHA, Coursera & edX)',
          platform: 'OSHA · BCSP · Coursera · edX',
          functionAr:
            'بناء منظومة متكاملة للوقاية من المخاطر المهنية وتقييم بيئة العمل وتطبيق الضوابط الوقائية والهندسية.',
          functionEn:
            'Builds comprehensive workplace hazard prevention systems, environmental monitoring, and Hierarchy of Controls compliance.',
          importanceAr:
            'مطلوبة بشدة في المصانع، الإنشاءات، الطاقة، والمنشآت التي تلتزم بمعايير السلامة ISO 45001 وOSHA.',
          importanceEn:
            'High-demand credentials across manufacturing, construction, energy, and healthcare facilities governed by ISO 45001 and OSHA.',
          skillsAr:
            'إعداد JSA وتقييم المخاطر، تحليل الحوادث والوقائع الوشيكة، وتطبيق الضوابط الهندسية والإدارية ومعدات الحماية.',
          skillsEn:
            'Preparing JSAs and risk matrices, investigating incidents/near-misses, and engineering workplace safeguards.',
          links: [
            { label: 'OSHA Education', url: 'https://www.osha.gov/training' },
            { label: 'Coursera', url: 'https://www.coursera.org/' },
            { label: 'edX', url: 'https://www.edx.org/' },
          ],
        },
      ],
    },
    subFields: [
      {
        code: '5.1',
        titleAr: 'الأرغونوميكس الفيزيائي والمعرفي والنمذجة البشرية (DHM, Biomechanics & HMI)',
        titleEn: 'Physical & Cognitive Ergonomics, DHM & HMI Usability',
        scientificAr: [
          'القياسات البشرية (5th/50th/95th Percentile) ومبادئ التصميم للأطراف أو التعديل',
          'الميكانيكا الحيوية العضلية الهيكلية وضغط L4/L5 وقوى المفاصل',
          'تقييمات REBA (المجموعتان A/B وجدول C) وRULA ومعادلة NIOSH (RWL وLI)',
          'تصميم واجهات التشغيل (HMI / SCADA) ونظرية العبء المعرفي وتقليل Alarm Fatigue',
          'اختبارات قابلية الاستخدام وتتبع الانتباه البصري وزمن الاستجابة',
        ],
        scientificEn: [
          'Anthropometry (5th/50th/95th Percentiles) & Design for Extreme/Adjustability',
          'Musculoskeletal Biomechanics, L4/L5 Spinal Load & Joint Reaction Forces',
          'REBA (Groups A/B & Table C), RULA & NIOSH Revised Lifting Equation (RWL / LI)',
          'Cognitive Ergonomics, HMI / SCADA Interfaces & Alarm Fatigue Reduction',
          'Usability Testing, Eye-Tracking & Operator Reaction-Time Analysis',
        ],
        softwareAr: [
          'Siemens Tecnomatix Jack & Santos Human',
          'AnyBody Modeling System & Stanford OpenSim',
          'AutoCAD & SolidWorks',
          'Figma & Microsoft Visio',
          'Tobii Pro (Eye-Tracking)',
        ],
        softwareEn: [
          'Siemens Tecnomatix Jack & Santos Human',
          'AnyBody Modeling System & Stanford OpenSim',
          'AutoCAD & SolidWorks',
          'Figma & Microsoft Visio',
          'Tobii Pro (Eye-Tracking)',
        ],
        excelModelsAr: [
          'حاسبة معادلة NIOSH (RWL وLifting Index < 1.0)',
          'نموذج تقييم REBA وRULA التفاعلي',
          'قائمة فحص محطة العمل والقياسات البشرية',
        ],
        excelModelsEn: [
          'NIOSH Lifting Equation Calculator (RWL & LI < 1.0)',
          'Interactive REBA / RULA Posture Scoring Sheet',
          'Anthropometric Workstation Ergonomics Checklist',
        ],
      },
      {
        code: '5.2',
        titleAr: 'السلامة والصحة المهنية وإدارة المخاطر (HSE, JSA & Hierarchy of Controls)',
        titleEn: 'Occupational Health, Safety & Risk Management (HSE / JSA)',
        scientificAr: [
          'منهجية تقييم المخاطر الخمس ومصفوفات الاحتمالية × الشدة',
          'تحليل سلامة المهام (JSA / JHA) وHAZOP والتحقيق في الوقائع الوشيكة (Near Misses)',
          'تسلسل الضوابط (الاستبعاد ← الاستبدال ← الهندسية ← الإدارية ← PPE)',
          'تقييم الإضاءة والضوضاء والحرارة والتهوية ومؤشرات TRIR',
          'معايير ISO 45001 وOSHA والتفتيش والتدريب الوقائي',
        ],
        scientificEn: [
          '5-Step Workplace Risk Assessment & Likelihood × Severity Matrices',
          'Job Safety Analysis (JSA / JHA), HAZOP & Near-Miss Investigation',
          'Hierarchy of Controls (Elimination → Substitution → Engineering → Admin → PPE)',
          'Physical Environment Audits (Lighting, Noise, Thermal, Ventilation) & TRIR',
          'ISO 45001, OSHA Compliance & Safety Inspections',
        ],
        softwareAr: ['Microsoft Excel', 'Microsoft Power BI', 'Intelex', 'SafetyCulture', 'Python'],
        softwareEn: ['Microsoft Excel', 'Microsoft Power BI', 'Intelex', 'SafetyCulture', 'Python'],
        excelModelsAr: [
          'نموذج JSA ومصفوفة تقييم المخاطر وفق Hierarchy of Controls',
          'سجل الحوادث والوقائع الوشيكة والإجراءات التصحيحية (CAPA)',
          'حاسبة معدلات الإصابة (TRIR) ولوحة Power BI للسلامة',
        ],
        excelModelsEn: [
          'JSA & Hierarchy of Controls Risk Matrix',
          'Incident, Near-Miss & CAPA Register',
          'TRIR Injury Rate Calculator & HSE Power BI Tracker',
        ],
      },
    ],
  },
  {
    id: 'engineering-management-economics',
    number: '06',
    titleAr: 'المحور السادس: الهندسة الإدارية والاقتصاد الهندسي',
    titleEn: 'Axis 6: Engineering Management & Engineering Economics',
    functionAr:
      'الربط بين القرارات والأنظمة الهندسية والتقنية وبين الجدوى المالية، وإدارة المشاريع، والتخطيط الاستراتيجي للمؤسسات والمرافق.',
    functionEn:
      'Bridging technical engineering systems and decisions with financial feasibility, project management, and strategic organizational and facility planning.',
    objectivesAr:
      'ضمان أن تكون المشاريع والحلول الهندسية مجدية اقتصادياً وقابلة للتنفيذ ضمن الميزانية والوقت المحددين، وتحقيق أعلى عائد مستدام على الاستثمار مع إدارة المخاطر المالية والتشغيلية بكفاءة.',
    objectivesEn:
      'Ensuring engineering projects and solutions are economically viable and executable within budget and schedule constraints while maximizing sustainable ROI and managing financial and operational risks effectively.',
    importanceAr:
      'حتى أفضل تصميم أو نظام هندسي قد يفشل تجارياً أو تشغيلياً إذا لم تُحسب تكلفته أو فترة استرداده أو جدواه الاقتصادية بدقة. كما يمنح هذا التخصص المهندس الصناعي القدرة على مخاطبة الإدارة العليا والمستثمرين بلغة الأرقام والعوائد والمخاطر إلى جانب لغة الأداء الهندسي.',
    importanceEn:
      'Even the most technically sound engineering design can fail commercially or operationally without accurate cost, payback, and feasibility evaluation; this discipline enables industrial engineers to communicate with executive leadership and investors in ROI, risk, and financial performance alongside engineering metrics.',
    profile: {
      importancePointsAr: [
        'تلافي الفشل التجاري أو التشغيلي للحلول الهندسية عبر الحساب الدقيق للتكاليف وفترة الاسترداد والجدوى الاقتصادية قبل التنفيذ.',
        'تمكين المهندس الصناعي من مخاطبة الإدارة العليا والمستثمرين بلغة الأرقام والعوائد والمخاطر جنباً إلى جنب مع لغة الأداء الهندسي.',
        'ضبط الميزانيات الرأسمالية والتشغيلية (CAPEX & OPEX) وتقليل انحرافات الوقت والتكلفة عبر الرقابة المستمرة على المشاريع.',
      ],
      importancePointsEn: [
        'Prevents commercial or operational failure of technical projects through rigorous cost, payback, and economic feasibility analysis prior to execution.',
        'Equips industrial engineers to align with C-suite executives and investors using financial ROI and risk metrics alongside technical KPIs.',
        'Governs capital and operating budgets (CAPEX & OPEX) while minimizing schedule and cost variances across the project lifecycle.',
      ],
      dailyTasksAr: [
        'الاقتصاد الهندسي ودراسات الجدوى: مقارنة البدائل الهندسية والمعدات، وحساب مؤشرات الجدوى مثل القيمة الحالية الصافية (NPV)، معدل العائد الداخلي (IRR)، فترة الاسترداد (Payback Period)، وتحليل التكلفة والعائد (Cost-Benefit Analysis).',
        'إدارة المشاريع الهندسية: إعداد الجداول الزمنية وحساب المسار الحرج (CPM) وتقنيات التقدير (PERT)، وتوزيع الموارد، ومتابعة انحرافات الوقت والتكلفة عبر القيمة المكتسبة (Earned Value Management - EVM).',
        'تحليل التكاليف والموازنات: تقدير التكاليف الرأسمالية والتشغيلية (CAPEX & OPEX)، حساب تكلفة الوحدة ونقطة التعادل (Break-Even Analysis)، وإعداد الموازنات التقديرية.',
        'تقييم المخاطر واتخاذ القرار: تحليل سيناريوهات التغير في الأسعار أو الطلب أو العمر التشغيلي (تحليل الحساسية)، ودعم قرارات الشراء أو التأجير أو التوسع.',
      ],
      dailyTasksEn: [
        'Engineering Economics & Feasibility Studies: Comparing engineering and equipment alternatives via NPV, IRR, Payback Period, and Cost-Benefit Analysis.',
        'Engineering Project Management: Building schedules using Critical Path Method (CPM) and PERT, allocating resources, and tracking cost/schedule variances via Earned Value Management (EVM).',
        'Cost Analysis & Budgeting: Estimating CAPEX and OPEX, computing unit costs and Break-Even points, and preparing capital/operating budgets.',
        'Risk Assessment & Investment Decisions: Running sensitivity and scenario analyses on pricing, demand, and asset lifespan to guide buy vs. lease and expansion decisions.',
      ],
      workEnvironmentAr: [
        'يغلب عليها العمل المكتبي والتحليلي والتنسيقي (إعداد النماذج المالية والجداول الزمنية، مراجعة العروض، وعقد اجتماعات التنسيق والمتابعة).',
        'زيارات ميدانية عند الحاجة للاطلاع على سير المشاريع أو التحقق من معطيات التنفيذ والتكلفة على أرض الواقع.',
        'تعاون مستمر مع مديري المشاريع، فرق الهندسة والتشغيل، الإدارات المالية والمحاسبية، وفرق المشتريات.',
      ],
      workEnvironmentEn: [
        'Primarily office-based analytical and coordination work—developing financial models, project schedules, bid reviews, and governance meetings.',
        'Periodic site visits when required to verify physical project progress, implementation assumptions, and field cost drivers.',
        'Continuous collaboration with project managers, engineering and operations teams, finance/accounting, and procurement departments.',
      ],
      softwareGroups: [
        {
          groupAr: '1 · جدولة المشاريع والمسار الحرج وإدارة القيمة المكتسبة (CPM/PERT & EVM)',
          groupEn: '1 · Project Scheduling, CPM/PERT, EVM & Agile Boards',
          detailsAr:
            'Microsoft Project وOracle Primavera P6 لبناء هيكل WBS والعلاقات المنطقية (FS/SS/FF/SF)، حساب المسار الحرج والسماحية (Total/Free Float)، تسوية الموارد، خط الأساس (Baseline) ومؤشرات EVM (CPI, SPI, EAC)، مع Jira وTrello وAsana لإدارة المهام المرنة (Kanban/Velocity).',
          detailsEn:
            'Microsoft Project and Oracle Primavera P6 for WBS, logic links (FS/SS/FF/SF), Critical Path & Float, resource leveling, baselines, and EVM (CPI, SPI, EAC), alongside Jira, Trello, and Asana for Agile/Kanban cycle-time tracking.',
          links: [
            {
              label: 'MS Project Help',
              url: 'https://support.microsoft.com/en-us/project',
            },
            {
              label: 'Primavera P6 Docs',
              url: 'https://docs.oracle.com/cd/E80480_01/English/index.htm',
            },
            {
              label: 'Atlassian Jira Guides',
              url: 'https://www.atlassian.com/software/jira/guides',
            },
            { label: 'Trello Guides', url: 'https://trello.com/guide' },
          ],
        },
        {
          groupAr: '2 · النمذجة المالية والجدوى الاقتصادية وتحليل الحساسية (Excel Economy)',
          groupEn: '2 · Engineering Economy, NPV/IRR/EUAC & Sensitivity Modeling',
          detailsAr:
            'Microsoft Excel لبناء جداول التدفقات النقدية، دوال القيمة الزمنية للنقود (PV, FV, PMT, RATE, NPER)، حساب NPV وIRR وMIRR وB/C Ratio وفترة الاسترداد المخصومة، نقطة التعادل، EUAC/EUAW لأعمار المعدات المختلفة، وData Tables وGoal Seek وScenario Manager.',
          detailsEn:
            'Microsoft Excel for cash-flow schedules, TVM functions (PV, FV, PMT, RATE, NPER), NPV, IRR, MIRR, B/C Ratio, Discounted Payback, Break-Even, EUAC/EUAW for unequal asset lives, and Data Tables / Goal Seek / Scenario Manager.',
          links: [
            {
              label: 'Excel Financial Functions',
              url: 'https://support.microsoft.com/en-us/excel',
            },
          ],
        },
        {
          groupAr: '3 · متابعة الموارد والميزانيات والمشتريات والوثائق (ERP & Collaboration)',
          groupEn: '3 · ERP Cost Control, CAPEX/OPEX & Project Governance',
          detailsAr:
            'SAP ERP (WBS & SAP CO) وOracle NetSuite لربط مراكز التكلفة بأوامر الشراء والالتزامات والانحرافات (Budget vs. Actual) وتحليل CAPEX مقابل OPEX والإهلاك (Straight-Line / MACRS)، مع Microsoft SharePoint وNotion لسجل المخاطر والقرارات وطلبات التغيير.',
          detailsEn:
            'SAP ERP (CO / WBS) and Oracle NetSuite linking cost centers, POs, commitments, Budget vs. Actual, and CAPEX/OPEX depreciation (Straight-Line / MACRS), paired with SharePoint and Notion for Risk Registers, Decision Logs, and Change Requests.',
          links: [
            { label: 'SAP Learning', url: 'https://learning.sap.com/' },
            { label: 'Oracle NetSuite', url: 'https://www.netsuite.com/' },
            {
              label: 'SharePoint Help',
              url: 'https://support.microsoft.com/en-us/sharepoint',
            },
            { label: 'Notion Help', url: 'https://www.notion.so/help' },
          ],
        },
        {
          groupAr: '4 · لوحات المؤشرات والتقارير التنفيذية (BI & Executive Dashboards)',
          groupEn: '4 · Business Intelligence & Executive KPI Dashboards',
          detailsAr:
            'Microsoft Power BI وTableau لدمج بيانات التكاليف والجداول الزمنية والمشتريات وبناء مقاييس DAX / Calculated Fields لعرض CPI وSPI واستهلاك الميزانية والانحراف الزمني بتدرج بصري واضح.',
          detailsEn:
            'Microsoft Power BI and Tableau integrating schedules, costs, and procurement via DAX and Calculated Fields into executive dashboards highlighting CPI, SPI, budget burn, and schedule variance.',
          links: [
            {
              label: 'Power BI Learning',
              url: 'https://learn.microsoft.com/en-us/power-bi/',
            },
            {
              label: 'Tableau Resources',
              url: 'https://www.tableau.com/learn',
            },
          ],
        },
      ],
      certificationsAr: [
        'شهادات إدارة المشاريع والإدارة الهندسية: PMP وCAPM من معهد إدارة المشاريع (PMI)، وPEM من الجمعية الأمريكية للإدارة الهندسية (ASEM).',
        'دورات الاقتصاد الهندسي والنمذجة المالية وتحليل المشاريع (NPV/IRR/EUAC وEVM وLCC) عبر MIT OpenCourseWare وedX وCoursera.',
      ],
      certificationsEn: [
        'Project & Engineering Management Credentials: PMP & CAPM (PMI) and Professional Engineering Manager PEM (ASEM).',
        'Engineering Economy, Financial Modeling (NPV/IRR/EUAC), EVM & Life-Cycle Costing courses via MIT OpenCourseWare, edX, and Coursera.',
      ],
      certificationLinks: [
        { label: 'PMI (PMP / CAPM)', url: 'https://www.pmi.org/' },
        { label: 'ASEM (PEM)', url: 'https://www.asem.org/' },
        { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
        { label: 'edX', url: 'https://www.edx.org/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/cpm-critical-path-diagram.svg',
          titleAr: 'مخطط المسار الحرج (CPM) وحساب السماحية ومؤشرات القيمة المكتسبة (EVM)',
          titleEn: 'Critical Path Method (CPM) Network, Float & EVM Performance Indices',
          altAr:
            'مخطط شبكي للمسار الحرج يوضح المسار الأحمر الحرج Task A (4 أيام) ثم Task C (6 أيام) ثم Task E (يومين) بزمن كلي 12 يوماً وسماحية صفر مقابل المسار غير الحرج B ثم D بسماحية 3 أيام',
          altEn:
            'CPM project network showing Critical Path A (4d) -> C (6d) -> E (2d) = 12 days with 0 float versus non-critical path B (3d) -> D (4d) with +3 days total float, plus EVM CPI/SPI/EAC formulas',
          captionAr:
            'يحدّد المسار الحرج (الأحمر: A ← C ← E = 12 يوماً) أطول سلسلة مترابطة من المهام بسماحية صفرية؛ حيث يؤخر أي تأخير فيه كامل المشروع، بينما تمتلك المهام غير الحرجة (B وD) هامشاً زمنياً (Total Float = 3 أيام).',
          captionEn:
            'Identifies the Critical Path (red: A → C → E = 12 days, Total Float = 0) where any delay shifts project completion, whereas non-critical tasks (B, D) carry +3 days of Total Float.',
        },
      ],
      toolGuides: [
        {
          id: 'em-msproject-p6',
          categoryAr: '1 · جدولة المشاريع والمسار الحرج وإدارة القيمة المكتسبة',
          categoryEn: '1 · Scheduling, CPM/PERT & EVM',
          toolNameAr: 'Microsoft Project وOracle Primavera P6',
          toolNameEn: 'Microsoft Project & Oracle Primavera P6',
          practicalUseAr:
            'بناء WBS، تحديد العلاقات المنطقية (FS/SS/FF/SF مع Lead/Lag)، حساب ES/EF/LS/LF وTotal/Free Float، تسوية التحميل الزائد للموارد (Resource Leveling)، حفظ خط الأساس (Baseline)، وتتبع PV وEV وAC ومؤشرات CPI = EV/AC وSPI = EV/PV وEAC.',
          practicalUseEn:
            'Building WBS, activity dependencies (FS/SS/FF/SF with Lead/Lag), ES/EF/LS/LF and Float, Resource Leveling, Baselines, and EVM metrics (PV, EV, AC, CPI, SPI, EAC).',
          selfPracticeAr:
            'ابنِ جدولاً لمشروع هندسي من 15–20 نشاطاً، احفظ Baseline، ثم أدخل حالة منتصف المشروع (نشاط متأخر وتجاوز ميزانية) واحسب يدوياً وعبر البرنامج قيم CPI وSPI وEAC لتشخيص كفاءة التكلفة مقابل سرعة الإنجاز.',
          selfPracticeEn:
            'Schedule a 15–20 activity engineering project, save a Baseline, inject mid-project delays/overruns, and compute CPI, SPI, and EAC manually and in-tool to separate cost vs. schedule variances.',
          links: [
            {
              label: 'MS Project Learning',
              url: 'https://support.microsoft.com/en-us/project',
            },
            {
              label: 'Primavera P6 Docs',
              url: 'https://docs.oracle.com/cd/E80480_01/English/index.htm',
            },
          ],
        },
        {
          id: 'em-jira-trello',
          categoryAr: '1 · جدولة المشاريع والمسار الحرج وإدارة القيمة المكتسبة',
          categoryEn: '1 · Agile & Workflow Execution',
          toolNameAr: 'Jira، Trello، وAsana',
          toolNameEn: 'Jira, Trello & Asana',
          practicalUseAr:
            'إدارة المهام التكرارية والمرنة (Agile / Scrum / Kanban)، ربط المهام بالتبعيات والوثائق، ومراقبة سرعة الإنجاز (Velocity) وزمن الدورة (Cycle Time / Lead Time) عبر الفرق الهندسية.',
          practicalUseEn:
            'Managing Agile/Scrum/Kanban sprints, linking dependencies, and tracking Velocity, Cycle Time, and Lead Time across multi-disciplinary engineering teams.',
          selfPracticeAr:
            'قسّم مشروعاً هندسياً إلى مهام بمخرجات ومعايير قبول واضحة، أنشئ لوحة (Backlog ← In Progress ← Review ← Done)، وراقب نقاط الاختناق عند تراكم المهام في المراجعة.',
          selfPracticeEn:
            'Break an engineering deliverable into a Backlog → In Progress → Review → Done Kanban board and detect WIP bottlenecks stacking in Review.',
          links: [
            {
              label: 'Atlassian Jira Guides',
              url: 'https://www.atlassian.com/software/jira/guides',
            },
            { label: 'Trello Guides', url: 'https://trello.com/guide' },
          ],
        },
        {
          id: 'em-excel-economy',
          categoryAr: '2 · النمذجة المالية والجدوى الاقتصادية وتحليل التكاليف',
          categoryEn: '2 · Engineering Economy & Sensitivity',
          toolNameAr: 'Microsoft Excel (نماذج الاقتصاد الهندسي وNPV/IRR/EUAC)',
          toolNameEn: 'Microsoft Excel (NPV, IRR, MIRR, EUAC & Goal Seek)',
          practicalUseAr:
            'بناء جداول التدفقات النقدية، تطبيق دوال TVM (PV, FV, PMT, RATE, NPER)، حساب NPV وIRR وMIRR وB/C وفترة الاسترداد المخصومة، نقطة التعادل، مقارنة الأعمار المختلفة بـ EUAC/EUAW، وتحليل الحساسية بـ Data Tables وGoal Seek.',
          practicalUseEn:
            'Cash-flow modeling, TVM functions (PV/FV/PMT/RATE/NPER), NPV/IRR/MIRR/B-C, Discounted Payback, Break-Even, EUAC/EUAW for unequal asset lives, and sensitivity via Data Tables & Goal Seek.',
          selfPracticeAr:
            'قارن بديلين هندسيين (CAPEX أعلى وOPEX أقل مقابل العكس)، احسب NPV وIRR وEUAC، استخدم Goal Seek لإيجاد أقصى استثمار يجعل NPV = 0، واختبر حساسية القرار لتغير معدل الخصم أو التضخم.',
          selfPracticeEn:
            'Compare high-CAPEX/low-OPEX vs. low-CAPEX/high-OPEX equipment via NPV, IRR, and EUAC; run Goal Seek for NPV = 0 break-even CAPEX and stress-test discount rate sensitivity.',
          links: [
            {
              label: 'Excel Functions Reference',
              url: 'https://support.microsoft.com/en-us/excel',
            },
          ],
        },
        {
          id: 'em-erp-sap-netsuite',
          categoryAr: '3 · متابعة الموارد والميزانيات والمشتريات والوثائق',
          categoryEn: '3 · ERP Cost Control & CAPEX/OPEX',
          toolNameAr: 'SAP ERP (SAP CO / WBS) وOracle NetSuite',
          toolNameEn: 'SAP ERP (CO / WBS) & Oracle NetSuite',
          practicalUseAr:
            'ربط الميزانيات ومراكز التكلفة بأوامر الشراء (POs) والفواتير والمصروفات الفعلية، ومراقبة الالتزامات المالية (Commitments) والانحرافات عن الموازنة (Budget vs. Actual).',
          practicalUseEn:
            'Connecting Cost Centers and WBS elements to POs, invoices, financial Commitments, and Budget vs. Actual variance controls across projects.',
          selfPracticeAr:
            'تتبّع الفرق المحاسبي والهندسي بين CAPEX (المُرسمل والمُستهلك وفق Straight-Line أو MACRS) وبين OPEX التشغيلي، واحسب أثر الإهلاك والضرائب على صافي التدفق النقدي.',
          selfPracticeEn:
            'Model the after-tax cash-flow impact of capitalized CAPEX depreciated via Straight-Line or MACRS versus recurring OPEX.',
          links: [
            { label: 'SAP Learning', url: 'https://learning.sap.com/' },
            { label: 'Oracle NetSuite', url: 'https://www.netsuite.com/' },
          ],
        },
        {
          id: 'em-sharepoint-notion',
          categoryAr: '3 · متابعة الموارد والميزانيات والمشتريات والوثائق',
          categoryEn: '3 · Project Documentation & Governance',
          toolNameAr: 'Microsoft SharePoint وNotion',
          toolNameEn: 'Microsoft SharePoint & Notion',
          practicalUseAr:
            'تنظيم وثائق المشاريع، محاضر الاجتماعات، سجل المخاطر (Risk Register)، سجل القرارات (Decision Log)، طلبات التغيير (Change Requests)، وضبط نسخ الرسومات والمواصفات المعتمدة.',
          practicalUseEn:
            'Governing controlled drawings, Risk Registers, Decision Logs, Change Requests, meeting minutes, and deliverable version control.',
          selfPracticeAr:
            'أنشئ مساحة عمل لمشروع تخرج أو مشروع هندسي تضم سجل مخاطر، جدول مهام، سجل قرارات، وقائمة تسليمات مع تواريخ ومالك لكل عنصر.',
          selfPracticeEn:
            'Build a structured project workspace linking a Risk Register, Decision Log, and Deliverable Tracker with owners and target dates.',
          links: [
            {
              label: 'SharePoint Help',
              url: 'https://support.microsoft.com/en-us/sharepoint',
            },
            { label: 'Notion Help Center', url: 'https://www.notion.so/help' },
          ],
        },
        {
          id: 'em-powerbi-tableau',
          categoryAr: '4 · لوحات المؤشرات والتقارير التنفيذية',
          categoryEn: '4 · BI & Executive Dashboards',
          toolNameAr: 'Microsoft Power BI وTableau',
          toolNameEn: 'Microsoft Power BI & Tableau',
          practicalUseAr:
            'دمج بيانات التكاليف والجداول والمشتريات وبناء مقاييس DAX أو Calculated Fields وتصميم لوحات تنفيذية تعرض الانحرافات الجوهرية وتدعم التصفية التفاعلية حسب المشروع أو المرحلة.',
          practicalUseEn:
            'Consolidating budget, schedule, and PO tables with DAX / Calculated Fields into interactive executive dashboards highlighting critical cost and schedule variances.',
          selfPracticeAr:
            'خذ جدولاً يضم خطة ومصروفات وإنجاز عدة مشاريع على مدى أشهر، وابنِ لوحة تعرض CPI وSPI ونسبة استهلاك الميزانية والانحراف الزمني بتدرج بصري واضح دون ازدحام.',
          selfPracticeEn:
            'Connect multi-month baseline, actual cost, and earned progress tables to build a clean executive dashboard displaying CPI, SPI, budget burn %, and schedule variance.',
          links: [
            {
              label: 'Power BI Learning',
              url: 'https://learn.microsoft.com/en-us/power-bi/',
            },
            { label: 'Tableau Learning', url: 'https://www.tableau.com/learn' },
          ],
        },
      ],
      courseTracks: [
        {
          id: 'em-pmp-pem',
          titleAr: 'شهادات إدارة المشاريع والإدارة الهندسية (PMI - PMP / CAPM وASEM - PEM)',
          titleEn: 'Project & Engineering Management Credentials (PMI PMP/CAPM & ASEM PEM)',
          platform: 'PMI · ASEM',
          functionAr:
            'توحيد ممارسات إدارة النطاق، الجدول الزمني، التكلفة، الجودة، الموارد، المخاطر، أصحاب المصلحة، والقيادة الهندسية.',
          functionEn:
            'Standardizes governance of scope, schedule, cost, quality, risk, stakeholders, and technical leadership across engineering portfolios.',
          importanceAr:
            'تمنح المهندس إطاراً مؤسسياً معترفاً به لقيادة المشاريع والتحول من التنفيذ الفني الفردي إلى الإدارة والتنسيق الشامل.',
          importanceEn:
            'Provides a globally respected leadership credential bridging individual technical execution and end-to-end portfolio governance.',
          skillsAr:
            'تخطيط المشاريع وضبطها، إدارة التغييرات والمخاطر، قياس القيمة المكتسبة (EVM)، ومواءمة المشاريع مع الأهداف الاستراتيجية.',
          skillsEn:
            'Baseline scheduling and control, change/risk governance, Earned Value Management (EVM), and strategic alignment.',
          links: [
            { label: 'PMI (PMP / CAPM)', url: 'https://www.pmi.org/' },
            { label: 'ASEM (PEM)', url: 'https://www.asem.org/' },
          ],
        },
        {
          id: 'em-economy-courses',
          titleAr: 'دورات الاقتصاد الهندسي والنمذجة المالية وتحليل المشاريع (MIT OCW · edX · Coursera)',
          titleEn: 'Engineering Economy & Financial Modeling Courses (MIT OCW, edX & Coursera)',
          platform: 'MIT OCW · edX · Coursera',
          functionAr:
            'تعميق التطبيق العملي لتقييم الجدوى الاقتصادية، مقارنة البدائل الهندسية، وتحليل المخاطر المالية وتكاليف دورة الحياة (LCC).',
          functionEn:
            'Deepens applied skills in capital feasibility, equipment replacement comparison, financial risk, and Life-Cycle Costing (LCC).',
          importanceAr:
            'تحمي القرارات الاستثمارية والهندسية من التفاؤل المفرط أو إغفال القيمة الزمنية للنقود وتكاليف التشغيل والصيانة.',
          importanceEn:
            'Protects capital investments from optimistic bias or neglecting Time Value of Money and full Life-Cycle Costs.',
          skillsAr:
            'بناء نماذج التدفق النقدي، حساب NPV وIRR وEUAC، تحليل الحساسية ونقطة التعادل، وتقديم توصيات استثمارية واضحة.',
          skillsEn:
            'Cash-flow modeling, NPV/IRR/EUAC valuation, sensitivity & break-even analysis, and executive investment briefs.',
          links: [
            { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
            { label: 'edX', url: 'https://www.edx.org/' },
            { label: 'Coursera', url: 'https://www.coursera.org/' },
          ],
        },
      ],
    },
    subFields: [
      {
        code: '6.1',
        titleAr: 'الاقتصاد الهندسي والنمذجة المالية وضبط التكاليف (NPV/IRR/EUAC & ERP)',
        titleEn: 'Engineering Economics, Cash-Flow Modeling & Cost Control',
        scientificAr: [
          'القيمة الزمنية للنقود (PV, FV, PMT, RATE, NPER)',
          'صافي القيمة الحالية NPV وIRR وMIRR ونسبة المنفعة للتكلفة B/C',
          'التكلفة السنوية المكافئة EUAC/EUAW لمقارنة البدائل ذات الأعمار المختلفة',
          'تحليل نقطة التعادل، فترة الاسترداد المخصومة، وتحليل الحساسية (Goal Seek)',
          'الفرق بين CAPEX وOPEX والإهلاك (Straight-Line / MACRS) وضرائب التدفق النقدي',
        ],
        scientificEn: [
          'Time Value of Money (PV, FV, PMT, RATE, NPER)',
          'NPV, IRR, MIRR, B/C Ratio & Discounted Payback Period',
          'Equivalent Uniform Annual Cost/Worth (EUAC / EUAW) for Unequal Lives',
          'Break-Even Analysis, Data Tables, Goal Seek & Scenario Manager',
          'CAPEX vs. OPEX, Depreciation (Straight-Line / MACRS) & After-Tax Cash Flows',
        ],
        softwareAr: [
          'Microsoft Excel',
          'SAP ERP (SAP CO / WBS)',
          'Oracle NetSuite',
          'Power BI & Tableau (DAX)',
          '@Risk & Crystal Ball',
        ],
        softwareEn: [
          'Microsoft Excel',
          'SAP ERP (SAP CO / WBS)',
          'Oracle NetSuite',
          'Power BI & Tableau (DAX)',
          '@Risk & Crystal Ball',
        ],
        excelModelsAr: [
          'نموذج التدفقات النقدية وNPV / IRR / MIRR / EUAC',
          'تحليل نقطة التعادل والحساسية بـ Goal Seek وData Tables',
          'جدول مقارنة CAPEX/OPEX والإهلاك (Straight-Line / MACRS)',
          'لوحة متابعة الموازنة مقابل الفعلي (Budget vs. Actual) في Power BI',
        ],
        excelModelsEn: [
          'Cash-Flow, NPV / IRR / MIRR & EUAC Comparison Model',
          'Break-Even & Goal Seek / Data Table Sensitivity Workbook',
          'CAPEX / OPEX & Depreciation (Straight-Line / MACRS) Schedule',
          'Budget vs. Actual & DAX Executive KPI Tracker',
        ],
      },
      {
        code: '6.2',
        titleAr: 'إدارة المشاريع الهندسية والجدولة والقيمة المكتسبة (CPM/PERT, EVM & Agile)',
        titleEn: 'Engineering Project Management, CPM/PERT & EVM',
        scientificAr: [
          'هيكل تقسيم العمل (WBS) والعلاقات المنطقية (FS, SS, FF, SF وLead/Lag)',
          'المسار الحرج (CPM) وPERT وحساب ES/EF/LS/LF وTotal/Free Float',
          'تسوية الموارد (Resource Leveling) وحفظ خط الأساس (Baseline)',
          'إدارة القيمة المكتسبة (PV, EV, AC, CPI, SPI, EAC)',
          'حوكمة المشاريع: سجل المخاطر والقرارات وطلبات التغيير وKanban/Scrum',
        ],
        scientificEn: [
          'Work Breakdown Structure (WBS) & Logic Links (FS, SS, FF, SF + Lead/Lag)',
          'CPM / PERT Scheduling, ES/EF/LS/LF & Total/Free Float',
          'Resource Leveling & Baseline Schedule Governance',
          'Earned Value Management (PV, EV, AC, CPI = EV/AC, SPI = EV/PV, EAC)',
          'Risk Register, Decision Log, Change Control & Agile Kanban Velocity',
        ],
        softwareAr: [
          'Microsoft Project',
          'Oracle Primavera P6',
          'Jira, Trello & Asana',
          'Microsoft SharePoint & Notion',
          'Power BI & Tableau',
        ],
        softwareEn: [
          'Microsoft Project',
          'Oracle Primavera P6',
          'Jira, Trello & Asana',
          'Microsoft SharePoint & Notion',
          'Power BI & Tableau',
        ],
        excelModelsAr: [
          'حاسبة القيمة المكتسبة (EVM: CPI / SPI / EAC) ومخطط Gantt',
          'هيكل WBS وشبكة المسار الحرج CPM',
          'سجل المخاطر (Risk Register) وسجل القرارات وطلبات التغيير',
          'مصفوفة المسؤوليات RACI ولوحة متابعة الانحرافات',
        ],
        excelModelsEn: [
          'EVM Calculator (CPI / SPI / EAC) & Gantt Baseline',
          'WBS Template & CPM Float Matrix',
          'Risk Register, Decision Log & Change Request Log',
          'RACI Matrix & Executive Schedule Variance Dashboard',
        ],
      },
    ],
  },
  {
    id: 'systems-data-analytics',
    number: '07',
    titleAr: 'المحور السابع: هندسة النظم وتحليل البيانات الصناعية',
    titleEn: 'Axis 7: Systems Engineering & Industrial Data Analytics',
    functionAr:
      'تصميم وإدارة وتحسين الأنظمة المتكاملة والمعقدة التي تجمع بين المعدات، البرمجيات، البيانات، الطاقة، والعنصر البشري (مثل خطوط التصنيع الذكية، شبكات الطاقة، أنظمة النقل، أو الرعاية الصحية)، واستخراج الأنماط والتنبؤات من البيانات التشغيلية الضخمة لدعم القرار الفوري، عبر تجميع البيانات من مصادر وبروتوكولات متعددة (مثل حساسات الماكينات والمعدات) وتوحيدها عبر بوابات ذكية نحو منصة تحليل مركزية تُغذّي نماذج المراقبة والقرار.',
    functionEn:
      'Designing, managing, and optimizing integrated complex systems uniting hardware, software, data, energy, and human operators (smart manufacturing lines, energy grids, transportation, healthcare), while aggregating multi-protocol machine/sensor telemetry through intelligent gateways into centralized analytics platforms that feed real-time monitoring and decision models.',
    objectivesAr:
      'ضمان تكامل مكونات النظام كوحدة واحدة متناغمة طوال دورة حياته (Systems Lifecycle)، وتحويل البيانات الخام الصادرة عن المستشعرات والعمليات إلى رؤى تنبؤية (Predictive Insights) ترفع الكفاءة وتقلل الأعطال والانحرافات قبل حدوثها.',
    objectivesEn:
      'Ensuring seamless integration of system components throughout the full Systems Lifecycle while converting raw sensor and operational streams into Predictive Insights that elevate efficiency and prevent failures or deviations ahead of time.',
    importanceAr:
      'مع توسّع الأتمتة، إنترنت الأشياء الصناعي (IIoT)، وكثافة البيانات التشغيلية، لم تعد القرارات الفردية أو المتأخرة كافية لإدارة الأنظمة المتشابكة. يتيح هذا التخصص رؤية شمولية للنظام من بدايته إلى نهايته، ويربط الهندسة الصناعية الكلاسيكية بعلوم البيانات وتعلّم الآلة والذكاء الاصطناعي التطبيقي في المدن الذكية وشبكات الطاقة والرعاية الصحية والمصانع الذكية.',
    importanceEn:
      'With expanding automation, Industrial IoT (IIoT), and dense operational telemetry, isolated or reactive decisions are no longer sufficient for interconnected systems; this domain provides end-to-end systems visibility and bridges classical industrial engineering with data science, machine learning, and applied AI across smart factories, energy grids, smart cities, and healthcare.',
    profile: {
      importancePointsAr: [
        'تجاوز قصور القرارات الفردية المتأخرة مع توسّع الأتمتة وإنترنت الأشياء الصناعي (IIoT) وتدفق البيانات الضخمة لحظياً.',
        'منح رؤية شمولية متكاملة لدورة حياة النظام (Systems Lifecycle) من الهندسة المفاهيمية وحتى التشغيل والتحسين المستمر.',
        'ربط الهندسة الصناعية الكلاسيكية بعلوم البيانات وتعلّم الآلة والذكاء الاصطناعي التطبيقي في المصانع الذكية، شبكات الطاقة، النقل، والرعاية الصحية.',
      ],
      importancePointsEn: [
        'Overcomes the limitations of reactive or siloed decisions amid expanding industrial automation, IIoT connectivity, and high-frequency telemetry.',
        'Establishes end-to-end lifecycle visibility spanning system requirements, architecture, V&V, and continuous operational optimization.',
        'Bridges classical industrial engineering with data science, machine learning, and applied AI across smart factories, energy grids, logistics, and healthcare.',
      ],
      dailyTasksAr: [
        'هندسة النظم ودورة الحياة (Systems Engineering): تحليل المتطلبات، تعريف حدود النظام وعلاقاته الفرعية، بناء معمارية النظام، وتتبع التحقق والمطابقة (Verification & Validation) عبر مراحل التصميم والتشغيل.',
        'تنظيف وهيكلة البيانات الصناعية: جمع البيانات الزمنية (Time-Series Data) من أنظمة الإنتاج أو الطاقة أو التشغيل، وتوحيدها عبر بوابات ذكية، ومعالجة القيم المفقودة والضوضاء والتباينات قبل التحليل.',
        'النمذجة التنبؤية وتعلّم الآلة: بناء نماذج للتنبؤ بالطلب، الصيانة التنبؤية (Predictive Maintenance)، اكتشاف الشذوذ (Anomaly Detection)، وتحسين استهلاك الطاقة أو الموارد.',
        'بناء لوحات المؤشرات والأنظمة التفاعلية: تصميم لوحات متابعة حية (Dashboards) وأدوات قرار تفاعلية تعرض المؤشرات الجوهرية (KPIs) بوضوح للمهندسين وصناع القرار.',
      ],
      dailyTasksEn: [
        'Systems Engineering & Lifecycle Governance: Eliciting requirements, defining system boundaries and interfaces, architecting integrated systems, and conducting Verification & Validation (V&V).',
        'Industrial Data Cleaning & Structuring: Ingesting multi-source time-series telemetry from production, energy, and equipment via IIoT gateways, and resolving missing values, noise, and drift.',
        'Predictive Modeling & Machine Learning: Building models for demand forecasting, predictive maintenance, anomaly detection, and energy/resource optimization.',
        'Interactive Dashboards & Decision Systems: Designing live KPI monitoring dashboards and interactive decision-support tools for engineers and leadership.',
      ],
      workEnvironmentAr: [
        'يجمع بين العمل الهندسي والتحليلي والبرمجي (كتابة الأكواد، بناء النماذج، تصميم المعماريات، وبناء لوحات البيانات) وبين التواصل مع الفرق الميدانية والتشغيلية لفهم سياق البيانات في الواقع والتحقق من منطقية النتائج.',
        'يعمل غالباً ضمن فرق متعددة التخصصات تجمع بين مهندسي النظم، مهندسي البيانات أو البرمجيات، ومهندسي التشغيل والإنتاج والطاقة.',
      ],
      workEnvironmentEn: [
        'Combines hands-on programming, mathematical modeling, system architecting, and BI dashboarding with close field interaction to validate operational context and physical sensor behavior.',
        'Typically embedded within cross-functional teams uniting systems engineers, data/software engineers, and operations, manufacturing, or energy engineers.',
      ],
      softwareGroups: [
        {
          groupAr: '1 · هندسة النظم ونمذجة المعمارية والتحقق والمطابقة (MBSE, SysML & V-Model)',
          groupEn: '1 · Systems Engineering, MBSE, SysML & V-Model',
          detailsAr:
            'CATIA No Magic / Cameo Systems Modeler وEclipse Capella لنمذجة المتطلبات والأنظمة بلغة SysML وبناء معمارية الطبقات (Operational / System / Logical / Physical) وتتبع التحقق والمطابقة V&V عبر مصفوفات الأثر.',
          detailsEn:
            'CATIA No Magic / Cameo Systems Modeler and Eclipse Capella for SysML/Arcadia requirements modeling, multi-layer system architecture, interface governance, and full V-Model Verification & Validation (V&V).',
          links: [
            {
              label: 'Cameo Systems Modeler',
              url: 'https://www.3ds.com/products/catia/no-magic/cameo-systems-modeler',
            },
            { label: 'Eclipse Capella', url: 'https://mbse-capella.org/' },
            { label: 'OMG SysML', url: 'https://www.omgsysml.org/' },
          ],
        },
        {
          groupAr: '2 · هندسة البيانات وقواعد البيانات والسلاسل الزمنية (SQL, Pandas & Polars)',
          groupEn: '2 · Data Engineering, Industrial SQL & Time-Series Processing',
          detailsAr:
            'PostgreSQL وMicrosoft SQL Server (وPower Query) لاستعلامات JOINs وWindow Functions وتجميع بيانات المستشعرات، مع Python (Pandas وNumPy وPolars) لتنظيف السلاسل الزمنية وإعادة التشكيل (Resampling) وهندسة الميزات.',
          detailsEn:
            'PostgreSQL and Microsoft SQL Server (plus Power Query) for relational JOINs, Window Functions, and telemetry aggregation, paired with Python (Pandas, NumPy, Polars) for time-series resampling, imputation, and feature engineering.',
          links: [
            { label: 'PostgreSQL', url: 'https://www.postgresql.org/' },
            {
              label: 'SQL Server',
              url: 'https://www.microsoft.com/en-us/sql-server',
            },
            { label: 'Pandas', url: 'https://pandas.pydata.org/' },
            { label: 'Polars', url: 'https://pola.rs/' },
          ],
        },
        {
          groupAr: '3 · تعلّم الآلة والصيانة التنبؤية ولوحات المؤشرات (ML, PdM & BI)',
          groupEn: '3 · Machine Learning, Predictive Maintenance & Live BI',
          detailsAr:
            'Python (Scikit-learn، Statsmodels، XGBoost/LightGBM، PyTorch) وMATLAB (Statistics & Predictive Maintenance Toolboxes) لنماذج RUL واكتشاف الشذوذ وتجنّب تسرب البيانات الزمنية، مع Power BI وTableau لعرض KPIs والإنذارات.',
          detailsEn:
            'Python (Scikit-learn, Statsmodels, XGBoost/LightGBM, PyTorch) and MATLAB (Statistics & Predictive Maintenance Toolboxes) for forecasting, RUL modeling, and anomaly detection, coupled with Power BI & Tableau for operational telemetry dashboards.',
          links: [
            { label: 'Scikit-learn', url: 'https://scikit-learn.org/' },
            { label: 'XGBoost', url: 'https://xgboost.readthedocs.io/' },
            { label: 'PyTorch', url: 'https://pytorch.org/' },
            {
              label: 'MATLAB PdM Toolbox',
              url: 'https://www.mathworks.com/products/predictive-maintenance.html',
            },
            {
              label: 'Power BI Learning',
              url: 'https://learn.microsoft.com/en-us/power-bi/',
            },
            { label: 'Tableau', url: 'https://www.tableau.com/learn' },
          ],
        },
        {
          groupAr: '4 · التوائم الرقمية والنمذجة الفيزيائية-البرمجية (Digital Twins)',
          groupEn: '4 · Digital Twins & Multi-Physics / Hybrid Simulation',
          detailsAr:
            'MATLAB Simulink لبناء التوائم الرقمية للأصول والمعدات الفيزيائية (محاكاة الاهتزاز والحرارة والتحكم المغلق) وAnyLogic للمحاكاة الهجينة متعددة المناهج (DES + ABM + System Dynamics) وربطها ببيانات التشغيل.',
          detailsEn:
            'MATLAB Simulink for physics-based equipment Digital Twins and closed-loop control, alongside AnyLogic for enterprise multi-method Digital Twins uniting Discrete-Event, Agent-Based, and System Dynamics simulation.',
          links: [
            {
              label: 'MATLAB Simulink',
              url: 'https://www.mathworks.com/products/simulink.html',
            },
            { label: 'AnyLogic', url: 'https://www.anylogic.com/' },
          ],
        },
      ],
      certificationsAr: [
        'شهادات هندسة النظم المعتمدة: INCOSE ASEP (المستوى التأسيسي) وINCOSE CSEP (المستوى الاحترافي) من المجلس الدولي لهندسة النظم.',
        'دورات ومسارات تحليل البيانات الصناعية وتعلّم الآلة والسلاسل الزمنية والتوائم الرقمية عبر MIT OpenCourseWare وCoursera وedX.',
      ],
      certificationsEn: [
        'Systems Engineering Credentials: INCOSE ASEP (Associate) & INCOSE CSEP (Certified) issued by INCOSE.',
        'Industrial Data Analytics, Time-Series Forecasting, Predictive Maintenance & Digital Twins coursework via MIT OpenCourseWare, Coursera, and edX.',
      ],
      certificationLinks: [
        { label: 'INCOSE (ASEP / CSEP)', url: 'https://www.incose.org/' },
        { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
        { label: 'Coursera', url: 'https://www.coursera.org/' },
        { label: 'edX', url: 'https://www.edx.org/' },
      ],
      visualDiagrams: [
        {
          src: '/assets/aistudio/systems-v-model-mbse.svg',
          titleAr: 'نموذج V لهندسة النظم والنمذجة المعتمدة على المعمارية (Systems Engineering V-Model & MBSE)',
          titleEn: 'Systems Engineering V-Model & MBSE Verification/Validation Traceability',
          altAr:
            'مخطط نموذج V لهندسة النظم يربط الطرف الأيسر للتعريف والتصميم (المفاهيم، المتطلبات، المعمارية، التصميم التفصيلي) بالطرف الأيمن للتكامل والتحقق والمطابقة V&V مقابل كل مستوى مع روابط التتبع RTM وSysML',
          altEn:
            'Systems Engineering V-Model diagram pairing left-hand decomposition (Concept, System Requirements, Architecture, Detailed Design) with right-hand integration and V&V testing across horizontal traceability links',
          captionAr:
            'يربط نموذج V كل مرحلة تفكيك وتصميم على اليسار (المتطلبات ← المعمارية ← التصميم التفصيلي) بمستوى الاختبار والتحقق والمطابقة المقابل له على اليمين (Verification & Validation) لضمان عدم ضياع أي متطلب أو واجهة عبر دورة حياة النظام.',
          captionEn:
            'Maps every left-branch decomposition stage (Requirements, Architecture, Detailed Design) horizontally to its right-branch Verification & Validation (V&V) gate, preserving end-to-end SysML/RTM traceability.',
        },
        {
          src: '/assets/aistudio/industrial-ml-pdm-pipeline.svg',
          titleAr: 'خط أنابيب تعلّم الآلة الصناعي والصيانة التنبؤية (Industrial ML & Predictive Maintenance Lifecycle)',
          titleEn: 'Industrial Machine Learning & Predictive Maintenance (PdM) Pipeline',
          altAr:
            'مخطط مسار عمل الذكاء الاصطناعي الصناعي من صياغة المشكلة وجمع بيانات المستشعرات عبر تنظيف السلاسل الزمنية وهندسة الميزات وتدريب النماذج حتى النشر التشغيلي والمراقبة الحية',
          altEn:
            'End-to-end Industrial ML & PdM pipeline from problem framing and IIoT sensor ingestion through time-series prep, feature engineering, model training, deployment, and live inference monitoring',
          captionAr:
            'يبيّن انتقال بيانات التشغيل والمستشعرات من الجمع والتوحيد إلى تنظيف السلاسل الزمنية وهندسة الميزات (Rolling Stats / FFT) وتدريب نماذج التنبؤ بالأعطال ثم نشرها للمراقبة اللحظية.',
          captionEn:
            'Traces operational sensor telemetry from ingestion and time-series cleaning through feature engineering (rolling windows, FFT), failure/RUL model training, and live shop-floor inference.',
        },
        {
          src: '/assets/aistudio/Unifying-Protocol-Fragmentation-via-Edge-Gateways_5991c5c1.webp',
          titleAr: 'معمارية توحيد البروتوكولات الصناعية عبر البوابات الذكية (IIoT Edge Gateway)',
          titleEn: 'Unifying Industrial Protocol Fragmentation via Intelligent Edge Gateways',
          altAr:
            'مخطط توضيحي يبيّن تجميع البيانات من مصادر صناعية متعددة البروتوكولات مثل Modbus وProfibus وCAN وEtherCAT وOPC Classic وتوحيدها عبر بوابة طرفية ذكية إلى معيار OPC UA وMQTT JSON نحو منصة التحليل المركزية',
          altEn:
            'Architecture diagram showing multi-protocol industrial data silos (Modbus, Profibus, CAN, EtherCAT, OPC Classic) unified via an Intelligent Multi-Protocol Edge Gateway into OPC UA / MQTT JSON toward a Central IoT Analytics Platform',
          captionAr:
            'يوضح كسر عزلة البيانات الصناعية (Modbus، Profibus، CAN، EtherCAT، OPC Classic) وتوحيدها عبر بوابة طرفية ذكية (Edge Gateway) إلى معيار موحّد (OPC UA / MQTT JSON) نحو منصة تحليل مركزية تُغذّي نماذج المراقبة والقرار.',
          captionEn:
            'Illustrates bridging fragmented shop-floor silos (Modbus, Profibus, CAN, EtherCAT, OPC Classic) through a software-defined Edge Gateway into unified OPC UA / MQTT JSON streams feeding central IIoT analytics.',
        },
      ],
      toolGuides: [
        {
          id: 'sys-cameo-capella',
          categoryAr: '1 · هندسة النظم ونمذجة المعمارية والتحقق والمطابقة',
          categoryEn: '1 · Systems Engineering, MBSE & SysML',
          toolNameAr: 'CATIA No Magic (Cameo Systems Modeler) وEclipse Capella',
          toolNameEn: 'CATIA No Magic (Cameo Systems Modeler) & Eclipse Capella',
          practicalUseAr:
            'صياغة المتطلبات الوظيفية وغير الوظيفية (SysML Requirements)، بناء مخططات الكتل والواجهات (BDD / IBD) وسلوك النظام (Activity / Sequence / State Machine)، وتوليد مصفوفات تتبع المتطلبات (RTM) للتحقق والمطابقة V&V.',
          practicalUseEn:
            'Authoring functional/non-functional SysML Requirements, structural Block & Interface diagrams (BDD/IBD), behavioral flows (Activity/Sequence/State Machine), and automated RTM traceability for V&V.',
          selfPracticeAr:
            'صمّم نموذجاً لنظام متكامل (مثل خط فرز ذكي أو محطة شحن مركبات كهربائية) في Capella عبر الطبقات الأربع (Operational ← System ← Logical ← Physical) واربط كل متطلب بمكوّن واختبار تحقق.',
          selfPracticeEn:
            'Model a smart sorting line or EV charging station in Eclipse Capella across all four Arcadia layers (Operational → System → Logical → Physical) and trace every requirement to a component and V&V test.',
          links: [
            {
              label: 'Cameo Systems Modeler',
              url: 'https://www.3ds.com/products/catia/no-magic/cameo-systems-modeler',
            },
            { label: 'Eclipse Capella', url: 'https://mbse-capella.org/' },
            { label: 'OMG SysML', url: 'https://www.omgsysml.org/' },
          ],
        },
        {
          id: 'sys-sql-pandas-polars',
          categoryAr: '2 · هندسة البيانات وقواعد البيانات والسلاسل الزمنية',
          categoryEn: '2 · Industrial SQL & Time-Series Data Pipelines',
          toolNameAr: 'PostgreSQL / SQL Server وPython (Pandas, NumPy, Polars)',
          toolNameEn: 'PostgreSQL / SQL Server & Python (Pandas, NumPy, Polars)',
          practicalUseAr:
            'كتابة استعلامات SQL (JOINs، CTEs، Window Functions مثل LAG وLEAD) لاستخراج بيانات الأصول والمستشعرات، ثم معالجة السلاسل الزمنية في Python عبر Resampling وتعويض القيم المفقودة (Imputation) وإزالة الضوضاء واستخراج الميزات المتدحرجة (Rolling Windows).',
          practicalUseEn:
            'Writing SQL JOINs, CTEs, and Window Functions (LAG/LEAD/moving aggregates) to extract telemetry, then running time-series resampling, gap imputation, noise filtering, and rolling feature extraction in Pandas/Polars.',
          selfPracticeAr:
            'اربط جدول قراءات مستشعرات (اهتزاز وحرارة كل دقيقة) بجدول سجل الأعطال في PostgreSQL، ثم نظّف السلسلة الزمنية في Pandas أو Polars واحسب المتوسط والانحراف المعياري المتحركين قبل أي عطل.',
          selfPracticeEn:
            'Join minute-level vibration/temperature telemetry with maintenance failure logs in PostgreSQL, then resample and compute rolling mean/std features ahead of failure timestamps in Pandas or Polars.',
          links: [
            { label: 'PostgreSQL Docs', url: 'https://www.postgresql.org/docs/' },
            { label: 'Pandas Docs', url: 'https://pandas.pydata.org/docs/' },
            { label: 'Polars Guide', url: 'https://docs.pola.rs/' },
          ],
        },
        {
          id: 'sys-ml-pdm-python-matlab',
          categoryAr: '3 · تعلّم الآلة والنمذجة التنبؤية والصيانة التنبؤية',
          categoryEn: '3 · Predictive Modeling, Forecasting & PdM',
          toolNameAr: 'Python (Scikit-learn, Statsmodels, XGBoost, PyTorch) وMATLAB PdM',
          toolNameEn: 'Python (Scikit-learn, Statsmodels, XGBoost, PyTorch) & MATLAB PdM',
          practicalUseAr:
            'تدريب نماذج ARIMA/SARIMA للتنبؤ بالطلب والطاقة، وتطبيق Classification / Regression / Anomaly Detection (Isolation Forest وAutoencoders) وRUL في الصيانة التنبؤية مع التحقق الزمني الصارم (TimeSeriesSplit) لمنع تسرب بيانات المستقبل.',
          practicalUseEn:
            'Training ARIMA/SARIMA demand & energy forecasts, Classification/Regression/Anomaly Detection (Isolation Forest, Autoencoders), and RUL prediction under strict TimeSeriesSplit validation to prevent temporal leakage.',
          selfPracticeAr:
            'استخدم مجموعة بيانات تدهور محركات مثل NASA C-MAPSS لتدريب نموذج XGBoost وRandom Forest يتنبأ بالـ RUL، وقارن دقة RMSE وRecall عند الإنذار المبكر مع تحليل أهمية الميزات (Feature Importance).',
          selfPracticeEn:
            'Train XGBoost and Random Forest RUL estimators on NASA C-MAPSS turbofan telemetry using strict temporal splits, evaluating RMSE, early-warning Recall, and sensor feature importance.',
          links: [
            { label: 'Scikit-learn', url: 'https://scikit-learn.org/' },
            { label: 'Statsmodels', url: 'https://www.statsmodels.org/' },
            {
              label: 'MATLAB PdM',
              url: 'https://www.mathworks.com/products/predictive-maintenance.html',
            },
          ],
        },
        {
          id: 'sys-powerbi-tableau-ml',
          categoryAr: '3 · تعلّم الآلة والنمذجة التنبؤية ولوحات المؤشرات',
          categoryEn: '3 · Operational Telemetry & BI Dashboards',
          toolNameAr: 'Microsoft Power BI وTableau (تكامل مخرجات التنبؤ والإنذار)',
          toolNameEn: 'Microsoft Power BI & Tableau (Forecast & Alert Integration)',
          practicalUseAr:
            'ربط مخرجات نماذج تعلّم الآلة وقواعد SQL بلوحات تشغيلية حية تعرض صحة الأصول (Asset Health Index)، احتمالات العطل، انحرافات استهلاك الطاقة، ومؤشرات OEE وMTBF مع تنبيهات التجاوز الفورية.',
          practicalUseEn:
            'Wiring SQL feature stores and ML inference outputs into live dashboards displaying Asset Health Index, failure risk scores, energy anomalies, and OEE/MTBF thresholds.',
          selfPracticeAr:
            'أنشئ لوحة متابعة تفاعلية في Power BI تعرض مخرجات نموذج تنبؤ مع التصفية حسب خط الإنتاج أو رقم الماكينة وإبراز الأصول ذات الخطر المرتفع خلال 7 أيام.',
          selfPracticeEn:
            'Build an interactive Power BI dashboard surfacing ML failure probabilities segmented by production line and asset ID, highlighting equipment crossing the 7-day risk threshold.',
          links: [
            {
              label: 'Power BI Learning',
              url: 'https://learn.microsoft.com/en-us/power-bi/',
            },
            { label: 'Tableau Training', url: 'https://www.tableau.com/learn' },
          ],
        },
        {
          id: 'sys-simulink-anylogic-twin',
          categoryAr: '4 · التوائم الرقمية والنمذجة الفيزيائية-البرمجية',
          categoryEn: '4 · Digital Twins & Hybrid Simulation',
          toolNameAr: 'MATLAB Simulink وAnyLogic (التوأم الرقمي المتكامل)',
          toolNameEn: 'MATLAB Simulink & AnyLogic (Physics & System Digital Twins)',
          practicalUseAr:
            'بناء نموذج فيزيائي-برمجي للأصل في Simulink (محاكاة الاهتزاز، الحرارة، حلقات التحكم PID، وحقن الأعطال لتوليد بيانات تدريب اصطناعية)، وبناء التوأم الرقمي لمنظومة كاملة في AnyLogic عبر دمج DES وABM وديناميكيات النظم.',
          practicalUseEn:
            'Modeling electro-mechanical asset physics, PID loops, and fault-injection datasets in Simulink alongside hybrid enterprise Digital Twins in AnyLogic combining DES, ABM, and System Dynamics.',
          selfPracticeAr:
            'ابنِ نموذجاً في Simulink لمضخة أو محرك كهربائي وحقّق فيه عطلاً تدريجياً لمقارنة إشارة الاهتزاز السليمة بالمعيبة، أو ابنِ في AnyLogic توأماً لمستودع يتفاعل فيه تدفق البضائع مع شاحنات التوزيع والطلب المتغير.',
          selfPracticeEn:
            'Inject progressive bearing wear into a Simulink pump model to compare healthy vs. degraded vibration spectra, or build a hybrid AnyLogic warehouse Digital Twin reacting to live arrival rates.',
          links: [
            {
              label: 'Simulink Docs',
              url: 'https://www.mathworks.com/products/simulink.html',
            },
            { label: 'AnyLogic Learning', url: 'https://www.anylogic.com/resources/' },
          ],
        },
      ],
      courseTracks: [
        {
          id: 'sys-incose-asep-csep',
          titleAr: 'شهادات هندسة النظم المعتمدة (INCOSE ASEP / CSEP)',
          titleEn: 'INCOSE Systems Engineering Credentials (ASEP / CSEP)',
          platform: 'INCOSE',
          functionAr:
            'إرساء مرجعية هندسية دولية لدورة حياة النظام الكاملة وفق دليل INCOSE Systems Engineering Handbook، بدءاً من المفاهيم والمتطلبات وحتى المعمارية والتحقق والمطابقة (V&V) والتشغيل.',
          functionEn:
            'Establishes international standards across the full system lifecycle per the INCOSE Systems Engineering Handbook—from concept & requirements elicitation through architecture, integration, V&V, and sustainment.',
          importanceAr:
            'تُعد المعيار العالمي الأهم لمهندسي النظم في قطاعات الطيران والدفاع والطاقة والنقل الذكي والمصانع المتكاملة.',
          importanceEn:
            'Serves as the benchmark global credential for systems engineers across aerospace, defense, energy grids, smart mobility, and advanced manufacturing.',
          skillsAr:
            'هندسة المتطلبات، تحليل المفاضلات والمعمارية (MBSE/SysML)، إدارة الواجهات والمخاطر التقنية، وضبط التكوين والتحقق V&V.',
          skillsEn:
            'Requirements engineering, MBSE/SysML architecture & trade-off analysis, interface/configuration governance, and rigorous V&V planning.',
          links: [{ label: 'INCOSE Certification', url: 'https://www.incose.org/' }],
        },
        {
          id: 'sys-data-ml-courses',
          titleAr: 'دورات تحليل البيانات الصناعية وتعلّم الآلة والسلاسل الزمنية والتوائم الرقمية (MIT OCW · Coursera · edX)',
          titleEn: 'Industrial Data Analytics, Time-Series, ML & Digital Twins (MIT OCW, Coursera & edX)',
          platform: 'MIT OCW · Coursera · edX',
          functionAr:
            'نقل المهندس من الإحصاء الكلاسيكي إلى بناء خطوط البيانات الزمنية، التنبؤ بالطلب والأعطال، واكتشاف الشذوذ والتوائم الرقمية عبر تطبيقات صناعية عملية.',
          functionEn:
            'Transitions engineers from classical statistics to building production time-series ETL pipelines, demand/failure forecasting, anomaly detection, and IIoT Digital Twins.',
          importanceAr:
            'تسد الفجوة بين فهم العملية الفيزيائية والماكينة وبين توظيف Python وSQL وتعلّم الآلة على بيانات صناعية حقيقية مليئة بالضوضاء.',
          importanceEn:
            'Bridges physical shop-floor domain mastery with applied Python, SQL, and machine learning over noisy real-world industrial telemetry.',
          skillsAr:
            'تنظيف السلاسل الزمنية بـ Python وSQL، هندسة الميزات، نماذج PdM والتنبؤ، التحقق الزمني، وبناء لوحات قرار حية.',
          skillsEn:
            'Time-series SQL & Python wrangling, feature engineering, predictive maintenance (PdM) modeling, temporal cross-validation, and live KPI dashboards.',
          links: [
            { label: 'MIT OCW', url: 'https://ocw.mit.edu/' },
            { label: 'Coursera', url: 'https://www.coursera.org/' },
            { label: 'edX', url: 'https://www.edx.org/' },
          ],
        },
      ],
    },
    subFields: [
      {
        code: '7.1',
        titleAr: 'هندسة النظم المعقدة والمعمارية والتوائم الرقمية (MBSE, V-Model & Digital Twins)',
        titleEn: 'Complex Systems Engineering, MBSE, V-Model & Digital Twins',
        scientificAr: [
          'هندسة المتطلبات وحدود النظام وإدارة الواجهات (Interface Management)',
          'النمذجة المعتمدة على النماذج MBSE بلغة SysML ومنهجية Arcadia',
          'دورة حياة النظام نموذج V والتحقق والمطابقة (Verification & Validation)',
          'تحليل المفاضلات (Trade-off Analysis) وإدارة المخاطر والتكوين',
          'التوائم الرقمية الفيزيائية-البرمجية والمحاكاة الهجينة متعددة المناهج',
        ],
        scientificEn: [
          'Requirements Engineering, System Boundaries & Interface Management',
          'Model-Based Systems Engineering (MBSE) with SysML & Arcadia',
          'Systems V-Model Lifecycle & Verification / Validation (V&V)',
          'Architecture Trade-Off Analysis, Risk & Configuration Governance',
          'Physics-Software Digital Twins & Multi-Method Hybrid Simulation',
        ],
        softwareAr: [
          'CATIA No Magic / Cameo Systems Modeler (SysML)',
          'Eclipse Capella (MBSE / Arcadia)',
          'MATLAB Simulink (التوائم الرقمية الفيزيائية)',
          'AnyLogic (DES + ABM + System Dynamics)',
        ],
        softwareEn: [
          'CATIA No Magic / Cameo Systems Modeler (SysML)',
          'Eclipse Capella (MBSE / Arcadia)',
          'MATLAB Simulink (Physics Digital Twins)',
          'AnyLogic (Hybrid DES + ABM + System Dynamics)',
        ],
        excelModelsAr: [
          'مصفوفة تتبع المتطلبات والتحقق (RTM & V&V Matrix)',
          'مصفوفة قرار معمارية مرجحة (Weighted Trade-Off Matrix)',
          'سجل الواجهات والمخاطر التقنية (ICD & Technical Risk Log)',
        ],
        excelModelsEn: [
          'Requirements Traceability & V&V Verification Matrix (RTM)',
          'Weighted Architecture Trade-Off Matrix',
          'Interface Control (ICD) & Technical Risk Register',
        ],
      },
      {
        code: '7.2',
        titleAr: 'هندسة البيانات وتعلّم الآلة والصيانة التنبؤية (SQL, Python ML & IIoT Analytics)',
        titleEn: 'Industrial Data Engineering, Machine Learning & Predictive Maintenance',
        scientificAr: [
          'قواعد البيانات العلائقية والسلاسل الزمنية (SQL JOINs, CTEs, Window Functions)',
          'بوابات IIoT وتوحيد البروتوكولات الصناعية (OPC UA / MQTT / Modbus)',
          'تنظيف البيانات الزمنية، Resampling، معالجة القيم المفقودة، وهندسة الميزات (Rolling / FFT)',
          'التنبؤ (ARIMA / XGBoost)، الصيانة التنبؤية (RUL)، واكتشاف الشذوذ مع منع تسرب البيانات الزمنية',
          'توصيل مخرجات النماذج إلى لوحات المؤشرات الحية والتنبيهات التشغيلية',
        ],
        scientificEn: [
          'Relational & Time-Series SQL (JOINs, CTEs, Window Functions)',
          'IIoT Edge Gateways & Protocol Unification (OPC UA / MQTT / Modbus)',
          'Time-Series Resampling, Imputation & Rolling / FFT Feature Engineering',
          'Demand/Energy Forecasting, RUL Predictive Maintenance & Anomaly Detection (TimeSeriesSplit)',
          'Live Asset Health Dashboards & Automated Threshold Alerting',
        ],
        softwareAr: [
          'PostgreSQL & Microsoft SQL Server',
          'Python (Pandas, NumPy, Polars, Scikit-learn, Statsmodels, XGBoost/LightGBM, PyTorch)',
          'MATLAB (Statistics & Predictive Maintenance Toolboxes)',
          'Microsoft Power BI & Tableau',
        ],
        softwareEn: [
          'PostgreSQL & Microsoft SQL Server',
          'Python (Pandas, NumPy, Polars, Scikit-learn, Statsmodels, XGBoost/LightGBM, PyTorch)',
          'MATLAB (Statistics & Predictive Maintenance Toolboxes)',
          'Microsoft Power BI & Tableau',
        ],
        excelModelsAr: [
          'Power Query لتنظيف ودمج السلاسل الزمنية للمستشعرات',
          'نماذج الانحدار والانحراف المعياري المتحرك لاكتشاف الشذوذ',
          'لوحات KPIs لتتبع صحة الأصول والإنذارات المبكرة',
        ],
        excelModelsEn: [
          'Power Query Sensor Time-Series ETL Pipelines',
          'Rolling Baseline & Regression Anomaly Checklists',
          'Asset Health & Early-Warning KPI Scorecards',
        ],
      },
    ],
  },
];

export const IE_SHARED_EXCEL_SKILLS: IESharedExcelSkill[] = [
  {
    categoryAr: 'الدوال',
    categoryEn: 'Formulas & Functions',
    itemsAr: [
      'XLOOKUP وVLOOKUP',
      'INDEX-MATCH',
      'SUMIFS',
      'IF المتداخلة',
      'الدوال الإحصائية',
    ],
    itemsEn: [
      'XLOOKUP & VLOOKUP',
      'INDEX-MATCH',
      'SUMIFS',
      'Nested IFs',
      'Statistical Functions',
    ],
  },
  {
    categoryAr: 'الأدوات',
    categoryEn: 'Analytical Tools',
    itemsAr: [
      'Solver',
      'Data Analysis ToolPak',
      'Pivot Tables',
      'Power Query',
      'Power Pivot',
    ],
    itemsEn: [
      'Solver',
      'Data Analysis ToolPak',
      'Pivot Tables',
      'Power Query',
      'Power Pivot',
    ],
  },
  {
    categoryAr: 'التصور',
    categoryEn: 'Visualization',
    itemsAr: [
      'المخططات الديناميكية',
      'التنسيق الشرطي',
      'لوحات المؤشرات (Dashboards)',
      'Sparklines',
      'Slicers',
    ],
    itemsEn: [
      'Dynamic Charts',
      'Conditional Formatting',
      'KPI Dashboards',
      'Sparklines',
      'Slicers',
    ],
  },
  {
    categoryAr: 'الأتمتة',
    categoryEn: 'Automation',
    itemsAr: [
      'VBA وMacros للنماذج المتكررة',
      'User Forms',
      'أتمتة التقارير',
      'ربط مع قواعد البيانات',
    ],
    itemsEn: [
      'VBA & Macros for Repetitive Templates',
      'User Forms',
      'Report Automation',
      'Database Connectivity (SQL / ODBC)',
    ],
  },
];

export const IE_SUMMARY_TABLE: IESummaryRow[] = [
  {
    axisAr: 'بحوث العمليات',
    axisEn: 'Operations Research',
    softwareAr: 'Excel Solver، LINGO، Python، Arena',
    softwareEn: 'Excel Solver, LINGO, Python, Arena',
  },
  {
    axisAr: 'التصنيع والإنتاج',
    axisEn: 'Manufacturing & Production',
    softwareAr: 'SAP PP، MS Project، Minitab، AutoCAD، FlexSim',
    softwareEn: 'SAP PP, MS Project, Minitab, AutoCAD, FlexSim',
  },
  {
    axisAr: 'سلاسل الإمداد',
    axisEn: 'Supply Chain & Logistics',
    softwareAr: 'SAP MM/EWM، NetSuite، Odoo، AnyLogic، FlexSim، OR-Tools، Power BI، QGIS/ArcGIS',
    softwareEn: 'SAP MM/EWM, NetSuite, Odoo, AnyLogic, FlexSim, OR-Tools, Power BI, QGIS/ArcGIS',
  },
  {
    axisAr: 'الجودة والاعتمادية',
    axisEn: 'Quality & Reliability',
    softwareAr: 'Minitab، JMP، Python/MATLAB، ReliaSoft Weibull++، Maximo/SAP PM، Power BI',
    softwareEn: 'Minitab, JMP, Python/MATLAB, ReliaSoft Weibull++, Maximo/SAP PM, Power BI',
  },
  {
    axisAr: 'العوامل البشرية والسلامة',
    axisEn: 'Human Factors & HSE',
    softwareAr: 'Jack، Santos Human، AnyBody/OpenSim، AutoCAD/SolidWorks، Figma، Power BI، Excel',
    softwareEn: 'Jack, Santos Human, AnyBody/OpenSim, AutoCAD/SolidWorks, Figma, Power BI, Excel',
  },
  {
    axisAr: 'الهندسة الإدارية',
    axisEn: 'Engineering Management',
    softwareAr: 'MS Project، Primavera P6، Jira/Trello، Excel، SAP/NetSuite، SharePoint/Notion، Power BI',
    softwareEn: 'MS Project, Primavera P6, Jira/Trello, Excel, SAP/NetSuite, SharePoint/Notion, Power BI',
  },
  {
    axisAr: 'النظم وتحليل البيانات',
    axisEn: 'Systems & Data Analytics',
    softwareAr:
      'CATIA/Cameo، Capella، PostgreSQL/SQL Server، Python (Pandas/Polars/XGBoost)، MATLAB/Simulink، AnyLogic، Power BI/Tableau',
    softwareEn:
      'CATIA/Cameo, Capella, PostgreSQL/SQL Server, Python (Pandas/Polars/XGBoost), MATLAB/Simulink, AnyLogic, Power BI/Tableau',
  },
];

export type CoursePricingType = 'free' | 'freemium' | 'paid';

export interface IECourseItem {
  id: string;
  platform: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  pricing: CoursePricingType;
  hasCertificate: boolean;
  axisIds: string[];
  url: string;
}

export const IE_COURSES: IECourseItem[] = [
  {
    id: 'mit-ocw',
    platform: 'MIT OpenCourseWare',
    titleAr: 'مساقات بحوث العمليات والتصنيع والجودة (MIT OCW)',
    titleEn: 'MIT OCW: Operations Research, Manufacturing & Quality',
    descriptionAr:
      'مناهج جامعية كاملة ومفتوحة من معهد ماساتشوستس تشمل البرمجة الخطية، أنظمة التصنيع، وضبط الجودة.',
    descriptionEn:
      'Full open university coursework from MIT covering operations research, manufacturing systems, and quality.',
    pricing: 'free',
    hasCertificate: false,
    axisIds: ['operations-research', 'manufacturing-production', 'quality-reliability'],
    url: 'https://ocw.mit.edu',
  },
  {
    id: 'coursera-discrete-opt',
    platform: 'Coursera · Univ. of Melbourne',
    titleAr: 'التحسين المتقطع (Discrete Optimization — University of Melbourne)',
    titleEn: 'Discrete Optimization (University of Melbourne)',
    descriptionAr:
      'صياغة وحل مسائل التحسين المعقدة مثل التوجيه والجدولة وتخصيص الموارد بخوارزميات البرمجة الصحيحة.',
    descriptionEn:
      'Formulating and solving combinatorial optimization problems including routing, scheduling, and resource allocation.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['operations-research'],
    url: 'https://www.coursera.org/learn/discrete-optimization',
  },
  {
    id: 'coursera-ops-analytics',
    platform: 'Coursera · Wharton',
    titleAr: 'تحليلات العمليات (Operations Analytics — Wharton)',
    titleEn: 'Operations Analytics (Wharton)',
    descriptionAr:
      'ربط قرارات الأعمال اليومية بنماذج التحسين الرياضي والمحاكاة والتنبؤ في البيئات التشغيلية.',
    descriptionEn:
      'Connecting daily operational decisions to mathematical optimization, simulation, and forecasting models.',
    pricing: 'free',
    hasCertificate: false,
    axisIds: ['operations-research', 'systems-data-analytics'],
    url: 'https://www.coursera.org/learn/wharton-operations-analytics',
  },
  {
    id: 'coursera-or-specialization',
    platform: 'Coursera · NTU',
    titleAr: 'تخصص بحوث العمليات والبرمجة الرياضية (Operations Research Specialization)',
    titleEn: 'Operations Research Specialization (Modeling, Optimization & Algorithms)',
    descriptionAr:
      'سلسلة متكاملة في النمذجة الرياضية، نظرية التحسين، وخوارزميات البرمجة الخطية والصحيحة وتطبيقاتها الصناعية.',
    descriptionEn:
      'Complete track covering mathematical modeling, optimization theory, linear/integer algorithms, and industrial applications.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['operations-research'],
    url: 'https://www.coursera.org/specializations/operations-research',
  },
  {
    id: 'coursera-supply-chain',
    platform: 'Coursera · Rutgers',
    titleAr: 'تخصص إدارة سلاسل الإمداد (Supply Chain Management — Rutgers)',
    titleEn: 'Supply Chain Management Specialization (Rutgers)',
    descriptionAr:
      'تخطيط الطلب، اللوجستيات، إدارة المخزون، وتصميم شبكات التوريد والمشتريات.',
    descriptionEn:
      'Demand planning, logistics, inventory control, sourcing, and end-to-end supply chain network design.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['supply-chain-logistics'],
    url: 'https://www.coursera.org/specializations/supply-chain-management',
  },
  {
    id: 'mit-sc-analytics',
    platform: 'edX · MIT OCW · Coursera',
    titleAr: 'تحليلات سلاسل الإمداد وإدارة المستودعات والمشتريات (Supply Chain Analytics & Logistics)',
    titleEn: 'Supply Chain Analytics, Warehouse Management & Procurement Logistics',
    descriptionAr:
      'مسارات متخصصة في تحليلات سلاسل الإمداد، إدارة المخزون والمستودعات، والمشتريات واللوجستيات.',
    descriptionEn:
      'Specialized courses in Supply Chain Analytics, Inventory & Warehouse Management, and Procurement & Logistics.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['supply-chain-logistics'],
    url: 'https://www.edx.org/',
  },
  {
    id: 'coursera-six-sigma',
    platform: 'Coursera · Univ. System of Georgia',
    titleAr: 'الحزام الأصفر في Six Sigma (University System of Georgia)',
    titleEn: 'Six Sigma Yellow Belt (University System of Georgia)',
    descriptionAr:
      'أساسيات منهجية DMAIC، ضبط التباين الإحصائي، وأدوات حل المشكلات الصناعية.',
    descriptionEn:
      'Foundations of DMAIC methodology, statistical variation control, and industrial quality problem-solving.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['manufacturing-production', 'quality-reliability'],
    url: 'https://www.coursera.org/specializations/six-sigma-yellow-belt',
  },
  {
    id: 'coursera-epm',
    platform: 'Coursera · Rice University',
    titleAr: 'إدارة المشاريع الهندسية (Engineering Project Management — Rice University)',
    titleEn: 'Engineering Project Management (Rice University)',
    descriptionAr:
      'تخطيط النطاق والجدول الزمني CPM/PERT والميزانية وإدارة المخاطر وفق معايير PMBOK.',
    descriptionEn:
      'Scope planning, CPM/PERT scheduling, cost control, and risk management aligned with PMBOK practices.',
    pricing: 'free',
    hasCertificate: false,
    axisIds: ['engineering-management-economics'],
    url: 'https://www.coursera.org/specializations/engineering-project-management',
  },
  {
    id: 'coursera-python-data',
    platform: 'Coursera · IBM',
    titleAr: 'بايثون لتحليل البيانات (Python for Data Analysis — IBM)',
    titleEn: 'Python for Data Analysis (IBM)',
    descriptionAr:
      'معالجة البيانات الصناعية عبر مكتبات pandas وNumPy وبناء نماذج التحليل التنبؤي.',
    descriptionEn:
      'Processing industrial datasets using pandas and NumPy and building predictive analytics workflows.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['systems-data-analytics', 'operations-research'],
    url: 'https://www.coursera.org',
  },
  {
    id: 'edx-lean-production',
    platform: 'edX · TU Munich',
    titleAr: 'الإنتاج الرشيق (Lean Production — TU Munich)',
    titleEn: 'Lean Production (TU Munich)',
    descriptionAr:
      'تطبيق مبادئ التصنيع الرشيق وتقليل الهدر السبعة وخرائط تدفق القيمة VSM وKanban.',
    descriptionEn:
      'Applying lean manufacturing principles, eliminating the seven wastes, value stream mapping, and Kanban.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['manufacturing-production'],
    url: 'https://www.edx.org',
  },
  {
    id: 'coursera-ppc-industry4',
    platform: 'Coursera · edX · MIT OCW',
    titleAr: 'مسارات PPC ودراسة الزمن والصناعة 4.0 (Production Planning, Time Study & Industry 4.0)',
    titleEn: 'PPC, Time & Motion Study, and Smart Manufacturing (Industry 4.0)',
    descriptionAr:
      'دورات متخصصة في التخطيط والتحكم في الإنتاج MPS/MRP، قياس الزمن المعياري، والتحول الرقمي والتصنيع الذكي.',
    descriptionEn:
      'Specialized courses covering Production Planning & Control (PPC), Time & Motion Study, and Industry 4.0 Smart Manufacturing.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['manufacturing-production'],
    url: 'https://www.coursera.org/',
  },
  {
    id: 'edx-ml-industrial',
    platform: 'edX',
    titleAr: 'تعلم الآلة للتطبيقات الصناعية (Machine Learning for Industrial Applications)',
    titleEn: 'Machine Learning for Industrial Applications',
    descriptionAr:
      'تطبيق خوارزميات التعلم الآلي في الصيانة التنبؤية والتنبؤ بالطلب وجودة الإنتاج.',
    descriptionEn:
      'Applying machine learning models for predictive maintenance, demand forecasting, and manufacturing quality.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['systems-data-analytics'],
    url: 'https://www.edx.org',
  },
  {
    id: 'khan-academy',
    platform: 'Khan Academy',
    titleAr: 'الجبر الخطي والتفاضل والتكامل (Linear Algebra & Calculus)',
    titleEn: 'Linear Algebra, Calculus, Probability & Statistics',
    descriptionAr:
      'الركيزة الرياضية الأساسية المجانية بالكامل لفهم بحوث العمليات والرقابة الإحصائية على الجودة.',
    descriptionEn:
      'Completely free foundational mathematics and statistics tracks supporting operations research and quality control.',
    pricing: 'free',
    hasCertificate: false,
    axisIds: ['operations-research', 'quality-reliability'],
    url: 'https://www.khanacademy.org',
  },
  {
    id: 'udemy-lean',
    platform: 'Udemy',
    titleAr: 'إتقان التصنيع الرشيق (Lean Manufacturing Masterclass)',
    titleEn: 'Lean Manufacturing Masterclass',
    descriptionAr:
      'تدريب عملي تطبيقي على 5S، Kaizen، SMED، وموازنة خطوط الإنتاج وتقليل الفاقد.',
    descriptionEn:
      'Hands-on practical training in 5S, Kaizen, SMED, line balancing, and shop-floor waste elimination.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: ['manufacturing-production'],
    url: 'https://www.udemy.com',
  },
  {
    id: 'udemy-sqc',
    platform: 'Udemy',
    titleAr: 'الرقابة الإحصائية على الجودة (Statistical Quality Control)',
    titleEn: 'Statistical Quality Control (SPC & Process Capability)',
    descriptionAr:
      'بناء خرائط التحكم X̄-R وP وC وحساب مؤشرات Cp/Cpk وخطط معاينة القبول.',
    descriptionEn:
      'Building X̄-R, P, and C control charts, calculating Cp/Cpk capability indices, and sampling plans.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: ['quality-reliability'],
    url: 'https://www.udemy.com',
  },
  {
    id: 'udemy-pmp',
    platform: 'Udemy',
    titleAr: 'دورة التحضير لاختبار PMP (PMP Preparation Course)',
    titleEn: 'PMP Preparation Course',
    descriptionAr:
      'تغطية منهجية إدارة المشاريع والقيمة المكتسبة EVM والتحضير الكامل لاختبار معهد PMI.',
    descriptionEn:
      'Comprehensive project management curriculum covering EVM, scheduling, risk, and PMI exam preparation.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: ['engineering-management-economics'],
    url: 'https://www.udemy.com',
  },
  {
    id: 'linkedin-powerbi',
    platform: 'LinkedIn Learning',
    titleAr: 'Power BI لتحليل البيانات (Power BI for Data Analysis)',
    titleEn: 'Power BI for Data Analysis',
    descriptionAr:
      'تصميم لوحات المؤشرات التشغيلية وتحليل البيانات الصناعية وربط مصادر البيانات.',
    descriptionEn:
      'Building interactive operational dashboards and analyzing industrial data streams.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: ['systems-data-analytics'],
    url: 'https://www.linkedin.com/learning',
  },
  {
    id: 'linkedin-ergonomics',
    platform: 'LinkedIn Learning',
    titleAr: 'أساسيات الأرغونوميكس وبيئة العمل (Ergonomics Fundamentals)',
    titleEn: 'Ergonomics Fundamentals',
    descriptionAr:
      'تطبيق مبادئ العوامل البشرية وتقييم محطات العمل للحد من الإجهاد العضلي والإصابات.',
    descriptionEn:
      'Applying human factors and workstation design principles to reduce physical strain and injury risk.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: ['human-factors-hse'],
    url: 'https://www.linkedin.com/learning',
  },
  {
    id: 'asq-training',
    platform: 'ASQ',
    titleAr: 'برامج وشهادات الجمعية الأمريكية للجودة (CQE · CRE · Six Sigma · FMEA)',
    titleEn: 'ASQ Quality, Reliability (CQE/CRE) & Six Sigma Training',
    descriptionAr:
      'مناهج ودورات معيارية في هندسة الجودة، الاعتمادية، تصميم التجارب DOE، MSA، وتحليل FMEA.',
    descriptionEn:
      'Industry-standard training in quality engineering (CQE), reliability (CRE), DOE, MSA, and FMEA.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: ['quality-reliability', 'manufacturing-production'],
    url: 'https://asq.org/training',
  },
  {
    id: 'nist-handbook-qr',
    platform: 'NIST · Coursera · edX',
    titleAr: 'دليل NIST الإحصائي الهندسي ومساقات الجودة والاعتمادية التطبيقية',
    titleEn: 'NIST/SEMATECH Engineering Statistics Handbook & Applied Reliability',
    descriptionAr:
      'مرجع هندسي مفتوح ومجاني بالكامل لضبط العمليات SPC وتحليل القياس MSA ونمذجة Weibull والاعتمادية.',
    descriptionEn:
      'Completely free authoritative engineering handbook covering SPC, Gage R&R (MSA), DOE, and Weibull reliability.',
    pricing: 'free',
    hasCertificate: false,
    axisIds: ['quality-reliability'],
    url: 'https://www.itl.nist.gov/div898/handbook/',
  },
  {
    id: 'iise-training',
    platform: 'IISE',
    titleAr: 'دورات معهد المهندسين الصناعيين والنظم (IISE)',
    titleEn: 'IISE Industrial & Systems Engineering Training',
    descriptionAr:
      'تطوير مهني متخصص في دراسة العمل، الأرغونوميكس، سلاسل الإمداد، وهندسة النظم.',
    descriptionEn:
      'Specialized professional education across work measurement, ergonomics, lean systems, and supply chains.',
    pricing: 'paid',
    hasCertificate: true,
    axisIds: [
      'operations-research',
      'manufacturing-production',
      'human-factors-hse',
      'systems-data-analytics',
    ],
    url: 'https://www.iise.org',
  },
  {
    id: 'sap-learning-hub',
    platform: 'SAP Learning Hub',
    titleAr: 'مسارات SAP للتصنيع والمواد والصيانة (SAP PP / MM / EWM / PM)',
    titleEn: 'SAP Learning Journeys: PP, MM, EWM & Plant Maintenance',
    descriptionAr:
      'تدريب عملي على وحدات تخطيط الإنتاج والمستودعات والمشتريات وإدارة الصيانة المؤسسية.',
    descriptionEn:
      'Enterprise ERP training across production planning (PP), inventory/procurement (MM/EWM), and maintenance (PM).',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['manufacturing-production', 'supply-chain-logistics', 'quality-reliability'],
    url: 'https://learning.sap.com',
  },
  {
    id: 'microsoft-learn',
    platform: 'Microsoft Learn',
    titleAr: 'Power BI للأعمال ومسارات Excel وSQL الرسمية (Microsoft Learn)',
    titleEn: 'Microsoft Learn: Power BI for Business, Excel & SQL Server',
    descriptionAr:
      'محتوى مجاني رسمي لبناء لوحات Power BI وتنظيف البيانات بـ Power Query واستعلامات SQL.',
    descriptionEn:
      'Official free learning paths covering Power BI for Business, Power Query, and SQL Server analytics.',
    pricing: 'free',
    hasCertificate: true,
    axisIds: ['engineering-management-economics', 'systems-data-analytics'],
    url: 'https://learn.microsoft.com',
  },
  {
    id: 'osha-education',
    platform: 'OSHA Education',
    titleAr: 'برامج السلامة والصحة المهنية ومعايير الصناعة العامة (OSHA)',
    titleEn: 'OSHA Workplace Safety & General Industry Training',
    descriptionAr:
      'تأهيل متخصص في تحليل المخاطر الصناعية JSA، الوقاية من الحوادث، والامتثال لـ OSHA.',
    descriptionEn:
      'Occupational hazard recognition, job safety analysis (JSA), incident prevention, and OSHA compliance.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['human-factors-hse'],
    url: 'https://www.osha.gov/training',
  },
  {
    id: 'hfes-ergonomics-hse',
    platform: 'Coursera · edX · HFES',
    titleAr: 'هندسة العوامل البشرية والأرغونوميكس المعرفي وتقييم المخاطر (HMI & Risk Assessment)',
    titleEn: 'Human Factors Engineering, Cognitive Ergonomics (HMI) & Workplace Risk Assessment',
    descriptionAr:
      'مساقات متخصصة في تصميم محطات العمل والواجهات الرقمية HMI، تقليل الخطأ البشري، ومنهجية تقييم المخاطر المهنية.',
    descriptionEn:
      'Specialized coursework covering workstation & HMI design, human-error reduction, and systematic workplace risk assessment.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['human-factors-hse'],
    url: 'https://www.hfes.org/',
  },
  {
    id: 'eng-econ-evm-track',
    platform: 'Coursera · edX',
    titleAr: 'الاقتصاد الهندسي والنمذجة المالية وضبط التكلفة والقيمة المكتسبة (EVM)',
    titleEn: 'Engineering Economics, Financial Modeling, Project Cost Control & EVM',
    descriptionAr:
      'دورات متخصصة في Engineering Economics، Financial Modeling for Engineers، وحساب NPV/IRR وضبط التكلفة والجدول عبر EVM.',
    descriptionEn:
      'Specialized courses in Engineering Economics, Financial Modeling for Engineers, Project Cost & Schedule Control, and Earned Value Management (EVM).',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['engineering-management-economics'],
    url: 'https://www.coursera.org/',
  },
  {
    id: 'systems-iiot-digital-twins',
    platform: 'Coursera · edX · MIT OCW · INCOSE',
    titleAr: 'هندسة النظم والتوائم الرقمية وIIoT والصيانة التنبؤية (Digital Twins & Time-Series)',
    titleEn: 'Systems Engineering, Digital Twins, IIoT & Predictive Maintenance Analytics',
    descriptionAr:
      'مسارات تطبيقية في Python وSQL وPower BI، والتنبؤ بالسلاسل الزمنية واكتشاف الشذوذ والتوائم الرقمية وإنترنت الأشياء الصناعي.',
    descriptionEn:
      'Applied tracks in Python for Data Science, SQL & Data Modeling, Power BI, Time-Series Forecasting, Digital Twins, and Industrial IoT.',
    pricing: 'freemium',
    hasCertificate: true,
    axisIds: ['systems-data-analytics'],
    url: 'https://www.incose.org/',
  },
];

export type CertificationLevel = 'beginner' | 'intermediate' | 'intermediate_advanced' | 'advanced';

export interface IECertificationItem {
  code: string;
  nameAr: string;
  nameEn: string;
  issuer: string;
  level: CertificationLevel;
  levelLabelAr: string;
  levelLabelEn: string;
  focusAr: string;
  focusEn: string;
  axisIds: string[];
}

export const IE_CERTIFICATIONS: IECertificationItem[] = [
  {
    code: 'PMP',
    nameAr: 'محترف إدارة المشاريع (PMP)',
    nameEn: 'Project Management Professional (PMP)',
    issuer: 'PMI',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'تخطيط وجدولة المشاريع الهندسية، القيمة المكتسبة EVM، وإدارة المخاطر والميزانية.',
    focusEn: 'Engineering project scheduling, Earned Value Management (EVM), risk, and budget governance.',
    axisIds: ['engineering-management-economics'],
  },
  {
    code: 'Six Sigma GB/BB',
    nameAr: 'الحزام الأخضر / الأسود في Six Sigma',
    nameEn: 'Six Sigma Green / Black Belt',
    issuer: 'ASQ / IASSC',
    level: 'intermediate_advanced',
    levelLabelAr: 'متوسط / متقدم',
    levelLabelEn: 'Intermediate / Advanced',
    focusAr: 'تقليل العيوب والتباين عبر منهجية DMAIC، الرقابة الإحصائية SPC، وتصميم التجارب DOE.',
    focusEn: 'Reducing process defects and variation via DMAIC, SPC control charts, and DOE.',
    axisIds: ['manufacturing-production', 'quality-reliability'],
  },
  {
    code: 'CQE',
    nameAr: 'مهندس الجودة المعتمد (CQE)',
    nameEn: 'Certified Quality Engineer (CQE)',
    issuer: 'ASQ',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'أنظمة إدارة الجودة، الرقابة الإحصائية SPC، تصميم التجارب DOE، وتحليل تكاليف الجودة COPQ.',
    focusEn: 'Quality systems, Statistical Process Control (SPC), DOE, metrology, and Cost of Quality (COPQ).',
    axisIds: ['quality-reliability'],
  },
  {
    code: 'CRE',
    nameAr: 'مهندس الاعتمادية المعتمد (CRE)',
    nameEn: 'Certified Reliability Engineer (CRE)',
    issuer: 'ASQ',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'تحليل أنماط الفشل FMEA وشجرة الأخطاء FTA، مؤشرات MTBF/MTTR، وهندسة الصيانة التنبؤية.',
    focusEn: 'Reliability modeling, FMEA, Fault Tree Analysis (FTA), MTBF/MTTR analysis, and maintainability.',
    axisIds: ['quality-reliability'],
  },
  {
    code: 'CPIM',
    nameAr: 'التخطيط وإدارة المخزون المعتمد (CPIM)',
    nameEn: 'Certified in Planning & Inventory Management (CPIM)',
    issuer: 'ASCM / APICS',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'تخطيط الإنتاج MPS وMRP، جدولة العمليات، التنبؤ بالطلب، والتحكم في المخزون.',
    focusEn: 'Master production scheduling (MPS/MRP), capacity planning, demand forecasting, and inventory control.',
    axisIds: ['manufacturing-production', 'supply-chain-logistics'],
  },
  {
    code: 'CSCP',
    nameAr: 'محترف سلاسل الإمداد المعتمد (CSCP)',
    nameEn: 'Certified Supply Chain Professional (CSCP)',
    issuer: 'ASCM / APICS',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'تصميم شبكات التوريد العالمية، اللوجستيات، المشتريات، وإدارة علاقات الموردين.',
    focusEn: 'End-to-end global supply chain design, distribution logistics, sourcing, and supplier resilience.',
    axisIds: ['supply-chain-logistics'],
  },
  {
    code: 'CLTD',
    nameAr: 'شهادة اللوجستيات والنقل والتوزيع المعتمدة (CLTD)',
    nameEn: 'Certified in Logistics, Transportation and Distribution (CLTD)',
    issuer: 'ASCM / APICS',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'إدارة المستودعات، النقل الدولي والداخلي، شبكات التوزيع، والخدمات اللوجستية العكسية.',
    focusEn: 'Warehouse operations, freight transportation, distribution networks, and reverse logistics.',
    axisIds: ['supply-chain-logistics'],
  },
  {
    code: 'Lean CLSS',
    nameAr: 'شهادة التصنيع الرشيق (Lean Certification / CLSS)',
    nameEn: 'Lean Certification (CLSS)',
    issuer: 'SME / ASQ',
    level: 'intermediate',
    levelLabelAr: 'متوسط',
    levelLabelEn: 'Intermediate',
    focusAr: 'إزالة الهدر السبعة، خرائط تدفق القيمة VSM، نظام السحب Kanban، وتحسين Kaizen.',
    focusEn: 'Eliminating the seven wastes, value stream mapping (VSM), Kanban pull systems, and Kaizen.',
    axisIds: ['manufacturing-production'],
  },
  {
    code: 'ISO 9001 LA',
    nameAr: 'مدقق رئيسي لنظام الجودة ISO 9001',
    nameEn: 'ISO 9001 Lead Auditor',
    issuer: 'IRCA / BSI / SGS',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'بناء وتدقيق أنظمة إدارة الجودة الشاملة وضمان المطابقة للمعايير الدولية.',
    focusEn: 'Building, auditing, and certifying Quality Management Systems (QMS) against international standards.',
    axisIds: ['quality-reliability'],
  },
  {
    code: 'OSHA 30-Hr',
    nameAr: 'شهادة السلامة الصناعية OSHA 30 ساعة',
    nameEn: 'OSHA 30-Hour General Industry',
    issuer: 'OSHA',
    level: 'beginner',
    levelLabelAr: 'مبتدئ',
    levelLabelEn: 'Beginner',
    focusAr: 'مبادئ السلامة والصحة المهنية، تحليل مخاطر المهام JSA، والوقاية من الحوادث.',
    focusEn: 'Foundational workplace safety standards, hazard identification (JSA), and injury prevention.',
    axisIds: ['human-factors-hse'],
  },
  {
    code: 'CPE / AEP',
    nameAr: 'أخصائي ومهندس الأرغونوميكس المعتمد (CPE / AEP)',
    nameEn: 'Certified Professional Ergonomist (CPE / AEP)',
    issuer: 'BCPE',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'الأرغونوميكس الفيزيائي والمعرفي، تقييمات REBA/RULA/NIOSH، وتصميم محطات العمل وواجهات HMI.',
    focusEn: 'Physical & cognitive ergonomics, REBA/RULA/NIOSH analysis, anthropometry, and HMI workstation design.',
    axisIds: ['human-factors-hse'],
  },
  {
    code: 'CSP / NEBOSH',
    nameAr: 'محترف السلامة المعتمد وNEBOSH للسلامة المهنية',
    nameEn: 'Certified Safety Professional (CSP) & NEBOSH',
    issuer: 'BCSP / NEBOSH',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'إدارة الصحة والسلامة المهنية، تقييم المخاطر المنهجي، والامتثال لأنظمة ISO 45001 والوقاية من الحوادث.',
    focusEn: 'Occupational health & safety governance, workplace risk assessment, ISO 45001, and hazard control.',
    axisIds: ['human-factors-hse'],
  },
  {
    code: 'CAPM',
    nameAr: 'مساعد محترف إدارة المشاريع (CAPM)',
    nameEn: 'Certified Associate in Project Management (CAPM)',
    issuer: 'PMI',
    level: 'intermediate',
    levelLabelAr: 'متوسط',
    levelLabelEn: 'Intermediate',
    focusAr: 'أساسيات إدارة المشاريع الهندسية، بناء WBS، المسار الحرج CPM، ومراقبة التكلفة والجدول الزمني.',
    focusEn: 'Core engineering project management, WBS, CPM scheduling, and cost/schedule baseline fundamentals.',
    axisIds: ['engineering-management-economics'],
  },
  {
    code: 'PEM',
    nameAr: 'مدير الهندسة المحترف المعتمد (PEM)',
    nameEn: 'Certified Professional Engineering Manager (PEM)',
    issuer: 'ASEM',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'القيادة الهندسية، التخطيط الاستراتيجي، الاقتصاد الهندسي، وإدارة المخاطر والمحافظ التقنية.',
    focusEn: 'Engineering leadership, strategic planning, engineering economics, and technical portfolio risk management.',
    axisIds: ['engineering-management-economics'],
  },
  {
    code: 'CAP / aCAP',
    nameAr: 'محترف التحليلات المعتمد وبحوث العمليات (CAP / OR & Simulation)',
    nameEn: 'Certified Analytics Professional (CAP) & OR / DES Tracks',
    issuer: 'INFORMS / Coursera / edX',
    level: 'intermediate_advanced',
    levelLabelAr: 'متوسط / متقدم',
    levelLabelEn: 'Intermediate / Advanced',
    focusAr:
      'بحوث العمليات، البرمجة الخطية والصحيحة، المحاكاة بالأحداث المتقطعة DES، ونمذجة التحسين وتحليلات البيانات.',
    focusEn:
      'Operations Research, Linear/Integer Programming, Discrete-Event Simulation (DES), Optimization Modeling, and Data Analytics.',
    axisIds: ['operations-research', 'systems-data-analytics'],
  },
  {
    code: 'INCOSE ASEP / CSEP',
    nameAr: 'مهندس النظم المعتمد (INCOSE ASEP / CSEP)',
    nameEn: 'INCOSE Associate / Certified Systems Engineering Professional (ASEP / CSEP)',
    issuer: 'INCOSE',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'هندسة المتطلبات، معمارية النظم المعقدة، نمذجة SysML، والتحقق والمطابقة V&V عبر دورة حياة النظام.',
    focusEn: 'Requirements engineering, complex system architecture, SysML modeling, and full-lifecycle V&V.',
    axisIds: ['systems-data-analytics'],
  },
  {
    code: 'CMRP',
    nameAr: 'محترف الصيانة والاعتمادية المعتمد (CMRP)',
    nameEn: 'Certified Maintenance & Reliability Professional (CMRP)',
    issuer: 'SMRP',
    level: 'advanced',
    levelLabelAr: 'متقدم',
    levelLabelEn: 'Advanced',
    focusAr: 'إدارة توافر المعدات، مؤشرات MTBF/MTTR، الصيانة الوقائية والتنبؤية، وTPM/RCM.',
    focusEn: 'Asset reliability, MTBF/MTTR performance, predictive maintenance, TPM, and RCM programs.',
    axisIds: ['quality-reliability'],
  },
];

import type { AppLang } from '../i18n/translations';

export type DepartmentId =
  | 'accounting'
  | 'business-administration'
  | 'human-resources'
  | 'industrial-engineering'
  | 'marketing-sales';

export type DepartmentStatus = 'available' | 'auditing' | 'soon';

export interface DepartmentModulePreview {
  labelAr: string;
  labelEn: string;
  to?: string;
}

export interface Department {
  id: DepartmentId;
  index: string;
  slug: string;
  status: DepartmentStatus;
  statusAr: string;
  statusEn: string;
  navLabelAr: string;
  navLabelEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  modules: DepartmentModulePreview[];
}

export interface QuickGoalRoute {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  departmentLabelAr: string;
  departmentLabelEn: string;
  status: DepartmentStatus;
  to: string;
}

export const DEPARTMENTS: Department[] = [
  {
    id: 'accounting',
    index: '01',
    slug: 'accounting',
    status: 'auditing',
    statusAr: 'قيد التدقيق والإعداد',
    statusEn: 'Under Audit & Setup',
    navLabelAr: 'المحاسبة',
    navLabelEn: 'Accounting',
    titleAr: 'قسم المحاسبة',
    titleEn: 'Accounting',
    summaryAr: 'الأنظمة والنماذج المالية والمحاسبية والدورة المستندية والتقارير الدورية.',
    summaryEn:
      'Financial accounting models, documentary cycles, ledgers, and structured periodic reporting.',
    modules: [
      { labelAr: 'دفتر اليومية والدورة المستندية (قريباً)', labelEn: 'General Ledger & Documentary Cycle (Planned)' },
      { labelAr: 'ميزان المراجعة والتسويات الجردية (قريباً)', labelEn: 'Trial Balance & Adjustments (Planned)' },
      { labelAr: 'قائمة الدخل والتدفقات النقدية (قريباً)', labelEn: 'Income & Cash Flow Statements (Planned)' },
    ],
  },
  {
    id: 'business-administration',
    index: '02',
    slug: 'business-administration',
    status: 'soon',
    statusAr: 'قريباً',
    statusEn: 'Coming Soon',
    navLabelAr: 'إدارة الأعمال',
    navLabelEn: 'Business Admin',
    titleAr: 'قسم إدارة الأعمال',
    titleEn: 'Business Administration',
    summaryAr: 'تخطيط العمليات الإدارية، مؤشرات الأداء، وهيكلة القرارات التشغيلية.',
    summaryEn:
      'Operational planning frameworks, performance indicators, and structured management decision tools.',
    modules: [
      { labelAr: 'لوحة مؤشرات الأداء التنفيذية KPIs (قريباً)', labelEn: 'Executive KPI Scorecards (Planned)' },
      { labelAr: 'مصفوفة الأولويات وتخطيط العمليات (قريباً)', labelEn: 'Operational Planning Matrix (Planned)' },
    ],
  },
  {
    id: 'human-resources',
    index: '03',
    slug: 'human-resources',
    status: 'auditing',
    statusAr: 'قيد التدقيق والإعداد',
    statusEn: 'Under Audit & Setup',
    navLabelAr: 'الموارد البشرية',
    navLabelEn: 'Human Resources',
    titleAr: 'قسم الموارد البشرية',
    titleEn: 'Human Resources',
    summaryAr: 'شؤون الموظفين، الحضور والانصراف، الرواتب، وتنظيم اللوائح والسياسات.',
    summaryEn:
      'Personnel records, attendance and leave tracking, payroll models, and workforce policy structures.',
    modules: [
      { labelAr: 'حاسبة مسيرات الرواتب والضمان (قريباً)', labelEn: 'Payroll & Social Security Sheet (Planned)' },
      { labelAr: 'جدول الحضور والإجازات ونهاية الخدمة (قريباً)', labelEn: 'Attendance, Leave & EOSB Tracker (Planned)' },
    ],
  },
  {
    id: 'industrial-engineering',
    index: '04',
    slug: 'industrial-engineering',
    status: 'available',
    statusAr: 'متاح الآن',
    statusEn: 'Available Now',
    navLabelAr: 'الهندسة الصناعية',
    navLabelEn: 'Industrial Eng.',
    titleAr: 'قسم الهندسة الصناعية',
    titleEn: 'Industrial Engineering',
    summaryAr: 'تحليل العمليات الإنتاجية، قياس الكفاءة، سلاسل الإمداد، وتحسين الجودة.',
    summaryEn:
      'Production workflow analysis, operational efficiency measurement, supply chain systems, and quality control.',
    modules: [
      {
        labelAr: 'شجرة القرارات وقيمة المعلومات التامة (EVPI)',
        labelEn: 'Decision Tree & EVPI Analyzer',
        to: '/departments/industrial-engineering/operations-research/decision-tree-evpi',
      },
      {
        labelAr: 'الفرز والتقييم والقرار (Sort, Score & Decide)',
        labelEn: 'Sort, Score & Decide (Calibrated Triage)',
        to: '/departments/industrial-engineering/decision-triage',
      },
      {
        labelAr: 'حزمة OptiTools (الورديات · النقل · خلطة المنتجات)',
        labelEn: 'OptiTools Suite (Shifts · Transport · Product Mix)',
        to: '/departments/industrial-engineering/operations-research/optitools-bundle',
      },
      {
        labelAr: 'محاكاة مونت كارلو للمخاطر (5,000 تجربة)',
        labelEn: 'Monte Carlo Risk Simulator (5,000 Trials)',
        to: '/departments/industrial-engineering/operations-research/monte-carlo',
      },
      {
        labelAr: 'حاسبة صفوف الانتظار Erlang C',
        labelEn: 'Erlang C Queueing & Staffing Calculator',
        to: '/departments/industrial-engineering/operations-research/queueing',
      },
      {
        labelAr: 'موازنة خط التجميع (Takt Time & RPW)',
        labelEn: 'Assembly Line Balancing (Takt & RPW)',
        to: '/departments/industrial-engineering/calculators/line-balancing',
      },
      {
        labelAr: 'ضبط الجودة وخرائط التحكم (SPC · X̄-R · Cpk)',
        labelEn: 'SPC Process Capability & X̄-R Control Charts',
        to: '/departments/industrial-engineering/calculators/spc',
      },
      {
        labelAr: 'العمليات المستدامة وبصمة الكربون (CO₂e & LCA)',
        labelEn: 'Sustainable Operations & Carbon Footprint (CO₂e)',
        to: '/departments/industrial-engineering/calculators/sustainable-ie',
      },
      {
        labelAr: 'مختبر سلاسل الإمداد وخريطة شبكة التوزيع (EOQ + Network)',
        labelEn: 'Supply Chain Studio (EOQ & Network Map)',
        to: '/departments/industrial-engineering/supply-chain-logistics',
      },
      {
        labelAr: 'حاسبات الهندسة الصناعية الشاملة',
        labelEn: 'Full Industrial Calculators Suite',
        to: '/departments/industrial-engineering/calculators',
      },
      {
        labelAr: 'المحور التطبيقي: المشروع الأكاديمي المتكامل (الطاقة · البيانات · بحوث العمليات)',
        labelEn: 'Applied Capstone: Integrated IE & Renewable Energy Project',
        to: '/departments/industrial-engineering/academic-project',
      },
      {
        labelAr: 'موسوعة الهندسة الصناعية الشاملة (19 تخصصاً)',
        labelEn: '19-Discipline Industrial Engineering Encyclopedia',
        to: '/departments/industrial-engineering',
      },
    ],
  },
  {
    id: 'marketing-sales',
    index: '05',
    slug: 'marketing-sales',
    status: 'soon',
    statusAr: 'قريباً',
    statusEn: 'Coming Soon',
    navLabelAr: 'التسويق والمبيعات',
    navLabelEn: 'Marketing & Sales',
    titleAr: 'قسم التسويق والمبيعات',
    titleEn: 'Marketing & Sales',
    summaryAr: 'تحليل قمع المبيعات، تسعير العروض، عائد الحملات التسويقية، ومتابعة الأهداف البيعية.',
    summaryEn:
      'Sales funnel analytics, pricing models, marketing campaign ROI, and sales quota tracking.',
    modules: [
      {
        labelAr: 'تحليل قمع المبيعات ومعدلات التحويل (قريباً)',
        labelEn: 'Sales Funnel & Conversion Rate Tracker (Planned)',
      },
      {
        labelAr: 'حاسبة تكلفة الاستحواذ والعائد CAC / LTV / ROI (قريباً)',
        labelEn: 'CAC, LTV & Campaign ROI Calculator (Planned)',
      },
      {
        labelAr: 'حاسبة العمولات وتحقيق الأهداف البيعية (قريباً)',
        labelEn: 'Sales Quota & Commission Model (Planned)',
      },
    ],
  },
];

export const QUICK_GOAL_ROUTES: QuickGoalRoute[] = [
  {
    id: 'investment-decision',
    titleAr: 'تحليل قرار استثماري وشجرة القرارات',
    titleEn: 'Analyze a Strategic Investment & EVPI',
    descAr: 'قارن البدائل والاحتمالات واحسب القيمة المتوقعة المثلى EMV* والحد الأقصى لتكلفة الدراسات (EVPI).',
    descEn: 'Compare strategic options, calculate rollback EMV*, and determine maximum research budget (EVPI).',
    departmentLabelAr: 'الهندسة الصناعية · متاح الآن',
    departmentLabelEn: 'Industrial Eng. · Available Now',
    status: 'available',
    to: '/departments/industrial-engineering/operations-research/decision-tree-evpi',
  },
  {
    id: 'industrial-optimization',
    titleAr: 'تخطيط هندسي وجدولة الورديات والنقل',
    titleEn: 'Optimize Shifts, Shipping & Product Mix',
    descAr: 'أدوات البرمجة الخطية والصحيحة للورديات وتوزيع المستودعات وتعظيم أرباح المصانع.',
    descEn: 'Linear and integer programming tools for shift rosters, freight routing, and production mix.',
    departmentLabelAr: 'الهندسة الصناعية · متاح الآن',
    departmentLabelEn: 'Industrial Eng. · Available Now',
    status: 'available',
    to: '/departments/industrial-engineering/operations-research/optitools-bundle',
  },
  {
    id: 'risk-queueing',
    titleAr: 'قياس مخاطر المشاريع وصفوف الانتظار',
    titleEn: 'Simulate Project Risk & Service Queues',
    descAr: 'محاكاة مونت كارلو لتقدير احتمال الخسارة أو حاسبة Erlang C لتحديد طاقم الخدمة.',
    descEn: 'Run Monte Carlo risk trials or size service staffing teams using M/M/c Erlang C.',
    departmentLabelAr: 'الهندسة الصناعية · متاح الآن',
    departmentLabelEn: 'Industrial Eng. · Available Now',
    status: 'available',
    to: '/departments/industrial-engineering/operations-research/monte-carlo',
  },
  {
    id: 'decision-triage',
    titleAr: 'فرز وتقييم المشاريع وتقارير الجودة (Sort, Score & Decide)',
    titleEn: 'Sort, Score & Decide: Proposal & Quality Triage',
    descAr: 'تقييم الطلبات عبر بوابات نعم/لا الاحتمالية، تصنيف مسار المعالجة، وترتيب الأولوية حسب سلم الدرجات.',
    descEn: 'Screen proposals and CAPA reports with calibrated yes/no checks, routing choices, and rubric scoring.',
    departmentLabelAr: 'الهندسة الصناعية · متاح الآن',
    departmentLabelEn: 'Industrial Eng. · Available Now',
    status: 'available',
    to: '/departments/industrial-engineering/decision-triage',
  },
  {
    id: 'accounting-modeling',
    titleAr: 'نمذجة محاسبية وتقارير مالية',
    titleEn: 'Accounting Modeling & Financial Reports',
    descAr: 'مساحة قسم المحاسبة المجهزة لبناء القيود وموازين المراجعة وفق قواعد التدقيق الصارمة.',
    descEn: 'Dedicated Accounting workspace structured for ledgers, trial balances, and audited reporting.',
    departmentLabelAr: 'قسم المحاسبة · قيد التدقيق',
    departmentLabelEn: 'Accounting · Under Audit',
    status: 'auditing',
    to: '/departments/accounting',
  },
  {
    id: 'payroll-hr',
    titleAr: 'حساب رواتب وضمان وشؤون موظفين',
    titleEn: 'Payroll, Social Security & HR Compliance',
    descAr: 'مساحة الموارد البشرية المصممة لنماذج الرواتب والحضور وتنظيم اللوائح والسياسات.',
    descEn: 'Human Resources workspace structured for payroll sheets, attendance tracking, and compliance.',
    departmentLabelAr: 'الموارد البشرية · قيد التدقيق',
    departmentLabelEn: 'Human Resources · Under Audit',
    status: 'auditing',
    to: '/departments/human-resources',
  },
  {
    id: 'business-planning',
    titleAr: 'تخطيط إداري ومؤشرات الأداء',
    titleEn: 'Business Operations & KPI Planning',
    descAr: 'مساحة إدارة الأعمال لهيكلة مؤشرات الأداء وخطط التشغيل الدورية.',
    descEn: 'Business Administration workspace for operational planning frameworks and KPI tracking.',
    departmentLabelAr: 'إدارة الأعمال · قريباً',
    departmentLabelEn: 'Business Admin · Coming Soon',
    status: 'soon',
    to: '/departments/business-administration',
  },
];

export function getDepartmentBySlug(slug?: string): Department | undefined {
  return DEPARTMENTS.find((dept) => dept.slug === slug);
}

export function getDepartmentTitle(dept: Department, lang: AppLang): string {
  return lang === 'ar' ? dept.titleAr : dept.titleEn;
}

export function getDepartmentNavLabel(dept: Department, lang: AppLang): string {
  return lang === 'ar' ? dept.navLabelAr : dept.navLabelEn;
}

export function getDepartmentSummary(dept: Department, lang: AppLang): string {
  return lang === 'ar' ? dept.summaryAr : dept.summaryEn;
}

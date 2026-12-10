export type AppLang = 'ar' | 'en';

export interface TranslationSchema {
  meta: {
    title: string;
    description: string;
  };
  brand: {
    wordmark: string;
    secondaryWordmark: string;
    tagline: string;
    logoAlt: string;
  };
  nav: {
    ariaLabel: string;
    mobileAriaLabel: string;
    home: string;
    departments: string;
    methodology: string;
    openMenu: string;
    closeMenu: string;
    switchLangLabel: string;
    switchLangAria: string;
  };
  home: {
    heroHeadline: string;
    heroDescription: string;
    heroCta: string;
    heroAuditCta: string;
    quickGoalHeading: string;
    quickGoalSubheading: string;
    quickGoalAction: string;
    departmentsTitle: string;
    departmentsSubtitle: string;
    departmentsCount: string;
    readyToolsLabel: string;
    plannedModulesLabel: string;
    enterDepartment: string;
  };
  department: {
    backToHome: string;
    readyTitle: string;
    readyDescriptionPrefix: string;
    readyDescriptionSuffix: string;
    switchHeading: string;
  };
  ie: {
    docBadgeTitle: string;
    generalDefinitionLabel: string;
    scientificFoundationLabel: string;
    axesSectionTitle: string;
    allAxesTab: string;
    axisTabPrefix: string;
    searchPlaceholder: string;
    clearSearch: string;
    showingCountLabel: string;
    noResultsTitle: string;
    noResultsReset: string;
    functionLabel: string;
    objectivesLabel: string;
    importanceLabel: string;
    scientificColLabel: string;
    softwareColLabel: string;
    excelColLabel: string;
    sharedExcelTitle: string;
    summaryTableTitle: string;
    summaryColAxis: string;
    summaryColSoftware: string;
    openDetailedAxisCta: string;
    profileSectionTitle: string;
    dailyTasksLabel: string;
    workEnvLabel: string;
    requiredSoftwareLabel: string;
    certificationsLabel: string;
    coursesSectionTitle: string;
    coursesSectionSubtitle: string;
    certSectionTitle: string;
    certSectionSubtitle: string;
    viewAllSections: string;
    viewIeSubSection: string;
    viewAxesSection: string;
    viewCoursesSection: string;
    viewCertsSection: string;
    viewToolsSection: string;
    viewCalculatorsSection: string;
    viewDownloadsSection: string;
    viewVideosSection: string;
    viewDiscussionsSection: string;
    viewQuizzesSection: string;
    viewAboutSection: string;
    ieSubSectionTitle: string;
    ieSubSectionSubtitle: string;
    pillarsSectionTitle: string;
    toolsAndExcelTitle: string;
    filterAllPricing: string;
    filterFree: string;
    filterFreemium: string;
    filterPaid: string;
    filterCertOnly: string;
    filterAllLevels: string;
    levelBeginner: string;
    levelIntermediate: string;
    levelAdvanced: string;
    visitResource: string;
  };
  orDetail: {
    breadcrumbTitle: string;
    backToIe: string;
    pageTitle: string;
    pageSubtitle: string;
    tabAll: string;
    tabSectors: string;
    tabOptimization: string;
    tabSimulation: string;
    tabRisk: string;
    tabRoadmap: string;
    sec1Title: string;
    colSector: string;
    colApplication: string;
    jobTitlesLabel: string;
    sec2Title: string;
    optModelsHeading: string;
    optSoftwareHeading: string;
    colSoftware: string;
    colActualUsage: string;
    optExcelHeading: string;
    sec3Title: string;
    simWhenHeading: string;
    simTypesHeading: string;
    simSoftwareHeading: string;
    colUsage: string;
    simExcelHeading: string;
    sec4Title: string;
    riskConceptsHeading: string;
    riskSoftwareHeading: string;
    riskExcelHeading: string;
    sec5Title: string;
    sec6Title: string;
    profileTitle: string;
  };
  footer: {
    rights: string;
    switchLangPrompt: string;
  };
}

export const TRANSLATIONS: Record<AppLang, TranslationSchema> = {
  ar: {
    meta: {
      title: 'مُحْكَمْوِير | MuhkamWare — الهندسة في كل حل',
      description:
        'منصة مُحْكَمْوِير (MuhkamWare) مجانية تماماً 100% ثنائية اللغة للأقسام الإدارية والهندسية: المحاسبة، إدارة الأعمال، الموارد البشرية، الهندسة الصناعية، والتسويق والمبيعات.',
    },
    brand: {
      wordmark: 'مُحْكَمْوِير',
      secondaryWordmark: 'MuhkamWare',
      tagline: 'الهندسة في كل حل',
      logoAlt: 'شعار مُحْكَمْوِير — MuhkamWare',
    },
    nav: {
      ariaLabel: 'الأقسام الرئيسية',
      mobileAriaLabel: 'قائمة التنقل للهواتف',
      home: 'الرئيسية',
      departments: 'الأقسام الرئيسية',
      methodology: 'منهجية التدقيق',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      switchLangLabel: 'English',
      switchLangAria: 'التبديل إلى اللغة الإنجليزية',
    },
    home: {
      heroHeadline: 'مُحْكَمْوِير — بنية معيارية للأقسام الإدارية والهندسية',
      heroDescription:
        'منصة مجانية تماماً 100% ثنائية اللغة (عربي / إنجليزي) بدون اشتراكات أو رسوم أو تسجيل دخول، مبنية على خمسة أقسام رئيسية متخصصة: المحاسبة، إدارة الأعمال، الموارد البشرية، الهندسة الصناعية، والتسويق والمبيعات. كل نموذج مزوّد بفصل صارم بين المدخلات والمعادلات وأوراق فحص ذاتي موثقة.',
      heroCta: 'استعراض الأقسام الرئيسية',
      heroAuditCta: 'منهجية التدقيق والمعايير',
      quickGoalHeading: 'دليل التوجيه السريع: ما الذي تريد إنجازه الآن؟',
      quickGoalSubheading: 'اختر هدفك للانتقال مباشرة إلى الأداة التفاعلية أو مساحة القسم المناسبة.',
      quickGoalAction: 'الانتقال إلى الأداة / القسم',
      departmentsTitle: 'الأقسام الرئيسية وحالة الجاهزية',
      departmentsSubtitle:
        'يُطوَّر كل قسم بشكل مستقل مع مؤشر واضح لحالته والأدوات الجاهزة بداخله باللغتين العربية والإنجليزية.',
      departmentsCount: '5 أقسام أساسية',
      readyToolsLabel: 'الأدوات التفاعلية الجاهزة:',
      plannedModulesLabel: 'النماذج المجدولة للإعداد والتدقيق:',
      enterDepartment: 'الدخول إلى القسم',
    },
    department: {
      backToHome: 'العودة إلى الأقسام الرئيسية',
      readyTitle: 'مساحة القسم جاهزة للتطوير والبناء',
      readyDescriptionPrefix: 'تم تأسيس البنية الأساسية لـ «',
      readyDescriptionSuffix:
        '» باللغتين العربية والإنجليزية دون إضافة أي بيانات أو نماذج غير مدققة. يمكنك الآن تحديد أول نموذج أو أداة أو معادلة تريد بناءها داخل هذا القسم لنعمل على إعدادها وتدقيقها معاً.',
      switchHeading: 'التنقل بين الأقسام الرئيسية',
    },
    ie: {
      docBadgeTitle: 'الوثيقة الموحدة: أقسام ومجالات الهندسة الصناعية',
      generalDefinitionLabel: 'التعريف العام',
      scientificFoundationLabel: 'الأساس العلمي المشترك',
      axesSectionTitle: 'المحاور السبعة للهندسة الصناعية',
      allAxesTab: 'جميع المحاور (7)',
      axisTabPrefix: 'المحور',
      searchPlaceholder: 'ابحث في المحاور، المفاهيم العلمية، البرامج، أو نماذج Excel...',
      clearSearch: 'مسح البحث',
      showingCountLabel: 'المجالات المعروضة',
      noResultsTitle: 'لا توجد نتائج مطابقة لعبارة البحث الحالية.',
      noResultsReset: 'إعادة ضبط الفلتر',
      functionLabel: 'الوظيفة',
      objectivesLabel: 'الأهداف',
      importanceLabel: 'الأهمية',
      scientificColLabel: 'الأساس العلمي',
      softwareColLabel: 'البرامج المتخصصة',
      excelColLabel: 'نماذج Excel',
      sharedExcelTitle: 'أهم مهارات Excel المشتركة بين كل المحاور',
      summaryTableTitle: 'ملخص سريع: البرنامج الأهم لكل محور',
      summaryColAxis: 'المحور',
      summaryColSoftware: 'أهم البرامج للبدء',
      openDetailedAxisCta: 'فتح الدليل التفصيلي للمحور',
      profileSectionTitle: 'الملف المهني والتطبيقي للتخصص',
      dailyTasksLabel: 'المهام اليومية والعملية للمتخصص',
      workEnvLabel: 'بيئة العمل',
      requiredSoftwareLabel: 'البرامج والبرمجيات المطلوبة',
      certificationsLabel: 'الشهادات والدورات الداعمة',
      coursesSectionTitle: 'المصادر والكورسات التعليمية المعتمدة (مجانية ومدفوعة)',
      coursesSectionSubtitle: 'فلترة المصادر والكورسات حسب المحور الهندسي، التكلفة، وتوفر الشهادة.',
      certSectionTitle: 'الشهادات المهنية المعتمدة في الهندسة الصناعية',
      certSectionSubtitle: 'أبرز الشهادات الدولية مصنفة حسب الجهة المانحة، المستوى، والمحور المرتبط.',
      viewAllSections: 'عرض الموسوعة كاملة',
      viewIeSubSection: 'الهندسة الصناعية',
      viewAxesSection: 'المحاور الـ 7 والتخصصات الـ 19',
      viewCoursesSection: 'الكورسات والمصادر',
      viewCertsSection: 'الشهادات المهنية',
      viewToolsSection: 'Excel والبرامج',
      viewCalculatorsSection: 'الحاسبات المدمجة (OEE / EOQ / MTBF)',
      viewDownloadsSection: 'نماذج Excel (/downloads)',
      viewVideosSection: 'الفيديوهات التعليمية',
      viewDiscussionsSection: 'غرف النقاش (طلاب ومهندسون)',
      viewQuizzesSection: 'الاختبارات الذاتية',
      viewAboutSection: 'من نحن',
      ieSubSectionTitle: 'القسم الفرعي: الهندسة الصناعية',
      ieSubSectionSubtitle: 'البنية المعرفية الكاملة: الركائز العلمية السبع، المحاور السبعة وتخصصاتها الـ 19، البرامج المتخصصة، ونماذج Excel التطبيقية.',
      pillarsSectionTitle: 'الركائز العلمية السبع المشتركة',
      toolsAndExcelTitle: 'الأدوات الهندسية ونماذج Excel',
      filterAllPricing: 'الكل (مجاني ومدفوع)',
      filterFree: 'مجاني بالكامل',
      filterFreemium: 'تدقيق مجاني / شهادة مدفوعة',
      filterPaid: 'مدفوع',
      filterCertOnly: 'بشهادة فقط',
      filterAllLevels: 'جميع المستويات',
      levelBeginner: 'مبتدئ',
      levelIntermediate: 'متوسط',
      levelAdvanced: 'متقدم',
      visitResource: 'فتح المنصة التعليمية',
    },
    orDetail: {
      breadcrumbTitle: 'المحور الأول: بحوث العمليات وعلوم القرار',
      backToIe: 'العودة إلى الهندسة الصناعية',
      pageTitle: 'المحور الأول: بحوث العمليات وعلوم القرار (بالتفصيل)',
      pageSubtitle:
        'مرجع تفصيلي للتطبيقات القطاعية الفعلية، نماذج التحسين والبرمجة الرياضية، المحاكاة الحاسوبية، تحليل المخاطر واتخاذ القرار، وهياكل نماذج Excel المطلوبة.',
      tabAll: 'عرض الكل (1–6)',
      tabSectors: 'أولاً: الاستخدام الفعلي',
      tabOptimization: 'ثانياً: التحسين والبرمجة',
      tabSimulation: 'ثالثاً: المحاكاة',
      tabRisk: 'رابعاً: المخاطر والقرار',
      tabRoadmap: 'خامساً وسادساً: المتطلبات والمسار',
      sec1Title: 'أولاً: أين تستخدمه الشركات فعلياً؟',
      colSector: 'القطاع',
      colApplication: 'التطبيق',
      jobTitlesLabel: 'المسميات الوظيفية',
      sec2Title: 'ثانياً: التحسين والبرمجة الرياضية',
      optModelsHeading: 'أنواع النماذج وتطبيقاتها',
      optSoftwareHeading: 'البرامج ودور كل منها',
      colSoftware: 'البرنامج',
      colActualUsage: 'الاستخدام الفعلي',
      optExcelHeading: 'نماذج Excel المطلوبة وهيكلها (7 نماذج)',
      sec3Title: 'ثالثاً: المحاكاة الحاسوبية',
      simWhenHeading: 'متى تُستخدم؟',
      simTypesHeading: 'أنواع المحاكاة',
      simSoftwareHeading: 'برامج المحاكاة',
      colUsage: 'الاستخدام',
      simExcelHeading: 'نماذج Excel للمحاكاة والصفوف',
      sec4Title: 'رابعاً: تحليل المخاطر واتخاذ القرار',
      riskConceptsHeading: 'المفاهيم الأساسية',
      riskSoftwareHeading: 'البرامج المتخصصة',
      riskExcelHeading: 'نماذج Excel لتحليل المخاطر والقرار',
      sec5Title: 'خامساً: المتطلبات العلمية لهذا المحور',
      sec6Title: 'سادساً: مسار تعلم مقترح',
      profileTitle: 'الملف المهني: الوظيفة والهدف، الأهمية، المهام اليومية، بيئة العمل، البرامج، والشهادات',
    },
    footer: {
      rights: 'الهندسة في كل حل · منصة مجانية تماماً 100% للجميع',
      switchLangPrompt: 'English',
    },
  },
  en: {
    meta: {
      title: 'MuhkamWare | مُحْكَمْوِير — Precision in Every Solution',
      description:
        'MuhkamWare is a 100% free bilingual platform for Accounting, Business Administration, Human Resources, Industrial Engineering, and Marketing & Sales.',
    },
    brand: {
      wordmark: 'MuhkamWare',
      secondaryWordmark: 'مُحْكَمْوِير',
      tagline: 'Precision in Every Solution',
      logoAlt: 'MuhkamWare Logo',
    },
    nav: {
      ariaLabel: 'Main Departments',
      mobileAriaLabel: 'Mobile Navigation Menu',
      home: 'Home',
      departments: 'Main Departments',
      methodology: 'Audit Standards',
      openMenu: 'Open Menu',
      closeMenu: 'Close Menu',
      switchLangLabel: 'العربية',
      switchLangAria: 'Switch to Arabic',
    },
    home: {
      heroHeadline: 'MuhkamWare — Structured Architecture for Business & Engineering',
      heroDescription:
        'A 100% free bilingual (Arabic / English) platform with no fees, subscriptions, or sign-up required, organized into five dedicated departments: Accounting, Business Administration, Human Resources, Industrial Engineering, and Marketing & Sales. Every model separates editable inputs from locked formulas with built-in audit checks.',
      heroCta: 'Explore Main Departments',
      heroAuditCta: 'Audit & Standards Methodology',
      quickGoalHeading: 'Quick Goal Navigator: What would you like to calculate today?',
      quickGoalSubheading: 'Select your objective to jump directly to the verified tool or department workspace.',
      quickGoalAction: 'Open Tool / Department',
      departmentsTitle: 'Main Departments & Readiness Status',
      departmentsSubtitle:
        'Each department is developed independently with a clear readiness status and direct access to audited bilingual tools.',
      departmentsCount: '5 Core Departments',
      readyToolsLabel: 'Ready Interactive Tools:',
      plannedModulesLabel: 'Modules Under Audit & Setup:',
      enterDepartment: 'Open Department',
    },
    department: {
      backToHome: 'Back to Main Departments',
      readyTitle: 'Department Workspace Ready for Development',
      readyDescriptionPrefix: 'The foundational bilingual structure for ',
      readyDescriptionSuffix:
        ' is established without any unverified data or placeholder models. Specify the first tool, template, or formula set you want to build inside this department so we can develop and audit it together.',
      switchHeading: 'Switch Between Main Departments',
    },
    ie: {
      docBadgeTitle: 'Unified Reference: Industrial Engineering Axes & Disciplines',
      generalDefinitionLabel: 'General Definition',
      scientificFoundationLabel: 'Common Scientific Foundation',
      axesSectionTitle: 'Seven Core Axes of Industrial Engineering',
      allAxesTab: 'All Axes (7)',
      axisTabPrefix: 'Axis',
      searchPlaceholder: 'Search axes, scientific concepts, software, or Excel models...',
      clearSearch: 'Clear Search',
      showingCountLabel: 'Sub-disciplines shown',
      noResultsTitle: 'No matching disciplines or tools found for your query.',
      noResultsReset: 'Reset Filter',
      functionLabel: 'Function',
      objectivesLabel: 'Objectives',
      importanceLabel: 'Strategic Importance',
      scientificColLabel: 'Scientific Scope',
      softwareColLabel: 'Specialized Software',
      excelColLabel: 'Excel Models',
      sharedExcelTitle: 'Core Excel Skills Shared Across All Axes',
      summaryTableTitle: 'Quick Summary: Primary Software per Axis',
      summaryColAxis: 'Axis',
      summaryColSoftware: 'Recommended Starting Software',
      openDetailedAxisCta: 'Open Detailed Axis Guide',
      profileSectionTitle: 'Professional & Practical Specialization Profile',
      dailyTasksLabel: 'Daily & Practical Tasks',
      workEnvLabel: 'Work Environment',
      requiredSoftwareLabel: 'Required Software & Tooling',
      certificationsLabel: 'Supporting Certifications & Courses',
      coursesSectionTitle: 'Curated Learning Resources & Courses (Free & Paid)',
      coursesSectionSubtitle: 'Filter courses and platforms by engineering axis, cost model, and certificate availability.',
      certSectionTitle: 'Accredited Industrial Engineering Certifications',
      certSectionSubtitle: 'Recognized international credentials organized by issuing body, level, and linked axis.',
      viewAllSections: 'Full Encyclopedia',
      viewIeSubSection: 'Industrial Engineering',
      viewAxesSection: '7 Axes & 19 Sub-fields',
      viewCoursesSection: 'Courses & Resources',
      viewCertsSection: 'Certifications',
      viewToolsSection: 'Excel & Software',
      viewCalculatorsSection: 'Calculators (OEE / EOQ / MTBF)',
      viewDownloadsSection: 'Excel Downloads (/downloads)',
      viewVideosSection: 'Video Lectures',
      viewDiscussionsSection: 'Discussion Rooms',
      viewQuizzesSection: 'Self-Assessment Quizzes',
      viewAboutSection: 'About Us',
      ieSubSectionTitle: 'Sub-Section: Industrial Engineering',
      ieSubSectionSubtitle: 'Complete engineering specification: 7 scientific pillars, 7 main axes with 19 sub-specialties, specialized software tools, and Excel models.',
      pillarsSectionTitle: 'The 7 Common Scientific Pillars',
      toolsAndExcelTitle: 'Engineering Tools & Excel Models',
      filterAllPricing: 'All Pricing',
      filterFree: 'Free',
      filterFreemium: 'Free Audit / Paid Cert',
      filterPaid: 'Paid',
      filterCertOnly: 'Certificate Only',
      filterAllLevels: 'All Levels',
      levelBeginner: 'Beginner',
      levelIntermediate: 'Intermediate',
      levelAdvanced: 'Advanced',
      visitResource: 'Visit Platform',
    },
    orDetail: {
      breadcrumbTitle: 'Axis 1: Operations Research & Decision Sciences',
      backToIe: 'Back to Industrial Engineering',
      pageTitle: 'Axis 1: Operations Research & Decision Sciences (Detailed)',
      pageSubtitle:
        'Comprehensive reference covering real-world industry applications, optimization and mathematical programming models, computer simulation, risk and decision analysis, and structured Excel model architectures.',
      tabAll: 'All Sections (1–6)',
      tabSectors: '1. Industry Usage',
      tabOptimization: '2. Optimization',
      tabSimulation: '3. Simulation',
      tabRisk: '4. Risk & Decision',
      tabRoadmap: '5 & 6. Prerequisites & Path',
      sec1Title: '1. Where Do Companies Actually Use It?',
      colSector: 'Sector',
      colApplication: 'Real-World Application',
      jobTitlesLabel: 'Common Job Titles',
      sec2Title: '2. Optimization & Mathematical Programming',
      optModelsHeading: 'Model Types & Applications',
      optSoftwareHeading: 'Software & Practical Role',
      colSoftware: 'Software',
      colActualUsage: 'Practical Usage',
      optExcelHeading: 'Required Excel Models & Structure (7 Models)',
      sec3Title: '3. Computer Simulation',
      simWhenHeading: 'When Is It Used?',
      simTypesHeading: 'Simulation Paradigms',
      simSoftwareHeading: 'Simulation Software',
      colUsage: 'Usage',
      simExcelHeading: 'Excel Models for Simulation & Queues',
      sec4Title: '4. Risk Analysis & Decision Making',
      riskConceptsHeading: 'Core Decision Concepts',
      riskSoftwareHeading: 'Specialized Software',
      riskExcelHeading: 'Excel Models for Risk & Decision Analysis',
      sec5Title: '5. Scientific Prerequisites for This Axis',
      sec6Title: '6. Suggested Learning Roadmap',
      profileTitle: 'Specialist Profile: Role, Importance, Daily Tasks, Work Environment, Software & Certifications',
    },
    footer: {
      rights: 'Precision in Every Solution · 100% Free & Open Access',
      switchLangPrompt: 'العربية',
    },
  },
};

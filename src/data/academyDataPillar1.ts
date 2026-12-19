import type { AcademyBranch } from './academyData';

export const PILLAR1_BRANCHES: AcademyBranch[] = [
  /* =========================================================================
   * Branch 1: Business Administration (File 1 CSV)
   * ========================================================================= */
  {
    slug: 'business-administration',
    pillarId: 'mgmt-econ',
    code: '1.1',
    titleAr: 'إدارة الأعمال',
    titleEn: 'Business Administration',
    goalAr: 'بناء قادة يفهمون استراتيجية السوق وإدارة العمليات والريادة المؤسسية.',
    goalEn: 'Build leaders who master market strategy, project delivery, and venture execution.',
    csvSourceName: '1.csv',
    subSpecialties: [
      {
        slug: 'strategic-planning',
        branchSlug: 'business-administration',
        pillarId: 'mgmt-econ',
        code: '1.1.1',
        titleAr: 'التخطيط الاستراتيجي',
        titleEn: 'Strategic Planning',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'هو عملية منهجية لتحويل رؤية الشركة طويلة الأمد إلى خيارات تنافسية واضحة ومبادرات قابلة للقياس وتخصيص فعّال للموارد.',
          whatIsEn:
            'Strategic planning translates long-term enterprise vision into clear competitive choices, measurable initiatives, and disciplined resource allocation.',
          whyImportantAr:
            'يمنع تشتت القرارات اليومية بين الأقسام، ويربط الأهداف التشغيلية والمالية بموقع الشركة التنافسي أمام تغيرات السوق.',
          whyImportantEn:
            'Prevents departmental drift by aligning operational execution and capital allocation with market positioning and external shifts.',
        },
        concepts: [
          {
            id: 'swot',
            termAr: 'تحليل SWOT',
            termEn: 'SWOT Matrix',
            shortDescAr: 'تقييم نقاط القوة والضعف الداخلية والفرص والتهديدات الخارجية.',
            shortDescEn: 'Diagnostic pairing internal strengths/weaknesses with external opportunities/threats.',
            glossaryDetailAr:
              'إطار رباعي يطابق العوامل الداخلية القابلة للتحكم (Strengths / Weaknesses) مع المتغيرات الخارجية (Opportunities / Threats) لاشتقاق استراتيجيات هجومية ودفاعية (TOWS).',
            glossaryDetailEn:
              'Four-quadrant synthesis matching controllable internal capabilities against external market shifts to generate actionable TOWS strategic initiatives.',
            formulaOrStandard: 'TOWS = (S+O) Offensive | (W+T) Defensive',
          },
          {
            id: 'pestle',
            termAr: 'تحليل PESTLE',
            termEn: 'PESTLE Analysis',
            shortDescAr: 'رصد العوامل السياسية والاقتصادية والاجتماعية والتقنية والقانونية والبيئية.',
            shortDescEn: 'Macro scan covering Political, Economic, Social, Technological, Legal & Environmental forces.',
            glossaryDetailAr:
              'أداة استشراف بيئي تضمن ألا تُبنى خطة المصنع أو الشركة في فراغ بمعزل عن أسعار الفائدة، التشريعات الجمركية، والتحول التقني.',
            glossaryDetailEn:
              'Macro-environmental radar ensuring corporate roadmaps account for regulatory shifts, interest rates, automation waves, and sustainability rules.',
          },
          {
            id: 'bmc',
            termAr: 'نموذج الأعمال (BMC)',
            termEn: 'Business Model Canvas',
            shortDescAr: 'خريطة بصرية من 9 مكونات تشرح كيف تصنع المنظمة القيمة وتجني الأرباح.',
            shortDescEn: 'Nine-block blueprint detailing how an enterprise creates, delivers, and captures value.',
            glossaryDetailAr:
              'يربط شرائح العملاء والقيمة المقترحة والقنوات والإيرادات بالأنشطة والموارد الرئيسية وهيكل التكاليف في صفحة واحدة.',
            glossaryDetailEn:
              'Unifies Customer Segments, Value Propositions, Channels, Revenue Streams, Key Activities/Resources, Partners, and Cost Structure on one canvas.',
          },
          {
            id: 'smart-goals',
            termAr: 'الأهداف الذكية (SMART)',
            termEn: 'SMART Objectives',
            shortDescAr: 'صياغة أهداف محددة، قابلة للقياس، قابلة للتحقيق، ذات صلة، ومؤطرة زمنياً.',
            shortDescEn: 'Goal standard ensuring Specific, Measurable, Achievable, Relevant, and Time-bound targets.',
            glossaryDetailAr:
              'تحول الشعارات العامة مثل "زيادة المبيعات" إلى التزام هندسي مثل "رفع مبيعات خط التغليف بنسبة 15% خلال الربع الثالث عبر 4 موزعين جدد".',
            glossaryDetailEn:
              'Converts vague aspirations into auditable targets with numeric baselines, clear owners, and strict calendar deadlines.',
          },
        ],
        tools: {
          softwareList: ['Miro', 'Lucidchart', 'Balanced Scorecard Designer'],
          excelTemplateId: 'scenario-analysis',
          excelTitleAr: 'نموذج تحليل السيناريوهات والخطط الاستراتيجية (.xlsx محمي)',
          excelTitleEn: 'Strategic Scenario & Business Plan Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب الوزن الترجيحي لكل سيناريو سوقي باستخدام =SUMPRODUCT(Probabilities, Payoffs) مع حماية كاملة لمعادلات التقييم وفتح خلايا الإدخال فقط.',
          excelFormulaGuideEn:
            'Computes probability-weighted strategic outcomes via =SUMPRODUCT(Probabilities, Payoffs) with locked formula cells and unlocked assumption cells.',
          professionalGuideAr:
            'دليل صياغة الرؤية والرسالة والأهداف الذكية (SMART): اربط كل هدف في بطاقة الأداء المتوازن بمالك واضح ومؤشر قياس شهري.',
          professionalGuideEn:
            'Vision, Mission & SMART Playbook: cascade each strategic pillar into quarterly KPIs with named owners and risk triggers.',
        },
        caseStudy: {
          companyAr: 'شركة مصانع الشرق الأوسط للأغذية المعلبة (الأردن)',
          companyEn: 'Middle East Canned Foods Co. (Jordan)',
          challengeAr:
            'تذبذب هوامش الربح بنسبة 18% نتيجة الاعتماد على سوق تصدير واحد وغياب خطة استشراف للتغير في التعرفة الجمركية.',
          challengeEn:
            'Profit margins swung by 18% due to over-reliance on a single export corridor and lack of structured macro planning.',
          solutionAr:
            'تطبيق تحليل PESTLE وBMC لتطوير خط إنتاج سريع التبديل وتوزيع الصادرات على 3 أسواق إقليمية وفق أهداف SMART ربع سنوية.',
          solutionEn:
            'Applied PESTLE and BMC restructuring to launch a rapid-changeover packaging line across 3 regional export markets with quarterly SMART tracking.',
          impactMetricAr: 'نمو الإيرادات الصافية +24% خلال 12 شهراً واستقرار هامش الربح التشغيلي.',
          impactMetricEn: '+24% net revenue growth in 12 months with stabilized operating margins.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: الأساس الاستراتيجي',
            stageEn: 'Stage 1: Strategic Foundations',
            booksAr: 'كتاب "Good Strategy Bad Strategy" — ريتشارد روميلت',
            booksEn: 'Good Strategy Bad Strategy — Richard Rumelt',
            coursesAr: 'دورة التخطيط الاستراتيجي وصياغة بطاقة الأداء المتوازن',
            coursesEn: 'Strategic Planning & Balanced Scorecard Fundamentals',
            certificationAr: 'شهادة محترف التخطيط الاستراتيجي (SMP / IASP)',
            certificationEn: 'Strategic Management Professional (SMP)',
          },
          {
            stageAr: 'المرحلة 2: النمذجة وتنفيذ الخطط',
            stageEn: 'Stage 2: Execution & OKRs',
            booksAr: 'كتاب "Measure What Matters" — جون دوير',
            booksEn: 'Measure What Matters — John Doerr',
            coursesAr: 'تطبيق OKRs وربطها بميزانيات الأقسام',
            coursesEn: 'OKRs Deployment & Capital Budgeting',
            certificationAr: 'ممارس بطاقة الأداء المتوازن (BSMP)',
            certificationEn: 'Balanced Scorecard Master Professional (BSMP)',
          },
        ],
        quiz: [
          {
            id: 'sp-q1',
            questionAr: 'في تحليل SWOT، أي العوامل التالية يُعد عاملاً خارجياً لا تتحكم فيه الشركة مباشرة؟',
            questionEn: 'In a SWOT analysis, which element represents an external factor outside direct internal control?',
            optionsAr: ['كفاءة خط الإنتاج', 'الفرص والتهديدات السوقية', 'تكلفة الأجور المباشرة', 'هيكل الإدارة الداخلي'],
            optionsEn: ['Production line efficiency', 'Market Opportunities & Threats', 'Direct labor structure', 'Internal org chart'],
            correctIndex: 1,
            explanationAr: 'الفرص (O) والتهديدات (T) تمثل البيئة الخارجية، بينما القوة (S) والضعف (W) عوامل داخلية.',
            explanationEn: 'Opportunities and Threats capture external market/macro forces, whereas Strengths and Weaknesses are internal.',
          },
          {
            id: 'sp-q2',
            questionAr: 'ما المكونان الإضافيان في PESTLE مقارنة بتحليل PEST التقليدي؟',
            questionEn: 'Which two dimensions expand PEST into PESTLE?',
            optionsAr: ['المالية والتسويقية', 'القانونية والبيئية (Legal & Environmental)', 'اللوجستية والإدارية', 'البشرية والإحصائية'],
            optionsEn: ['Financial & Marketing', 'Legal & Environmental', 'Logistics & Admin', 'Human & Statistical'],
            correctIndex: 1,
            explanationAr: 'يرمز حرف L إلى التشريعات والقوانين (Legal) وحرف E إلى العوامل البيئية والاستدامة (Environmental).',
            explanationEn: 'L stands for Legal/Regulatory compliance and E stands for Environmental sustainability constraints.',
          },
          {
            id: 'sp-q3',
            questionAr: 'كم عدد المكونات الرئيسية في لوحة نموذج الأعمال (Business Model Canvas)؟',
            questionEn: 'How many core building blocks comprise the Business Model Canvas?',
            optionsAr: ['5 مكونات', '7 مكونات', '9 مكونات', '12 مكوناً'],
            optionsEn: ['5 blocks', '7 blocks', '9 blocks', '12 blocks'],
            correctIndex: 2,
            explanationAr: 'تتكون لوحة BMC من 9 خانات تغطي العرض والقيمة والعملاء والبنية التحتية والمالية.',
            explanationEn: 'Osterwalder’s Business Model Canvas consists of 9 interconnected building blocks.',
          },
          {
            id: 'sp-q4',
            questionAr: 'ماذا يعني الحرف "M" في معيار صياغة الأهداف SMART؟',
            questionEn: 'What does the letter "M" stand for in SMART objectives?',
            optionsAr: ['متنوع (Multiple)', 'قابل للقياس الكمي (Measurable)', 'إداري (Managerial)', 'أقصى حد (Maximum)'],
            optionsEn: ['Multiple', 'Measurable', 'Managerial', 'Maximum'],
            correctIndex: 1,
            explanationAr: 'الهدف القابل للقياس (Measurable) يحدد رقماً أو نسبة مئوية للتحقق الموضوعي من الإنجاز.',
            explanationEn: 'Measurable requires an explicit numeric metric or percentage to objectively audit completion.',
          },
          {
            id: 'sp-q5',
            questionAr: 'ما الغاية الأساسية من ربط الخطة الاستراتيجية بسيناريوهات مرجحة بالاحتمالات؟',
            questionEn: 'Why link strategic plans to probability-weighted scenarios?',
            optionsAr: ['إلغاء الحاجة للمحاسبة', 'تحصين الشركة ضد تقلبات السوق عبر خطط بديلة مقاسة كمياً', 'زيادة عدد الاجتماعات الأسبوعية', 'تثبيت الأسعار مدى الحياة'],
            optionsEn: ['Eliminate accounting teams', 'Quantify downside resilience and prepare contingency triggers', 'Increase weekly meetings', 'Freeze product pricing forever'],
            correctIndex: 1,
            explanationAr: 'ربط السيناريوهات بالاحتمالات يكمّي أثر المخاطر ويجهز الإدارة بقرارات استباقية عند تغير الطلب.',
            explanationEn: 'Probability weighting quantifies risk exposure and pre-commits management triggers when demand shifts.',
          },
        ],
      },
      {
        slug: 'project-management',
        branchSlug: 'business-administration',
        pillarId: 'mgmt-econ',
        code: '1.1.2',
        titleAr: 'إدارة المشاريع',
        titleEn: 'Project Management',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'تطبيق المعارف والمهارات والأدوات لتسليم مشروع محدد النطاق ضمن الميزانية والجدول الزمني ومعايير الجودة المتفق عليها.',
          whatIsEn:
            'Disciplined application of planning, execution, and risk governance to deliver a defined project scope on time, on budget, and within quality specs.',
          whyImportantAr:
            'تمنع تجاوزات التكلفة والتأخيرات المزمنة عند تنفيذ خطوط إنتاج جديدة، أنظمة ERP، أو مشاريع التوسع الهندسي.',
          whyImportantEn:
            'Eliminates scope creep, budget overruns, and schedule slippage across factory expansions, ERP rollouts, and product launches.',
        },
        concepts: [
          {
            id: 'waterfall-agile',
            termAr: 'منهجية Waterfall مقابل Agile/Scrum',
            termEn: 'Waterfall vs. Agile & Scrum',
            shortDescAr: 'التخطيط التسلسلي الثابت مقابل التكرار المرن في دورات قصيرة (Sprints).',
            shortDescEn: 'Sequential phase-gate execution versus iterative sprint-based adaptive delivery.',
            glossaryDetailAr:
              'تناسب Waterfall المشاريع ذات المتطلبات الثابتة (مثل الإنشاءات وتركيب الآلات)، بينما تتفوق Agile/Scrum في البرمجيات والمنتجات سريعة التطور.',
            glossaryDetailEn:
              'Waterfall excels when scope is fixed upfront (plant construction), while Scrum delivers rapid feedback loops where requirements evolve.',
          },
          {
            id: 'wbs',
            termAr: 'هيكل تجزئة العمل (WBS)',
            termEn: 'Work Breakdown Structure (WBS)',
            shortDescAr: 'تفكيك المشروع هرمياً إلى مخرجات وحزم عمل قابلة للتقدير والرقابة.',
            shortDescEn: 'Hierarchical decomposition of total project scope into manageable work packages.',
            glossaryDetailAr:
              'قاعدة 100%: يجب أن يضم WBS كامل نطاق المشروع بدقة دون زيادة أو نقصان لتقدير المدة والتكلفة بدقة.',
            glossaryDetailEn:
              'Follows the 100% Rule: every deliverable within scope is decomposed down to estimable, assignable work packages.',
          },
          {
            id: 'evm',
            termAr: 'إدارة القيمة المكتسبة (EVM)',
            termEn: 'Earned Value Management (EVM)',
            shortDescAr: 'قياس أداء الجدول (SPI) والتكلفة (CPI) موضوعياً عبر دمج النطاق والزمن والمال.',
            shortDescEn: 'Integrated scope, schedule, and cost tracking using PV, EV, AC, SPI, and CPI indices.',
            glossaryDetailAr:
              'إذا كان CPI < 1 فالمشروع يتجاوز الميزانية، وإذا كان SPI < 1 فالمشروع متأخر عن الجدول مقارنة بالقيمة المخططة.',
            glossaryDetailEn:
              'CPI = EV / AC measures cost efficiency (< 1 = over budget); SPI = EV / PV measures schedule adherence (< 1 = behind schedule).',
            formulaOrStandard: 'CPI = EV / AC | SPI = EV / PV',
          },
          {
            id: 'risk-register',
            termAr: 'سجل المخاطر (Risk Register)',
            termEn: 'Project Risk Register',
            shortDescAr: 'توثيق المخاطر واحتماليتها وأثرها وخطط التخفيف والمسؤول عنها.',
            shortDescEn: 'Living log scoring risk likelihood, impact, mitigation owners, and contingency reserves.',
            glossaryDetailAr:
              'يرتب المخاطر حسب درجة الخطورة (P × I) لضمان وجود احتياطي زمني ومالي قبل وقوع الأزمات.',
            glossaryDetailEn:
              'Prioritizes threats via Probability × Impact matrix to deploy proactive mitigation before delays hit the critical path.',
          },
        ],
        tools: {
          softwareList: ['MS Project', 'Trello', 'Asana', 'Jira'],
          excelTemplateId: 'project-wbs-evm-raci',
          excelTitleAr: 'جدول WBS ومخطط جانت وسجل المخاطر وEVM (.xlsx محمي)',
          excelTitleEn: 'WBS, Gantt, EVM & Risk Register Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب مؤشرات CPI = EV/AC وSPI = EV/PV وتباين التكلفة CV والجدول SV تلقائياً مع حماية معادلات التقييم.',
          excelFormulaGuideEn:
            'Auto-computes CPI, SPI, Cost Variance (CV), Schedule Variance (SV), and Risk Score (=Prob*Impact) in protected formula columns.',
          professionalGuideAr:
            'دليل PMBOK المبسط: حدد ميثاق المشروع (Charter)، ابنِ WBS، تتبع SPI/CPI أسبوعياً، وأغلق الدروس المستفادة.',
          professionalGuideEn:
            'PMBOK Quick Guide: freeze baseline Charter & WBS before kickoff, audit SPI/CPI bi-weekly, and formally track change requests.',
        },
        caseStudy: {
          companyAr: 'شركة البتراء للصناعات الهندسية — مشروع خط طلاء أوتوماتيكي',
          companyEn: 'Petra Engineering Industries — Automated Coating Line Project',
          challengeAr:
            'تأخر المشاريع السابقة بنسبة 28% بسبب تداخل صلاحيات المقاولين وعدم ربط التوريد بجدول التركيب.',
          challengeEn:
            'Prior capital projects ran 28% late due to unclear contractor ownership and uncoordinated equipment delivery.',
          solutionAr:
            'تطبيق مصفوفة RACI وWBS ولوحة EVM في Excel أسبوعياً لكشف انحرافات الموردين مبكراً.',
          solutionEn:
            'Deployed structured WBS, RACI accountability matrix, and weekly Excel EVM tracking to spot supplier bottlenecks early.',
          impactMetricAr: 'تسليم الخط قبل الموعد بـ 11 يوماً وتوفير 9.5% من احتياطي الميزانية.',
          impactMetricEn: 'Commissioned 11 days ahead of baseline with 9.5% budget reserve saved.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات إدارة المشاريع',
            stageEn: 'Stage 1: PM Foundations',
            booksAr: 'دليل PMBOK Guide (الإصدار السابع) — PMI',
            booksEn: 'A Guide to the Project Management Body of Knowledge (PMBOK 7th Ed.)',
            coursesAr: 'تحضير شهادة CAPM / إدارة المشاريع الاحترافية (35 ساعة)',
            coursesEn: 'Google Project Management / PMI CAPM 35-Hour Prep',
            certificationAr: 'شهادة CAPM من معهد PMI',
            certificationEn: 'PMI CAPM (Certified Associate in Project Management)',
          },
          {
            stageAr: 'المرحلة 2: الاحتراف والقيادة الرشيقة',
            stageEn: 'Stage 2: PMP & Agile Mastery',
            booksAr: 'كتاب "Scrum: The Art of Doing Twice the Work in Half the Time"',
            booksEn: 'Scrum: The Art of Doing Twice the Work in Half the Time — Jeff Sutherland',
            coursesAr: 'إدارة القيمة المكتسبة المتقدمة وScrum Master',
            coursesEn: 'Advanced Earned Value Management & Agile Delivery',
            certificationAr: 'شهادة محترف إدارة المشاريع PMP / PSM I',
            certificationEn: 'PMI PMP / Professional Scrum Master (PSM I)',
          },
        ],
        quiz: [
          {
            id: 'pm-q1',
            questionAr: 'في إدارة القيمة المكتسبة (EVM)، ماذا يعني أن مؤشر أداء التكلفة CPI = 0.80؟',
            questionEn: 'In Earned Value Management, what does CPI = 0.80 indicate?',
            optionsAr: ['المشروع يوفر 20% من الميزانية', 'المشروع يتجاوز الميزانية المخططة (كفاءة إنفاق 80%)', 'المشروع متقدم زمنياً', 'تم إنهاء 80% من المدة'],
            optionsEn: ['Project is 20% under budget', 'Project is over budget (earning $0.80 per $1 spent)', 'Project is ahead of schedule', '80% of calendar duration elapsed'],
            correctIndex: 1,
            explanationAr: 'بما أن CPI = EV / AC < 1، فإن التكلفة الفعلية أعلى من القيمة المنجزة (تجاوز في التكاليف).',
            explanationEn: 'Since CPI = EV / AC < 1.0, actual spending exceeds earned value, indicating a cost overrun.',
          },
          {
            id: 'pm-q2',
            questionAr: 'أي منهجية تفضل للمشاريع الإنشائية أو الصناعية ذات المتطلبات الثابتة والمراحل المتسلسلة؟',
            questionEn: 'Which methodology best suits construction or heavy equipment projects with stable sequential scope?',
            optionsAr: ['الشلال (Waterfall)', 'سبرنت أسبوعي بدون تصميم مسبق', 'العشوائية', 'تجربة الخطأ فقط'],
            optionsEn: ['Waterfall', 'Unplanned ad-hoc sprints', 'Random execution', 'Trial and error'],
            correctIndex: 0,
            explanationAr: 'تعمل Waterfall بكفاءة عندما تكون التصاميم الهندسية والاعتمادات ثابتة ومتتابعة الاعتمادية.',
            explanationEn: 'Waterfall fits sequential dependencies where physical engineering specs must be locked before construction.',
          },
          {
            id: 'pm-q3',
            questionAr: 'ما القاعدة الذهبية لهيكل تجزئة العمل (WBS)؟',
            questionEn: 'What is the fundamental rule governing a Work Breakdown Structure (WBS)?',
            optionsAr: ['قاعدة 50%', 'قاعدة 100% (تغطية كامل النطاق دون نقصان أو زيادة)', 'تحديد الموظفين فقط', 'حذف المخاطر'],
            optionsEn: ['The 50% Rule', 'The 100% Rule (capturing 100% of total project scope)', 'Listing only salaries', 'Excluding quality tasks'],
            correctIndex: 1,
            explanationAr: 'تنص قاعدة 100% على أن يمثل WBS كل مخرجات المشروع المطلوبة بالكامل ولا شيء خارج النطاق.',
            explanationEn: 'The 100% Rule requires the WBS hierarchy to encompass all deliverables within scope and nothing outside it.',
          },
          {
            id: 'pm-q4',
            questionAr: 'ماذا يمثل الحرف "A" في مصفوفة المسؤوليات RACI؟',
            questionEn: 'In a RACI matrix, what does "A" stand for?',
            optionsAr: ['المساعد (Assistant)', 'المساءل النهائي صاحب القرار (Accountable)', 'الغائب (Absent)', 'المراجع الخارجي (Auditor)'],
            optionsEn: ['Assistant', 'Accountable (single final decision-maker/approver)', 'Absent', 'External Auditor'],
            correctIndex: 1,
            explanationAr: 'يجب أن يكون هناك شخص واحد فقط Accountable لكل مهمة لضمان عدم تشتت المسؤولية.',
            explanationEn: 'Every deliverable should have exactly one Accountable owner who approves and owns the outcome.',
          },
          {
            id: 'pm-q5',
            questionAr: 'متى تُحسب درجة الخطر في سجل المخاطر؟',
            questionEn: 'How is risk severity typically scored in a Risk Register?',
            optionsAr: ['التكلفة ÷ الوقت', 'الاحتمالية × الأثر (Probability × Impact)', 'عدد الموظفين × الأيام', 'الربح - الضريبة'],
            optionsEn: ['Cost ÷ Duration', 'Probability × Impact', 'Headcount × Days', 'Profit - Tax'],
            correctIndex: 1,
            explanationAr: 'تُعطى الأولوية للمخاطر ذات أعلى حاصل ضرب بين احتمال الوقوع وشدة الأثر على المشروع.',
            explanationEn: 'Multiplying Likelihood by Impact ranks threats consistently so teams mitigate top exposures first.',
          },
        ],
      },
      {
        slug: 'entrepreneurship',
        branchSlug: 'business-administration',
        pillarId: 'mgmt-econ',
        code: '1.1.3',
        titleAr: 'ريادة الأعمال',
        titleEn: 'Entrepreneurship',
        rolloutPhase: 1,
        intro: {
          whatIsAr:
            'تحويل الأفكار المبتكرة إلى مشاريع تجارية قابلة للنمو والاستدامة عبر التحقق من السوق (Market Validation) وإدارة التدفق النقدي.',
          whatIsEn:
            'Transforming validated customer problems into scalable, financially viable ventures through disciplined unit economics and cash-flow planning.',
          whyImportantAr:
            'معظم المشاريع الناشئة تفشل بسبب نفاد السيولة أو بناء منتج لا يطلبه السوق — لا بسبب ضعف الفكرة التقنية.',
          whyImportantEn:
            'Most startups fail from premature cash burn or unvalidated demand rather than technical defects; financial & GTM rigor saves ventures early.',
        },
        concepts: [
          {
            id: 'mvp',
            termAr: 'المنتج الأولي القابل للتطبيق (MVP)',
            termEn: 'Minimum Viable Product (MVP)',
            shortDescAr: 'أصغر نسخة تتيح اختبار قبول العميل الفعلي بأقل تكلفة ووقت.',
            shortDescEn: 'Leanest functional build designed to validate real customer willingness to pay rapidly.',
            glossaryDetailAr:
              'يركز MVP على فرضية القيمة الأساسية لجمع بيانات شراء حقيقية قبل ضخ رأس مال كبير في التصنيع أو البرمجة.',
            glossaryDetailEn:
              'Tests core value hypotheses with real early adopters before committing heavy fixed CAPEX.',
          },
          {
            id: 'runway-burn',
            termAr: 'معدل الحرق ومدى السيولة (Burn Rate & Runway)',
            termEn: 'Burn Rate & Cash Runway',
            shortDescAr: 'كم شهراً تصمد الشركة الناشئة برصيدها النقدي الحالي قبل الحاجة لتمويل أو تعادل.',
            shortDescEn: 'Monthly net cash outflow versus remaining months of liquidity before breakeven or funding.',
            glossaryDetailAr:
              'مدى السيولة (Runway) = الرصيد النقدي المتاح ÷ صافي الحرق الشهري. يوصى بالاحتفاظ بـ 12-18 شهراً كهامش أمان.',
            glossaryDetailEn:
              'Runway (months) = Cash Balance / Monthly Net Burn; prudent founders maintain a 12–18 month buffer.',
            formulaOrStandard: 'Runway = Cash / Net Monthly Burn',
          },
          {
            id: 'unit-economics',
            termAr: 'اقتصاديات الوحدة (LTV / CAC)',
            termEn: 'Unit Economics (LTV : CAC)',
            shortDescAr: 'مقارنة القيمة الدائمة للعميل مع تكلفة الاستحواذ عليه.',
            shortDescEn: 'Ratio comparing Customer Lifetime Value against Customer Acquisition Cost.',
            glossaryDetailAr:
              'النسبة الصحية المستهدفة للمستثمرين هي LTV : CAC >= 3:1 مع استرداد تكلفة الاستحواذ خلال أقل من 12 شهراً.',
            glossaryDetailEn:
              'Venture-grade unit economics typically target LTV:CAC ≥ 3:1 and CAC payback under 12 months.',
          },
        ],
        tools: {
          softwareList: ['Canva Pitch Deck', 'Carta', 'Notion Startup OS'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/npv',
          interactiveCalculatorLabelAr: 'حاسبة الجدوى والتدفق النقدي (NPV / Payback)',
          interactiveCalculatorLabelEn: 'Launch Cash Flow & NPV / Payback Calculator',
          excelTemplateId: 'eng-econ-npv-irr',
          excelTitleAr: 'نموذج التدفق النقدي المتوقع NPV وIRR (.xlsx محمي)',
          excelTitleEn: 'Startup Cash Flow Forecast, NPV & IRR Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب صافي القيمة الحالية =NPV(Rate, CFs)+InitialCapex ومعدل العائد الداخلي =IRR(AllCashFlows) وفترة الاسترداد المخصومة.',
          excelFormulaGuideEn:
            'Uses native =NPV() and =IRR() formulas with discounted payback tracking across protected calculation columns.',
          professionalGuideAr:
            'قائمة تحقق لإطلاق منتج جديد (Go-to-Market): تحقق من مشكلة العميل، احسب نقطة التعادل والسيولة، ثم أطلق حملة أولية محدودة التكلفة.',
          professionalGuideEn:
            'Go-to-Market Checklist: validate problem urgency with 20 buyer interviews, lock unit margins, and establish clear 90-day pilot KPIs.',
        },
        caseStudy: {
          companyAr: 'شركة ناشئة في التغليف الصديق للبيئة (عمّان)',
          companyEn: 'GreenPack Jordan — Biodegradable Packaging Startup',
          challengeAr:
            'عرض استثماري يطلب تمويلاً مرتفعاً لبناء مصنع كامل قبل وجود عقود تجربة مسبقة.',
          challengeEn:
            'Initial plan sought heavy CAPEX for an owned facility before locking recurring pilot buyers.',
          solutionAr:
            'تقليص خطة الإطلاق إلى MVP عبر التصنيع التعاقدي، وتطبيق نموذج التدفق النقدي لحساب Runway لمدة 14 شهراً.',
          solutionEn:
            'Pivoted to an asset-light contract manufacturing MVP and built a strict 14-month cash-flow forecast to unlock seed capital.',
          impactMetricAr: 'خفض رأس المال التأسيسي المطلوب بنسبة 62% والوصول للتعادل التشغيلي في الشهر التاسع.',
          impactMetricEn: 'Cut startup CAPEX need by 62% and hit operational break-even in Month 9.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: بناء الفرضية والتحقق',
            stageEn: 'Stage 1: Lean Startup Validation',
            booksAr: 'كتاب "The Lean Startup" — إيريك ريس',
            booksEn: 'The Lean Startup — Eric Ries',
            coursesAr: 'ريادة الأعمال الرشيقة وبناء نموذج الإيرادات',
            coursesEn: 'How to Build a Startup (Lean LaunchPad)',
            certificationAr: 'شهادة محترف ريادة الأعمال المعتمدة (ESP)',
            certificationEn: 'Entrepreneurship & Small Business Certification (ESB)',
          },
          {
            stageAr: 'المرحلة 2: التمويل والجدوى والنمو',
            stageEn: 'Stage 2: Venture Finance & Scaling',
            booksAr: 'كتاب "Zero to One" — بيتر ثيل',
            booksEn: 'Zero to One — Peter Thiel',
            coursesAr: 'النمذجة المالية للشركات الناشئة وعروض المستثمرين',
            coursesEn: 'Startup Valuation, Unit Economics & Pitch Readiness',
            certificationAr: 'زمالة تمويل المشاريع الناشئة (Venture Deals)',
            certificationEn: 'Venture Deals Financial Readiness',
          },
        ],
        quiz: [
          {
            id: 'ent-q1',
            questionAr: 'ما الهدف الرئيسي من إطلاق المنتج الأولي القابل للتطبيق (MVP)؟',
            questionEn: 'What is the primary goal of launching a Minimum Viable Product (MVP)?',
            optionsAr: ['التوقف عن التطوير نهائياً', 'اختبار طلب السوق الفعلي بأقل تكلفة ووقت ممكن', 'رفع التكاليف الثابتة', 'تأجيل البيع لسنتين'],
            optionsEn: ['Stop iterating forever', 'Test real market demand with minimal cost and cycle time', 'Maximize fixed overhead', 'Delay customer feedback'],
            correctIndex: 1,
            explanationAr: 'الغاية من MVP هي التعلم السريع من العملاء الحقيقيين قبل استنزاف الموارد.',
            explanationEn: 'An MVP minimizes time-to-learning from paying or pilot users before heavy capital deployment.',
          },
          {
            id: 'ent-q2',
            questionAr: 'إذا كان لديك رصيد نقدي 60,000 دينار ومعدل الحرق الشهري الصافي 5,000 دينار، كم يبلغ مدى السيولة (Runway)؟',
            questionEn: 'With 60,000 cash balance and 5,000 net monthly burn, what is your Cash Runway?',
            optionsAr: ['6 أشهر', '10 أشهر', '12 شهراً', '15 شهراً'],
            optionsEn: ['6 months', '10 months', '12 months', '15 months'],
            correctIndex: 2,
            explanationAr: 'Runway = 60,000 ÷ 5,000 = 12 شهراً قبل نفاد السيولة.',
            explanationEn: 'Cash Runway = 60,000 / 5,000 = 12 months.',
          },
          {
            id: 'ent-q3',
            questionAr: 'ما المعيار القياسي المقبول غالباً لنسبة القيمة الدائمة للعميل إلى تكلفة الاستحواذ (LTV : CAC)؟',
            questionEn: 'What is the standard healthy benchmark ratio for LTV : CAC?',
            optionsAr: ['0.5 : 1', '1 : 1', '3 : 1 أو أعلى', '1 : 3'],
            optionsEn: ['0.5 : 1', '1 : 1', '3 : 1 or higher', '1 : 3'],
            correctIndex: 2,
            explanationAr: 'نسبة 3:1 فأعلى تثبت أن القيمة التي يجلبها العميل تغطي تكلفة تسويقه وعمليات التشغيل بهامش ربح مجزٍ.',
            explanationEn: 'LTV:CAC ≥ 3:1 demonstrates sustainable unit profitability after marketing recovery.',
          },
          {
            id: 'ent-q4',
            questionAr: 'ماذا يعني حصول المشروع على صافي قيمة حالية (NPV) موجب؟',
            questionEn: 'What does a positive Net Present Value (NPV > 0) signify?',
            optionsAr: ['المشروع خاسر', 'التدفقات النقدية المخصومة تفوق الاستثمار الأولي وتحقق قيمة مضافة', 'معدل الفائدة يساوي صفر', 'توقف المبيعات'],
            optionsEn: ['Project destroys value', 'Discounted future cash inflows exceed initial CAPEX, creating value', 'Interest rate is zero', 'Sales dropped to zero'],
            correctIndex: 1,
            explanationAr: 'NPV > 0 يعني أن العائد يفوق تكلفة الفرصة البديلة ورأس المال المستثمر.',
            explanationEn: 'Positive NPV indicates returns exceed both initial investment and the discount hurdle rate.',
          },
          {
            id: 'ent-q5',
            questionAr: 'أي خطوة تأتي أولاً في قائمة تحقق إطلاق منتج جديد (Go-to-Market)؟',
            questionEn: 'Which validation step should happen first in a Go-to-Market launch?',
            optionsAr: ['بناء مستودع ضخم قبل وجود عملاء', 'تحديد الشريحة المستهدفة والتحقق من المشكلة والتسعير المقبول', 'توظيف 50 مندوب مبيعات فوراً', 'تجاهل المنافسين'],
            optionsEn: ['Build an oversized warehouse first', 'Define target customer segment & validate willingness to pay', 'Hire 50 reps on day one', 'Ignore unit margins'],
            correctIndex: 1,
            explanationAr: 'تحديد العميل المثالي والتحقق من قدرته على الدفع يسبق التوسع التشغيلي.',
            explanationEn: 'Confirming ICP pain points and pricing feasibility must precede operational scaling.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 2: Accounting (File 2 CSV)
   * ========================================================================= */
  {
    slug: 'accounting',
    pillarId: 'mgmt-econ',
    code: '1.2',
    titleAr: 'المحاسبة',
    titleEn: 'Accounting',
    goalAr: 'تحقيق دقة مالية وشفافية في التقارير وضبط التكاليف والرقابة الداخلية.',
    goalEn: 'Ensure financial precision, transparent reporting, product costing accuracy, and internal audit control.',
    csvSourceName: '2.csv',
    subSpecialties: [
      {
        slug: 'financial-accounting',
        branchSlug: 'accounting',
        pillarId: 'mgmt-econ',
        code: '1.2.1',
        titleAr: 'المحاسبة المالية',
        titleEn: 'Financial Accounting',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'تسجيل وتبويب وتلخيص العمليات المالية وفق المعايير الدولية (IFRS) لإصدار القوائم المالية: الميزانية العمومية، قائمة الدخل، والتدفقات النقدية.',
          whatIsEn:
            'Recording, classifying, and reporting enterprise transactions under IFRS to produce auditable Balance Sheet, Income Statement, and Cash Flow reports.',
          whyImportantAr:
            'تمثل اللغة المالية الموحدة التي يثق بها المساهمون والبنوك ومصلحة الضرائب، وتكشف أي خلل في السيولة أو الربحية فوراً.',
          whyImportantEn:
            'Provides the auditable financial truth required by executives, lenders, tax authorities, and investors.',
        },
        concepts: [
          {
            id: 'accounting-eq',
            termAr: 'المعادلة المحاسبية الأساسية',
            termEn: 'Fundamental Accounting Equation',
            shortDescAr: 'الأصول = الالتزامات + حقوق الملكية، ويجب أن تتوازن في كل قيد.',
            shortDescEn: 'Assets = Liabilities + Equity; double-entry bookkeeping maintains balance at all times.',
            glossaryDetailAr:
              'كل عملية مالية لها طرف مدين (Debit) وطرف دائن (Credit) متساويان تماماً لضمان عدم ضياع أي أثر مالي.',
            glossaryDetailEn:
              'Every transaction records equal debits and credits so the balance sheet stays strictly reconciled.',
            formulaOrStandard: 'Assets = Liabilities + Equity',
          },
          {
            id: 'three-statements',
            termAr: 'القوائم المالية الثلاث',
            termEn: 'Core Financial Statements',
            shortDescAr: 'الميزانية العمومية (لحظة زمنية)، قائمة الدخل (فترة)، وقائمة التدفقات النقدية.',
            shortDescEn: 'Balance Sheet (snapshot), Income Statement (accrual profit), and Cash Flow Statement (liquidity).',
            glossaryDetailAr:
              'قد تكون الشركة رابحة دفترياً في قائمة الدخل لكنها تعاني عجزاً نقدياً إذا تراكمت الذمم المدينة؛ لذا تقرأ القوائم الثلاث معاً.',
            glossaryDetailEn:
              'Accrual net income can diverge from cash flow; analyzing all three statements catches working-capital traps.',
          },
          {
            id: 'trial-balance',
            termAr: 'ميزان المراجعة (Trial Balance)',
            termEn: 'Trial Balance',
            shortDescAr: 'كشف يجمع أرصدة جميع الحسابات المدينة والدائنة للتأكد من التوازن الحسابي قبل الإقفال.',
            shortDescEn: 'Schedule verifying total debits equal total credits across ledger accounts prior to closing.',
            glossaryDetailAr:
              'يكتشف أخطاء الترحيل الرقمية قبل إعداد القوائم المالية الشهرية والسنوية.',
            glossaryDetailEn:
              'Serves as the primary pre-closing checkpoint ensuring posting completeness and arithmetic equilibrium.',
          },
        ],
        tools: {
          softwareList: ['QuickBooks', 'Xero', 'SAP FI'],
          excelTemplateId: 'scenario-analysis',
          excelTitleAr: 'ميزان المراجعة وقائمة الدخل الآلية (.xlsx محمي)',
          excelTitleEn: 'Automated Trial Balance & Income Statement Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'تتحقق المعادلة من تساوي إجمالي المدين وإجمالي الدائن عبر =IF(ABS(SUM(Debits)-SUM(Credits))<0.01,"BALANCED","ERROR").',
          excelFormulaGuideEn:
            'Built-in self-audit check verifies zero imbalance between Debits and Credits before statement rollout.',
          professionalGuideAr:
            'دليل إغلاق الحسابات الشهرية: طابق كشوف البنك أولاً، احسب الاستهلاك والمستحقات، راجع ميزان المراجعة، ثم اقفل الفترة.',
          professionalGuideEn:
            'Month-End Close Checklist: reconcile bank & AR/AP subledgers, book accruals/depreciation, audit Trial Balance, then freeze ledger.',
        },
        caseStudy: {
          companyAr: 'شركة تجارية متوسطة لتوريد المعدات الصناعية (عمان)',
          companyEn: 'Amman Industrial Supplies Trading Co.',
          challengeAr:
            'تأخر إغلاق الحسابات الشهرية 21 يوماً ووجود فجوات بين الجرد الدفتري والفواتير المستحقة.',
          challengeEn:
            'Month-end financial close took 21 days with frequent discrepancies between inventory ledger and receivables.',
          solutionAr:
            'أتمتة ميزان المراجعة في QuickBooks مع جدول إقفال يومي موحد ومطابقة أسبوعية للذمم.',
          solutionEn:
            'Standardized ledger chart in QuickBooks paired with a structured 5-day close checklist and automated trial balance validation.',
          impactMetricAr: 'تقليص زمن الإغلاق الشهري من 21 يوماً إلى 4 أيام عمل بدقة مطابقة 100%.',
          impactMetricEn: 'Compressed month-end close from 21 days to 4 business days with 100% reconciliation.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات المحاسبة وإعداد القوائم',
            stageEn: 'Stage 1: Financial Accounting Core',
            booksAr: 'مبادئ المحاسبة المالية — ويليامز / كيسو (Kieso)',
            booksEn: 'Intermediate Accounting — Kieso, Weygandt & Warfield',
            coursesAr: 'المحاسبة المالية العملية وبناء القوائم وفق IFRS',
            coursesEn: 'Financial Accounting & IFRS Statement Preparation',
            certificationAr: 'محاسب إداري معتمد / دبلوم IFRS',
            certificationEn: 'ACCA DipIFR / QuickBooks Certified ProAdvisor',
          },
          {
            stageAr: 'المرحلة 2: التقارير المجمعة والتحليل المالي',
            stageEn: 'Stage 2: Advanced Reporting & Analysis',
            booksAr: 'كتاب "Financial Statement Analysis" — سوبرامانيام',
            booksEn: 'Financial Statement Analysis — Subramanyam',
            coursesAr: 'التحليل المالي المتقدم وإغلاق القوائم',
            coursesEn: 'Financial Modeling & Multi-Entity Close Governance',
            certificationAr: 'زمالة المحاسبين القانونيين (CPA / ACCA)',
            certificationEn: 'CPA / ACCA Qualification',
          },
        ],
        quiz: [
          {
            id: 'fa-q1',
            questionAr: 'ما الصيغة الصحيحة للمعادلة المحاسبية الأساسية؟',
            questionEn: 'Which represents the correct fundamental accounting equation?',
            optionsAr: ['الأصول = الالتزامات - حقوق الملكية', 'الأصول = الالتزامات + حقوق الملكية', 'الإيرادات = الأصول + المصروفات', 'الربح = النقدية فقط'],
            optionsEn: ['Assets = Liabilities - Equity', 'Assets = Liabilities + Equity', 'Revenue = Assets + Expenses', 'Net Profit = Cash Only'],
            correctIndex: 1,
            explanationAr: 'مجموع الأصول المملوكة للمنشأة يمول دائماً إما من التزامات الدائنين أو حقوق الملاك.',
            explanationEn: 'Total Assets must always equal claims by creditors (Liabilities) plus owners (Equity).',
          },
          {
            id: 'fa-q2',
            questionAr: 'أي قائمة مالية تُظهر المركز المالي للشركة في لحظة زمنية محددة (وليس خلال فترة)؟',
            questionEn: 'Which financial statement captures position at a specific point in time rather than over a period?',
            optionsAr: ['قائمة الدخل', 'الميزانية العمومية (المركز المالي)', 'قائمة التدفقات النقدية', 'كشف المبيعات اليومي'],
            optionsEn: ['Income Statement', 'Balance Sheet', 'Cash Flow Statement', 'Daily Sales Log'],
            correctIndex: 1,
            explanationAr: 'الميزانية العمومية تصور الأصول والالتزامات وحقوق الملكية في تاريخ محدد (مثلاً 31 ديسمبر).',
            explanationEn: 'The Balance Sheet is a snapshot at a single date, while Income and Cash Flow measure flows over time.',
          },
          {
            id: 'fa-q3',
            questionAr: 'ما الوظيفة الأساسية لميزان المراجعة (Trial Balance)؟',
            questionEn: 'What is the main purpose of preparing a Trial Balance?',
            optionsAr: ['احتساب الضرائب الحكومية تلقائياً', 'التحقق من تساوي إجمالي الأرصدة المدينة مع الدائنة قبل القوائم', 'استبدال الفواتير', 'تقييم الموظفين'],
            optionsEn: ['Auto-file tax returns', 'Verify total debits equal total credits across ledger accounts', 'Replace customer invoices', 'Appraise staff'],
            correctIndex: 1,
            explanationAr: 'ميزان المراجعة يتحقق من التوازن الحسابي للقيد المزدوج في دفتر الأستاذ.',
            explanationEn: 'Trial Balance checks arithmetic balance of double-entry bookkeeping prior to statement drafting.',
          },
          {
            id: 'fa-q4',
            questionAr: 'لماذا قد تحقق شركة ربحاً محاسبياً في قائمة الدخل وتواجه أزمة سيولة في الوقت ذاته؟',
            questionEn: 'Why can a profitable company on its Income Statement simultaneously face a cash crisis?',
            optionsAr: ['بسبب البيع الآجل وتراكم الذمم المدينة أو المخزون دون تحصيل نقدي', 'لأن المعادلة المحاسبية خاطئة', 'لأن الميزانية غير موجودة', 'بسبب انخفاض الإيرادات إلى الصفر'],
            optionsEn: ['Accrual sales tied up in unpaid Receivables or slow-moving Inventory', 'Accounting equation is broken', 'Balance Sheet vanished', 'Zero sales'],
            correctIndex: 0,
            explanationAr: 'قائمة الدخل تتبع مبدأ الاستحقاق، بينما السيولة الحقيقية تعتمد على سرعة تحصيل النقد.',
            explanationEn: 'Accrual revenue counts upon billing even before cash is collected, straining liquidity if AR swells.',
          },
          {
            id: 'fa-q5',
            questionAr: 'أي إجراء يُنفذ أولاً في دورة إغلاق الحسابات الشهرية؟',
            questionEn: 'Which step logically anchors the start of the monthly close cycle?',
            optionsAr: ['توزيع الأرباح', 'مطابقة الكشوف البنكية والفواتير وتثبيت القيود اليومية', 'طباعة التقرير السنوي', 'إلغاء الحسابات'],
            optionsEn: ['Pay annual dividends', 'Reconcile bank statements, subledgers & cutoff invoices', 'Print annual report', 'Delete trial balance'],
            correctIndex: 1,
            explanationAr: 'المطابقة البنكية وضبط حدود الفترة (Cutoff) تمنع ترحيل أخطاء إلى القوائم الختامية.',
            explanationEn: 'Bank reconciliation and cutoff verification catch missing entries before accruals and closing.',
          },
        ],
      },
      {
        slug: 'cost-accounting',
        branchSlug: 'accounting',
        pillarId: 'mgmt-econ',
        code: '1.2.2',
        titleAr: 'محاسبة التكاليف ونقطة التعادل',
        titleEn: 'Cost Accounting & Break-Even Analysis',
        rolloutPhase: 1,
        intro: {
          whatIsAr:
            'تتبع وتبويب التكاليف المباشرة وغير المباشرة والثابتة والمتغيرة بدقة لتحديد تكلفة الوحدة الحقيقية ونقطة التعادل (Break-Even Point).',
          whatIsEn:
            'Measuring and allocating direct, indirect, fixed, and variable costs to establish true unit profitability and Break-Even Volume.',
          whyImportantAr:
            'تسعير المنتجات دون معرفة هيكل التكلفة ونقطة التعادل قد يؤدي إلى بيع كميات ضخمة مع تحقيق خسائر صافية عند كل وحدة!',
          whyImportantEn:
            'Pricing without true unit costing and contribution margin risks scaling unprofitable SKUs.',
        },
        concepts: [
          {
            id: 'direct-indirect',
            termAr: 'التكاليف المباشرة مقابل غير المباشرة (Overhead)',
            termEn: 'Direct vs. Indirect Overhead Costs',
            shortDescAr: 'مواد وأجور تُنسب مباشرة للمنتج مقابل تكاليف عامة كالطاقة والإيجار تُوزع على مراكز التكلفة.',
            shortDescEn: 'Traceable raw materials & labor versus factory overhead allocated via cost drivers.',
            glossaryDetailAr:
              'تشمل التكاليف المباشرة المواد الخام والعمالة الملامسة للمنتج، بينما تتطلب التكاليف غير المباشرة (MOH) أسس تحميل عادلة مثل ساعات التشغيل أو التكلفة القائمة على النشاط (ABC).',
            glossaryDetailEn:
              'Direct costs trace cleanly to a unit; indirect manufacturing overhead requires driver-based allocation such as machine hours or Activity-Based Costing.',
          },
          {
            id: 'bep-formula',
            termAr: 'نقطة التعادل (BEP)',
            termEn: 'Break-Even Point (CVP)',
            shortDescAr: 'حجم المبيعات الذي تتساوى عنده الإيرادات الكلية مع التكاليف الكلية (الربح = 0).',
            shortDescEn: 'Sales volume where Total Revenue equals Total Cost (Operating Profit = 0).',
            glossaryDetailAr:
              'تُحسب بالوحدات بقسمة التكاليف الثابتة (FC) على هامش المساهمة للوحدة (P - VC).',
            glossaryDetailEn:
              'BEP (Units) = Fixed Costs / (Selling Price - Variable Cost per Unit).',
            formulaOrStandard: 'BEP_units = FC / (P - VC)',
          },
          {
            id: 'margin-of-safety',
            termAr: 'هامش الأمان (Margin of Safety)',
            termEn: 'Margin of Safety (MOS%)',
            shortDescAr: 'النسبة التي يمكن أن تنخفض بها المبيعات الحالية قبل دخول منطقة الخسارة.',
            shortDescEn: 'Buffer percentage by which actual sales can drop before reaching the break-even threshold.',
            glossaryDetailAr:
              'هامش الأمان = (المبيعات الفعلية - مبيعات التعادل) ÷ المبيعات الفعلية × 100%.',
            glossaryDetailEn:
              'MOS% = (Actual Volume - BEP Units) / Actual Volume; values below 15% signal high operational fragility.',
            formulaOrStandard: 'MOS% = (Q - BEP) / Q',
          },
        ],
        tools: {
          softwareList: ['SAP Costing Module', 'Oracle Cost Management', 'MuhkamWare CVP'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/break-even',
          interactiveCalculatorLabelAr: 'افتح حاسبة نقطة التعادل (Break-Even & CVP) الآن',
          interactiveCalculatorLabelEn: 'Launch Live Break-Even & CVP Calculator',
          excelTemplateId: 'breakeven-cvp',
          excelTitleAr: 'نموذج محاسبة التكاليف ونقطة التعادل (.xlsx محمي المعادلات)',
          excelTitleEn: 'Cost Accounting & Break-Even Sheet (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب هامش المساهمة =P-VC ونقطة التعادل =FC/(P-VC) والربح التشغيلي وهامش الأمان مع قفل جميع خلايا المعادلات وحماية الورقة.',
          excelFormulaGuideEn:
            'Protected Excel workbook locking Contribution Margin, BEP Units, BEP Revenue, Operating Profit, and Margin of Safety formulas while unlocking blue input cells.',
          professionalGuideAr:
            'دليل توزيع التكاليف العامة: خصص ساعات الآلات أو عدد أوامر الإعداد كمسببات تكلفة (Cost Drivers) بدلاً من التوزيع العشوائي بالتساوي.',
          professionalGuideEn:
            'Overhead Allocation Guide: allocate indirect plant costs using causal cost drivers (machine hours, setups) rather than flat headcount splits.',
        },
        caseStudy: {
          companyAr: 'مصنع الأردن للبلاستيك والتغليف الحراري',
          companyEn: 'Jordan Thermoform Plastics Plant',
          challengeAr:
            'خط إنتاج الأغطية يحقق مبيعات عالية لكن أرباح المصنع الإجمالية تآكلت بنسبة 14% بسبب تجاهل تكلفة تغيير القوالب والطاقة الثابتة.',
          challengeEn:
            'High-volume lid SKU generated top-line revenue while eroding overall plant net margin by 14% due to untracked mold changeovers.',
          solutionAr:
            'إعادة تبويب التكاليف الثابتة والمتغيرة وحساب نقطة التعادل لكل منتج باستخدام حاسبة Break-Even وتعديل التسعير والحد الأدنى للدفعة.',
          solutionEn:
            'Re-segmented fixed setup overhead vs variable resin cost via CVP Break-Even analysis, resetting minimum batch size and tier pricing.',
          impactMetricAr: 'رفع هامش المساهمة الصافي بمقدار +11% خلال ربع سنة وتحويل الخط للربحية.',
          impactMetricEn: 'Lifted net contribution margin by +11% in one quarter and eliminated losing batches.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات التكاليف والتعادل',
            stageEn: 'Stage 1: Costing & CVP Core',
            booksAr: 'كتاب "Cost Accounting: A Managerial Emphasis" — هورنغرين (Horngren)',
            booksEn: "Horngren's Cost Accounting: A Managerial Emphasis",
            coursesAr: 'محاسبة التكاليف الصناعية وتحليل الحجم والتكلفة والربح (CVP)',
            coursesEn: 'Managerial & Cost Accounting: CVP & Job Order Costing',
            certificationAr: 'شهادة المحاسب الإداري المعتمد (CMA - الجزء الأول)',
            certificationEn: 'IMA Certified Management Accountant (CMA Part 1)',
          },
          {
            stageAr: 'المرحلة 2: التكاليف المعيارية ونظام ABC',
            stageEn: 'Stage 2: Standard Costing & ABC',
            booksAr: 'كتاب "Time-Driven Activity-Based Costing" — كابلان',
            booksEn: 'Time-Driven Activity-Based Costing — Robert S. Kaplan',
            coursesAr: 'تحليل انحرافات التكلفة المعيارية والتكلفة على أساس النشاط',
            coursesEn: 'Standard Cost Variance Analysis & Activity-Based Costing',
            certificationAr: 'CMA الكاملة / محلل تكاليف معتمد',
            certificationEn: 'Full CMA / Certified Cost Analyst',
          },
        ],
        quiz: [
          {
            id: 'ca-q1',
            questionAr: 'إذا كانت التكاليف الثابتة 40,000، وسعر البيع 50، والتكلفة المتغيرة للوحدة 30، فما نقطة التعادل بالوحدات؟',
            questionEn: 'Given Fixed Costs = 40,000, Selling Price = 50, and Variable Cost = 30, what is Break-Even in units?',
            optionsAr: ['800 وحدة', '1,333 وحدة', '2,000 وحدة', '4,000 وحدة'],
            optionsEn: ['800 units', '1,333 units', '2,000 units', '4,000 units'],
            correctIndex: 2,
            explanationAr: 'هامش المساهمة للوحدة = 50 - 30 = 20؛ إذن نقطة التعادل = 40,000 ÷ 20 = 2,000 وحدة.',
            explanationEn: 'Unit Contribution Margin = 50 - 30 = 20; BEP = 40,000 / 20 = 2,000 units.',
          },
          {
            id: 'ca-q2',
            questionAr: 'ماذا يحدث لنقطة التعادل إذا كانت التكلفة المتغيرة للوحدة ≥ سعر البيع (P ≤ VC)؟',
            questionEn: 'What happens if Unit Variable Cost is greater than or equal to Selling Price (P ≤ VC)?',
            optionsAr: ['يتحقق التعادل فوراً', 'يستحيل الوصول للتعادل لأن كل وحدة مباعة تزيد الخسارة أو لا تساهم في الثابت', 'تختفي التكاليف الثابتة', 'يتضاعف هامش الأمان'],
            optionsEn: ['Immediate break-even', 'System cannot break even because contribution margin ≤ 0', 'Fixed costs vanish', 'Margin of safety doubles'],
            correctIndex: 1,
            explanationAr: 'عندما P ≤ VC يكون هامش المساهمة صفراً أو سالباً؛ لذا كل وحدة إضافية تزيد الخسارة.',
            explanationEn: 'When P ≤ VC, unit contribution margin is ≤ 0, making fixed cost recovery mathematically impossible.',
          },
          {
            id: 'ca-q3',
            questionAr: 'أي تكلفة تُصنف كتكلفة مباشرة على المنتج؟',
            questionEn: 'Which item is classified as a Direct Product Cost?',
            optionsAr: ['راتب المدير العام', 'المواد الخام الداخلة في تصنيع المنتج', 'إيجار مبنى الإدارة', 'تأمين المبنى'],
            optionsEn: ['CEO salary', 'Raw material sheets cut into the finished SKU', 'Corporate HQ rent', 'Building insurance'],
            correctIndex: 1,
            explanationAr: 'المواد الخام يمكن تتبعها وقياس كميتها في كل وحدة منتجة بدقة مباشرة.',
            explanationEn: 'Raw materials are physically traceable to each finished unit.',
          },
          {
            id: 'ca-q4',
            questionAr: 'إذا كان حجم المبيعات الفعلي 2,500 وحدة ونقطة التعادل 2,000 وحدة، فما هامش الأمان (MOS%)؟',
            questionEn: 'If actual volume is 2,500 units and BEP is 2,000 units, what is Margin of Safety (%)?',
            optionsAr: ['10%', '20%', '25%', '80%'],
            optionsEn: ['10%', '20%', '25%', '80%'],
            correctIndex: 1,
            explanationAr: 'MOS% = (2,500 - 2,000) / 2,500 = 500 / 2,500 = 20%.',
            explanationEn: 'MOS% = (2,500 - 2,000) / 2,500 = 20%.',
          },
          {
            id: 'ca-q5',
            questionAr: 'أين تتفوق منهجية ABC (التكلفة على أساس النشاط) على التوزيع التقليدي للتكاليف العامة؟',
            questionEn: 'Why does Activity-Based Costing (ABC) outperform flat overhead spreading?',
            optionsAr: ['تحذف التكاليف الثابتة من الميزانية', 'تربط المصاريف غير المباشرة بمسببات النشاط الحقيقية كأوامر التبديل والفحص', 'تلغي الحاجة لحساب المواد', 'تزيد الأسعار دون سبب'],
            optionsEn: ['Deletes fixed overhead', 'Allocates overhead via true activity drivers like setups & inspections', 'Ignores raw materials', 'Inflates prices blindly'],
            correctIndex: 1,
            explanationAr: 'منهجية ABC تمنع تحميل المنتجات البسيطة تكاليف الإعداد المعقدة لمنتجات أخرى.',
            explanationEn: 'ABC prevents high-volume simple SKUs from cross-subsidizing complex low-volume SKUs.',
          },
        ],
      },
      {
        slug: 'internal-audit',
        branchSlug: 'accounting',
        pillarId: 'mgmt-econ',
        code: '1.2.3',
        titleAr: 'المراجعة الداخلية والرقابة',
        titleEn: 'Internal Audit & Control',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'تقييم مستقل وموضوعي لفعالية ضوابط الرقابة الداخلية، إدارة المخاطر، وحوكمة العمليات لمنع الأخطاء والاحتيال.',
          whatIsEn:
            'Independent, objective assurance evaluating internal controls, compliance governance, and fraud prevention across financial and plant workflows.',
          whyImportantAr:
            'تحمي أصول الشركة من التسرب والهدر وتضمن امتثال العمليات الفعلية للسياسات المعتمدة ومعايير ISA.',
          whyImportantEn:
            'Safeguards enterprise assets against leakage, operational bypasses, and financial misstatement.',
        },
        concepts: [
          {
            id: 'segregation-duties',
            termAr: 'فصل المهام (Segregation of Duties)',
            termEn: 'Segregation of Duties (SoD)',
            shortDescAr: 'عدم جمع صلاحية الاعتماد والحفظ والتسجيل في يد شخص واحد.',
            shortDescEn: 'Splitting authorization, physical custody, and accounting recording across distinct personnel.',
            glossaryDetailAr:
              'تمنع أخطاء المشتريات والمخازن الوهمية من خلال اشتراط وجود موظف يطلب، وآخر يعتمد، وثالث يستلم في المستودع، ومحاسب يسجل.',
            glossaryDetailEn:
              'Eliminates single-point fraud by separating PO approval, warehouse receiving, and AP ledger posting.',
          },
          {
            id: 'coso-framework',
            termAr: 'إطار COSO للرقابة الداخلية',
            termEn: 'COSO Internal Control Framework',
            shortDescAr: '5 مكونات: بيئة الرقابة، تقييم المخاطر، الأنشطة الرقابية، المعلومات، والمتابعة.',
            shortDescEn: 'Five pillars: Control Environment, Risk Assessment, Control Activities, Info/Comm, Monitoring.',
            glossaryDetailAr:
              'المرجع العالمي لتصميم ضوابط وقائية (Preventive) وكاشفة (Detective) عبر كامل العمليات.',
            glossaryDetailEn:
              'Global benchmark balancing preventive controls (locks/approvals) with detective audits (spot counts/reconciliations).',
          },
          {
            id: 'caats',
            termAr: 'تدقيق البيانات بمساعدة الحاسوب (CAATs)',
            termEn: 'Computer-Assisted Audit Techniques (CAATs)',
            shortDescAr: 'فحص 100% من القيود عبر ACL أو IDEA لكشف الفواتير المكررة أو الشاذة.',
            shortDescEn: 'Automated testing of 100% of ledger transactions via ACL/IDEA to flag duplicates or anomalies.',
            glossaryDetailAr:
              'أدق بكثير من العينات العشوائية اليدوية في اكتشاف تقسيم الفواتير (Split Invoices) لتجاوز حدود الصلاحية.',
            glossaryDetailEn:
              'Detects split purchase orders, weekend postings, and Benford’s Law anomalies across full ERP datasets.',
          },
        ],
        tools: {
          softwareList: ['ACL Analytics', 'CaseWare IDEA', 'SAP GRC'],
          excelTemplateId: 'systems-rtm-decision',
          excelTitleAr: 'مصفوفة تقييم الضوابط الداخلية والتحقق (.xlsx محمي)',
          excelTitleEn: 'Internal Control & Compliance Audit Checklist (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب درجة الامتثال الفعالة ومؤشر كفاية الضوابط تلقائياً مع قفل خلايا التقييم ومنع التعديل على الصيغ.',
          excelFormulaGuideEn:
            'Protects audit compliance formulas and risk scoring thresholds while leaving test-evidence status columns unlocked.',
          professionalGuideAr:
            'ملخص معايير المراجعة الدولية (ISA): وثّق أدلة التدقيق، ركز على مخاطر الاستثناءات، واختبر فصل المهام ربع سنوياً.',
          professionalGuideEn:
            'ISA Audit Guide: verify sampling independence, document physical evidence trails, and audit ERP access matrices quarterly.',
        },
        caseStudy: {
          companyAr: 'مجموعة التوزيع اللوجستي والمستودعات (الزرقاء)',
          companyEn: 'Zarqa Logistics & Distribution Group',
          challengeAr:
            'فروقات جرد سنوية بقيمة 45,000 دينار مع تكرار أوامر شراء مباشرة دون مناقصة.',
          challengeEn:
            'Annual warehouse shrinkage reached 45k alongside split purchase orders bypassing tender thresholds.',
          solutionAr:
            'فصل صلاحيات الاستلام عن المشتريات وتطبيق نموذج تقييم الضوابط وفحص CAATs على فواتير الموردين.',
          solutionEn:
            'Enforced three-way matching (PO, GRN, Invoice) and CAATs duplicate/split-PO automated screening.',
          impactMetricAr: 'انخفاض فروقات الجرد بنسبة 91% واكتشاف 3 ثغرات صلاحيات خلال أول شهر.',
          impactMetricEn: 'Cut inventory shrinkage by 91% and remediated 3 high-risk ERP SoD conflicts in 30 days.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات التدقيق والرقابة',
            stageEn: 'Stage 1: Internal Control Foundations',
            booksAr: "Sawyer's Internal Auditing — معهد المدققين الداخليين IIA",
            booksEn: "Sawyer's Internal Auditing — The IIA",
            coursesAr: 'مبادئ المراجعة الداخلية وإطار COSO',
            coursesEn: 'Internal Audit Fundamentals & COSO Framework',
            certificationAr: 'شهادة المدقق الداخلي المعتمد — الجزء الأول (CIA Part 1)',
            certificationEn: 'IIA Certified Internal Auditor (CIA Part 1)',
          },
          {
            stageAr: 'المرحلة 2: كشف الاحتيال والتحليل الرقمي',
            stageEn: 'Stage 2: Fraud Analytics & CFE',
            booksAr: 'Principles of Fraud Examination — جوزيف ويلز',
            booksEn: 'Principles of Fraud Examination — Joseph T. Wells',
            coursesAr: 'تدقيق البيانات الرقمية باستخدام ACL / IDEA',
            coursesEn: 'Fraud Detection Analytics with IDEA & ACL',
            certificationAr: 'محقق احتيال معتمد (CFE) / CIA الكاملة',
            certificationEn: 'Certified Fraud Examiner (CFE) / Full CIA',
          },
        ],
        quiz: [
          {
            id: 'ia-q1',
            questionAr: 'ما المبدأ الأساسي في "فصل المهام" (Segregation of Duties)؟',
            questionEn: 'What is the core rule of Segregation of Duties (SoD)?',
            optionsAr: ['تنفيذ جميع العمليات من موظف واحد للسرعة', 'فصل صلاحية الاعتماد عن الحفظ الفعلي للأصل وعن التسجيل المحاسبي', 'إلغاء التواقيع', 'دمج المشتريات والمحاسبة في شخص واحد'],
            optionsEn: ['Let one person do everything for speed', 'Separate Authorization, Physical Custody, and Record-Keeping', 'Remove approvals', 'Combine AP and Purchasing'],
            correctIndex: 1,
            explanationAr: 'الفصل بين هذه الأدوار الثلاثة يمنع شخصاً واحداً من ارتكاب خطأ أو احتيال وإخفائه في الدفاتر.',
            explanationEn: 'Separating authorization, custody, and recording prevents any single individual from concealing errors or theft.',
          },
          {
            id: 'ia-q2',
            questionAr: 'أي مما يلي يُصنف كـ "رقابة وقائية" (Preventive Control)؟',
            questionEn: 'Which example represents a Preventive Internal Control?',
            optionsAr: ['الجرد المفاجئ نهاية السنة', 'منع النظام صرف فاتورة دون مطابقة ثلاثية (أمر شراء + سند استلام)', 'مراجعة كشف البنك بعد شهر', 'تحقيق بعد وقوع سرقة'],
            optionsEn: ['Year-end physical count', 'ERP lock requiring 3-way match before payment release', 'Month-end bank check', 'Post-incident investigation'],
            correctIndex: 1,
            explanationAr: 'الرقابة الوقائية تمنع حدوث الخطأ أو الصرف غير المصرح به قبل وقوعه.',
            explanationEn: 'Preventive controls stop unauthorized actions before they occur rather than detecting them later.',
          },
          {
            id: 'ia-q3',
            questionAr: 'ما الميزة الرئيسية لأدوات تدقيق البيانات CAATs مثل ACL و IDEA؟',
            questionEn: 'What is the key advantage of CAATs tools like ACL and IDEA?',
            optionsAr: ['طباعة شعارات الشركة', 'فحص 100% من القيود والعمليات برمجياً لاكتشاف الشذوذ والتكرار', 'إعداد الميزانيات التسويقية', 'تخفيض الرواتب'],
            optionsEn: ['Design marketing banners', 'Test 100% of transaction populations to spot anomalies & duplicates', 'Draft HR ads', 'Eliminate ERP backups'],
            correctIndex: 1,
            explanationAr: 'أدوات CAATs تتيح تحليل كامل مجتمع البيانات بدلاً من عينة صغيرة.',
            explanationEn: 'CAATs analyze entire ledger populations quickly instead of relying solely on tiny manual samples.',
          },
          {
            id: 'ia-q4',
            questionAr: 'كم عدد المكونات الرئيسية في إطار COSO للرقابة الداخلية؟',
            questionEn: 'How many core components structure the COSO Internal Control framework?',
            optionsAr: ['3 مكونات', '5 مكونات', '8 مكونات', '10 مكونات'],
            optionsEn: ['3 components', '5 components', '8 components', '10 components'],
            correctIndex: 1,
            explanationAr: 'يتكون COSO من 5 مكونات: بيئة الرقابة، تقييم المخاطر، الأنشطة الرقابية، المعلومات والتواصل، والمتابعة.',
            explanationEn: 'COSO comprises 5 integrated components: Control Environment, Risk Assessment, Control Activities, Info/Comm, and Monitoring.',
          },
          {
            id: 'ia-q5',
            questionAr: 'أي حالة تشير إلى احتمال "تقسيم أوامر الشراء" (Split PO) للالتفاف على الضوابط؟',
            questionEn: 'Which pattern signals potential Split PO circumvention of approval limits?',
            optionsAr: ['إصدار أمر شراء واحد سنوي بعد مناقصة', 'إصدار 4 أوامر متتالية في نفس اليوم لنفس المورد بقيمة 4,900 بينما حد المدير 5,000', 'دفع الفواتير بشيك بنكي', 'استلام بضاعة بسند مختوم'],
            optionsEn: ['One annual tender PO', '4 same-day POs to one vendor just below the 5,000 approval threshold', 'Paying via bank wire', 'Signed GRN delivery'],
            correctIndex: 1,
            explanationAr: 'تجزيء الفاتورة تحت سقف الاعتماد مباشرة يعد مؤشر خطر كلاسيكياً يتتبعه المدقق الداخلي.',
            explanationEn: 'Sequential invoices clustered right below an approval ceiling are a classic red flag for threshold bypass.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 3: Human Resources (File 3 CSV)
   * ========================================================================= */
  {
    slug: 'human-resources',
    pillarId: 'mgmt-econ',
    code: '1.3',
    titleAr: 'الموارد البشرية',
    titleEn: 'Human Resources',
    goalAr: 'بناء رأس مال بشري عالي الأداء عبر التوظيف الموضوعي وإدارة الأداء والعائد على التدريب.',
    goalEn: 'Build high-performing human capital through structured hiring, balanced KPI appraisals, and measurable training ROI.',
    csvSourceName: '3.csv',
    subSpecialties: [
      {
        slug: 'recruitment-selection',
        branchSlug: 'human-resources',
        pillarId: 'mgmt-econ',
        code: '1.3.1',
        titleAr: 'التوظيف والاستقطاب',
        titleEn: 'Recruitment & Selection',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'تحديد الاحتياجات الوظيفية واستقطاب الكفاءات وتقييمها بموضوعية عبر مقابلات سلوكية مهيكلة ومصفوفات تقييم رقمية.',
          whatIsEn:
            'Structured talent sourcing and objective candidate evaluation using behavioral interviews and weighted scoring rubrics.',
          whyImportantAr:
            'التوظيف العشوائي يكلف الشركة أشهر من إعادة التدريب وتراجع الإنتاجية وارتفاع معدل دوران الموظفين (Turnover).',
          whyImportantEn:
            'Structured selection cuts mis-hire turnover, onboarding waste, and bias across technical and leadership roles.',
        },
        concepts: [
          {
            id: 'job-desc',
            termAr: 'الوصف والتوصيف الوظيفي (JD / JS)',
            termEn: 'Job Description & Specification',
            shortDescAr: 'تحديد المهام والمسؤوليات ومعايير الجدارة المطلوبة قبل فتح الشاغر.',
            shortDescEn: 'Clear boundary of role accountabilities, KPIs, and required technical/behavioral competencies.',
            glossaryDetailAr:
              'يمنع تضارب الصلاحيات داخل القسم ويضع الأساس لأسئلة المقابلة وتقييم فترة التجربة.',
            glossaryDetailEn:
              'Anchors candidate sourcing, interview scorecards, and 90-day probation evaluations.',
          },
          {
            id: 'star-interview',
            termAr: 'مقابلات السلوك بطريقة STAR',
            termEn: 'Behavioral Interviewing (STAR)',
            shortDescAr: 'تقييم السلوك المستقبلي عبر أمثلة واقعية سابقة: الموقف، المهمة، الإجراء، النتيجة.',
            shortDescEn: 'Probing past performance using Situation, Task, Action, and measurable Result.',
            glossaryDetailAr:
              'المقابلات المهيكلة باستخدام نفس الأسئلة ومصفوفة الدرجات تضاعف دقة التنبؤ بنجاح الموظف مقارنة بالمقابلات العفوية.',
            glossaryDetailEn:
              'Structured behavioral questions paired with anchored rubrics reduce affinity bias dramatically.',
          },
          {
            id: 'candidate-scorecard',
            termAr: 'مصفوفة تقييم المرشحين (Scorecard)',
            termEn: 'Weighted Candidate Scorecard',
            shortDescAr: 'توزيع أوزان مئوية للكفاءات الفنية والسلوكية لتوحيد قرارات لجنة المقابلة.',
            shortDescEn: 'Weighted competency matrix converting interview feedback into comparable numeric scores.',
            glossaryDetailAr:
              'تحول الانطباعات الشخصية إلى رقم موثق: مثلاً 40% مهارة فنية + 30% حل مشكلات + 30% عمل جماعي.',
            glossaryDetailEn:
              'Replaces gut-feel hiring with transparent weighted averages across interview panelists.',
          },
        ],
        tools: {
          softwareList: ['LinkedIn Recruiter', 'Greenhouse ATS', 'BambooHR'],
          excelTemplateId: 'location-factor-rating',
          excelTitleAr: 'مصفوفة التقييم المرجحة للمرشحين (.xlsx محمي)',
          excelTitleEn: 'Weighted Candidate Evaluation Scorecard (Protected .xlsx)',
          excelFormulaGuideAr:
            'تستخدم دالة =SUMPRODUCT(Weights, CandidateScores) لحساب الترتيب التلقائي للمرشحين مع حماية الأوزان والصيغ.',
          excelFormulaGuideEn:
            'Computes weighted candidate rank via protected =SUMPRODUCT() formulas while keeping interview scores editable.',
          professionalGuideAr:
            'دليل المقابلات وتجنب التحيز: صمم 5 أسئلة موحدة قبل المقابلة، دون ملاحظات بالوقائع لا بالانطباعات، ثم قارن الدرجات قبل النقاش الجماعي.',
          professionalGuideEn:
            'Anti-Bias Interview Playbook: score independently before panel debriefs using behavioral evidence tied to STAR criteria.',
        },
        caseStudy: {
          companyAr: 'شركة تقنية ومشغلات خطوط الإنتاج (أربد)',
          companyEn: 'Irbid Industrial Automation & Tech Services',
          challengeAr:
            'استقالة 32% من المهندسين الجدد خلال أول 6 أشهر نتيجة عدم توافق التوقعات الفنية مع الواقع الميداني.',
          challengeEn:
            '32% of newly hired engineers left within 6 months due to mismatch between interviews and plant-floor duties.',
          solutionAr:
            'إلزامية الوصف الوظيفي المعتمد، اختبار عملي لمدة 30 دقيقة، ومصفوفة تقييم STAR لجميع المرشحين.',
          solutionEn:
            'Mandated verified JD competencies, a 30-minute practical test, and standardized STAR scorecards.',
          impactMetricAr: 'انخفض دوران الموظفين الجدد إلى 9% وتقلص زمن التوظيف بنسبة 25%.',
          impactMetricEn: 'Cut 6-month attrition from 32% to 9% and reduced time-to-fill by 25%.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات الاستقطاب والمقابلات',
            stageEn: 'Stage 1: Structured Talent Acquisition',
            booksAr: 'كتاب "Who: The A Method for Hiring" — جيف سمارت',
            booksEn: 'Who: The A Method for Hiring — Geoff Smart & Randy Street',
            coursesAr: 'الاستقطاب الفعال والمقابلات السلوكية المبنية على الكفاءات',
            coursesEn: 'Competency-Based Recruiting & Behavioral Interviewing',
            certificationAr: 'محترف معتمد في الموارد البشرية (SHRM-CP / aPHRi)',
            certificationEn: 'SHRM-CP / HRCI aPHRi',
          },
          {
            stageAr: 'المرحلة 2: تحليلات التوظيف وATS',
            stageEn: 'Stage 2: People Analytics & Hiring Strategy',
            booksAr: 'Work Rules! — لازلو بوك',
            booksEn: 'Work Rules! — Laszlo Bock',
            coursesAr: 'تحليلات التوظيف (Quality of Hire & Time-to-Fill)',
            coursesEn: 'Recruiting Metrics, Funnel Analytics & Employer Branding',
            certificationAr: 'محترف أول موارد بشرية (SHRM-SCP / SPHRi)',
            certificationEn: 'SHRM-SCP / HRCI SPHRi',
          },
        ],
        quiz: [
          {
            id: 'hr1-q1',
            questionAr: 'ماذا تعني الحروف STAR في المقابلات السلوكية؟',
            questionEn: 'What does the acronym STAR stand for in behavioral interviewing?',
            optionsAr: ['الراتب، التدريب، العمر، الترتيب', 'الموقف، المهمة، الإجراء، النتيجة (Situation, Task, Action, Result)', 'النجوم والتقييم فقط', 'المهارة، الوقت، الحضور، الرفض'],
            optionsEn: ['Salary, Training, Age, Rank', 'Situation, Task, Action, Result', 'Skills, Time, Attitude, Review', 'System, Target, Audit, Rule'],
            correctIndex: 1,
            explanationAr: 'نموذج STAR يستخرج دليلاً ملموساً على ما فعله المرشح في موقف حقيقي والنتيجة التي حققها.',
            explanationEn: 'STAR forces concrete evidence of personal actions and measurable results in past situations.',
          },
          {
            id: 'hr1-q2',
            questionAr: 'كيف تقلل مصفوفة التقييم المرجحة (Scorecard) من تحيز المقابل؟',
            questionEn: 'How does a weighted Candidate Scorecard reduce interviewer bias?',
            optionsAr: ['بإلغاء المقابلة تماماً', 'بتقييم جميع المرشحين على نفس المعايير والأوزان رقمياً قبل المقارنة', 'باختيار أول متقدم فقط', 'بتفضيل الشهادة دون الخبرة'],
            optionsEn: ['Skipping interviews', 'Evaluating all applicants against identical weighted criteria', 'Picking the first applicant', 'Ignoring behavior'],
            correctIndex: 1,
            explanationAr: 'توحيد الأسئلة والأوزان يحمي القرار من تحيز التشابه أو الانطباع الأول السطحي.',
            explanationEn: 'Standardized weights anchor every panelist to job-relevant evidence rather than gut affinity.',
          },
          {
            id: 'hr1-q3',
            questionAr: 'أي مؤشر يقيس كفاءة سرعة عملية التوظيف من لحظة اعتماد الشاغر حتى قبول العرض؟',
            questionEn: 'Which KPI measures hiring speed from requisition approval to offer acceptance?',
            optionsAr: ['معدل الغياب', 'زمن التوظيف (Time-to-Fill)', 'نقطة التعادل', 'توافر المعدات'],
            optionsEn: ['Absenteeism rate', 'Time-to-Fill', 'Break-even point', 'OEE'],
            correctIndex: 1,
            explanationAr: 'Time-to-Fill يتتبع عدد الأيام المستغرقة لإغلاق الشاغر الوظيفي.',
            explanationEn: 'Time-to-Fill tracks calendar days from requisition opening to signed offer acceptance.',
          },
          {
            id: 'hr1-q4',
            questionAr: 'متى يُنصح بأن يضع أعضاء لجنة المقابلة درجاتهم الفردية؟',
            questionEn: 'When should interview panelists record their independent scores?',
            optionsAr: ['بعد نقاش جماعي مطول', 'بشكل مستقل وفوري قبل اجتماع المداولة الجماعية لتجنب تأثير الجماعة', 'بعد شهر', 'لا حاجة للدرجات'],
            optionsEn: ['After group persuasion', 'Independently immediately after each interview before group debrief', 'A month later', 'Never score'],
            correctIndex: 1,
            explanationAr: 'التقييم المستقل المسبق يمنع هيمنة رأي المدير الأعلى على بقية اللجنة (Groupthink).',
            explanationEn: 'Independent pre-debrief scoring prevents senior hierarchy anchoring.',
          },
          {
            id: 'hr1-q5',
            questionAr: 'ماذا يكشف ارتفاع معدل الاستقالات خلال أول 90 يوماً غالباً؟',
            questionEn: 'What does high turnover within the first 90 days most strongly signal?',
            optionsAr: ['كفاءة التوظيف', 'فجوة في توصيف الدور، اختيار غير دقيق، أو ضعف التهيئة (Onboarding)', 'ارتفاع الأرباح', 'قوة المنافسين فقط'],
            optionsEn: ['Perfect hiring fit', 'Misaligned role expectations, poor selection fit, or weak onboarding', 'High corporate profit', 'Too much training'],
            correctIndex: 1,
            explanationAr: 'ترك الموظف سريعاً يعني أن ما عاشه على أرض الواقع اختلف عما عُرض عليه في التوظيف.',
            explanationEn: 'Early attrition indicates a disconnect between interview promises, candidate fit, and onboarding.',
          },
        ],
      },
      {
        slug: 'performance-management',
        branchSlug: 'human-resources',
        pillarId: 'mgmt-econ',
        code: '1.3.2',
        titleAr: 'إدارة الأداء ومؤشرات KPIs',
        titleEn: 'Performance Management & KPIs',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'عملية مستمرة لتوجيه ومراجعة أداء الموظفين وربطه مباشرة بمؤشرات الأداء الرئيسية (KPIs) وأهداف الشركة.',
          whatIsEn:
            'Continuous system aligning individual employee goals, feedback loops, and measurable KPIs directly with company objectives.',
          whyImportantAr:
            'استبدال التقييم السنوي المفاجئ بمؤشرات شفافة ومتابعة دورية يرفع العدالة التنظيمية والإنتاجية.',
          whyImportantEn:
            'Replaces subjective year-end surprises with transparent metrics, fair incentives, and early coaching.',
        },
        concepts: [
          {
            id: 'kpi-balanced',
            termAr: 'مؤشرات الأداء الرئيسية (KPIs)',
            termEn: 'Key Performance Indicators (KPIs)',
            shortDescAr: 'مقاييس كمية محدودة تقيس مدى نجاح الفرد أو القسم في تحقيق الأهداف الجوهرية.',
            shortDescEn: 'Quantifiable metrics evaluating execution progress toward critical operational outcomes.',
            glossaryDetailAr:
              'يفضل لكل دور 4-6 مؤشرات متوازنة تجمع بين الجودة والكمية والالتزام الزمني حتى لا يضحي الموظف بالجودة لرفع العدد.',
            glossaryDetailEn:
              'Balanced 4–6 KPIs per role combine throughput, quality, and timeliness to avoid gaming one metric at the expense of another.',
          },
          {
            id: 'okr-vs-kpi',
            termAr: 'الأهداف والنتائج الرئيسية (OKRs)',
            termEn: 'Objectives & Key Results (OKRs)',
            shortDescAr: 'ربط هدف نوعي طموح (Objective) بـ 3 نتائج رقمية قابلة للقياس (Key Results).',
            shortDescEn: 'Framework pairing an ambitious qualitative Objective with 3–4 measurable Key Results.',
            glossaryDetailAr:
              'تقيس KPIs استقرار التشغيل اليومي، بينما تدفع OKRs التطوير والمشاريع التغييرية ربع السنوية.',
            glossaryDetailEn:
              'KPIs monitor business-as-usual health; OKRs drive quarterly strategic step-changes.',
          },
        ],
        tools: {
          softwareList: ['Lattice', 'BambooHR', 'SAP SuccessFactors'],
          excelTemplateId: 'industry4-kpi-downtime',
          excelTitleAr: 'لوحة تحكم مؤشرات الأداء KPI Dashboard (.xlsx محمي)',
          excelTitleEn: 'KPI Performance Dashboard Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب نسبة تحقيق الهدف =Actual/Target والدرجة الموزونة للموظف مع تنسيق شرطي آلي وقفل المعادلات.',
          excelFormulaGuideEn:
            'Protected KPI scorecard computing Target Attainment %, weighted appraisal scores, and RAG thresholds.',
          professionalGuideAr:
            'دليل وضع الأهداف المتوازنة: اجمع بين مؤشر مخرجات (Lagging) ومؤشر سلوك/عملية (Leading) واجعل جلسات التغذية الراجعة كل شهرين.',
          professionalGuideEn:
            'Balanced Goal Guide: pair lagging outcome KPIs with leading activity metrics and run 1:1 check-ins monthly.',
        },
        caseStudy: {
          companyAr: 'شركة الخدمات الهندسية والصيانة الصناعية (العقبة)',
          companyEn: 'Aqaba Industrial Maintenance Services',
          challengeAr:
            'تذمر 40% من الفنيين من عدم وضوح معايير الترقية والعلاوة السنوية.',
          challengeEn:
            '40% of technicians perceived annual bonus appraisals as opaque and arbitrary.',
          solutionAr:
            'تطبيق لوحة KPI موزونة: 35% سرعة الاستجابة (MTTR)، 35% جودة الإصلاح دون تكرار العطل، 30% التزام السلامة.',
          solutionEn:
            'Launched weighted KPI dashboard: 35% repair response, 35% first-time-fix rate, 30% safety & audit compliance.',
          impactMetricAr: 'ارتفاع نسبة الرضا الوظيفي من 54% إلى 86% وزيادة معدل الإصلاح من أول مرة +19%.',
          impactMetricEn: 'Satisfaction rose from 54% to 86% while first-time-fix rate improved +19%.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: تصميم مؤشرات الأداء',
            stageEn: 'Stage 1: KPI Architecture',
            booksAr: 'Key Performance Indicators — ديفيد بارمنتر',
            booksEn: 'Key Performance Indicators — David Parmenter',
            coursesAr: 'بناء أنظمة تقييم الأداء ولوحات KPI',
            coursesEn: 'Designing Performance Management & KPI Dashboards',
            certificationAr: 'محترف إدارة الأداء (KPI Certified Professional)',
            certificationEn: 'KPI Institute Certified KPI Professional',
          },
          {
            stageAr: 'المرحلة 2: أنظمة الحوافز والتعويضات',
            stageEn: 'Stage 2: Compensation & Talent Reviews',
            booksAr: 'Pay for Performance — ميرسر / هارفارد بيزنس ريفيو',
            booksEn: 'HBR Guide to Performance Management',
            coursesAr: 'تصميم هياكل المكافآت المرتبطة بالأداء',
            coursesEn: 'Variable Pay & Talent Calibration Workshops',
            certificationAr: 'SHRM-SCP / WorldatWork GRP',
            certificationEn: 'WorldatWork GRP / SHRM-SCP',
          },
        ],
        quiz: [
          {
            id: 'hr2-q1',
            questionAr: 'لماذا يُنصح بربط مؤشرات الإنتاجية بمؤشر جودة موازٍ في تقييم العامل؟',
            questionEn: 'Why pair quantity/throughput KPIs with a balancing quality KPI?',
            optionsAr: ['لتعقيد الحسابات', 'لمنع التضحية بالجودة والسلامة بهدف زيادة العدد فقط', 'لإلغاء المكافآت', 'لزيادة الأعطال'],
            optionsEn: ['Complicate math', 'Prevent employees from sacrificing quality or safety to inflate volume', 'Cancel bonuses', 'Increase scrap'],
            correctIndex: 1,
            explanationAr: 'المؤشر الواحد يدفع نحو التلاعب بالنظام (Gaming)؛ التوازن يحمي الجودة والسلامة.',
            explanationEn: 'Balanced KPIs prevent metric gaming where output spikes cause defects or safety shortcuts.',
          },
          {
            id: 'hr2-q2',
            questionAr: 'ما الفارق بين المؤشر الاستباقي (Leading) والمؤشر اللاحق (Lagging)؟',
            questionEn: 'What distinguishes a Leading indicator from a Lagging indicator?',
            optionsAr: ['لا فرق بينهما', 'الاستباقي يقيس الأنشطة التي تقود للنتيجة قبل وقوعها، واللاحق يقيس النتيجة بعد حدوثها', 'اللاحق يكون في بداية السنة فقط', 'الاستباقي خاص بالمال فقط'],
            optionsEn: ['No difference', 'Leading predicts future outcomes via controllable actions; Lagging measures final past results', 'Lagging is only January', 'Leading is finance only'],
            correctIndex: 1,
            explanationAr: 'مثلاً: عدد ساعات الصيانة الوقائية مؤشر Leading، بينما تكلفة الأعطال السنوية مؤشر Lagging.',
            explanationEn: 'Preventive maintenance completion is leading; annual breakdown cost is lagging.',
          },
          {
            id: 'hr2-q3',
            questionAr: 'كم عدد المؤشرات الموصى به غالباً للموظف الواحد في بطاقة الأداء لتجنب التشتت؟',
            questionEn: 'How many KPIs are typically recommended per role to maintain focus?',
            optionsAr: ['مؤشر واحد فقط', '4 إلى 6 مؤشرات مركزة ومرجحة', '25 مؤشراً', '50 مؤشراً'],
            optionsEn: ['Strictly 1', '4 to 6 focused weighted KPIs', '25 KPIs', '50 KPIs'],
            correctIndex: 1,
            explanationAr: 'وجود 4-6 مؤشرات مركزة يمنع التشتت ويعطي وزناً ملموساً لكل أولوية.',
            explanationEn: '4–6 focused metrics keep weights meaningful and daily priorities clear.',
          },
          {
            id: 'hr2-q4',
            questionAr: 'متى تُعد جلسة المراجعة الدورية للأداء (Check-in) الأكثر فعالية؟',
            questionEn: 'How frequent should structured coaching check-ins occur for maximum impact?',
            optionsAr: ['مرة كل 5 سنوات', 'بشكل دوري (شهرياً أو ربع سنوياً) لتصحيح المسار مبكراً', 'عند الاستقالة فقط', 'بدون أي توثيق'],
            optionsEn: ['Every 5 years', 'Monthly or quarterly to course-correct proactively', 'Only at exit interviews', 'Never documented'],
            correctIndex: 1,
            explanationAr: 'التوجيه الدوري يمنح الموظف فرصة تصحيح الأداء قبل فوات الأوان في نهاية العام.',
            explanationEn: 'Frequent coaching allows timely improvement well before final annual ratings.',
          },
          {
            id: 'hr2-q5',
            questionAr: 'إذا حقق موظف 100% في مؤشر وزنه 40%، و80% في مؤشر وزنه 60%، فما نتيجته الموزونة؟',
            questionEn: 'If an employee scores 100% on a 40%-weighted KPI and 80% on a 60%-weighted KPI, what is the weighted total?',
            optionsAr: ['84%', '88%', '90%', '92%'],
            optionsEn: ['84%', '88%', '90%', '92%'],
            correctIndex: 1,
            explanationAr: 'النتيجة الموزونة = (100 × 0.40) + (80 × 0.60) = 40 + 48 = 88%.',
            explanationEn: '(100 × 0.40) + (80 × 0.60) = 40 + 48 = 88%.',
          },
        ],
      },
      {
        slug: 'training-development',
        branchSlug: 'human-resources',
        pillarId: 'mgmt-econ',
        code: '1.3.3',
        titleAr: 'التدريب والتطوير والعائد ROI',
        titleEn: 'Training & Development (L&D ROI)',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'تحليل الفجوات المهارية وتصميم برامج تدريبية موجهة ثم قياس أثرها السلوكي والمالي على إنتاجية المنظمة.',
          whatIsEn:
            'Diagnosing skill gaps, delivering structured learning paths via LMS, and auditing tangible financial Return on Investment.',
          whyImportantAr:
            'يحول التدريب من بند إنفاق شكلي إلى استثمار مضمون العائد يرفع كفاءة التشغيل ويقلل أخطاء العمل.',
          whyImportantEn:
            'Transforms L&D from an unmeasured cost center into a verified productivity driver.',
        },
        concepts: [
          {
            id: 'tna',
            termAr: 'تحليل الاحتياجات التدريبية (TNA)',
            termEn: 'Training Needs Analysis (TNA)',
            shortDescAr: 'فجوة الكفاءة = المهارة المطلوبة للدور − المهارة الحالية للموظف.',
            shortDescEn: 'Skill Gap = Required Role Competency − Current Employee Proficiency.',
            glossaryDetailAr:
              'يُنفذ على 3 مستويات: احتياج المنظمة الاستراتيجي، متطلبات الوظيفة/الآلة، وأداء الفرد.',
            glossaryDetailEn:
              'Analyzed at Organizational, Task/Process, and Individual levels before buying courses.',
          },
          {
            id: 'training-roi',
            termAr: 'العائد على التدريب (Phillips / Kirkpatrick ROI)',
            termEn: 'Training ROI & Kirkpatrick Model',
            shortDescAr: 'تقييم 4 مستويات (الرضا، التعلم، السلوك، النتائج) ومستوى 5 المالي ROI%.',
            shortDescEn: 'Evaluating Reaction, Learning, Behavior transfer, Business Results, plus Level-5 financial ROI%.',
            glossaryDetailAr:
              'Training ROI% = ((العائد الصافي من التدريب − تكلفة التدريب) ÷ تكلفة التدريب) × 100%.',
            glossaryDetailEn:
              'ROI% = ((Net Program Benefits - Program Cost) / Program Cost) × 100%.',
            formulaOrStandard: 'ROI% = (Benefits - Cost) / Cost × 100',
          },
        ],
        tools: {
          softwareList: ['Moodle LMS', 'Cornerstone OnDemand', 'TalentLMS'],
          excelTemplateId: 'eng-econ-npv-irr',
          excelTitleAr: 'نموذج ميزانية التدريب وحساب العائد ROI (.xlsx محمي)',
          excelTitleEn: 'Training Budget & L&D ROI Calculator Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب صافي العائد على التدريب ROI% وفترة استرداد الاستثمار التدريبي مع قفل معادلات الجدوى.',
          excelFormulaGuideEn:
            'Calculates net training ROI%, benefit-cost ratio (BCR), and payback period inside locked cells.',
          professionalGuideAr:
            'خارطة التطوير المهني (Career Pathing): اربط كل مستوى وظيفي بحقيبة تدريبية ومهارة عملية قبل الترقية.',
          professionalGuideEn:
            'Career Pathing Guide: map transparent competency ladders linking each promotion tier to verified skill milestones.',
        },
        caseStudy: {
          companyAr: 'شركة الصناعات الدوائية والمختبرات (عمّان)',
          companyEn: 'Amman Pharmaceutical Manufacturing Plant',
          challengeAr:
            'أخطاء توثيق الجودة (GMP) تسببت في إعادة فحص 12% من الدفعات رغم إنفاق ميزانية تدريب كبيرة على محاضرات عامة.',
          challengeEn:
            '12% batch rework persisted due to GMP documentation errors despite high spending on generic lectures.',
          solutionAr:
            'إجراء TNA ميداني، تصميم ورش محاكاة عملية داخل الخط، وقياس ROI عبر انخفاض تكلفة إعادة الفحص بعد 90 يوماً.',
          solutionEn:
            'Ran task-level TNA, replaced generic slides with hands-on line simulations, and audited 90-day rework savings.',
          impactMetricAr: 'انخفضت أخطاء التوثيق 68% وحقق البرنامج عائداً مالياً +210% ROI.',
          impactMetricEn: 'Documentation errors fell 68%, delivering a verified +210% Training ROI.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: تصميم البرامج وتحليل TNA',
            stageEn: 'Stage 1: Instructional Design & TNA',
            booksAr: 'Design for How People Learn — جولي ديركسن',
            booksEn: 'Design for How People Learn — Julie Dirksen',
            coursesAr: 'تحليل الاحتياجات التدريبية ونموذج ADDIE',
            coursesEn: 'TNA & ADDIE Instructional Design',
            certificationAr: 'شهادة محترف تطوير المواهب (ATD APTD)',
            certificationEn: 'ATD Associate Professional in Talent Development (APTD)',
          },
          {
            stageAr: 'المرحلة 2: قياس الأثر والعائد المالي',
            stageEn: 'Stage 2: Kirkpatrick & Phillips ROI',
            booksAr: 'Evaluating Training Programs — دونالد كيركباتريك',
            booksEn: 'Evaluating Training Programs — Donald Kirkpatrick',
            coursesAr: 'قياس العائد المالي على التدريب ROI Methodology',
            coursesEn: 'ROI Institute L&D Measurement & Evaluation',
            certificationAr: 'شهادة محترف التعلم والتطوير المعتمد (CPTD / CIPD)',
            certificationEn: 'ATD CPTD / CIPD L&D Diploma',
          },
        ],
        quiz: [
          {
            id: 'hr3-q1',
            questionAr: 'ما الخطوة الأولى التي يجب إجراؤها قبل التعاقد على أي دورة تدريبية؟',
            questionEn: 'What step must come before purchasing any training program?',
            optionsAr: ['حجز قاعة فندقية', 'تحليل الاحتياجات التدريبية (TNA) لتحديد فجوة المهارة الحقيقية', 'شراء أجهزة عرض جديدة', 'اختيار عنوان جذاب فقط'],
            optionsEn: ['Book a hotel ballroom', 'Conduct Training Needs Analysis (TNA) to diagnose real skill gaps', 'Buy projectors', 'Pick a trendy topic'],
            correctIndex: 1,
            explanationAr: 'بدون TNA قد تنفق الميزانية على مهارات يمتلكها الموظف بالفعل ولا تعالج سبب ضعف الأداء.',
            explanationEn: 'Without TNA, budgets fund training that does not solve actual operational root causes.',
          },
          {
            id: 'hr3-q2',
            questionAr: 'إذا بلغت تكلفة برنامج تدريبي 10,000 دينار وحقق توفيراً صافياً في الهدر بقيمة 35,000 دينار، فما نسبة ROI؟',
            questionEn: 'If training costs 10,000 and delivers 35,000 in scrap reduction savings, what is ROI%?',
            optionsAr: ['35%', '100%', '250%', '350%'],
            optionsEn: ['35%', '100%', '250%', '350%'],
            correctIndex: 2,
            explanationAr: 'ROI = ((35,000 - 10,000) / 10,000) × 100% = 250%.',
            explanationEn: 'ROI% = ((35,000 - 10,000) / 10,000) × 100 = 250%.',
          },
          {
            id: 'hr3-q3',
            questionAr: 'في نموذج كيركباتريك، أي مستوى يقيس تطبيق الموظف للمهارات الجديدة في عمله اليومي؟',
            questionEn: 'Which Kirkpatrick level evaluates on-the-job behavior transfer after training?',
            optionsAr: ['المستوى 1: رد الفعل (Reaction)', 'المستوى 2: التعلم', 'المستوى 3: السلوك التطبيقي (Behavior)', 'المستوى 0'],
            optionsEn: ['Level 1: Reaction', 'Level 2: Learning', 'Level 3: Behavior', 'Level 0'],
            correctIndex: 2,
            explanationAr: 'المستوى 3 يتحقق من تغير أسلوب العمل الفعلي داخل المصنع أو المكتب بعد الدورة.',
            explanationEn: 'Level 3 tracks whether learned skills are genuinely transferred into daily job workflows.',
          },
          {
            id: 'hr3-q4',
            questionAr: 'لماذا تفشل بعض البرامج التدريبية رغم حصولها على تقييم 5/5 في استبيان نهاية الدورة (Level 1)؟',
            questionEn: 'Why do high post-course satisfaction ratings (Level 1) often fail to boost KPIs?',
            optionsAr: ['الاستبيان لا يقيس نقل المعرفة إلى التطبيق العملي ولا توفر البيئة الداعمة', 'لأن المدرب سريع', 'لأن الوقت طويل', 'لأن القهوة غير كافية'],
            optionsEn: ['Happiness sheets measure enjoyment, not workplace transfer or supervisor support', 'Course was short', 'Venue was large', 'Too many slides'],
            correctIndex: 0,
            explanationAr: 'استمتاع المتدرب لا يضمن تطبيق المهارة في الميدان بدون متابعة المدير وتهيئة الأدوات.',
            explanationEn: 'Learner enjoyment does not guarantee workplace behavior change without coaching and supportive tools.',
          },
          {
            id: 'hr3-q5',
            questionAr: 'ما الغاية من خارطة التطوير المهني (Career Pathing)؟',
            questionEn: 'What does structured Career Pathing achieve?',
            optionsAr: ['تقليل التواصل', 'ربط تدرج الموظف الوظيفي بمسار واضح من المهارات والشهادات والأداء لرفع الاحتفاظ بالكفاءات', 'تجميد الترقيات', 'زيادة التغيب'],
            optionsEn: ['Hide promotion rules', 'Links transparent skill & competency milestones to career progression, boosting retention', 'Freeze promotions', 'Increase attrition'],
            correctIndex: 1,
            explanationAr: 'رؤية الموظف لمستقبله الواضح تحفزه على التعلم وتمنع تسرب الكفاءات.',
            explanationEn: 'Clear progression pathways motivate continuous learning and lower voluntary turnover.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 4: Economics (File 4 CSV)
   * ========================================================================= */
  {
    slug: 'economics',
    pillarId: 'mgmt-econ',
    code: '1.4',
    titleAr: 'الاقتصاد',
    titleEn: 'Economics',
    goalAr: 'فهم البيئة الاقتصادية الكلية والجزئية واتخاذ قرارات تسعير وتوسع مستنيرة.',
    goalEn: 'Decode microeconomic pricing elasticity and macroeconomic policy indicators for smarter corporate decisions.',
    csvSourceName: '4.csv',
    subSpecialties: [
      {
        slug: 'microeconomics',
        branchSlug: 'economics',
        pillarId: 'mgmt-econ',
        code: '1.4.1',
        titleAr: 'الاقتصاد الجزئي وتسعير الطلب',
        titleEn: 'Microeconomics & Pricing Elasticity',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'دراسة سلوك المنشأة والمستهلك الفردي، توازن العرض والطلب، ومرونة السعر لتعظيم الهامش التشغيلي.',
          whatIsEn:
            'Analyzing firm cost curves, supply/demand equilibrium, and Price Elasticity of Demand (PED) to optimize pricing decisions.',
          whyImportantAr:
            'يساعد الإدارة على معرفة هل خفض السعر سيزيد الإيراد الكلي أم سيدمر الهوامش دون نمو كافٍ في الكمية.',
          whyImportantEn:
            'Prevents destructive price discounting by quantifying how unit demand reacts to every 1% price change.',
        },
        concepts: [
          {
            id: 'ped',
            termAr: 'مرونة الطلب السعرية (PED)',
            termEn: 'Price Elasticity of Demand (PED)',
            shortDescAr: 'نسبة التغير المئوي في الكمية المطلوبة ÷ نسبة التغير المئوي في السعر.',
            shortDescEn: 'Percentage change in Quantity Demanded divided by percentage change in Price.',
            glossaryDetailAr:
              'إذا كان |PED| > 1 فالطلب مرن (حساس للسعر)، وإذا كان |PED| < 1 فالطلب غير مرن (يمكن رفع السعر دون فقدان حجم كبير).',
            glossaryDetailEn:
              '|PED| > 1 is Elastic (price cuts expand revenue); |PED| < 1 is Inelastic (price increases expand revenue).',
            formulaOrStandard: 'PED = %ΔQ / %ΔP',
          },
          {
            id: 'marginal-rule',
            termAr: 'الشرط الحدي لتعظيم الربح (MR = MC)',
            termEn: 'Profit Maximization Rule (MR = MC)',
            shortDescAr: 'توسيع الإنتاج يتوقف عند النقطة التي يتساوى فيها الإيراد الحدي مع التكلفة الحدية.',
            shortDescEn: 'Optimal output occurs where Marginal Revenue equals Marginal Cost.',
            glossaryDetailAr:
              'إنتاج وحدة إضافية تكلفتها الحدية أكبر من إيرادها الحدي يخفض إجمالي الأرباح.',
            glossaryDetailEn:
              'Producing beyond MR = MC erodes total operating profit on every incremental unit.',
            formulaOrStandard: 'Max Profit => MR = MC',
          },
        ],
        tools: {
          softwareList: ['Stata', 'EViews', 'R Econometrics'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/break-even',
          interactiveCalculatorLabelAr: 'تحليل حساسية السعر والتكلفة (CVP Calculator)',
          interactiveCalculatorLabelEn: 'Open CVP Price & Volume Sensitivity Calculator',
          excelTemplateId: 'breakeven-cvp',
          excelTitleAr: 'حاسبة مرونة الطلب ونقطة التعادل السعرية (.xlsx محمي)',
          excelTitleEn: 'Pricing Elasticity & CVP Margin Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب أثر تغير السعر والكمية على الإيراد وهامش المساهمة مع حماية الصيغ وتلوين خلايا فرضيات التسعير.',
          excelFormulaGuideEn:
            'Models price-volume tradeoffs, contribution delta, and breakeven shifts inside protected formulas.',
          professionalGuideAr:
            'دليل التسعير بناءً على المرونة: لا تمنح خصومات عشوائية؛ اختبر مرونة الشريحة أولاً واربط الخصم بزيادة كمية الطلب الدنيا (MOQ).',
          professionalGuideEn:
            'Elasticity Pricing Guide: pair discounts strictly with minimum order quantities so volume gain offsets unit margin drop.',
        },
        caseStudy: {
          companyAr: 'شركة المنظفات المنزلية والتوريد التجاري',
          companyEn: 'Regional Consumer Detergents Manufacturer',
          challengeAr:
            'خسارة 22% من الهوامش بعد حملة خصومات شاملة لخط الفنادق ذي الطلب غير المرن نسبياً.',
          challengeEn:
            'Blanket 15% discounting on institutional hotel SKUs eroded 22% of gross margin with minimal volume uplift.',
          solutionAr:
            'فصل الشرائح عبر تحليل PED: تثبيت أسعار الخط غير المرن وتقديم خصومات حجم فقط للخط المرن للبيع بالتجزئة.',
          solutionEn:
            'Segmented SKUs by Price Elasticity: restored list prices on inelastic B2B lines and targeted volume tiers on elastic retail packs.',
          impactMetricAr: 'استعادة +16% في صافي هامش الربح دون خسارة العقود الأساسية.',
          impactMetricEn: 'Recovered +16% gross margin while retaining 98% of core B2B accounts.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: الاقتصاد الإداري والتسعير',
            stageEn: 'Stage 1: Managerial Microeconomics',
            booksAr: 'Principles of Microeconomics — جريجوري مانكيو (Mankiw)',
            booksEn: 'Principles of Microeconomics — N. Gregory Mankiw',
            coursesAr: 'تحليل العرض والطلب واستراتيجيات التسعير الكمي',
            coursesEn: 'Microeconomics & Pricing Strategy Optimization',
            certificationAr: 'محلل اقتصادي إداري (CEMA / Business Economics)',
            certificationEn: 'Certified Business Economist (CBE - Foundations)',
          },
          {
            stageAr: 'المرحلة 2: الاقتصاد القياسي (Econometrics)',
            stageEn: 'Stage 2: Econometric Elasticity Modeling',
            booksAr: 'Pricing with Confidence — ريد هولدن',
            booksEn: 'Pricing with Confidence — Reed K. Holden',
            coursesAr: 'نمذجة مرونة الطلب باستخدام Stata / R',
            coursesEn: 'Applied Demand Estimation with Stata / EViews',
            certificationAr: 'شهادة التسعير الاحترافي (CPP — Professional Pricing Society)',
            certificationEn: 'Certified Pricing Professional (CPP)',
          },
        ],
        quiz: [
          {
            id: 'mic-q1',
            questionAr: 'إذا ارتفع سعر منتج بنسبة 10% وانخفضت الكمية المطلوبة بنسبة 20%، فما مرونة الطلب السعرية؟',
            questionEn: 'If price rises by 10% and quantity demanded falls by 20%, what is the Price Elasticity of Demand?',
            optionsAr: ['-0.5 (غير مرن)', '-2.0 (مرن)', '+2.0', '-1.0'],
            optionsEn: ['-0.5 (Inelastic)', '-2.0 (Elastic)', '+2.0', '-1.0'],
            correctIndex: 1,
            explanationAr: 'PED = -20% / +10% = -2.0؛ وبما أن القيمة المطلقة > 1 فالطلب مرن.',
            explanationEn: 'PED = -20% / +10% = -2.0; since |PED| > 1, demand is elastic.',
          },
          {
            id: 'mic-q2',
            questionAr: 'إذا كان طلب العميل على منتج طبي حيوي "غير مرن" (|PED| = 0.3)، ما أثر رفع السعر 10% غالباً؟',
            questionEn: 'If demand for a critical medical component is inelastic (|PED| = 0.3), what does a 10% price hike do to total revenue?',
            optionsAr: ['ينهار الإيراد الكلي', 'يرتفع الإيراد الكلي لأن انخفاض الكمية (3%) أصغر من ارتفاع السعر', 'يتوقف الشراء تماماً', 'ينخفض السعر تلقائياً'],
            optionsEn: ['Revenue collapses', 'Total Revenue increases because volume drops only 3% vs +10% price', 'Demand hits zero', 'Marginal cost drops'],
            correctIndex: 1,
            explanationAr: 'مع الطلب غير المرن، النسبة المئوية لنقص الكمية أقل من نسبة رفع السعر، مما يرفع الإيراد.',
            explanationEn: 'For inelastic goods, price increases more than offset the mild quantity drop, boosting revenue.',
          },
          {
            id: 'mic-q3',
            questionAr: 'عند أي نقطة تعظم المنشأة أرباحها اقتصادياً؟',
            questionEn: 'At what condition does a profit-maximizing firm stop expanding output?',
            optionsAr: ['عندما MR = MC (الإيراد الحدي = التكلفة الحدية)', 'عندما تنفد الميزانية', 'عندما يصبح السعر صفراً', 'عندما تتساوى الأجور مع الصفر'],
            optionsEn: ['Where Marginal Revenue equals Marginal Cost (MR = MC)', 'When cash runs out', 'When price = 0', 'When overhead = 0'],
            correctIndex: 0,
            explanationAr: 'ما دام الإيراد الحدي يفوق التكلفة الحدية تزيد الوحدة الربح، ويتحقق التعظيم عند التساوي MR = MC.',
            explanationEn: 'While MR > MC, each extra unit adds profit; profit peaks exactly when MR = MC.',
          },
          {
            id: 'mic-q4',
            questionAr: 'ما الخطأ الشائع عند تقديم خصومات سعرية لزيادة المبيعات؟',
            questionEn: 'What is the most frequent trap in blanket promotional discounting?',
            optionsAr: ['تقديم خصم لمنتجات هامشها ضيق دون اشتراط حد أدنى للطلب، مما يؤدي لانخفاض صافي الربح رغم زيادة المبيعات', 'رفع جودة التغليف', 'حساب تكلفة الشحن', 'تقسيم العملاء'],
            optionsEn: ['Discounting thin-margin SKUs without volume locks, shrinking net profit despite higher unit sales', 'Improving quality', 'Tracking freight', 'Segmenting tiers'],
            correctIndex: 0,
            explanationAr: 'خصم 10% على منتج هامشه 20% يتطلب زيادة في الحجم بنسبة 100% فقط للحفاظ على نفس الربح!',
            explanationEn: 'A 10% price cut on a 20% margin requires doubling unit volume just to keep total profit flat.',
          },
          {
            id: 'mic-q5',
            questionAr: 'ماذا تعني تكلفة الفرصة البديلة (Opportunity Cost) في قرارات التشغيل؟',
            questionEn: 'What does Opportunity Cost mean in corporate resource decisions?',
            optionsAr: ['فاتورة الكهرباء فقط', 'قيمة أفضل بديل مفقود عند تخصيص مورد محدود لخيار معين', 'قيمة الضريبة المضافة', 'مكافأة نهاية الخدمة'],
            optionsEn: ['Electricity bill only', 'Foregone value of the next-best alternative when committing scarce capacity', 'VAT invoice', 'Severance reserve'],
            correctIndex: 1,
            explanationAr: 'تشغيل خط إنتاج لطلبية منخفضة الربح يضيع فرصة استغلال نفس ساعات الخط في طلبية أعلى ربحاً.',
            explanationEn: 'Allocating machine hours to a low-margin job forfeits profit from the next-best higher-margin order.',
          },
        ],
      },
      {
        slug: 'macroeconomics',
        branchSlug: 'economics',
        pillarId: 'mgmt-econ',
        code: '1.4.2',
        titleAr: 'الاقتصاد الكلي والسياسات المالية',
        titleEn: 'Macroeconomics & Policy Forecasting',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'فهم مؤشرات الاقتصاد الكلي: الناتج المحلي الإجمالي (GDP)، التضخم، البطالة، وأسعار الفائدة التي يقررها البنك المركزي.',
          whatIsEn:
            'Tracking GDP growth, CPI inflation, unemployment, exchange rates, and central-bank monetary policy shifts.',
          whyImportantAr:
            'تؤثر أسعار الفائدة والتضخم مباشرة على تكلفة تمويل التوسع الصناعي، أسعار المواد الخام المستوردة، والقوة الشرائية للمستهلك.',
          whyImportantEn:
            'Interest rate hikes, inflation waves, and currency shifts directly dictate CAPEX borrowing costs, import pricing, and consumer demand.',
        },
        concepts: [
          {
            id: 'gdp-inflation',
            termAr: 'الناتج المحلي الحقيقي والتضخم (GDP & CPI)',
            termEn: 'Real GDP & Inflation (CPI)',
            shortDescAr: 'النمو الحقيقي للنشاط الاقتصادي بعد استبعاد أثر ارتفاع الأسعار العام.',
            shortDescEn: 'Inflation-adjusted economic output growth alongside Consumer Price Index inflation tracking.',
            glossaryDetailAr:
              'يميز بين النمو الاسمي الناتج عن التضخم والنمو الحقيقي في الإنتاجية والاستهلاك.',
            glossaryDetailEn:
              'Separates real physical output expansion from nominal price inflation.',
          },
          {
            id: 'monetary-policy',
            termAr: 'السياسة النقدية وأسعار الفائدة',
            termEn: 'Central Bank Interest Rate Policy',
            shortDescAr: 'رفع الفائدة يكبح التضخم ويرفع تكلفة الاقتراض؛ خفضها يحفز الاستثمار.',
            shortDescEn: 'Tightening rates cools inflation and raises cost of capital; easing stimulates investment.',
            glossaryDetailAr:
              'تستبق الشركات الصناعية قرارات الفائدة عبر تثبيت التمويل طويل الأجل أو تأجيل التوسع غير الملح.',
            glossaryDetailEn:
              'Corporate treasuries hedge floating debt or defer discretionary CAPEX when tightening cycles signal higher WACC.',
          },
        ],
        tools: {
          softwareList: ['Bloomberg Terminal', 'FRED Data', 'IMF DataMapper'],
          excelTemplateId: 'analytics-regression-ts',
          excelTitleAr: 'نموذج توقع النمو الاقتصادي والسلاسل الزمنية (.xlsx محمي)',
          excelTitleEn: 'Macroeconomic Growth & Time-Series Forecast Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يستخدم تحليل الانحدار والتنبؤ =FORECAST.ETS والتغير الحقيقي المعدل للتضخم مع قفل معادلات التحليل.',
          excelFormulaGuideEn:
            'Uses protected forecasting and real-vs-nominal deflator formulas to test macro sensitivity on corporate sales.',
          professionalGuideAr:
            'تفسير مؤشرات البنك المركزي: راقب تضخم المنتجين (PPI) قبل المستهلكين (CPI) بـ 3 أشهر لحماية عقود التوريد طويلة الأجل.',
          professionalGuideEn:
            'Central Bank Playbook: track Producer Price Index (PPI) lead-indicators before negotiating fixed annual supplier contracts.',
        },
        caseStudy: {
          companyAr: 'مجموعة تصنيع مواد البناء والألمنيوم',
          companyEn: 'Regional Construction Materials & Aluminum Group',
          challengeAr:
            'ارتفاع كلفة الفائدة البنكية 300 نقطة أساس أدى إلى ارتفاع أعباء الديون قصيرة الأجل.',
          challengeEn:
            'A 300 bps central-bank rate hike sharply increased floating working-capital debt service.',
          solutionAr:
            'ربط موازنة المشتريات بتوقعات التضخم وتثبيت جزء من التمويل وتقليل المخزون بطيء الحركة لتحرير السيولة.',
          solutionEn:
            'Built macro-linked working capital forecasts, refinanced variable lines into fixed-rate tranches, and liquidated slow inventory.',
          impactMetricAr: 'خفض مصروفات الفائدة السنوية بنسبة 28% وحماية السيولة التشغيلية.',
          impactMetricEn: 'Reduced annual financing expense by 28% and preserved operating cash buffer.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات الاقتصاد الكلي',
            stageEn: 'Stage 1: Macroeconomics Core',
            booksAr: 'Principles of Macroeconomics — جريجوري مانكيو',
            booksEn: 'Principles of Macroeconomics — N. Gregory Mankiw',
            coursesAr: 'السياسات النقدية والمالية وقراءة تقارير البنوك المركزية',
            coursesEn: 'Monetary Policy, Inflation & GDP Analysis',
            certificationAr: 'محلل مالي واقتصادي تمهيدي (CFA Foundations)',
            certificationEn: 'CFA Investment Foundations',
          },
          {
            stageAr: 'المرحلة 2: التنبؤ الاقتصادي وإدارة الخزينة',
            stageEn: 'Stage 2: Macro Forecasting & Corporate Treasury',
            booksAr: 'Macroeconomics for Business — ديفيد مايلز',
            booksEn: 'Macroeconomics: Understanding the Global Economy — Miles',
            coursesAr: 'النمذجة الكلية وإدارة مخاطر أسعار الفائدة والعملات',
            coursesEn: 'Macroeconometric Forecasting & FX/Rate Hedging',
            certificationAr: 'شهادة محلل اقتصادي معتمد (CBE)',
            certificationEn: 'Certified Business Economist (NABE CBE)',
          },
        ],
        quiz: [
          {
            id: 'mac-q1',
            questionAr: 'ما الإجراء المتوقع من البنك المركزي عند ارتفاع معدل التضخم بشكل حاد؟',
            questionEn: 'How does a Central Bank typically respond to surging inflation?',
            optionsAr: ['رفع أسعار الفائدة لكبح السيولة والطلب', 'خفض الفائدة إلى الصفر', 'إلغاء الضرائب تماماً', 'طباعة نقود إضافية'],
            optionsEn: ['Raise policy interest rates to cool aggregate demand', 'Cut rates to zero', 'Abolish taxes', 'Expand money supply aggressively'],
            correctIndex: 0,
            explanationAr: 'رفع الفائدة يزيد تكلفة الاقتراض ويشجع الادخار مما يبطئ التضخم.',
            explanationEn: 'Higher rates tighten credit, discourage excessive borrowing, and curb inflationary pressure.',
          },
          {
            id: 'mac-q2',
            questionAr: 'ما الفرق بين الناتج المحلي الاسمي (Nominal GDP) والحقيقي (Real GDP)؟',
            questionEn: 'What separates Nominal GDP from Real GDP?',
            optionsAr: ['الناتج الحقيقي يستبعد أثر التضخم لقياس حجم الإنتاج الفعلي', 'لا يوجد فرق', 'الاسمي يُقاس بالوحدات فقط', 'الحقيقي خاص بالشركات الخاصة فقط'],
            optionsEn: ['Real GDP adjusts for inflation using base-year constant prices', 'They are identical', 'Nominal ignores services', 'Real excludes exports'],
            correctIndex: 0,
            explanationAr: 'الاعتماد على الناتج الاسمي قد يخدع المحلل بوجود نمو بينما الإنتاج الفعلي ثابت والأسعار فقط ارتفعت.',
            explanationEn: 'Real GDP isolates true output expansion by stripping out general price inflation.',
          },
          {
            id: 'mac-q3',
            questionAr: 'كيف يؤثر رفع أسعار الفائدة مباشرة على دراسة الجدوى (NPV) لمصنع جديد؟',
            questionEn: 'How do higher market interest rates impact a capital project NPV calculation?',
            optionsAr: ['يرفع معدل الخصم (WACC) مما يقلص صافي القيمة الحالية للمشروع', 'يرفع NPV تلقائياً', 'يلغي التكاليف الثابتة', 'يزيد فترة الضمان'],
            optionsEn: ['Raises cost of capital (discount rate), lowering NPV', 'Automatically raises NPV', 'Removes fixed costs', 'Doubles revenue'],
            correctIndex: 0,
            explanationAr: 'ارتفاع تكلفة الاقتراض يرفع معدل الخصم في معادلة NPV فتصبح المشاريع ذات الهامش الضيق غير مجدية.',
            explanationEn: 'Higher discount rates reduce the present value of future cash inflows, raising the hurdle for CAPEX approval.',
          },
          {
            id: 'mac-q4',
            questionAr: 'أي مؤشر يُعد سابقاً (Leading Indicator) لتكاليف المصانع قبل وصول الغلاء للمستهلك النهائي؟',
            questionEn: 'Which index signals manufacturing input cost inflation before retail prices move?',
            optionsAr: ['مؤشر أسعار المنتجين (PPI)', 'معدل البطالة العام فقط', 'عدد العطل الرسمية', 'سعر السهم اليومي'],
            optionsEn: ['Producer Price Index (PPI)', 'Vacation calendar', 'Daily stock ticker only', 'Headcount totals'],
            correctIndex: 0,
            explanationAr: 'يقيس PPI تغير أسعار المواد الأولية والسلع الوسيطة على أبواب المصانع قبل انتقالها لتجارة التجزئة.',
            explanationEn: 'PPI tracks wholesale and factory-gate input prices prior to retail CPI pass-through.',
          },
          {
            id: 'mac-q5',
            questionAr: 'لماذا تعتمد الشركات الصناعية التنبؤ الكمي بالسلاسل الزمنية بجانب المؤشرات الكلية؟',
            questionEn: 'Why pair macro indicators with time-series forecasting models?',
            optionsAr: ['لفصل الاتجاه العام والموسمية عن التقلبات الاقتصادية وتخطيط المخزون والتمويل بدقة', 'لتجنب البيع', 'لإلغاء الحسابات', 'لتجاهل الطلب'],
            optionsEn: ['Separate seasonality & trend from macro cycles to plan capacity & cash proactively', 'Avoid selling', 'Stop bookkeeping', 'Ignore demand'],
            correctIndex: 0,
            explanationAr: 'فصل الموسمية عن الدورة الاقتصادية يجنب المصنع فائض مخزون قاسياً في فترات الركود.',
            explanationEn: 'Decomposing seasonality from macro slowdown prevents severe overstocking during recessions.',
          },
        ],
      },
    ],
  },
];

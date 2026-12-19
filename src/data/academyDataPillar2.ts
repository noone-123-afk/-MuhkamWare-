import type { AcademyBranch } from './academyData';

export const PILLAR2_BRANCHES: AcademyBranch[] = [
  /* =========================================================================
   * Branch 5: Operations Research & Quantitative Analysis (File 5 CSV)
   * ========================================================================= */
  {
    slug: 'operations-research',
    pillarId: 'industrial-engineering',
    code: '2.1',
    titleAr: 'بحوث العمليات والتحليل الكمي',
    titleEn: 'Operations Research & Quantitative Analysis',
    goalAr: 'تحويل القرارات التشغيلية المعقدة إلى نماذج رياضية محكومة لتحقيق الحل الأمثل وتقليل الهدر.',
    goalEn: 'Convert complex capacity, queuing, and inventory tradeoffs into rigorous optimal mathematical decisions.',
    csvSourceName: '5.csv',
    subSpecialties: [
      {
        slug: 'linear-programming',
        branchSlug: 'operations-research',
        pillarId: 'industrial-engineering',
        code: '2.1.1',
        titleAr: 'البرمجة الخطية (Linear Programming)',
        titleEn: 'Linear Programming (LP Optimization)',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'تقنية رياضية لتعظيم الربح أو تقليل التكلفة التشغيلية عند تخصيص موارد محدودة (ساعات، خامات، عمالة) تحت قيود صريحة.',
          whatIsEn:
            'Mathematical optimization method maximizing profit or minimizing cost while allocating scarce capacity across explicit linear constraints.',
          whyImportantAr:
            'تمنح المهندس مزيج الإنتاج الأكثر ربحية وتكشف المورد المختنق (Bottleneck) وسعره الظلي (Shadow Price) بالأرقام.',
          whyImportantEn:
            'Identifies the globally optimal product mix and quantifies exact Shadow Prices on bottleneck resources.',
        },
        concepts: [
          {
            id: 'obj-func',
            termAr: 'دالة الهدف والقيود (Objective & Constraints)',
            termEn: 'Objective Function & Constraints',
            shortDescAr: 'صياغة Max Z أو Min C محكومة بقيود الموارد وعدم السلبية (X ≥ 0).',
            shortDescEn: 'Maximize Z = Σc_i x_i subject to resource limits Ax ≤ b and non-negativity x ≥ 0.',
            glossaryDetailAr:
              'الحل الأمثل يقع دائماً عند أحد رؤوس المنطقة الممكنة (Feasible Region Vertices) في النموذج الخطي.',
            glossaryDetailEn:
              'By the Fundamental Theorem of LP, if an optimal solution exists, at least one extreme vertex of the feasible polytope is optimal.',
            formulaOrStandard: 'Max Z = Σ c_j x_j  s.t.  Ax ≤ b, x ≥ 0',
          },
          {
            id: 'shadow-price',
            termAr: 'السعر الظلي وتحليل الحساسية (Shadow Price)',
            termEn: 'Shadow Price & Sensitivity',
            shortDescAr: 'مقدار الزيادة في دالة الهدف مقابل إضافة وحدة واحدة من قيد مورد مختنق.',
            shortDescEn: 'Marginal improvement in objective Z per extra unit of a binding constraint resource.',
            glossaryDetailAr:
              'إذا كان السعر الظلي لساعة آلة التغليف 45 ديناراً وتكلفة الساعة الإضافية 15 ديناراً، فإن العمل الإضافي يحقق ربحاً صافياً 30 ديناراً/ساعة.',
            glossaryDetailEn:
              'Guides capacity expansion: non-binding resources always have Shadow Price = 0.',
          },
        ],
        tools: {
          softwareList: ['LINGO', 'GAMS', 'Excel Solver Add-in'],
          interactiveCalculatorPath: '/departments/industrial-engineering/operations-research/product-mix',
          interactiveCalculatorLabelAr: 'افتح حاسبة مزيج الإنتاج الأمثل (LP Product Mix)',
          interactiveCalculatorLabelEn: 'Launch Live LP Product Mix Solver',
          excelTemplateId: 'lp-solver',
          excelTitleAr: 'نموذج حل مشكلة الخلط ومزيج الإنتاج LP (.xlsx محمي)',
          excelTitleEn: 'LP Blending & Product Mix Solver Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'تربط خلية الهدف دالة =SUMPRODUCT(Units, Profit) بقيود الطاقة عبر =SUMPRODUCT(Usage, Units) جاهزة لتشغيل Solver وحماية البنية.',
          excelFormulaGuideEn:
            'Pre-structured =SUMPRODUCT() objective and constraint LHS formulas with protected model grid ready for Excel Solver.',
          professionalGuideAr:
            'دليل صياغة المشكلات: عرّف متغيرات القرار أولاً (س1، س2...)، ثم الوحدات الفيزيائية للهدف، وتأكد من تطابق الوحدات في كل قيد.',
          professionalGuideEn:
            'Formulation Playbook: declare decision variables with explicit units first, audit LHS vs RHS dimensionality, then run Solver Simplex.',
        },
        caseStudy: {
          companyAr: 'مصنع الدهانات والمذيبات الصناعية (عمّان)',
          companyEn: 'Industrial Coatings & Blending Plant (Amman)',
          challengeAr:
            'تداخل خلطات 4 منتجات على نفس ساعات المفاعل مع تفاوت هامش الربح والمواد الخام المستوردة.',
          challengeEn:
            'Allocation conflicts across 4 paint formulations sharing reactor hours and limited imported resin.',
          solutionAr:
            'بناء نموذج LP لمشكلة الخلط في Excel Solver وإعادة تخصيص ساعات المفاعلات نحو الخلطات ذات أعلى عائد للساعة المختنقة.',
          solutionEn:
            'Formulated a multi-constraint LP blending model optimizing contribution per bottleneck reactor hour.',
          impactMetricAr: 'زيادة الربح الشهري للمصنع بنسبة 18.4% دون شراء أي آلة جديدة.',
          impactMetricEn: '+18.4% monthly operating profit gain with zero additional CAPEX.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: الصياغة الرياضية وطريقة السمبلكس',
            stageEn: 'Stage 1: LP Formulation & Simplex',
            booksAr: 'Operations Research: An Introduction — حمدي طه (Hamdy Taha)',
            booksEn: 'Operations Research: An Introduction — Hamdy A. Taha',
            coursesAr: 'البرمجة الخطية والنمذجة باستخدام Excel Solver',
            coursesEn: 'Linear Programming & Optimization with Excel Solver',
            certificationAr: 'محترف تحليلات مشارك INFORMS (aCAP)',
            certificationEn: 'INFORMS Associate Certified Analytics Professional (aCAP)',
          },
          {
            stageAr: 'المرحلة 2: البرمجة المختلطة الصحيحة وتحليل الحساسية',
            stageEn: 'Stage 2: MILP & Industrial Solvers',
            booksAr: 'Introduction to Operations Research — هيلير وليبرمان',
            booksEn: 'Introduction to Operations Research — Hillier & Lieberman',
            coursesAr: 'النمذجة بـ Python PuLP / GAMS / LINGO',
            coursesEn: 'MILP Modeling in Python PuLP / GAMS / LINGO',
            certificationAr: 'شهادة محترف التحليلات المعتمد (CAP)',
            certificationEn: 'INFORMS Certified Analytics Professional (CAP)',
          },
        ],
        quiz: [
          {
            id: 'lp-q1',
            questionAr: 'في البرمجة الخطية، ماذا تعني قيمة "السعر الظلي" (Shadow Price) تساوي صفراً لقيد معين؟',
            questionEn: 'In Linear Programming, what does a Shadow Price of 0 indicate for a constraint?',
            optionsAr: ['المورد غير مستنفد بالكامل (وجود فائض Slack) ولا يعيق زيادة الربح حالياً', 'الخط معطل', 'الحل مستحيل', 'الربح يساوي صفر'],
            optionsEn: ['Resource has unused slack and is not a binding bottleneck', 'Factory is shut', 'Problem infeasible', 'Zero profit'],
            correctIndex: 0,
            explanationAr: 'إضافة وحدات جديدة من مورد فائض أصلاً لن ترفع دالة الهدف، لذا سعره الظلي يساوي صفر.',
            explanationEn: 'Adding more of an already slack resource cannot improve Z, hence its shadow price is zero.',
          },
          {
            id: 'lp-q2',
            questionAr: 'أين يقع الحل الأمثل لأي مشكلة برمجة خطية ممكنة ومحدودة؟',
            questionEn: 'Where does the optimal solution to any bounded feasible LP lie?',
            optionsAr: ['في منتصف المنطقة دائماً', 'عند أحد رؤوس (أركان) المنطقة الممكنة (Extreme Points)', 'خارج القيود', 'عند نقطة الصفر فقط'],
            optionsEn: ['Always in the exact interior', 'At a corner/extreme vertex of the feasible region', 'Outside constraints', 'Only at origin'],
            correctIndex: 1,
            explanationAr: 'خوارزمية السمبلكس (Simplex) تتنقل بين رؤوس المنطقة الممكنة للوصول إلى أقصى أو أدنى قيمة.',
            explanationEn: 'The Simplex method walks extreme vertices of the convex feasible polytope to locate optimality.',
          },
          {
            id: 'lp-q3',
            questionAr: 'لماذا نضيف قيد عدم السلبية (X₁, X₂ ≥ 0)؟',
            questionEn: 'Why include non-negativity constraints (x ≥ 0) in production LP models?',
            optionsAr: ['لضمان عدم إنتاج كميات سالبة غير منطقية فيزيائياً', 'لرفع التكلفة', 'لتبسيط الشعار', 'لمنع استخدام Excel'],
            optionsEn: ['To ensure physically valid non-negative production quantities', 'Inflate cost', 'Bypass Solver', 'Hide profits'],
            correctIndex: 0,
            explanationAr: 'لا يمكن للمصنع إنتاج -20 وحدة، لذا عدم السلبية شرط فيزيائي إلزامي.',
            explanationEn: 'Factories cannot physically produce negative units.',
          },
          {
            id: 'lp-q4',
            questionAr: 'أي دالة Excel أساسية تُربط بها خلايا القرار والقيود قبل تشغيل Solver؟',
            questionEn: 'Which Excel function links decision variable cells cleanly to constraint totals and objective Z?',
            optionsAr: ['=VLOOKUP()', '=SUMPRODUCT()', '=NOW()', '=TEXT()'],
            optionsEn: ['=VLOOKUP()', '=SUMPRODUCT()', '=NOW()', '=TEXT()'],
            correctIndex: 1,
            explanationAr: 'دالة SUMPRODUCT تحسب حاصل ضرب المصفوفات الخطية تلقائياً بأسلوب متوافق 100% مع محرك Simplex.',
            explanationEn: 'SUMPRODUCT guarantees pure linearity required by the Simplex LP solver engine.',
          },
          {
            id: 'lp-q5',
            questionAr: 'ماذا يحدث إذا تقاطعت قيود متناقضة مثل x ≥ 50 و x ≤ 30؟',
            questionEn: 'What occurs when constraints conflict such as x ≥ 50 and x ≤ 30?',
            optionsAr: ['النموذج غير قابل للحل (Infeasible) لعدم وجود منطقة تقاطع ممكنة', 'الربح لا نهائي', 'يتحول لمشكلة طوابير', 'يتم الحل بالتقريب فقط'],
            optionsEn: ['Model is Infeasible (empty feasible set)', 'Unbounded infinite profit', 'Becomes queuing', 'Always yields 40'],
            correctIndex: 0,
            explanationAr: 'عدم وجود أي نقطة تحقق جميع القيود معاً يعني استحالة الحل (Infeasibility) ويتطلب مراجعة القيود.',
            explanationEn: 'Conflicting boundaries create an empty feasible region, requiring constraint relaxation or correction.',
          },
        ],
      },
      {
        slug: 'queuing-theory',
        branchSlug: 'operations-research',
        pillarId: 'industrial-engineering',
        code: '2.1.2',
        titleAr: 'نظرية الطوابير (Queuing Theory)',
        titleEn: 'Queuing Theory (M/M/1 & M/M/c)',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'النمذجة الرياضية لأنظمة الانتظار لتحديد متوسط طول الطابور (Lq)، زمن الانتظار (Wq)، وعدد قنوات الخدمة المثلى (c).',
          whatIsEn:
            'Stochastic modeling of arrival streams and parallel service stations to predict wait times (Wq), queue depth (Lq), and optimal staffing (c).',
          whyImportantAr:
            'توازن بين تكلفة انتظار العميل أو الشاحنة مقابل تكلفة إضافة خادم/نافذة خدمة جديدة، مع فرض شرط الاستقرار الرياضي ρ < 1.',
          whyImportantEn:
            'Balances waiting-line congestion cost against staffing CAPEX while enforcing strict steady-state stability ρ < 1.',
        },
        concepts: [
          {
            id: 'stability-rho',
            termAr: 'شرط استقرار النظام (ρ < 1)',
            termEn: 'Traffic Intensity Stability (ρ < 1)',
            shortDescAr: 'يجب أن يكون معدل الوصول λ أقل من السعة الكلية للخوادم c×μ.',
            shortDescEn: 'Arrival rate λ must be strictly lower than total service capacity c × μ (ρ = λ / (c·μ) < 1).',
            glossaryDetailAr:
              'إذا تجاوزت ρ أو ساوت 100% يتضخم الطابور إلى ما لا نهاية وتنهار جودة الخدمة.',
            glossaryDetailEn:
              'When ρ ≥ 1.0, queues diverge infinitely and steady-state Erlang-C closed-form equations break down.',
            formulaOrStandard: 'ρ = λ / (c · μ) < 1',
          },
          {
            id: 'littles-law',
            termAr: 'قانون ليتل (Little’s Law)',
            termEn: "Little's Law",
            shortDescAr: 'L = λ · W و Lq = λ · Wq — يربط العدد بالزمن في أي طابور مستقر.',
            shortDescEn: 'Universal identity linking average units in system (L = λW) and in queue (Lq = λWq).',
            glossaryDetailAr:
              'صالح لأي توزيع إحصائي مستقر؛ وهو أسرع فحص ذاتي (CHK) للتحقق من سلامة حسابات المحاكاة أو الطوابير.',
            glossaryDetailEn:
              'Distribution-free conservation identity serving as the primary mathematical audit check on queuing engines.',
            formulaOrStandard: 'L = λ · W  |  Lq = λ · Wq',
          },
        ],
        tools: {
          softwareList: ['Rockwell Arena Simulation', 'Simio', 'MuhkamWare M/M/c Studio'],
          interactiveCalculatorPath: '/departments/industrial-engineering/operations-research/queueing',
          interactiveCalculatorLabelAr: 'افتح استوديو الطوابير M/M/1 & M/M/c الآن',
          interactiveCalculatorLabelEn: 'Launch Live M/M/1 & M/M/c Queuing Studio',
          excelTemplateId: 'clinic-queue-scheduling',
          excelTitleAr: 'نموذج جدولة المحطات ومتوسط زمن الخدمة والانتظار (.xlsx محمي)',
          excelTitleEn: 'Multi-Server Queue & Shift Staffing Sheet (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب معامل الإشغال ρ ومتوسط زمن الانتظار مع تنبيه تدقيق فوري إذا اقترب الإشغال من عدم الاستقرار، مع قفل الصيغ.',
          excelFormulaGuideEn:
            'Protected queuing template computing ρ = λ/(cμ), steady-state wait metrics, and Erlang-C staffing checks.',
          professionalGuideAr:
            'تحسين نقاط الخدمة: تقسيم مسارات الخدمة حسب طول المهمة أو توحيد الطابور بمسار واحد لعدة شبابيك يخفض تباين الانتظار بنسبة كبيرة.',
          professionalGuideEn:
            'Service Design Rule: pooling separate lines into a single serpentine queue feeding c parallel servers cuts mean wait dramatically.',
        },
        caseStudy: {
          companyAr: 'ميناء الشحن البري ومحطة وزن الشاحنات (العقبة)',
          companyEn: 'Aqaba Freight Weighbridge & Gate Terminal',
          challengeAr:
            'تكدس الشاحنات حتى 52 دقيقة عند البوابات خلال ذروة التفريغ (ρ = 0.96 على مسارين).',
          challengeEn:
            'Peak freight arrivals hit ρ = 0.96 across 2 inspection gates, forcing 52-minute truck idle queues.',
          solutionAr:
            'تحليل M/M/c أظهر أن إضافة مسار ثالث (c = 3) في فترات الذروة يخفض ρ إلى 0.64.',
          solutionEn:
            'Modeled M/M/c Erlang-C dynamics showing a peak-hour 3rd lane dropped ρ from 0.96 to 0.64.',
          impactMetricAr: 'هبوط زمن انتظار الشاحنة من 52 دقيقة إلى 6.8 دقيقة (-87%).',
          impactMetricEn: 'Cut average truck waiting time from 52 min to 6.8 min (-87%).',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: نماذج M/M/1 وM/M/c',
            stageEn: 'Stage 1: Markovian Queuing & Little’s Law',
            booksAr: 'Fundamentals of Queueing Theory — غروس وشورتل',
            booksEn: 'Fundamentals of Queueing Theory — Gross & Shortle',
            coursesAr: 'نظرية الطوابير وتحليل مراكز الخدمة والمصانع',
            coursesEn: 'Queuing Models & Service Operations Analytics',
            certificationAr: 'شهادة محترف بحوث العمليات والنمذجة',
            certificationEn: 'INFORMS CAP — Stochastic Modeling Track',
          },
          {
            stageAr: 'المرحلة 2: المحاكاة المنفصلة (DES)',
            stageEn: 'Stage 2: Discrete-Event Simulation (Arena)',
            booksAr: 'Simulation Modeling and Analysis — أفريل لو (Law)',
            booksEn: 'Simulation Modeling and Analysis — Averill M. Law',
            coursesAr: 'نمذجة خطوط الإنتاج والطوابير المعقدة بـ Arena',
            coursesEn: 'Discrete-Event Simulation with Rockwell Arena',
            certificationAr: 'أخصائي محاكاة أنظمة صناعية',
            certificationEn: 'Certified Arena Simulation Practitioner',
          },
        ],
        quiz: [
          {
            id: 'que-q1',
            questionAr: 'ما الشرط الرياضي الحرج (CHK-QUE) لاستقرار أي نظام طوابير M/M/c؟',
            questionEn: 'What critical condition guarantees steady-state stability in an M/M/c queue?',
            optionsAr: ['ρ ≥ 1', 'ρ = λ / (c · μ) < 1', 'λ = μ', 'c = 0'],
            optionsEn: ['ρ ≥ 1', 'ρ = λ / (c · μ) < 1', 'λ = μ', 'c = 0'],
            correctIndex: 1,
            explanationAr: 'يجب أن يكون معدل الوصول أقل من إجمالي قدرة جميع الخوادم (c×μ) وإلا يتضخم الطابور بلا نهاية.',
            explanationEn: 'Arrivals λ must remain strictly below combined service capacity cμ to prevent infinite queue growth.',
          },
          {
            id: 'que-q2',
            questionAr: 'وفق قانون ليتل (Little’s Law)، إذا كان λ = 12 عميل/ساعة ومتوسط الانتظار Wq = 0.25 ساعة، فما Lq؟',
            questionEn: "By Little's Law, if arrival rate λ = 12/hr and queue wait Wq = 0.25 hr, what is Lq?",
            optionsAr: ['0.25 عميل', '3 عملاء', '12 عميلاً', '48 عميلاً'],
            optionsEn: ['0.25 customers', '3 customers', '12 customers', '48 customers'],
            correctIndex: 1,
            explanationAr: 'Lq = λ × Wq = 12 × 0.25 = 3 عملاء في الطابور بالمتوسط.',
            explanationEn: 'Lq = 12 × 0.25 = 3 customers waiting in line on average.',
          },
          {
            id: 'que-q3',
            questionAr: 'عند ارتفاع نسبة الإشغال ρ من 85% إلى 97% في نظام M/M/1، كيف يتغير زمن الانتظار Wq؟',
            questionEn: 'When utilization ρ climbs from 85% to 97% in M/M/1, how does waiting time Wq behave?',
            optionsAr: ['يرتفع بشكل غير خطي (مضاعفاً عدة مرات)', 'ينخفض للنصف', 'يبقى ثابتاً تماماً', 'يصبح صفراً'],
            optionsEn: ['Spikes explosively & non-linearly toward infinity', 'Cuts in half', 'Stays constant', 'Hits zero'],
            correctIndex: 0,
            explanationAr: 'المعادلة تحتوي المقام (1 - ρ)، لذا اقتراب ρ من 1 يضاعف الانتظار بشكل أسي حاد.',
            explanationEn: 'Because Wq scales with 1 / (1 - ρ), congestion grows exponentially near 100% saturation.',
          },
          {
            id: 'que-q4',
            questionAr: 'لماذا يفضل نظام الطابور الموحد (Serpentine Queue) لـ 3 شبابيك على 3 طوابير منفصلة؟',
            questionEn: 'Why does a single pooled serpentine queue feeding 3 counters outperform 3 separate queues?',
            optionsAr: ['يمنع بقاء خادم عاطلاً بينما شباك آخر مزدحم ويحقق عدالة أكبر في الترتيب', 'يزيد زمن الخدمة', 'يقلل عدد الموظفين', 'يلغي الخوادم'],
            optionsEn: ['Eliminates idle server waste while another lane stalls and reduces wait variance', 'Slows service', 'Reduces staff', 'Removes counters'],
            correctIndex: 0,
            explanationAr: 'الطابور الموحد يشارك سعة الخوادم الثلاثة بكفاءة ويمنع تعطل عميل خلف مهمة بطيئة.',
            explanationEn: 'Pooling server capacity removes cross-lane imbalance and smooths delay variance.',
          },
          {
            id: 'que-q5',
            questionAr: 'ما عدد الخوادم الصحيح (c) اللازم إذا وصل λ = 18 سيارة/ساعة وكل مسار يخدم μ = 8 سيارات/ساعة؟',
            questionEn: 'What minimum integer servers c are required for stability if λ = 18/hr and μ = 8/hr?',
            optionsAr: ['1 خادم', '2 خادمان', '3 خوادم', '0 خوادم'],
            optionsEn: ['1 server', '2 servers', '3 servers', '0 servers'],
            correctIndex: 2,
            explanationAr: 'مع خادمين: 2×8=16 < 18 (غير مستقر!). لذا يلزم c = 3 (سعة 24 > 18، وإشغال 75%).',
            explanationEn: 'c = 2 gives capacity 16 < 18 (unstable); c = 3 gives 24 > 18 (ρ = 0.75 stable).',
          },
        ],
      },
      {
        slug: 'inventory-management',
        branchSlug: 'operations-research',
        pillarId: 'industrial-engineering',
        code: '2.1.3',
        titleAr: 'إدارة المخزون (EOQ & JIT)',
        titleEn: 'Inventory Management (EOQ, ROP & JIT)',
        rolloutPhase: 1,
        intro: {
          whatIsAr:
            'تحديد الكمية الاقتصادية المثلى للطلب (EOQ)، نقطة إعادة الطلب (ROP)، ومخزون الأمان لتقليل مجموع تكاليف الشراء والتخزين ونفاد المخزون.',
          whatIsEn:
            'Determining Economic Order Quantity (EOQ), Safety Stock, and Reorder Points (ROP) to minimize combined ordering, holding, and stockout costs.',
          whyImportantAr:
            'تجميد سيولة زائدة في المخزون يخنق رأس المال العامل، بينما نقصه يوقف خط الإنتاج بالكامل.',
          whyImportantEn:
            'Prevents both excess working-capital tie-up and costly assembly line stockouts.',
        },
        concepts: [
          {
            id: 'eoq-formula',
            termAr: 'الكمية الاقتصادية للطلب (EOQ)',
            termEn: 'Economic Order Quantity (EOQ)',
            shortDescAr: 'النقطة التي تتساوى عندها تكلفة الطلب السنوية مع تكلفة الاحتفاظ بالمخزون.',
            shortDescEn: 'Optimal lot size balancing annual fixed ordering/setup costs against per-unit holding costs.',
            glossaryDetailAr:
              'EOQ = √(2 · D · S / H) حيث D الطلب السنوي، S تكلفة الطلبية الواحدة، H تكلفة التخزين السنوية للوحدة.',
            glossaryDetailEn:
              'Wilson EOQ formula: Q* = sqrt(2DS / H).',
            formulaOrStandard: 'EOQ = √(2 · D · S / H)',
          },
          {
            id: 'rop-ss',
            termAr: 'نقطة إعادة الطلب ومخزون الأمان (ROP & SS)',
            termEn: 'Reorder Point (ROP) & Safety Stock',
            shortDescAr: 'إصدار أمر الشراء عند هبوط الرصيد إلى مستوى يغطي مهلة التوريد إضافة لمخزون الأمان.',
            shortDescEn: 'Trigger inventory position covering Lead Time demand plus statistical Safety Stock buffer.',
            glossaryDetailAr:
              'SS = Z × σ_d × √L، و ROP = (معدل الاستهلاك اليومي × L) + SS.',
            glossaryDetailEn:
              'SS = Z · σ · sqrt(L) buffers lead-time demand variability at service level Z.',
            formulaOrStandard: 'ROP = (d̄ · L) + Z · σ · √L',
          },
          {
            id: 'jit-policy',
            termAr: 'سياسة الإنتاج والتوريد الفوري (JIT)',
            termEn: 'Just-in-Time (JIT) Policy',
            shortDescAr: 'سحب المواد بالكمية الدقيقة عند وقت الحاجة تماماً مع تقليص تكلفة الإعداد S.',
            shortDescEn: 'Pull-based replenishment minimizing buffers by slashing setup times (SMED) and vendor lead times.',
            glossaryDetailAr:
              'لا تتعارض مع EOQ: فلسفة JIT تعمل على تقليص S وL حتى تقترب الكمية الاقتصادية من الدفعة الصغيرة المثالية.',
            glossaryDetailEn:
              'Complements EOQ: reducing setup cost S via SMED naturally shrinks optimal batch sizes toward single-piece flow.',
          },
        ],
        tools: {
          softwareList: ['SAP MM', 'Oracle Inventory Cloud', 'Odoo Inventory'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/eoq',
          interactiveCalculatorLabelAr: 'افتح حاسبة EOQ ومخزون الأمان التفاعلية الآن',
          interactiveCalculatorLabelEn: 'Launch Live EOQ & Safety Stock Calculator',
          excelTemplateId: 'eoq-rop-safety',
          excelTitleAr: 'حاسبة EOQ الديناميكية ونقطة إعادة الطلب (.xlsx محمي)',
          excelTitleEn: 'Dynamic EOQ, ROP & Safety Stock Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب =SQRT(2*D*S/H) ومخزون الأمان =ROUND(Z*Sigma*SQRT(L),0) ويتحقق آلياً من تساوي تكلفة الطلب والتخزين داخل خلايا محمية.',
          excelFormulaGuideEn:
            'Protected workbook enforcing Wilson EOQ equality balance check (Order Cost == Holding Cost) with unlocked SKU inputs.',
          professionalGuideAr:
            'سياسة JIT وتصنيف الأصناف: طبّق EOQ + مخزون الأمان على الأصناف الحرجة، وخفض تكلفة التبديل SMED لتصغير الدفعات تدريجياً.',
          professionalGuideEn:
            'Inventory Playbook: audit D, S, H quarterly, enforce automated ROP triggers in ERP, and apply JIT Kanban on stable high-runners.',
        },
        caseStudy: {
          companyAr: 'شركة التجهيزات الكهربائية والكوابل (سحاب)',
          companyEn: 'Sahab Electrical Switchgear & Cable Manufacturing',
          challengeAr:
            'تكدس 420 ألف دينار في مخزون مواد أولية بطيئة بالتزامن مع 14 توقفاً سنوياً بسبب نفاد مسامير التثبيت الحرجة.',
          challengeEn:
            '420k locked in slow-moving stock alongside 14 annual line stoppages from fastener stockouts.',
          solutionAr:
            'تطبيق EOQ وتحديث مهلة التوريد ومعامل الخدمة Z = 1.65 (95%) على 850 صنفاً رئيسياً.',
          solutionEn:
            'Recalculated EOQ, Safety Stock (95% CSL), and dynamic ROP triggers across 850 active SKUs.',
          impactMetricAr: 'انخفاض رأس المال المجمد في المخزون بنسبة 27% واختفاء توقفات النفاد بنسبة 94%.',
          impactMetricEn: 'Released 27% of tied-up inventory cash while cutting stockout stops by 94%.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات المخزون وحسابات EOQ',
            stageEn: 'Stage 1: Inventory Control Basics',
            booksAr: 'Production and Operations Analysis — نحمياس (Nahmias)',
            booksEn: 'Production and Operations Analysis — Steven Nahmias',
            coursesAr: 'تخطيط وإدارة المخزون بالأساليب الكمية',
            coursesEn: 'Quantitative Inventory Optimization (EOQ & Newsvendor)',
            certificationAr: 'شهادة CPIM (تخطيط الإنتاج والمخزون — ASCM)',
            certificationEn: 'ASCM CPIM (Certified in Planning & Inventory Management)',
          },
          {
            stageAr: 'المرحلة 2: JIT وإدارة المخزون متعدد المستويات',
            stageEn: 'Stage 2: Multi-Echelon & Lean Pull Systems',
            booksAr: 'Factory Physics — هوب وسبيرمان (Hopp & Spearman)',
            booksEn: 'Factory Physics — Hopp & Spearman',
            coursesAr: 'أنظمة السحب Kanban وخفض المخزون الرشيق',
            coursesEn: 'Lean Pull Systems & Multi-Echelon Supply Planning',
            certificationAr: 'CSCP (محترف سلاسل التوريد المعتمد)',
            certificationEn: 'ASCM CSCP (Certified Supply Chain Professional)',
          },
        ],
        quiz: [
          {
            id: 'eoq-q1',
            questionAr: 'ما الخاصية الرياضية المميزة لنقطة EOQ المثلى (قبل وجود خصومات كمية)؟',
            questionEn: 'What mathematical property holds strictly true at the optimal EOQ point?',
            optionsAr: ['تكلفة الطلب تساوي صفراً', 'تكلفة الطلب السنوية تتساوى تماماً مع تكلفة التخزين السنوية', 'مخزون الأمان يساوي الطلب السنوي', 'عدد الطلبيات = 1'],
            optionsEn: ['Order cost = 0', 'Annual Ordering Cost equals Annual Holding Cost', 'Safety Stock equals D', 'Orders/year = 1'],
            correctIndex: 1,
            explanationAr: 'الحد الأدنى لمجموع (D/Q)·S + (Q/2)·H يحدث تماماً عندما يتقاطع المنحنيان وتتعادل التكلفتان.',
            explanationEn: 'Total relevant inventory cost minimizes precisely where Annual Order Cost intersects Annual Holding Cost.',
          },
          {
            id: 'eoq-q2',
            questionAr: 'إذا كان الطلب السنوي D = 10,000، وتكلفة الطلب S = 200، وتكلفة التخزين H = 10، فما قيمة EOQ؟',
            questionEn: 'Given D = 10,000/yr, S = 200, and H = 10/unit-yr, what is EOQ?',
            optionsAr: ['400 وحدة', '632 وحدة (تقريباً)', '1,000 وحدة', '2,000 وحدة'],
            optionsEn: ['400 units', '~632 units', '1,000 units', '2,000 units'],
            correctIndex: 1,
            explanationAr: 'EOQ = √(2 × 10,000 × 200 / 10) = √400,000 ≈ 632.45 وحدة.',
            explanationEn: 'EOQ = sqrt(4,000,000 / 10) = sqrt(400,000) ≈ 632 units.',
          },
          {
            id: 'eoq-q3',
            questionAr: 'متى يزداد مخزون الأمان (Safety Stock) المطلوب؟',
            questionEn: 'Which factors increase required Safety Stock?',
            optionsAr: ['تثبيت الطلب ومهلة التوريد', 'ارتفاع تذبذب الطلب (σ)، طول مهلة التوريد (L)، أو رفع مستوى الخدمة (Z)', 'تخفيض تكلفة الشراء', 'تقليل أيام العمل فقط'],
            optionsEn: ['Zero variance', 'Higher demand volatility σ, longer Lead Time L, or higher Service Level Z', 'Lower order cost', 'Fewer SKUs'],
            correctIndex: 1,
            explanationAr: 'SS = Z · σ · √L؛ كلما ارتفعت أي من العوامل الثلاثة زاد الحاجز الوقائي المطلوب.',
            explanationEn: 'Safety stock grows proportionally with Z, daily demand standard deviation, and sqrt(Lead Time).',
          },
          {
            id: 'eoq-q4',
            questionAr: 'إذا تضاعفت تكلفة إعداد الآلة (S) أربع مرات، كيف يتغير EOQ؟',
            questionEn: 'If setup/order cost S quadruples (4×), how does EOQ change?',
            optionsAr: ['يتضاعف 4 مرات', 'يتضاعف مرتين (×2) لأن التأثير تحت الجذر التربيعي', 'ينخفض للنصف', 'يبقى ثابتاً'],
            optionsEn: ['Quadruples (4×)', 'Doubles (2×) due to the square root relationship', 'Halves', 'Unchanged'],
            correctIndex: 1,
            explanationAr: 'بما أن √4 = 2، فإن زيادة S بمقدار 4 أضعاف ترفع EOQ إلى الضعف فقط.',
            explanationEn: 'Because EOQ scales with sqrt(S), a 4× jump in S multiplies EOQ by sqrt(4) = 2×.',
          },
          {
            id: 'eoq-q5',
            questionAr: 'ما الهدف الرئيسي من نقطة إعادة الطلب (ROP)؟',
            questionEn: 'What does the Reorder Point (ROP) trigger?',
            optionsAr: ['إيقاف المبيعات', 'إصدار أمر شراء جديد في اللحظة التي يكفي فيها المخزون المتبقي فترة انتظار التوريد مع الأمان', 'جرد نهاية العام', 'شطب المخزون'],
            optionsEn: ['Stop sales', 'Release a replenishment order so stock arrives just before depletion', 'Year-end write-off', 'Scrap assets'],
            correctIndex: 1,
            explanationAr: 'عند وصول الرصيد إلى ROP يُطلب الدفع الجديد ليصل تماماً قبل المساس بمخزون الأمان.',
            explanationEn: 'ROP fires replenishment right in time to cover expected Lead-Time consumption.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 6: Production & Operations Management (File 6 CSV)
   * ========================================================================= */
  {
    slug: 'production-operations',
    pillarId: 'industrial-engineering',
    code: '2.2',
    titleAr: 'إدارة الإنتاج والعمليات',
    titleEn: 'Production & Operations Management',
    goalAr: 'تنسيق الجداول الرئيسية (MPS/MRP)، المشاريع الهندسية (CPM/PERT)، وفعالية المعدات الشاملة (TPM/OEE).',
    goalEn: 'Synchronize Master Production Scheduling, CPM/PERT project timelines, and TPM/OEE asset reliability.',
    csvSourceName: '6.csv',
    subSpecialties: [
      {
        slug: 'production-planning',
        branchSlug: 'production-operations',
        pillarId: 'industrial-engineering',
        code: '2.2.1',
        titleAr: 'تخطيط الإنتاج (MPS & MRP)',
        titleEn: 'Production Planning (MPS & MRP)',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'ترجمة طلبات العملاء وتوقعات المبيعات إلى جدول إنتاج رئيسي (MPS) وتفجير شجرة المواد (BOM) عبر نظام تخطيط احتياجات المواد (MRP).',
          whatIsEn:
            'Translating customer orders and forecasts into Master Production Schedules (MPS) and Material Requirements Planning (MRP) lot releases.',
          whyImportantAr:
            'يضمن وصول كل قطعة ومادة خام إلى محطة التجميع قبل الحاجة بأسبوع دون تأخير طلبيات العملاء أو تكديس المستودعات.',
          whyImportantEn:
            'Guarantees every component arrives at assembly lines on schedule without excess WIP buildup.',
        },
        concepts: [
          {
            id: 'mps-mrp',
            termAr: 'MPS مقابل MRP وشجرة المواد (BOM)',
            termEn: 'MPS, BOM & MRP Explosion',
            shortDescAr: 'MPS يحدد المنتج النهائي ووقته؛ MRP يحسب مكونات الصنع والشراء عبر BOM.',
            shortDescEn: 'MPS plans finished SKUs; MRP explodes Bill of Materials (BOM) into time-phased net component releases.',
            glossaryDetailAr:
              'صافي الاحتياج = إجمالي الاحتياج − (المخزون المتاح + المستلم المجدول)، ثم يُزاح زمنياً للخلف بمقدار مهلة التوريد (Lead Time Offsetting).',
            glossaryDetailEn:
              'Net Req = Gross Req − (On-Hand + Scheduled Receipts), offset backward by each component Lead Time.',
          },
          {
            id: 'crp',
            termAr: 'تخطيط متطلبات الطاقة (CRP)',
            termEn: 'Capacity Requirements Planning (CRP)',
            shortDescAr: 'التحقق من أن ساعات الآلات والعمالة المتاحة تكفي لتنفيذ خطة MPS/MRP.',
            shortDescEn: 'Verifying machine and labor hours can physically absorb the MRP workload schedule.',
            glossaryDetailAr:
              'خطة مواد غير متوافقة مع القدرة الإنتاجية تبقى حبراً على ورق وتسبب تكدس العمل تحت التشغيل (WIP).',
            glossaryDetailEn:
              'Unleveled MRP schedules exceeding work-center hours guarantee missed delivery promises.',
          },
        ],
        tools: {
          softwareList: ['SAP PP', 'Oracle SCM', 'Odoo MRP'],
          interactiveCalculatorPath: '/departments/industrial-engineering/operations-research/shift-scheduling',
          interactiveCalculatorLabelAr: 'افتح أداة جدولة الورديات والطاقة الإنتاجية',
          interactiveCalculatorLabelEn: 'Launch Live Shift & Capacity Scheduling Tool',
          excelTemplateId: 'mrp-explosion',
          excelTitleAr: 'جدول MRP تلقائي وتفجير شجرة المواد (.xlsx محمي)',
          excelTitleEn: 'Automated MRP Explosion & MPS Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب الرصيد المتاح والاحتياج الصافي وإطلاق أوامر الشراء المخططة (Planned Order Release) تلقائياً في خلايا محمية.',
          excelFormulaGuideEn:
            'Automated MRP time-phased grid computing Projected Available, Net Requirements, and Planned Order Releases inside locked formulas.',
          professionalGuideAr:
            'دليل موازنة القدرة الإنتاجية: جمد منطقة زمنية قصيرة (Frozen Time Fence) في MPS لمنع تذبذب الموردين والمصنع.',
          professionalGuideEn:
            'Capacity Balance Guide: enforce a Frozen Time Fence in MPS so shop-floor setups stay stable.',
        },
        caseStudy: {
          companyAr: 'مصنع تجميع أنظمة التكييف والتبريد (القسطل)',
          companyEn: 'Al-Qastal HVAC Systems Assembly Plant',
          challengeAr:
            'توقف خط التجميع مرتين أسبوعياً بسبب نقص مفصلات أو وحدات تحكم رغم توفر بقية الأجزاء.',
          challengeEn:
            'Weekly assembly line shortages stalled final shipments due to mismatched component lead-time ordering.',
          solutionAr:
            'تطبيق جدول MRP مربوط بـ BOM ثلاثي المستويات مع تثبيت مهلة كل مورد وإعداد CRP أسبوعي.',
          solutionEn:
            'Implemented a 3-level BOM MRP schedule with strict lead-time offsetting and weekly CRP capacity leveling.',
          impactMetricAr: 'ارتفاع الالتزام بمواعيد التسليم (OTD) من 71% إلى 96% خلال 4 أشهر.',
          impactMetricEn: 'On-Time Delivery (OTD) climbed from 71% to 96% in 4 months.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات MPS وBOM وMRP',
            stageEn: 'Stage 1: MPC Fundamentals',
            booksAr: 'Manufacturing Planning and Control — جاكوبس وبيري',
            booksEn: 'Manufacturing Planning and Control for Supply Chain Management — Jacobs',
            coursesAr: 'التخطيط الرئيسي وتفجير متطلبات المواد MRP',
            coursesEn: 'Master Production Scheduling & MRP Execution',
            certificationAr: 'ASCM CPIM Part 1 & 2',
            certificationEn: 'ASCM CPIM Certification',
          },
          {
            stageAr: 'المرحلة 2: جدولة الورديات وموازنة الخطوط',
            stageEn: 'Stage 2: Finite Capacity & APS',
            booksAr: 'The Goal — إيلياهو غولدرات (نظرية القيود TOC)',
            booksEn: 'The Goal — Eliyahu M. Goldratt',
            coursesAr: 'الجدولة محدودة السعة وSAP PP',
            coursesEn: 'Finite Capacity Scheduling & SAP PP Practice',
            certificationAr: 'شهادة نظرية القيود (TOCICO)',
            certificationEn: 'TOCICO Certified Practitioner',
          },
        ],
        quiz: [
          {
            id: 'pp-q1',
            questionAr: 'ما المدخلات الثلاثة الأساسية التي يعتمد عليها محرك MRP للعمل؟',
            questionEn: 'What are the 3 primary mandatory inputs to an MRP engine?',
            optionsAr: ['التسويق، الرواتب، الميزانية', 'جدول الإنتاج الرئيسي (MPS)، شجرة المواد (BOM)، وسجلات المخزون (Inventory Records)', 'فواتير الكهرباء والضرائب', 'تقييم الأداء فقط'],
            optionsEn: ['Marketing, Payroll, Tax', 'MPS, Bill of Materials (BOM), and Inventory Records', 'Utility bills', 'HR scorecards'],
            correctIndex: 1,
            explanationAr: 'يحتاج MRP لمعرفة ماذا نريد (MPS)، مم يتكون (BOM)، وماذا نملك حالياً في المستودع.',
            explanationEn: 'MRP answers what is needed (MPS), how it is built (BOM), and what is already in stock.',
          },
          {
            id: 'pp-q2',
            questionAr: 'إذا احتجت 500 قطعة في الأسبوع السادس وكانت مهلة التوريد أسبوعين، متى يجب إصدار أمر الشراء (Planned Order Release)؟',
            questionEn: 'If 500 components are needed in Week 6 and Lead Time is 2 weeks, when is the Planned Order Release?',
            optionsAr: ['الأسبوع السادس', 'الأسبوع الرابع', 'الأسبوع الثامن', 'الأسبوع العاشر'],
            optionsEn: ['Week 6', 'Week 4', 'Week 8', 'Week 10'],
            correctIndex: 1,
            explanationAr: 'إزاحة مهلة التوريد للخلف: الأسبوع 6 - أسبوعان = الأسبوع الرابع.',
            explanationEn: 'Lead-time offsetting moves backward: Week 6 − 2 weeks = Week 4.',
          },
          {
            id: 'pp-q3',
            questionAr: 'ماذا يقيس فحص CRP (تخطيط متطلبات الطاقة)؟',
            questionEn: 'What does Capacity Requirements Planning (CRP) validate?',
            optionsAr: ['لون التغليف', 'توفر ساعات تشغيل وآلات وعمالة كافية لتنفيذ أوامر MRP في وقتها', 'حساب الضرائب', 'أسعار الأسهم'],
            optionsEn: ['Packaging color', 'Whether machine & labor hours can handle MRP scheduled load', 'Corporate tax', 'Stock price'],
            correctIndex: 1,
            explanationAr: 'CRP يوازن بين الحمل المطلوب (Load) والطاقة المتاحة (Capacity) في مراكز العمل.',
            explanationEn: 'CRP compares work-center hour demand against available machine/shift capacity.',
          },
          {
            id: 'pp-q4',
            questionAr: 'ما الغاية من "منطقة التجميد الزمني" (Frozen Time Fence) في جدول MPS؟',
            questionEn: 'Why establish a Frozen Time Fence in the Master Production Schedule?',
            optionsAr: ['منع التعديلات المفاجئة قصيرة المدى التي تربك التجهيزات والموردين', 'إغلاق المصنع شتاءً', 'تخفيض الجودة', 'إلغاء الطلبات'],
            optionsEn: ['Prevent disruptive short-horizon churn to setups & supplier schedules', 'Freeze warehouse', 'Stop QA checks', 'Cancel orders'],
            correctIndex: 0,
            explanationAr: 'تجميد أول 1-2 أسبوع يحمي المصنع من تغييرات المبيعات المتأخرة التي تكلف وقت تبديل باهظ.',
            explanationEn: 'A frozen zone shields immediate shop-floor schedules and incoming supplier deliveries from costly churn.',
          },
          {
            id: 'pp-q5',
            questionAr: 'إذا كان إجمالي الاحتياج 300 وحدة، والمخزون المتاح 80، والمستلم المجدول 50، فما صافي الاحتياج (Net Requirement)؟',
            questionEn: 'With Gross Requirement = 300, On-Hand = 80, and Scheduled Receipt = 50, what is Net Requirement?',
            optionsAr: ['300 وحدة', '220 وحدة', '170 وحدة', '130 وحدة'],
            optionsEn: ['300 units', '220 units', '170 units', '130 units'],
            correctIndex: 2,
            explanationAr: 'صافي الاحتياج = 300 - (80 + 50) = 170 وحدة.',
            explanationEn: 'Net Requirement = 300 - (80 + 50) = 170 units.',
          },
        ],
      },
      {
        slug: 'project-scheduling',
        branchSlug: 'production-operations',
        pillarId: 'industrial-engineering',
        code: '2.2.2',
        titleAr: 'جدولة المشاريع (CPM / PERT)',
        titleEn: 'Project Scheduling (CPM & PERT)',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'تحديد تسلسل الأنشطة الهندسية، حساب المسار الحرج (Critical Path) الذي يحدد أقل مدة للمشروع، وإدارة عدم اليقين عبر PERT.',
          whatIsEn:
            'Network scheduling via Critical Path Method (CPM) and probabilistic PERT three-point durations to safeguard project deadlines.',
          whyImportantAr:
            'تكشف الأنشطة التي يؤدي تأخرها يوماً واحداً لتأخير المشروع كله (Float = 0)، والأخرى التي تملك مرونة زمنية.',
          whyImportantEn:
            'Identifies zero-float bottlenecks where a single-day slip delays final commissioning.',
        },
        concepts: [
          {
            id: 'cpm-float',
            termAr: 'المسار الحرج وهامش التأخير (Critical Path & Float)',
            termEn: 'Critical Path & Total Float',
            shortDescAr: 'أطول مسار زمني عبر شبكة الأنشطة؛ أي نشاط عليه يملك هامش تأخير Slack = 0.',
            shortDescEn: 'Longest duration chain in the activity network where Total Float (Slack) equals zero.',
            glossaryDetailAr:
              'لتقليص مدة المشروع (Crashing) يجب استثمار الموارد فقط في أنشطة المسار الحرج لا غيرها.',
            glossaryDetailEn:
              'Crashing non-critical activities wastes money without moving the project completion date.',
            formulaOrStandard: 'Total Float = LS - ES = LF - EF',
          },
          {
            id: 'pert-est',
            termAr: 'تقدير PERT الثلاثي (Beta Distribution)',
            termEn: 'PERT 3-Point Duration & Variance',
            shortDescAr: 'المدة المتوقعة = (المتفائل + 4×الأرجح + المتشائم) ÷ 6.',
            shortDescEn: 'Expected time Te = (O + 4M + P) / 6; standard deviation σ = (P - O) / 6.',
            glossaryDetailAr:
              'يتيح حساب احتمال إنهاء المشروع قبل موعد التعاقد باستخدام التوزيع الطبيعي Z.',
            glossaryDetailEn:
              'Enables probabilistic deadline confidence scoring via normal Z-table aggregation along critical path variances.',
            formulaOrStandard: 'Te = (O + 4M + P) / 6',
          },
        ],
        tools: {
          softwareList: ['MS Project', 'Oracle Primavera P6', 'GanttProject'],
          excelTemplateId: 'gantt-production',
          excelTitleAr: 'مخطط جانت والمسار الحرج CPM / PERT (.xlsx محمي)',
          excelTitleEn: 'CPM / PERT Critical Path & Gantt Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب المدة المتوقعة PERT = (O+4*M+P)/6 والتباين والبدء/الانتهاء المبكر والمتأخر وSlack مع حماية كاملة للمعادلات.',
          excelFormulaGuideEn:
            'Protected workbook locking PERT Te, variance, Early/Late Start & Finish, Total Float, and Critical Flag indicators.',
          professionalGuideAr:
            'إدارة التأخيرات الصناعية: راقب تغير المسار الحرج أسبوعياً لأن تأخر نشاط غير حرج قد يصنع مساراً حرجاً ثانياً جديداً.',
          professionalGuideEn:
            'Schedule Control Playbook: re-run forward/backward passes weekly; near-critical paths frequently turn critical mid-execution.',
        },
        caseStudy: {
          companyAr: 'مشروع صيانة وعمرة فرن الأسمنت السنوية (Turnaround Shutdown)',
          companyEn: 'Annual Cement Kiln Turnaround Maintenance Shutdown',
          challengeAr:
            'كل يوم توقف إضافي في العمرة يكلف المصنع 85,000 دينار إنتاجاً ضائعاً.',
          challengeEn:
            'Each extra shutdown day during annual kiln overhaul cost 85k in lost production margin.',
          solutionAr:
            'تطبيق شبكة CPM من 45 نشاطاً لتحديد مسار تبديل البطانات الحرارية والتركيز على تقليصه (Crashing) بورديات متداخلة.',
          solutionEn:
            'Mapped a 45-task CPM network isolating refractory relining on the critical path and selectively crashed only critical tasks.',
          impactMetricAr: 'تقليص زمن التوقف الكلي بمقدار 3.5 أيام، موفراً ~297,000 دينار.',
          impactMetricEn: 'Shortened total shutdown by 3.5 days, saving ~297k in recovered plant output.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: شبكات CPM وتقنية PERT',
            stageEn: 'Stage 1: CPM & PERT Networks',
            booksAr: 'Project Management: A Systems Approach — هارولد كيرزنر',
            booksEn: 'Project Management: A Systems Approach — Harold Kerzner',
            coursesAr: 'جدولة المشاريع الهندسية بـ MS Project وPrimavera P6',
            coursesEn: 'CPM/PERT Scheduling with Primavera P6 & MS Project',
            certificationAr: 'شهادة أخصائي الجدولة (PMI-SP)',
            certificationEn: 'PMI Scheduling Professional (PMI-SP)',
          },
          {
            stageAr: 'المرحلة 2: موازنة الموارد وضغط الجدول (Crashing)',
            stageEn: 'Stage 2: Resource Leveling & Shutdowns',
            booksAr: 'Critical Chain — إيلياهو غولدرات',
            booksEn: 'Critical Chain — Eliyahu M. Goldratt',
            coursesAr: 'جدولة عمرات المصانع (Turnaround Management)',
            coursesEn: 'Industrial Turnaround & Resource-Constrained Scheduling',
            certificationAr: 'AACE PSP (Planning & Scheduling Professional)',
            certificationEn: 'AACE Planning & Scheduling Professional (PSP)',
          },
        ],
        quiz: [
          {
            id: 'cpm-q1',
            questionAr: 'ما المقصود بـ "المسار الحرج" (Critical Path) في شبكة المشروع؟',
            questionEn: 'How is the Critical Path defined in a project network?',
            optionsAr: ['أقصر مسار', 'أطول مسار زمني متسلسل يحدد الحد الأدنى لإتمام المشروع (هامش تأخيره 0)', 'الأرخص تكلفة', 'المسار الإداري فقط'],
            optionsEn: ['Shortest path', 'Longest duration path determining minimum completion time (Total Float = 0)', 'Cheapest path', 'Admin-only route'],
            correctIndex: 1,
            explanationAr: 'طول أطول مسار يعني أن المشروع لا يمكن أن يكتمل قبله ما لم تتغير أزمنة أنشطته.',
            explanationEn: 'Because all parallel chains must finish, the longest chain dictates overall project duration.',
          },
          {
            id: 'cpm-q2',
            questionAr: 'باستخدام معادلة PERT: إذا كان المتفائل O=4، الأرجح M=6، المتشائم P=14 يوماً، فما الزمن المتوقع Te؟',
            questionEn: 'Using PERT: if Optimistic O = 4, Most Likely M = 6, Pessimistic P = 14 days, what is Te?',
            optionsAr: ['6 أيام', '7 أيام', '8 أيام', '10 أيام'],
            optionsEn: ['6 days', '7 days', '8 days', '10 days'],
            correctIndex: 1,
            explanationAr: 'Te = (4 + 4×6 + 14) / 6 = (4 + 24 + 14) / 6 = 42 / 6 = 7 أيام.',
            explanationEn: 'Te = (4 + 24 + 14) / 6 = 42 / 6 = 7 days.',
          },
          {
            id: 'cpm-q3',
            questionAr: 'إذا كان لنشاط هامش تأخير كلي (Total Float) يساوي 5 أيام وتأخر يومين، هل يتأخر موعد تسليم المشروع النهائي؟',
            questionEn: 'If a non-critical task has 5 days Total Float and slips by 2 days, does final project finish slip?',
            optionsAr: ['نعم، يتأخر المشروع 5 أيام', 'لا، لأن التأخير استهلك جزئياً من الهامش وبقي 3 أيام متاحة', 'يتوقف المشروع', 'يتقدم يومين'],
            optionsEn: ['Yes, slips 5 days', 'No; 3 days of float cushion remain unconsumed', 'Project fails', 'Finishes 2 days early'],
            correctIndex: 1,
            explanationAr: 'الهامش الكلي هو مقدار السماح قبل أن يصبح النشاط حرجاً ويؤخر النهاية.',
            explanationEn: 'Float quantifies allowable delay without pushing the overall completion milestone.',
          },
          {
            id: 'cpm-q4',
            questionAr: 'عند ضغط الجدول الزمني للمشروع (Project Crashing) بتكلفة إضافية، أي أنشطة نسرّعها أولاً؟',
            questionEn: 'When crashing a project to accelerate completion at lowest cost, which activities should you crash?',
            optionsAr: ['جميع الأنشطة عشوائياً', 'أنشطة المسار الحرج ذات أقل تكلفة تقليص لليوم الواحد', 'الأنشطة ذات أكبر هامش تأخير', 'أطول اسم نشاط'],
            optionsEn: ['All tasks blindly', 'Critical-path tasks with the lowest incremental crash cost per day', 'High-slack tasks', 'Final billing only'],
            correctIndex: 1,
            explanationAr: 'تسريع نشاط خارج المسار الحرج يكلف مالاً دون تقليص يوم واحد من عمر المشروع!',
            explanationEn: 'Accelerating slack-bearing activities costs money without shortening total project duration.',
          },
          {
            id: 'cpm-q5',
            questionAr: 'كيف يُحسب هامش التأخير الكلي (Total Float)؟',
            questionEn: 'How is Total Float calculated from forward and backward pass schedules?',
            optionsAr: ['LS - ES (أو LF - EF)', 'EF + ES', 'P - O', 'AC - EV'],
            optionsEn: ['LS - ES (or LF - EF)', 'EF + ES', 'P - O', 'AC - EV'],
            correctIndex: 0,
            explanationAr: 'الفرق بين البداية المتأخرة (LS) والبداية المبكرة (ES) يساوي تماماً هامش المرونة الكلي.',
            explanationEn: 'Late Start minus Early Start (equivalently LF − EF) yields Total Float.',
          },
        ],
      },
      {
        slug: 'productive-maintenance',
        branchSlug: 'production-operations',
        pillarId: 'industrial-engineering',
        code: '2.2.3',
        titleAr: 'الصيانة الإنتاجية الشاملة (TPM / OEE)',
        titleEn: 'Total Productive Maintenance (TPM & OEE)',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'منهجية صيانة شاملة تدمج المشغلين مع فرق الصيانة الوقائية لمنع الأعطال المفاجئة ورفع الفعالية الشاملة للمعدات (OEE).',
          whatIsEn:
            'Company-wide equipment stewardship uniting autonomous operator care and preventive maintenance to target Zero Breakdowns and World-Class OEE.',
          whyImportantAr:
            'تحول الصيانة من "إصلاح ردّ فعل بعد الخراب" المكلف إلى استقرار إنتاجي وتمديد عمر الآلات الرأسمالية.',
          whyImportantEn:
            'Eliminates costly emergency breakdown repairs and uncovers hidden capacity locked inside the Six Big Losses.',
        },
        concepts: [
          {
            id: 'oee-pillars',
            termAr: 'الفعالية الشاملة للمعدات (OEE = A × P × Q)',
            termEn: 'Overall Equipment Effectiveness (OEE)',
            shortDescAr: 'حاصل ضرب التوافر × الأداء × الجودة؛ المعيار الصناعي العالمي ≥ 85%.',
            shortDescEn: 'Product of Availability × Performance × Quality; World-Class discrete benchmark ≥ 85%.',
            glossaryDetailAr:
              'يقيس النسبة المئوية للوقت المخطط الذي انتهى فعلياً بإنتاج قطع سليمة بالسرعة المثالية.',
            glossaryDetailEn:
              'Quantifies the share of planned manufacturing time that is truly productive.',
            formulaOrStandard: 'OEE = Availability × Performance × Quality',
          },
          {
            id: 'six-big-losses',
            termAr: 'الخسائر الست الكبرى (Six Big Losses)',
            termEn: 'TPM Six Big Losses',
            shortDescAr: 'أعطال/تبديل (توافر)، تباطؤ/توقفات مصغرة (أداء)، خردة/بدء تشغيل (جودة).',
            shortDescEn: 'Breakdowns & Setup (Availability), Idling & Reduced Speed (Performance), Process & Startup Defects (Quality).',
            glossaryDetailAr:
              'تصنف هذه الخسائر دقائق الضياع المحددة لتوجيه فرق Kaizen نحو المشكلة ذات الأثر الأكبر.',
            glossaryDetailEn:
              'Translates OEE percentage points into concrete lost minutes per loss category.',
          },
        ],
        tools: {
          softwareList: ['Fiix CMMS', 'IBM Maximo', 'SAP PM'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/oee',
          interactiveCalculatorLabelAr: 'افتح حاسبة OEE وتحليل الخسائر الست الكبرى',
          interactiveCalculatorLabelEn: 'Launch Live OEE & Six Big Losses Calculator',
          excelTemplateId: 'factory-oee-six-losses',
          excelTitleAr: 'نموذج المصانع OEE وجدول الصيانة الوقائية (.xlsx محمي)',
          excelTitleEn: 'Factory 4-Tab OEE & Preventive Maintenance Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'تحسب خلايا الأوراق المحمية التوافر والأداء والجودة وOEE ودقائق الخسائر الست تلقائياً مع قفل كافة الصيغ.',
          excelFormulaGuideEn:
            'Protected 4-tab factory workbook calculating A, P, Q, OEE, and non-overlapping loss minutes cleanly.',
          professionalGuideAr:
            'تطبيق TPM: ابدأ بتنظيف وتفتيش الآلة مع المشغل (Autonomous Maintenance)، ثم فعّل جدول صيانة وقائية مبني على ساعات التشغيل وMTBF.',
          professionalGuideEn:
            'TPM Rollout Guide: deploy daily 5-minute operator inspection checklists (5S/CIL) alongside MTBF-scheduled PM intervals.',
        },
        caseStudy: {
          companyAr: 'مصنع تعبئة المياه والعصائر (مادبا)',
          companyEn: 'Madaba Beverage Bottling Plant',
          challengeAr:
            'OEE الخط الرئيسي عالق عند 58% مع توقفات صغرى متكررة في آلة وضع الملصقات.',
          challengeEn:
            'Main PET bottling line stalled at 58% OEE due to frequent micro-stops on the high-speed labeler.',
          solutionAr:
            'تشخيص الخسائر الست عبر لوحة OEE وتطبيق الصيانة الذاتية للبكرات وخطة تبديل سريع SMED.',
          solutionEn:
            'Diagnosed loss minutes in OEE dashboard, trained operators on autonomous sensor cleaning, and standardized SMED label-roll changeovers.',
          impactMetricAr: 'قفز OEE من 58% إلى 81% خلال 5 أشهر دون زيادة ساعات الوردية.',
          impactMetricEn: 'Boosted line OEE from 58% to 81% within 5 months with zero overtime.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: OEE والصيانة الذاتية',
            stageEn: 'Stage 1: TPM & OEE Measurement',
            booksAr: 'Introduction to TPM — سييتشي ناكاجيما (Seiichi Nakajima)',
            booksEn: 'Introduction to TPM — Seiichi Nakajima',
            coursesAr: 'تحليل OEE وتطبيق الركائز الثماني لنظام TPM',
            coursesEn: 'OEE Analytics & Autonomous Maintenance Execution',
            certificationAr: 'محترف الصيانة والاعتمادية المعتمد (CMRP)',
            certificationEn: 'SMRP Certified Maintenance & Reliability Professional (CMRP)',
          },
          {
            stageAr: 'المرحلة 2: الصيانة التنبؤية وتحليل الأعطال',
            stageEn: 'Stage 2: Predictive Maintenance & RCM',
            booksAr: 'Reliability-Centered Maintenance — جون موبراي',
            booksEn: 'Reliability-Centered Maintenance (RCM II) — John Moubray',
            coursesAr: 'الصيانة المتمحورة حول الاعتمادية RCM وMTBF/MTTR',
            coursesEn: 'RCM, Vibration/Thermography PdM & CMMS Optimization',
            certificationAr: 'مهندس اعتمادية معتمد (CRE — ASQ)',
            certificationEn: 'ASQ Certified Reliability Engineer (CRE)',
          },
        ],
        quiz: [
          {
            id: 'tpm-q1',
            questionAr: 'إذا كان التوافر 90%، والأداء 80%، والجودة 95%، فما قيمة OEE؟',
            questionEn: 'If Availability = 90%, Performance = 80%, and Quality = 95%, what is OEE?',
            optionsAr: ['88.3%', '68.4%', '72.0%', '85.0%'],
            optionsEn: ['88.3%', '68.4%', '72.0%', '85.0%'],
            correctIndex: 1,
            explanationAr: 'OEE = 0.90 × 0.80 × 0.95 = 0.684 = 68.4%.',
            explanationEn: 'OEE = 0.90 × 0.80 × 0.95 = 68.4%.',
          },
          {
            id: 'tpm-q2',
            questionAr: 'ما المعيار القياسي العالمي لـ OEE في التصنيع المتقطع؟',
            questionEn: 'What percentage defines World-Class OEE in discrete manufacturing?',
            optionsAr: ['50%', '65%', '≥ 85%', '120%'],
            optionsEn: ['50%', '65%', '≥ 85%', '120%'],
            correctIndex: 2,
            explanationAr: 'المعيار العالمي هو 85% فأعلى (≈ 90% توافر × 95% أداء × 99.9% جودة).',
            explanationEn: 'World-Class OEE is ≥ 85% (~90% A × 95% P × 99.9% Q).',
          },
          {
            id: 'tpm-q3',
            questionAr: 'لأي ركيزة من ركائز OEE تنتمي "التوقفات المصغرة" (Micro-stops) وتشغيل الخط بأبطأ من سرعته التصميمية؟',
            questionEn: 'Which OEE pillar captures micro-stops and reduced cycle speed?',
            optionsAr: ['التوافر', 'الأداء (Performance)', 'الجودة', 'تكلفة الشحن'],
            optionsEn: ['Availability', 'Performance', 'Quality', 'Logistics'],
            correctIndex: 1,
            explanationAr: 'التوقفات القصيرة دون تسجيل عطل كامل وتباطؤ السرعة تنقص عمود الأداء.',
            explanationEn: 'Minor idling/jamming stops and speed losses directly degrade the Performance pillar.',
          },
          {
            id: 'tpm-q4',
            questionAr: 'ما المبدأ الأساسي في "الصيانة الذاتية" (Autonomous Maintenance) ضمن TPM؟',
            questionEn: 'What is the core idea behind Autonomous Maintenance in TPM?',
            optionsAr: ['الاستغناء عن مهندسي الصيانة', 'إشراك مشغل الآلة في التنظيف اليومي والتزييت والتفتيش البسيط لاكتشاف الأعطال مبكراً', 'ترك الآلة حتى تنكسر', 'إلغاء جدول الصيانة'],
            optionsEn: ['Firing maintenance teams', 'Empowering machine operators to handle daily cleaning, lubrication & early inspection', 'Run-to-failure', 'Stopping inspections'],
            correctIndex: 1,
            explanationAr: 'المشغل أقرب شخص للآلة ويستطيع رصد الاهتزاز أو الحرارة أو التسرب قبل وقوع العطل الجسيم.',
            explanationEn: 'Operators catch loose bolts, leaks, and abnormal noise earliest through daily CIL routines.',
          },
          {
            id: 'tpm-q5',
            questionAr: 'كيف يرتبط مؤشر MTBF بالصيانة الوقائية؟',
            questionEn: 'How does MTBF guide Preventive Maintenance planning?',
            optionsAr: ['يقيس متوسط الزمن بين الأعطال لتقدير الاعتمادية وضبط فترات الفحص قبل تكرار الفشل', 'يقيس راتب الفني', 'يحسب الضرائب', 'يحدد سعر البيع'],
            optionsEn: ['Measures Mean Time Between Failures to size reliability and time PM intervals', 'Calculates technician wages', 'Sets VAT rates', 'Determines selling price'],
            correctIndex: 0,
            explanationAr: 'رفع MTBF وخفض MTTR (متوسط زمن الإصلاح) هما النتيجتان المباشرتان لفعالية نظام TPM.',
            explanationEn: 'Increasing MTBF and minimizing MTTR are the twin reliability goals of structured TPM.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 7: Quality Control & Industrial Statistics (File 7 CSV)
   * ========================================================================= */
  {
    slug: 'quality-control',
    pillarId: 'industrial-engineering',
    code: '2.3',
    titleAr: 'ضبط الجودة والإحصاء الصناعي',
    titleEn: 'Quality Control & Industrial Statistics',
    goalAr: 'مراقبة استقرار العمليات عبر خرائط التحكم الإحصائي (SPC) ومنهجية Six Sigma وعينات القبول ISO 2859.',
    goalEn: 'Achieve process stability and defect reduction via SPC charts, Six Sigma DMAIC, and ISO 2859 sampling plans.',
    csvSourceName: '7.csv',
    subSpecialties: [
      {
        slug: 'spc-charts',
        branchSlug: 'quality-control',
        pillarId: 'industrial-engineering',
        code: '2.3.1',
        titleAr: 'الخرائط الإحصائية والقدرة العملية (SPC & Cpk)',
        titleEn: 'SPC Control Charts & Capability (Cp/Cpk)',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'تطبيق خرائط المتوسط والمدى (X-bar, R-chart) ومؤشرات القدرة العملية (Cp, Cpk) للتمييز بين التباين العشوائي والأسباب الخاصة.',
          whatIsEn:
            'Using X-bar & R statistical control charts alongside Cp/Cpk capability indices to separate random noise from assignable special-cause drift.',
          whyImportantAr:
            'يمنع إنتاج آلاف القطع المعيبة عبر إنذار مبكر بانحراف العملية قبل خروج القطع خارج حدود المواصفات.',
          whyImportantEn:
            'Detects machine drift early inside the process before parts breach customer specification limits.',
        },
        concepts: [
          {
            id: 'ucl-lcl',
            termAr: 'حدود التحكم مقابل حدود المواصفات (UCL/LCL vs USL/LSL)',
            termEn: 'Control Limits vs. Specification Limits',
            shortDescAr: 'حدود التحكم يحددها صوت العملية (±3σ)؛ حدود المواصفات يحددها العميل/التصميم.',
            shortDescEn: 'Control Limits reflect actual ±3σ process voice; Spec Limits reflect customer engineering tolerances.',
            glossaryDetailAr:
              'قد تكون العملية مستقرة إحصائياً لكنها غير قادرة على تلبية حدود العميل، أو قادرة لكنها غير مضبوطة.',
            glossaryDetailEn:
              'Never plot Spec Limits on an X-bar/R chart; evaluate stability first, then measure capability via Cpk.',
          },
          {
            id: 'cpk',
            termAr: 'مؤشر القدرة العملية الفعلي (Cpk)',
            termEn: 'Process Capability Index (Cpk)',
            shortDescAr: 'يقيس كلاً من تشتت العملية وتمركزها نحو منتصف المواصفات؛ الهدف الصناعي ≥ 1.33.',
            shortDescEn: 'Measures both spread and centering relative to USL/LSL; industrial benchmark ≥ 1.33.',
            glossaryDetailAr:
              'Cpk = min((USL - μ)/(3σ), (μ - LSL)/(3σ)). قيمة < 1.0 تعني وجود معيب حتمي.',
            glossaryDetailEn:
              'When the process mean shifts off target, Cpk drops strictly below Cp, catching centering bias.',
            formulaOrStandard: 'Cpk = min((USL - μ)/3σ, (μ - LSL)/3σ)',
          },
        ],
        tools: {
          softwareList: ['Minitab', 'JMP', 'MuhkamWare SPC'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/spc',
          interactiveCalculatorLabelAr: 'افتح حاسبة SPC وخرائط X̄-R والقدرة Cpk',
          interactiveCalculatorLabelEn: 'Launch Live SPC Control Charts & Cpk Studio',
          excelTemplateId: 'spc-control-charts',
          excelTitleAr: 'قالب خرائط التحكم X-bar / R والقدرة Cpk (.xlsx محمي)',
          excelTitleEn: 'Automated X-bar / R & Cpk Control Chart Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب CL وUCL وLCL باستخدام ثوابت A2 وD3 وD4 ومؤشر Cpk تلقائياً في خلايا محمية.',
          excelFormulaGuideEn:
            'Protected workbook computing X-double-bar, R-bar, A2/D3/D4 limits, and Cp/Cpk automatically.',
          professionalGuideAr:
            'تفسير أنماط الخرائط (Western Electric Rules): نقطة واحدة خارج ±3σ أو 7-8 نقاط متتالية في نفس الجانب من المتوسط تستوجب إيقاف الخط وفحص السبب الخاص.',
          professionalGuideEn:
            'Chart Interpretation Guide: act immediately on points beyond ±3σ, 8 consecutive points on one side of CL, or 6 trending points.',
        },
        caseStudy: {
          companyAr: 'مصنع تشغيل المعادن الدقيقة CNC (سحاب)',
          companyEn: 'Sahab Precision CNC Machining Shop',
          challengeAr:
            'نسبة رفض 4.8% على أقطار الصمامات المعدنية بعد التعديل اليدوي العشوائي من المشغلين.',
          challengeEn:
            '4.8% bore rejection rate driven by operators over-adjusting CNC offsets after single readings.',
          solutionAr:
            'تطبيق خريطة X̄-R لعينات كل ساعة ومنع التعديل ما دامت القراءات داخل حدود التحكم (±3σ).',
          solutionEn:
            'Enforced hourly X-bar/R charting and banned manual offset tweaking inside control limits (eliminating Deming tampering).',
          impactMetricAr: 'انخفاض المرفوضات من 4.8% إلى 0.35% وارتفاع Cpk من 0.91 إلى 1.48.',
          impactMetricEn: 'Slashed scrap from 4.8% to 0.35% as Cpk climbed from 0.91 to 1.48.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات الإحصاء وخرائط التحكم',
            stageEn: 'Stage 1: SPC & Process Capability',
            booksAr: 'Introduction to Statistical Quality Control — مونتغمري (Montgomery)',
            booksEn: 'Introduction to Statistical Quality Control — Douglas C. Montgomery',
            coursesAr: 'الرقابة الإحصائية للعمليات SPC وتحليل القياس MSA',
            coursesEn: 'SPC Charting, Gage R&R (MSA) & Capability Analysis',
            certificationAr: 'أخصائي جودة صناعية (ASQ CQT / CQE)',
            certificationEn: 'ASQ Certified Quality Technician / Engineer (CQT / CQE)',
          },
          {
            stageAr: 'المرحلة 2: النمذجة عبر Minitab وJMP',
            stageEn: 'Stage 2: Advanced Industrial Stats',
            booksAr: 'Understanding Statistical Process Control — دونالد ويلر',
            booksEn: 'Understanding Statistical Process Control — Donald J. Wheeler',
            coursesAr: 'تحليل Minitab المتقدم وخرائط الأفراد والقيم النادرة',
            coursesEn: 'Minitab SPC Automation & Attribute Charts (p/c/u)',
            certificationAr: 'ASQ Certified Quality Engineer (CQE)',
            certificationEn: 'ASQ Certified Quality Engineer (CQE)',
          },
        ],
        quiz: [
          {
            id: 'spc-q1',
            questionAr: 'ما الفرق الجوهري بين حدود التحكم (UCL/LCL) وحدود المواصفات (USL/LSL)؟',
            questionEn: 'What distinguishes Control Limits (UCL/LCL) from Specification Limits (USL/LSL)?',
            optionsAr: ['لا فرق بينهما', 'حدود التحكم تحسب من أداء العملية (±3σ)، بينما حدود المواصفات يحددها العميل/التصميم', 'حدود التحكم تُشترى من السوق', 'حدود المواصفات دائماً أضيق'],
            optionsEn: ['No difference', 'Control limits derive from process ±3σ voice; Spec limits reflect customer design tolerances', 'Control limits are customer specs', 'Specs never use tolerance'],
            correctIndex: 1,
            explanationAr: 'العملية قد تكون منضبطة إحصائياً (داخل UCL/LCL) ومع ذلك غير قادرة إذا كانت أوسع من مواصفة العميل.',
            explanationEn: 'Control limits express natural process variation; tolerances express design fitness for use.',
          },
          {
            id: 'spc-q2',
            questionAr: 'ما القيمة القياسية المقبولة صناعياً لمؤشر القدرة العملية Cpk كحد أدنى؟',
            questionEn: 'What is the widely accepted minimum industrial benchmark for capable processes (Cpk)?',
            optionsAr: ['0.50', '0.85', '1.33', '0.10'],
            optionsEn: ['0.50', '0.85', '1.33', '0.10'],
            correctIndex: 2,
            explanationAr: 'Cpk ≥ 1.33 يضمن أن حدود المواصفات تبعد ما لا يقل عن 4σ من المتوسط على الجانب الأقرب.',
            explanationEn: 'Cpk ≥ 1.33 provides at least a 4-sigma safety margin on the tighter side.',
          },
          {
            id: 'spc-q3',
            questionAr: 'إذا كان Cp = 1.60 ولكن Cpk = 0.70، ماذا يعني ذلك؟',
            questionEn: 'If Cp = 1.60 but Cpk = 0.70, what is wrong with the process?',
            optionsAr: ['العملية قادرة نظرياً (تشتتها ضيق) لكنها منزاحة عن المركز (Off-Center) قرب أحد الحدود', 'التشتت ضخم جداً', 'البيانات مثالية', 'لا توجد مواصفات'],
            optionsEn: ['Spread is tight and capable, but the mean is severely off-center near one spec limit', 'Spread is huge', 'Process is perfect', 'Specs missing'],
            correctIndex: 0,
            explanationAr: 'الفارق الكبير بين Cp و Cpk يعني أن إعادة ضبط تمركز الآلة (Centering) ستحل المشكلة فوراً.',
            explanationEn: 'A high Cp paired with low Cpk signals an off-center process mean fixable via centering adjustment.',
          },
          {
            id: 'spc-q4',
            questionAr: 'أيهما نفحصه أولاً في زوج خرائط (X̄ - R): خريطة المتوسط X̄ أم خريطة المدى R؟',
            questionEn: 'When interpreting paired X-bar and R charts, which should be checked first?',
            optionsAr: ['خريطة المدى R لأن اتساع التشتت يفسد حدود خريطة المتوسط', 'خريطة X̄ أولاً', 'الترتيب لا يهم', 'حذفهما معاً'],
            optionsEn: ['R-chart first, because R-bar sets the control limits for the X-bar chart', 'X-bar first', 'Order irrelevant', 'Skip R-chart'],
            correctIndex: 0,
            explanationAr: 'إذا كانت خريطة المدى R غير مستقرة، فإن قيمة R̄ تصبح غير صالحة لحساب حدود X̄.',
            explanationEn: 'Unstable within-subgroup dispersion (R-chart) invalidates X-bar limit widths.',
          },
          {
            id: 'spc-q5',
            questionAr: 'حسب قواعد Western Electric، ماذا تشير 8 نقاط متتالية كلها فوق خط الوسط (CL) رغم بقائها داخل UCL؟',
            questionEn: 'Under Western Electric rules, what do 8 consecutive points strictly above CL inside UCL signal?',
            optionsAr: ['استقرار مثالي', 'انزياح منهجي (Shift / Special Cause) يستدعي التحقيق', 'نفاذ الورق', 'تحسن تلقائي'],
            optionsEn: ['Normal randomness', 'Special-cause mean shift requiring investigation', 'No issue', 'Gauge perfection'],
            correctIndex: 1,
            explanationAr: 'احتمال حدوث 8 نقاط متتالية عشوائياً في جهة واحدة أقل من 0.4%، مما يثبت وجود سبب خاص.',
            explanationEn: 'Eight consecutive points on one side has <0.4% random odds, flagging a systematic mean shift.',
          },
        ],
      },
      {
        slug: 'six-sigma',
        branchSlug: 'quality-control',
        pillarId: 'industrial-engineering',
        code: '2.3.2',
        titleAr: 'ستة سيجما (Six Sigma & DMAIC)',
        titleEn: 'Six Sigma & DMAIC Methodology',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'منهجية علمية قائمة على البيانات لتقليص العيوب والتباين إلى أقل من 3.4 عيب لكل مليون فرصة (DPMO) عبر دورات DMAIC.',
          whatIsEn:
            'Data-driven quality excellence reducing process variation toward 3.4 Defects Per Million Opportunities (DPMO) via DMAIC.',
          whyImportantAr:
            'تعالج جذور العيوب المزمنة التي تفشل الحلول السريعة في إيقافها وتوفر ملايين الساعات الضائعة في إعادة العمل (Rework).',
          whyImportantEn:
            'Eliminates chronic Cost of Poor Quality (COPQ) through disciplined root-cause validation rather than guesswork.',
        },
        concepts: [
          {
            id: 'dmaic',
            termAr: 'مراحل DMAIC الخمس',
            termEn: 'Define, Measure, Analyze, Improve, Control',
            shortDescAr: 'تحديد، قياس، تحليل الأسباب الجذرية، تحسين، ثم ضبط الاستدامة.',
            shortDescEn: 'Structured five-phase problem-solving loop from Charter definition through statistical Control locks.',
            glossaryDetailAr:
              'لا ينتقل الفريق إلى التحسين (Improve) إلا بعد إثبات علاقة X بـ Y إحصائياً في مرحلة التحليل (Analyze).',
            glossaryDetailEn:
              'Gates each project phase with measurable validation before engineering solutions are rolled out.',
          },
          {
            id: 'rca-tools',
            termAr: 'أدوات السبب الجذري (5 Whys & Fishbone)',
            termEn: 'Fishbone (Ishikawa) & 5 Whys',
            shortDescAr: 'عصف ذهني منظم للأسباب (6Ms) والغوص 5 طبقات للوصول للسبب الحقيقي.',
            shortDescEn: 'Structured 6M cause-effect mapping combined with iterative 5-Whys drilling.',
            glossaryDetailAr:
              'يفصل بين الأعراض الظاهرة (مثل توقف المستشعر) والسبب التنظيمي الجذري (غياب معيار تنظيف دوري).',
            glossaryDetailEn:
              'Prevents treating surface symptoms instead of systemic root drivers.',
          },
        ],
        tools: {
          softwareList: ['Minitab', 'SigmaXL', 'JMP'],
          excelTemplateId: 'fmea-pareto-quality',
          excelTitleAr: 'قالب مشروع Six Sigma، تحليل باريتو، وFMEA (.xlsx محمي)',
          excelTitleEn: 'Six Sigma Charter, Pareto & FMEA Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب رقم أولوية الخطر RPN = S×O×D وتراكم باريتو 80/20 ومعدل DPMO ومستوى سيجما داخل خلايا محمية.',
          excelFormulaGuideEn:
            'Protected workbook locking RPN (=Severity*Occurrence*Detection), cumulative Pareto 80/20 %, and DPMO sigma conversion.',
          professionalGuideAr:
            'دليل 5 Whys وعظم السمكة: تحقّق من كل "لماذا" بدليل ميداني وبيانات مجمعة قبل كتابة خطة التحسين.',
          professionalGuideEn:
            'Root-Cause Playbook: verify each Fishbone branch empirically with data before investing in Improve pilots.',
        },
        caseStudy: {
          companyAr: 'شركة الكرتون المموج والتغليف الصناعي (عمان)',
          companyEn: 'Amman Corrugated Carton & Packaging Plant',
          challengeAr:
            'فك التصاق حواف الصناديق لدى العملاء بنسبة 2.9% بتكلفة إعادة تصنيع وتغريم 62,000 دينار سنوياً.',
          challengeEn:
            'Box seam delamination defects hit 2.9%, costing 62k/yr in rework and customer chargebacks.',
          solutionAr:
            'تطبيق مشروع DMAIC حزام أخضر: مخطط باريتو وعظم السمكة وDOE أظهر أن درجة حرارة الغراء وضغط بكرة الدرفلة يفسران 84% من العيب.',
          solutionEn:
            'Executed Green Belt DMAIC project using Pareto, Fishbone, and DOE showing glue viscosity temperature & nip pressure drove 84% of delamination.',
          impactMetricAr: 'انخفاض العيوب من 2.9% إلى 0.14% وتوفير 54,000 دينار سنوياً.',
          impactMetricEn: 'Cut seam defects from 2.9% to 0.14%, saving 54k annually.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: الحزام الأصفر والأخضر (Yellow / Green Belt)',
            stageEn: 'Stage 1: Lean Six Sigma Green Belt',
            booksAr: 'The Lean Six Sigma Pocket Toolbook — مايكل جورج',
            booksEn: 'The Lean Six Sigma Pocket Toolbook — Michael L. George',
            coursesAr: 'منهجية DMAIC وتحليل باريتو وFMEA وقدرة العملية',
            coursesEn: 'DMAIC Foundations, Hypothesis Testing & Minitab',
            certificationAr: 'شهادة الحزام الأخضر المعتمدة (ASQ CSSGB / IASSC)',
            certificationEn: 'ASQ Certified Six Sigma Green Belt (CSSGB)',
          },
          {
            stageAr: 'المرحلة 2: الحزام الأسود وتصميم التجارب (DOE)',
            stageEn: 'Stage 2: Black Belt Mastery',
            booksAr: 'Implementing Six Sigma — فورست بريفوغلي',
            booksEn: 'Implementing Six Sigma — Forrest W. Breyfogle',
            coursesAr: 'تصميم التجارب DOE والانحدار المتعدد',
            coursesEn: 'Design of Experiments (DOE) & Multi-Vari Analysis',
            certificationAr: 'شهادة الحزام الأسود (ASQ CSSBB)',
            certificationEn: 'ASQ Certified Six Sigma Black Belt (CSSBB)',
          },
        ],
        quiz: [
          {
            id: 'ss-q1',
            questionAr: 'ما معدل العيوب المقبول عند مستوى جودة Six Sigma (6σ مع انزياح 1.5σ)؟',
            questionEn: 'What defect rate corresponds to Six Sigma (6σ with 1.5σ shift) performance?',
            optionsAr: ['340 عيب لكل مليون', '3.4 عيب لكل مليون فرصة (DPMO)', '34 عيباً في المائة', '0.5 لكل عشرة'],
            optionsEn: ['340 per million', '3.4 Defects Per Million Opportunities (DPMO)', '34 per hundred', '500 DPMO'],
            correctIndex: 1,
            explanationAr: 'مستوى Six Sigma يوازي كفاءة 99.99966% أي 3.4 عيب فقط لكل مليون فرصة.',
            explanationEn: 'Six Sigma translates to 99.99966% defect-free yield, or 3.4 DPMO.',
          },
          {
            id: 'ss-q2',
            questionAr: 'في أي مرحلة من DMAIC يتم اختبار نظام القياس (Gage R&R) لجمع بيانات موثوقة؟',
            questionEn: 'Which DMAIC phase validates measurement system accuracy (Gage R&R) and baseline KPIs?',
            optionsAr: ['التعريف (Define)', 'القياس (Measure)', 'التحسين (Improve)', 'الضبط (Control)'],
            optionsEn: ['Define', 'Measure', 'Improve', 'Control'],
            correctIndex: 1,
            explanationAr: 'في مرحلة Measure نتأكد أولاً أن أداة القياس دقيقة ومكررة قبل الوثوق بأي رقم.',
            explanationEn: 'Measure audits MSA / Gage R&R first so analysis relies on trustworthy data.',
          },
          {
            id: 'ss-q3',
            questionAr: 'على ماذا ينص مبدأ باريتو (80/20) في تحليل عيوب الجودة؟',
            questionEn: 'What does the Pareto 80/20 Principle highlight in quality defects?',
            optionsAr: ['80% من العيوب تأتي من 80% من الأسباب', 'قرابة 80% من حجم الخسائر أو العيوب سببها نحو 20% فقط من الأسباب الحيوية (Vital Few)', 'تجاهل أكبر عيب', 'حساب المتوسط فقط'],
            optionsEn: ['80% from 80%', 'Roughly 80% of defect volume/cost stems from ~20% vital few drivers', 'Ignore top defect', 'Equal splits'],
            correctIndex: 1,
            explanationAr: 'باريتو يركز جهود الفريق على القلة الحيوية ذات الأثر الأعلى بدلاً من تشتيت الجهد.',
            explanationEn: 'Pareto prioritizes the "Vital Few" drivers generating the bulk of quality pain.',
          },
          {
            id: 'ss-q4',
            questionAr: 'ماذا يمثل رقم RPN في تحليل أنماط الفشل وآثاره (FMEA)؟',
            questionEn: 'What formula defines Risk Priority Number (RPN) in FMEA?',
            optionsAr: ['الخطورة × التكرار × الاكتشاف (Severity × Occurrence × Detection)', 'الخطورة + التكرار', 'التكلفة ÷ الوقت', 'عدد العيوب × 100'],
            optionsEn: ['Severity × Occurrence × Detection', 'Severity + Occurrence', 'Cost ÷ Time', 'Defects × 100'],
            correctIndex: 0,
            explanationAr: 'كلما صعُب اكتشاف العيب قبل وصوله للعميل ارتفعت قيمة Detection وبالتالي ارتفع RPN.',
            explanationEn: 'Multiplying Severity, Occurrence, and Detection highlights severe, frequent, hard-to-catch failure modes.',
          },
          {
            id: 'ss-q5',
            questionAr: 'ما الغاية من المرحلة الأخيرة Control في DMAIC؟',
            questionEn: 'Why is the Control phase vital at the end of a Six Sigma project?',
            optionsAr: ['بدء مشروع جديد دون تثبيت القديم', 'تثبيت المكاسب عبر خطط الرقابة (Control Plans) وPoka-Yoke وخرائط SPC لمنع الانتكاس', 'إلغاء الوثائق', 'إقالة الفريق'],
            optionsEn: ['Skip documentation', 'Sustain gains permanently using Control Plans, SPC, and Poka-Yoke locks', 'Delete charts', 'Remove SOPs'],
            correctIndex: 1,
            explanationAr: 'بدون خطة Control واضحة وتحديث إجراءات العمل القياسية SOPs تعود العمليات لعاداتها القديمة.',
            explanationEn: 'Standard Work updates, Control Plans, and Poka-Yoke prevent process regression after handoff.',
          },
        ],
      },
      {
        slug: 'acceptance-sampling',
        branchSlug: 'quality-control',
        pillarId: 'industrial-engineering',
        code: '2.3.3',
        titleAr: 'عينات القبول (AQL / ISO 2859)',
        titleEn: 'Acceptance Sampling (AQL & ISO 2859)',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'فحص عينة إحصائية ممثلة من شحنة واردة أو صادرة لاتخاذ قرار موضوعي بقبول الدفعة (Lot) أو رفضها وفق معايير ISO 2859 / ANSI Z1.4.',
          whatIsEn:
            'Statistical lot-by-lot inspection plans using ISO 2859-1 / ANSI Z1.4 Acceptable Quality Limit (AQL) tables for accept/reject decisions.',
          whyImportantAr:
            'عندما يكون الفحص 100% مكلفاً أو متلفاً للمنتج (كالاختبار المخبري أو الشد)، توفر عينات AQL حماية إحصائية متوازنة للمشتري والمورد.',
          whyImportantEn:
            'Provides defensible buyer-producer risk protection when 100% inspection is destructive, too slow, or prohibitively costly.',
        },
        concepts: [
          {
            id: 'aql',
            termAr: 'حد الجودة المقبول (AQL)',
            termEn: 'Acceptable Quality Limit (AQL)',
            shortDescAr: 'أقصى نسبة معيب متوسطة مقبولة كعملية مرضية أثناء فحص العينات.',
            shortDescEn: 'Maximum tolerable defect percentage considered acceptable as a process average under sampling.',
            glossaryDetailAr:
              'يرتبط كل مستوى AQL (مثل 0.65% للحرجة، 1.5% للكبيرة، 4.0% للثانوية) وحجم الشحنة (N) بكود حرف يحدد حجم العينة (n) ورقم القبول (Ac) والرفض (Re).',
            glossaryDetailEn:
              'Lot size N and inspection level yield a sample size code letter determining sample n, Accept (Ac), and Reject (Re) limits.',
          },
          {
            id: 'oc-curve',
            termAr: 'منحنى الخصائص التشغيلية (OC Curve)',
            termEn: 'Operating Characteristic (OC) Curve',
            shortDescAr: 'يربط نسبة المعيب الحقيقية في الدفعة باحتمال قبولها؛ يوازن مخاطر المنتج (α) والمستهلك (β).',
            shortDescEn: 'Plots lot acceptance probability vs. true defect fraction, balancing Producer Risk α and Consumer Risk β.',
            glossaryDetailAr:
              'لا تضمن العينة خلو الشحنة 100% من العيوب، بل تقاس الحماية بمنحنى OC وقواعد التبديل (عادي، مشدد، مخفف).',
            glossaryDetailEn:
              'Quantifies exactly how likely a bad batch gets caught and enforces ISO 2859 switching rules (Normal/Tightened/Reduced).',
          },
        ],
        tools: {
          softwareList: ['Minitab Acceptance Sampling', 'SQCpack', 'ISO 2859 Tables'],
          excelTemplateId: 'spc-control-charts',
          excelTitleAr: 'حاسبة حجم العينة ومعايير فحص الجودة (.xlsx محمي)',
          excelTitleEn: 'Statistical Sample Size & QC Limits Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب حجم العينة الإحصائي =ROUNDUP((Z^2*p*(1-p))/E^2,0) وتعديل المجتمع المحدود تلقائياً داخل خلايا محمية.',
          excelFormulaGuideEn:
            'Computes finite-population sample size and confidence margins dynamically inside protected calculation cells.',
          professionalGuideAr:
            'تطبيق معيار ISO 2859: اسحب العينة عشوائياً من جميع صناديق الشحنة (لا من الطبقة العليا فقط)، والتزم بقواعد التشديد عند رفض دفعتين من خمس.',
          professionalGuideEn:
            'ISO 2859 Audit Rule: stratify random samples across top/middle/bottom cartons and enforce Tightened Inspection after 2 rejections in 5 lots.',
        },
        caseStudy: {
          companyAr: 'شركة مستلزمات تعبئة الزجاج والصناعات الغذائية (الرصيفة)',
          companyEn: 'Russeifa Glassware & Food Container Supplier',
          challengeAr:
            'نزاعات مستمرة مع مورد الأغطية حول قبول أو رفض شحنات الـ 50,000 قطعة.',
          challengeEn:
            'Frequent vendor disputes over accepting or rejecting 50,000-cap shipments inspected ad-hoc.',
          solutionAr:
            'تضمين خطة ISO 2859-1 (مستوى II، AQL=1.0% للعيوب الحرجة، عينة n=500، Ac=10 / Re=11) في عقد التوريد.',
          solutionEn:
            'Embedded standardized ISO 2859-1 Level II sampling (n = 500, AQL 1.0%) directly into supplier quality agreements.',
          impactMetricAr: 'انخفاض نزاعات التوريد 88% وتقليص زمن فحص الاستلام بنسبة 40%.',
          impactMetricEn: 'Eliminated 88% of vendor disputes and cut incoming QC dock hold time by 40%.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: معايير الفحص والـ AQL',
            stageEn: 'Stage 1: ISO 2859 & AQL Tables',
            booksAr: 'Acceptance Sampling in Quality Control — إدوارد شيلينغ',
            booksEn: 'Acceptance Sampling in Quality Control — Edward G. Schilling',
            coursesAr: 'خطط عينات القبول القياسية ISO 2859 / ANSI Z1.4',
            coursesEn: 'Mastering AQL Inspection & ISO 2859 Switching Rules',
            certificationAr: 'مفتش جودة معتمد (ASQ CQI)',
            certificationEn: 'ASQ Certified Quality Inspector (CQI)',
          },
          {
            stageAr: 'المرحلة 2: جودة الموردين ومنحنيات OC',
            stageEn: 'Stage 2: Supplier Quality Engineering',
            booksAr: 'Juran’s Quality Handbook — جوران',
            booksEn: "Juran's Quality Handbook",
            coursesAr: 'بناء برامج جودة الموردين SQE ومراجعة المخاطر α/β',
            coursesEn: 'Supplier Quality Engineering & Zero-Acceptance c=0 Plans',
            certificationAr: 'مهندس جودة معتمد (ASQ CQE / CSQP)',
            certificationEn: 'ASQ Certified Supplier Quality Professional (CSQP)',
          },
        ],
        quiz: [
          {
            id: 'aql-q1',
            questionAr: 'في خطة عينة قبول (n=200, Ac=5, Re=6)، ماذا نفعل إذا وجدنا 6 قطع معيبة في العينة؟',
            questionEn: 'Under sampling plan (n = 200, Ac = 5, Re = 6), what is the decision if 6 defects appear?',
            optionsAr: ['قبول الدفعة', 'رفض الدفعة بالكامل لأن العدد بلغ رقم الرفض Re=6', 'فحص قطعة واحدة فقط', 'قبول نصفها تلقائياً'],
            optionsEn: ['Accept lot', 'Reject the lot because defects ≥ Re (6)', 'Check 1 more piece', 'Ship anyway'],
            correctIndex: 1,
            explanationAr: 'القبول يتم حتى Ac (5 فأقل)، وعند بلوغ Re (6 فأكثر) تُرفض الدفعة.',
            explanationEn: 'Acceptance requires defects ≤ Ac (5); reaching Re (6) triggers immediate lot rejection.',
          },
          {
            id: 'aql-q2',
            questionAr: 'متى تُعد عينات القبول بديلاً إلزامياً للفحص الشامل 100%؟',
            questionEn: 'When is statistical acceptance sampling strictly preferable to 100% inspection?',
            optionsAr: ['عندما يكون الاختبار إتلافياً (Destructive) أو عند الكميات الكبيرة وتعب المفتش البشري', 'عند تصنيع قطعة واحدة فقط', 'عندما يكون الفحص مجانياً وسريعاً', 'أبداً'],
            optionsEn: ['When testing is destructive or 100% fatigue lowers inspection accuracy', 'Single custom prototypes', 'Zero-cost instant sensors', 'Never'],
            correctIndex: 0,
            explanationAr: 'الاختبار الإتلافي ككسر العبوة أو اختبار التفجير يستحيل تطبيقه على 100% من الإنتاج.',
            explanationEn: 'Destructive tests (burst/tensile/burn) leave no product to ship under 100% inspection.',
          },
          {
            id: 'aql-q3',
            questionAr: 'ماذا يمثل خطر المستهلك (Consumer Risk β) في منحنى OC؟',
            questionEn: 'What does Consumer Risk (β) represent on an OC Curve?',
            optionsAr: ['احتمال رفض دفعة جيدة', 'احتمال قبول دفعة رديئة تتجاوز جودة RQL المسموحة عن طريق الصدفة', 'سعر الضريبة', 'وزن العينة'],
            optionsEn: ['Rejecting a good lot', 'Probability of accidentally accepting a bad-quality lot', 'Sales tax', 'Carton weight'],
            correctIndex: 1,
            explanationAr: 'خطر المنتج α هو رفض دفعة جيدة، وخطر المستهلك β هو تسلل دفعة سيئة واجتيازها للعينة.',
            explanationEn: 'Producer risk α rejects good batches; consumer risk β accepts poor-quality batches.',
          },
          {
            id: 'aql-q4',
            questionAr: 'في معيار ISO 2859-1، متى ننتقل من الفحص العادي (Normal) إلى الفحص المشدد (Tightened)؟',
            questionEn: 'Under ISO 2859-1 switching rules, when do we move from Normal to Tightened inspection?',
            optionsAr: ['بعد رفض دفعتين من أصل 5 دفعات متتالية (أو أقل)', 'عند قبول 10 دفعات متتالية', 'في بداية كل سنة فقط', 'إذا كان المورد رخيصاً'],
            optionsEn: ['When 2 out of 5 consecutive lots are rejected', 'After 10 consecutive passes', 'January only', 'Low price'],
            correctIndex: 0,
            explanationAr: 'قاعدة ISO تفرض التشديد لحماية المستهلك فور تكرار رفض دفعتين خلال آخر 5 شحنات.',
            explanationEn: '2 rejections in ≤5 consecutive lots signals unstable supplier quality and triggers tightened limits.',
          },
          {
            id: 'aql-q5',
            questionAr: 'كيف يجب سحب قطع العينة من شحنة تضم 100 كرتونة؟',
            questionEn: 'How should the sample be physically drawn from a 100-carton shipment?',
            optionsAr: ['من أول كرتونة قرب الباب للسرعة', 'عشوائياً وطبقياً من مختلف الصناديق والطبقات لتمثيل الشحنة بصدق', 'بترك المورد يختارها', 'أخذ القطع اللامعة فقط'],
            optionsEn: ['First top carton only', 'Stratified random draw across varied cartons and pallets', 'Let supplier pick best box', 'Visual cherry-pick'],
            correctIndex: 1,
            explanationAr: 'السحب المتحيز من كرتونة واحدة يفقد النظرية الإحصائية معناها وقد يخفي عيوب دفعة كاملة.',
            explanationEn: 'Non-random convenience sampling invalidates AQL probability guarantees.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 8: Ergonomics & Occupational Safety (File 8 CSV)
   * ========================================================================= */
  {
    slug: 'ergonomics-safety',
    pillarId: 'industrial-engineering',
    code: '2.4',
    titleAr: 'هندسة العوامل البشرية والسلامة',
    titleEn: 'Ergonomics, Time Study & Safety',
    goalAr: 'تحديد الأزمنة القياسية العادلة، تصميم محطات عمل مريحة، والوقاية المنهجية من المخاطر المهنية.',
    goalEn: 'Establish fair standard cycle times, ergonomic workstations, and OSHA-aligned hazard mitigation.',
    csvSourceName: '8.csv',
    subSpecialties: [
      {
        slug: 'time-motion-study',
        branchSlug: 'ergonomics-safety',
        pillarId: 'industrial-engineering',
        code: '2.4.1',
        titleAr: 'دراسة الحركة والزمن (Time & Motion Study)',
        titleEn: 'Time & Motion Study (Standard Time)',
        rolloutPhase: 1,
        intro: {
          whatIsAr:
            'القياس الهندسي لدورات العمل الفعلية وتعديلها بمعامل سرعة الأداء (Rating Factor) والسماحات البشرية (PFD) لاستخراج الزمن القياسي العادل.',
          whatIsEn:
            'Systematic stopwatch measurement adjusted by operator pace rating and Personal/Fatigue/Delay (PFD) allowances to establish Standard Time.',
          whyImportantAr:
            'الزمن القياسي هو حجر الأساس لتسعير تكلفة العمالة، موازنة خطوط التجميع، وتحديد الطاقة الإنتاجية الحقيقية للوردية.',
          whyImportantEn:
            'Standard Time underpins accurate labor costing, Takt-time line balancing, shift quotas, and fair incentive plans.',
        },
        concepts: [
          {
            id: 'normal-std-time',
            termAr: 'الزمن الطبيعي والزمن القياسي (NT & ST)',
            termEn: 'Observed, Normal & Standard Time',
            shortDescAr: 'الطبيعي = المرصود × معامل التقييم؛ القياسي = الطبيعي × (1 + نسبة السماحات PFD).',
            shortDescEn: 'Normal Time = Mean Observed × (Rating% / 100); Standard Time = NT × (1 + PFD%).',
            glossaryDetailAr:
              'صيغة السماحات الجمعية Additive الشائعة: ST = NT × (1 + A_pfd)، بينما تستخدم ILO أحياناً NT / (1 - A) في حالات السماح كنسبة من وقت الدوام.',
            glossaryDetailEn:
              'Additive formula ST = NT × (1 + A) matches Niebel/Freivalds; ILO work-day share uses NT / (1 - A).',
            formulaOrStandard: 'NT = TO · (RF/100) | ST = NT · (1 + PFD)',
          },
          {
            id: 'sample-n-prime',
            termAr: 'حجم العينة المطلوب إحصائياً (N′ عند ثقة 95% ±5%)',
            termEn: 'Maytag Statistical Sample Adequacy (N′)',
            shortDescAr: 'N′ = ((40 · √(n·Σx² − (Σx)²)) / Σx)² لضمان دقة التوقيت.',
            shortDescEn: 'Validates if stopwatch observations N cover natural cycle variance within ±5% at 95% confidence.',
            glossaryDetailAr:
              'إذا كان N′ أكبر من الدورات المرصودة حالياً (n)، تطالب الأداة بأخذ مشاهدات إضافية.',
            glossaryDetailEn:
              'Alerts engineers when N′ > N observed so additional cycles are recorded.',
            formulaOrStandard: "N' = [ 40·√(n·Σx² - (Σx)²) / Σx ]²",
          },
          {
            id: 'therbligs',
            termAr: 'مبادئ اقتصاد الحركة (Motion Economy)',
            termEn: 'Principles of Motion Economy & Ergonomics',
            shortDescAr: 'تقليص مدى الوصول، استخدام اليدين بتوازن متماثل، وتخفيف الانحناء والإجهاد العضلي.',
            shortDescEn: 'Designing symmetrical hand arcs, gravity chutes, and neutral posture zones to cut wasted motion.',
            glossaryDetailAr:
              'تطبيق قواعد جيلبريث يرفع إنتاجية المحطة ويقلل إصابات الإجهاد المتكرر قبل حتى قياس الساعة!',
            glossaryDetailEn:
              'Streamlining grasp/reach ergonomics boosts output before timing begins.',
          },
        ],
        tools: {
          softwareList: ['Time Study Mobile Apps', 'MOST Work Measurement', 'MuhkamWare Time Lab'],
          interactiveCalculatorPath: '/departments/industrial-engineering/calculators/time-study',
          interactiveCalculatorLabelAr: 'افتح حاسبة دراسة الزمن والزمن القياسي الآن',
          interactiveCalculatorLabelEn: 'Launch Live Time Study & Standard Time Calculator',
          excelTemplateId: 'work-study-standard-time',
          excelTitleAr: 'ورقة دراسة زمن متعددة الدورات والزمن القياسي (.xlsx محمي)',
          excelTitleEn: 'Multi-Cycle Time Study & Standard Time Sheet (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب المتوسط =AVERAGE() والزمن الطبيعي والقياسي والساعات/وحدة وإنتاجية الوردية مع قفل جميع معادلات التقييم وحماية الورقة.',
          excelFormulaGuideEn:
            'Protected workbook locking Observed Mean, Normal Time, Standard Time, Units/Hour, and Shift Target formulas while unlocking cycle cells.',
          professionalGuideAr:
            'تصميم محطات العمل المريحة: ضع القطع المتكررة داخل منطقة الوصول الطبيعي (40 سم)، ولا تضبط سرعة العامل بالضغط؛ بل قيّم أداءه بموضوعية واضف سماحات PFD عادلة.',
          professionalGuideEn:
            'Workstation Playbook: position bins within primary ergonomic reach arc, audit outlier cycles (>±35%), and standardize PFD tables fairly.',
        },
        caseStudy: {
          companyAr: 'خط تجميع وتغليف الفلاتر والمحولات الصناعية (الزرقاء)',
          companyEn: 'Zarqa Industrial Filter Assembly Line',
          challengeAr:
            'خلاف حاد حول الأهداف اليومية للوردية لأن الإدارة افترضت 45 ثانية بناءً على مشغل متمرس بدون سماحات إجهاد.',
          challengeEn:
            'Shop-floor friction over daily quotas set from an unadjusted fastest-operator stopwatch run without PFD buffers.',
          solutionAr:
            'إجراء دراسة زمن من 8 دورات على محطة التجميع، تطبيق تقييم سرعة 105% وسماحات 15% PFD، وإعادة ترتيب حوامل القطع بمبادئ الحركة.',
          solutionEn:
            'Executed 8-cycle Time Study with 105% rating, 15% PFD allowance, and symmetrical twin-bin gravity feeders.',
          impactMetricAr: 'انخفاض الزمن القياسي 14% بعد تحسين الحركة واستقرار تحقيق أهداف الوردية فوق 98%.',
          impactMetricEn: 'Motion redesign cut Standard Time 14% while operator quota adherence stabilized above 98%.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: دراسة الزمن والتقييم والـ PFD',
            stageEn: 'Stage 1: Work Measurement Core',
            booksAr: "Freivalds & Niebel's Methods, Standards, and Work Design",
            booksEn: "Niebel's Methods, Standards, and Work Design — Freivalds",
            coursesAr: 'هندسة الطرق ودراسة الحركة والزمن وإعداد المعايير',
            coursesEn: 'Work Measurement, Pace Rating & Standard Time Setting',
            certificationAr: 'شهادة محترف هندسة العمل والمعايير (IISE Work Measurement)',
            certificationEn: 'IISE Work Measurement / MTM-1 Practitioner',
          },
          {
            stageAr: 'المرحلة 2: أنظمة الزمن المحددة مسبقاً (MOST / MTM)',
            stageEn: 'Stage 2: Predetermined Motion Time Systems',
            booksAr: 'Maynard’s Industrial Engineering Handbook',
            booksEn: "Maynard's Industrial Engineering Handbook — Zandin",
            coursesAr: 'نظام MOST وREBA/NIOSH لتصميم المحطات المريحة',
            coursesEn: 'BasicMOST Certification & Industrial Ergonomics (NIOSH/REBA)',
            certificationAr: 'معتمد نظام MOST / أخصائي إرجونوميكس (CPE)',
            certificationEn: 'Certified BasicMOST / Board Certified Professional Ergonomist',
          },
        ],
        quiz: [
          {
            id: 'ts-q1',
            questionAr: 'إذا كان متوسط الزمن المرصود 20 ثانية ومعامل تقييم الأداء (Rating Factor) 110%، فما الزمن الطبيعي (NT)؟',
            questionEn: 'If mean Observed Time = 20 sec and Pace Rating Factor = 110%, what is Normal Time?',
            optionsAr: ['18 ثانية', '20 ثانية', '22 ثانية', '25 ثانية'],
            optionsEn: ['18 sec', '20 sec', '22 sec', '25 sec'],
            correctIndex: 2,
            explanationAr: 'الزمن الطبيعي = 20 × (110 / 100) = 22 ثانية (لأن المشغل أسرع من الطبيعي 100%).',
            explanationEn: 'Normal Time = 20 × (110 / 100) = 22 seconds.',
          },
          {
            id: 'ts-q2',
            questionAr: 'إذا كان الزمن الطبيعي NT = 25 ثانية ومجموع السماحات PFD = 12% (جمعياً)، فما الزمن القياسي ST؟',
            questionEn: 'If Normal Time NT = 25 sec and Additive PFD Allowance = 12%, what is Standard Time?',
            optionsAr: ['25 ثانية', '28 ثانية', '22 ثانية', '37 ثانية'],
            optionsEn: ['25 sec', '28 sec', '22 sec', '37 sec'],
            correctIndex: 1,
            explanationAr: 'ST = 25 × (1 + 0.12) = 28 ثانية/وحدة.',
            explanationEn: 'ST = 25 × 1.12 = 28.0 seconds per unit.',
          },
          {
            id: 'ts-q3',
            questionAr: 'ماذا تعني الحروف الثلاثة في سماحات PFD؟',
            questionEn: 'What do the letters P, F, and D represent in PFD Allowances?',
            optionsAr: ['الربح، المالية، الطلب', 'الشخصية، الإجهاد، التأخيرات الحتمية (Personal, Fatigue, Delay)', 'السعر، الشحن، الخصم', 'الوزن، الطول، العمق'],
            optionsEn: ['Profit, Finance, Demand', 'Personal needs, Fatigue recovery, Unavoidable Delays', 'Price, Freight, Discount', 'Production, Flow, Design'],
            correctIndex: 1,
            explanationAr: 'تُضاف السماحات لتغطية حاجات العامل الشخصية، الإجهاد البدني/الذهني، والتأخيرات الخارجة عن إرادته.',
            explanationEn: 'PFD compensates for Personal breaks, Fatigue recovery, and Unavoidable Delays.',
          },
          {
            id: 'ts-q4',
            questionAr: 'إذا كان الزمن القياسي لوحدة هو 0.5 دقيقة، فكم تبلغ الطاقة القياسية بالساعة (Units/Hour)؟',
            questionEn: 'If Standard Time is 0.50 minutes/unit, what is the standard hourly output rate?',
            optionsAr: ['30 وحدة/ساعة', '60 وحدة/ساعة', '120 وحدة/ساعة', '240 وحدة/ساعة'],
            optionsEn: ['30 units/hr', '60 units/hr', '120 units/hr', '240 units/hr'],
            correctIndex: 2,
            explanationAr: 'الساعة = 60 دقيقة ÷ 0.5 دقيقة/وحدة = 120 وحدة/ساعة.',
            explanationEn: '60 min/hr ÷ 0.50 min/unit = 120 units/hour.',
          },
          {
            id: 'ts-q5',
            questionAr: 'ماذا يجب فعله قبل قياس الزمن بالساعة (Stopwatch) في دراسة الحركة والزمن؟',
            questionEn: 'What critical step comes BEFORE stopwatch timing in proper work measurement?',
            optionsAr: ['تحديد أسرع موظف سراً', 'توحيد طريقة العمل المثلى واقتصاد الحركة في المحطة (Methods Standardization)', 'حساب الراتب الإضافي', 'إغلاق التهوية'],
            optionsEn: ['Secretly time the fastest worker', 'Standardize the optimal ergonomic method first before setting time', 'Calculate overtime', 'Skip briefing'],
            correctIndex: 1,
            explanationAr: 'توقيت طريقة عمل مليئة بالحركات الزائدة والهدر يثبّت طريقة خاطئة رسمياً!',
            explanationEn: 'Timing an unstandardized, wasteful motion method locks inefficiency into the official standard.',
          },
        ],
      },
      {
        slug: 'occupational-safety',
        branchSlug: 'ergonomics-safety',
        pillarId: 'industrial-engineering',
        code: '2.4.2',
        titleAr: 'السلامة المهنية وتقييم المخاطر (HIRA / OSHA)',
        titleEn: 'Occupational Safety & HIRA Risk Control',
        rolloutPhase: 2,
        intro: {
          whatIsAr:
            'تحديد مصادر الأخطار وتقييم مخاطرها (HIRA) وتطبيق ضوابط التسلسل الهرمي للتحكم وإجراءات الطوارئ وفق معايير OSHA وISO 45001.',
          whatIsEn:
            'Hazard Identification and Risk Assessment (HIRA), Hierarchy of Controls, LOTO machine guarding, and OSHA/ISO 45001 compliance.',
          whyImportantAr:
            'تحمي أرواح العاملين، تمنع الحوادث الكارثية والتوقفات القسرية، وتخفض تكاليف التعويضات والتأمين الصناعي.',
          whyImportantEn:
            'Protects worker lives, prevents catastrophic plant shutdowns, and lowers workers-comp & regulatory liability.',
        },
        concepts: [
          {
            id: 'hira',
            termAr: 'تقييم المخاطر (HIRA & Risk Matrix)',
            termEn: 'HIRA & 5×5 Risk Matrix',
            shortDescAr: 'تصنيف الخطر = الاحتمالية × شدة الإصابة لاتخاذ ضوابط قبل وقوع الحادث.',
            shortDescEn: 'Scoring Hazard Likelihood × Severity to enforce controls before workplace incidents occur.',
            glossaryDetailAr:
              'الخطر (Hazard) هو المصدر المسبب للضرر، أما المخاطرة (Risk) فهي احتمال تحققه وشدة الضرر.',
            glossaryDetailEn:
              'Distinguishes Hazard (source of harm) from Risk (probability × consequence severity).',
          },
          {
            id: 'hierarchy-controls',
            termAr: 'التسلسل الهرمي للتحكم بالمخاطر (Hierarchy of Controls)',
            termEn: 'NIOSH Hierarchy of Controls',
            shortDescAr: '1. الإزالة 2. الاستبدال 3. الهندسي 4. الإداري 5. معدات الوقاية PPE (الأخير!).',
            shortDescEn: 'Elimination → Substitution → Engineering Controls → Administrative → PPE (last line of defense).',
            glossaryDetailAr:
              'الاعتماد على الخوذة والقفاز PPE وحده أضعف دفاع؛ الأولوية دائماً لحواجز الآلات والعزل الهندسي.',
            glossaryDetailEn:
              'Relying solely on PPE fails under human error; interlocks, ventilation, and chemical substitution rank strictly higher.',
          },
        ],
        tools: {
          softwareList: ['SafetyCulture (iAuditor)', 'EHS Insight', 'OSHA TRIR Calculators'],
          excelTemplateId: 'hse-risk-trir',
          excelTitleAr: 'مصفوفة تقييم المخاطر HSE وحاسبة معدل الحوادث TRIR (.xlsx محمي)',
          excelTitleEn: 'HIRA Risk Matrix & OSHA TRIR Tracker Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يحسب درجة المخاطرة قبل وبعد الضبط ومعدل الحوادث القابل للتسجيل TRIR = (الإصابات × 200,000) ÷ ساعات العمل داخل خلايا محمية.',
          excelFormulaGuideEn:
            'Protected workbook computing pre/post-control risk scores and OSHA TRIR = (Incidents × 200,000) / Total Hours Worked.',
          professionalGuideAr:
            'الطوارئ والإخلاء: حدد نقاط التجمع، اختبر إنذار الإخلاء مرتين سنوياً، وطبّق قفل الطاقة LOTO (Lockout/Tagout) على كل صيانة.',
          professionalGuideEn:
            'Plant Emergency Playbook: drill muster evacuations bi-annually, enforce strict Lockout/Tagout (LOTO), and audit near-misses monthly.',
        },
        caseStudy: {
          companyAr: 'مصنع الصاج والقص المعدني الثقيل (عمّان)',
          companyEn: 'Heavy Sheet-Metal Stamping & Press Plant',
          challengeAr:
            'معدل إصابات TRIR بلغ 4.6 مع تكرار حوادث قرب وقوع (Near Miss) في المكابس والرافعات.',
          challengeEn:
            'TRIR climbed to 4.6 alongside frequent press-line near-misses and forklift pedestrian crossings.',
          solutionAr:
            'تطبيق مصفوفة HIRA، تركيب ستائر ضوئية هندسية (Light Curtains) وممرات مشاة معزولة وإلزامية LOTO.',
          solutionEn:
            'Deployed HIRA assessments, installed optical press light curtains (Engineering Control), painted barrier walkways, and mandated LOTO.',
          impactMetricAr: 'هبوط TRIR من 4.6 إلى 0.7 خلال سنة واحدة وصفر إصابات مقعدة لمدة 410 أيام.',
          impactMetricEn: 'TRIR dropped from 4.6 to 0.7 in 12 months with 410 consecutive lost-time-free days.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: معايير OSHA وتقييم المخاطر',
            stageEn: 'Stage 1: OSHA & HIRA Core',
            booksAr: 'Occupational Safety and Health for Technologists & Engineers — ديفيد غويتش',
            booksEn: 'Occupational Safety & Health for Technologists — David L. Goetsch',
            coursesAr: 'OSHA 30-Hour General Industry ومصفوفة HIRA',
            coursesEn: 'OSHA 30-Hour General Industry & Hazard Identification',
            certificationAr: 'شهادة NEBOSH IGC العالمية للسلامة',
            certificationEn: 'NEBOSH International General Certificate (IGC)',
          },
          {
            stageAr: 'المرحلة 2: أنظمة ISO 45001 والاعتماد المهني',
            stageEn: 'Stage 2: ISO 45001 & CSP Leadership',
            booksAr: 'Safety and Health for Engineers — روجر بروير',
            booksEn: 'Safety and Health for Engineers — Roger L. Brauer',
            coursesAr: 'تدقيق ISO 45001 وتحليل أسباب الحوادث الجذرية',
            coursesEn: 'ISO 45001 Lead Auditor & Incident Root Cause Analysis',
            certificationAr: 'شهادة محترف السلامة المعتمد (BCSP CSP / ASP)',
            certificationEn: 'BCSP Certified Safety Professional (CSP)',
          },
        ],
        quiz: [
          {
            id: 'hse-q1',
            questionAr: 'في التسلسل الهرمي للتحكم بالمخاطر، أي إجراء يقع في المرتبة الأولى (الأكثر فعالية)؟',
            questionEn: 'In the NIOSH Hierarchy of Controls, which measure sits at the top (most effective)?',
            optionsAr: ['معدات الوقاية الشخصية PPE', 'الإزالة الكاملة للخطر (Elimination)', 'وضع لافتة تحذيرية', 'تدريب سريع'],
            optionsEn: ['PPE', 'Elimination (physically removing the hazard)', 'Warning sign', 'Quick briefing'],
            correctIndex: 1,
            explanationAr: 'إزالة الخطر نهائياً من مصدره أقوى بكثير من الاعتماد على سلوك البشر أو القفازات.',
            explanationEn: 'Eliminating a hazard removes exposure completely without relying on ongoing compliance.',
          },
          {
            id: 'hse-q2',
            questionAr: 'لماذا تُصنف معدات الوقاية الشخصية (PPE) كآخر خط دفاع؟',
            questionEn: 'Why does PPE rank as the least effective tier in the Hierarchy of Controls?',
            optionsAr: ['لأنها باهظة', 'لأن الخطر ما زال موجوداً في البيئة وتفشل الحماية فور نسيان ارتدائها أو تلفها', 'لأنها غير مريحة فقط', 'لأنها ممنوعة في OSHA'],
            optionsEn: ['High price', 'The hazard remains present; protection fails immediately if PPE is worn improperly or damaged', 'Colors fade', 'OSHA bans PPE'],
            correctIndex: 1,
            explanationAr: 'PPE لا تزيل الخطر، بل تضع حاجزاً رقيقاً بين جسم العامل والخطر المستمر.',
            explanationEn: 'PPE leaves the ambient hazard intact and depends 100% on proper human usage.',
          },
          {
            id: 'hse-q3',
            questionAr: 'ما الغاية من نظام LOTO (Lockout / Tagout) أثناء صيانة الآلات؟',
            questionEn: 'What does Lockout / Tagout (LOTO) guarantee during machinery maintenance?',
            optionsAr: ['تسهيل البيع', 'عزل مصادر الطاقة الكهربائية والهيدروليكية بقفل شخصي لمنع تشغيل الآلة خطأً أثناء وجود الفني', 'تنظيف المكاتب', 'قياس الإنتاجية'],
            optionsEn: ['Fast shipping', 'Physically locking & tagging out energy sources so machines cannot start during repair', 'Office cleaning', 'Counting units'],
            correctIndex: 1,
            explanationAr: 'بدون LOTO قد يقوم مشغل آخر بتشغيل المفتاح فيصيب فني الصيانة إصابة قاتلة.',
            explanationEn: 'LOTO prevents catastrophic accidental re-energization while technicians work inside danger zones.',
          },
          {
            id: 'hse-q4',
            questionAr: 'ما الرقم الثابت المستخدم في معادلة OSHA لحساب معدل الإصابات TRIR؟',
            questionEn: 'What standard hours multiplier is used in the OSHA TRIR formula?',
            optionsAr: ['1,000 ساعة', '10,000 ساعة', '200,000 ساعة (تمثل 100 موظف يعملون 2,000 ساعة سنوياً)', '1,000,000 فقط'],
            optionsEn: ['1,000', '10,000', '200,000 hours (100 full-time workers × 2,000 hrs/yr)', '1,000,000 only'],
            correctIndex: 2,
            explanationAr: 'TRIR = (عدد الحوادث المسجلة × 200,000) ÷ إجمالي ساعات العمل الفعلية.',
            explanationEn: 'OSHA TRIR normalizes incidents per 100 full-time equivalents (200,000 labor hours).',
          },
          {
            id: 'hse-q5',
            questionAr: 'لماذا يجب تشجيع الإبلاغ عن الحوادث الوشيكة (Near Misses) دون عقاب؟',
            questionEn: 'Why encourage non-punitive reporting of Near Misses?',
            optionsAr: ['لإضاعة الوقت', 'لأنها تكشف الثغرات الهندسية والتنظيمية مبكراً وتمنع وقوع الإصابة الجسيمة لاحقاً', 'لزيادة الأوراق', 'لمعاقبة المشرفين'],
            optionsEn: ['Kill time', 'They expose hidden system hazards early before serious injuries occur', 'Paperwork', 'Punish crews'],
            correctIndex: 1,
            explanationAr: 'وفق هرم هاينريش وبيرد، وراء كل حادث خطير عشرات الحوادث الوشيكة التي لو عولجت لمنعت الكارثة.',
            explanationEn: 'Fixing near-miss triggers eliminates unsafe conditions before severe injuries happen.',
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * Branch 9: Logistics & Supply Chain (File 9 CSV)
   * ========================================================================= */
  {
    slug: 'logistics-supply-chain',
    pillarId: 'industrial-engineering',
    code: '2.5',
    titleAr: 'اللوجستيات وسلسلة التوريد',
    titleEn: 'Logistics & Supply Chain Engineering',
    goalAr: 'تحسين شبكات النقل، تقليص تكلفة الشحن، ورفع كفاءة دوران المستودعات وفق تصنيف ABC.',
    goalEn: 'Optimize freight routing networks, supplier TCO/OTIF, and ABC warehouse slotting & inventory turnover.',
    csvSourceName: '9.csv',
    subSpecialties: [
      {
        slug: 'transport-management',
        branchSlug: 'logistics-supply-chain',
        pillarId: 'industrial-engineering',
        code: '2.5.1',
        titleAr: 'إدارة النقل وتحسين المسارات',
        titleEn: 'Transport & Route Optimization',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'تخطيط شبكات الشحن والتوزيع باستخدام نماذج النقل (Transportation LP)، تقليل الكيلومترات الفارغة، واختيار أفضل مزود خدمات لوجستية (3PL).',
          whatIsEn:
            'Minimizing freight distribution costs via Transportation LP routing, load consolidation, and quantitative 3PL carrier comparison.',
          whyImportantAr:
            'يمثل النقل غالباً 40-60% من إجمالي التكلفة اللوجستية؛ تحسين المسارات يحرر هوامش ربح ضخمة فوراً.',
          whyImportantEn:
            'Freight often accounts for 40–60% of logistics spend; route consolidation and mode mix directly unlock net profit.',
        },
        concepts: [
          {
            id: 'transport-lp',
            termAr: 'نموذج النقل الأمثل (Transportation Problem)',
            termEn: 'Transportation Optimization Model',
            shortDescAr: 'توزيع شحنات المصانع على المستودعات أو الموانئ بأقل تكلفة شحن إجمالية مع استيفاء الطلب.',
            shortDescEn: 'LP model allocating origin plant capacities to destination demands at minimum total freight cost.',
            glossaryDetailAr:
              'يوازن بين سعة كل مصنع وطلب كل مستودع ويتحقق من اتزان العرض والطلب الكلي.',
            glossaryDetailEn:
              'Balances origin supply limits and destination requirements across cost matrix c_ij.',
            formulaOrStandard: 'Min Z = Σ_i Σ_j c_ij · x_ij',
          },
          {
            id: 'ftl-ltl',
            termAr: 'توحيد الحمولات (FTL مقابل LTL)',
            termEn: 'Freight Consolidation (FTL vs LTL)',
            shortDescAr: 'دمج الشحنات الجزئية LTL في شاحنات كاملة FTL لخفض تكلفة الطن/الكيلومتر.',
            shortDescEn: 'Consolidating Less-Than-Truckload drops into Full-Truckload runs to slash cost per ton-km.',
            glossaryDetailAr:
              'يرتبط مباشرة بنسبة استغلال الحجم والوزن للشاحنة (Cube/Weight Utilization).',
            glossaryDetailEn:
              'Increases truck utilization factor and decreases per-unit transport emission and cost.',
          },
        ],
        tools: {
          softwareList: ['Routific', 'SAP TM', 'MuhkamWare Transportation Studio'],
          interactiveCalculatorPath: '/departments/industrial-engineering/operations-research/transportation',
          interactiveCalculatorLabelAr: 'افتح محرك نقل الموارد والمسارات التفاعلي',
          interactiveCalculatorLabelEn: 'Launch Live Transportation LP Engine',
          excelTemplateId: 'freight-route-comparison',
          excelTitleAr: 'حاسبة تكلفة الشحن ومقارنة وسائل النقل (.xlsx محمي)',
          excelTitleEn: 'Freight Mode & Carrier Cost Comparison Sheet (Protected .xlsx)',
          excelFormulaGuideAr:
            'تقارن الحاسبة التكلفة الإجمالية للطن والكيلومتر وتأثير المهلة الزمنية عبر الناقلين (بري/بحري/جوي) مع حماية خلايا المعادلات.',
          excelFormulaGuideEn:
            'Protected workbook locking landed cost/kg, transit-holding cost penalty, and 3PL carrier scoring.',
          professionalGuideAr:
            'اختيار مزود 3PL: قارن مزود الخدمة بناءً على الالتزام بالموعد OTIF ونسبة التلف وسرعة الجمارك لا على أرخص فاتورة شحن فقط.',
          professionalGuideEn:
            '3PL Selection Guide: evaluate carriers on OTIF %, damage claim rate, and landed TCO rather than headline freight tariff.',
        },
        caseStudy: {
          companyAr: 'شركة توزيع المشروبات والمواد الغذائية (التغطية الوطنية)',
          companyEn: 'National Beverage & FMCG Distribution Fleet',
          challengeAr:
            'رجوع 35% من الشاحنات فارغة (Empty Backhaul) وتداخل مسارات المندوبين بين المحافظات.',
          challengeEn:
            '35% empty backhaul mileage alongside overlapping provincial van territories.',
          solutionAr:
            'إعادة تقسيم المناطق وحل مصفوفة التوزيع بالنموذج الكمي وتوحيد الشحنات يومي الذروة.',
          solutionEn:
            'Re-zoned depot coverage via Transportation LP optimization and introduced scheduled FTL trunking + backhaul pickup.',
          impactMetricAr: 'خفض فاتورة الوقود والصيانة اللوجستية بنسبة 19% ورفع استغلال الحمولات إلى 89%.',
          impactMetricEn: 'Cut fleet fuel/maintenance spend 19% and raised truck cube utilization to 89%.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات النقل والتوزيع',
            stageEn: 'Stage 1: Transportation Logistics Core',
            booksAr: 'Transportation: A Global Supply Chain Perspective — كويل ونوفاك',
            booksEn: 'Transportation: A Global Supply Chain Perspective — Coyle',
            coursesAr: 'إدارة الأساطيل ونماذج النقل اللوجستية',
            coursesEn: 'Freight Operations, Fleet Routing & Incoterms',
            certificationAr: 'شهادة CLTD (محترف اللوجستيات والنقل والتوزيع — ASCM)',
            certificationEn: 'ASCM CLTD (Certified in Logistics, Transportation & Distribution)',
          },
          {
            stageAr: 'المرحلة 2: شبكات التوريد العالمية وتحسين المسارات',
            stageEn: 'Stage 2: Network Design & VRP',
            booksAr: 'Supply Chain Management — سونيل شوبرا (Chopra)',
            booksEn: 'Supply Chain Management: Strategy, Planning & Operation — Chopra',
            coursesAr: 'تصميم شبكات التوزيع ومسائل VRP',
            coursesEn: 'Supply Chain Network Design & Vehicle Routing (VRP)',
            certificationAr: 'ASCM CSCP / CILT',
            certificationEn: 'ASCM CSCP / CILT Chartered Member',
          },
        ],
        quiz: [
          {
            id: 'tr-q1',
            questionAr: 'ما الغاية الأساسية من "توحيد الشحنات" (Load Consolidation) من LTL إلى FTL؟',
            questionEn: 'Why consolidate multiple LTL shipments into Full Truckload (FTL) runs?',
            optionsAr: ['زيادة عدد السائقين', 'تقليص تكلفة الشحن للوحدة وتقليل تلف المناولة المتكررة في المحطات الوسطية', 'تأخير التسليم', 'حرق وقود أكثر'],
            optionsEn: ['Hire more drivers', 'Lower per-unit freight cost & cut cross-dock handling damage', 'Delay transit', 'Burn more fuel'],
            correctIndex: 1,
            explanationAr: 'الشحن الكامل FTL يوزع تكلفة الرحلة على أقصى حمولة ويصل مباشرة دون تفريغ متكرر.',
            explanationEn: 'FTL spreads trip overhead across maximum load while skipping intermediate terminals.',
          },
          {
            id: 'tr-q2',
            questionAr: 'في شروط التجارة الدولية (Incoterms)، أي مصطلح يعني استلام المشتري للبضاعة من باب مصنع البائع وتحمله كامل تكاليف ومخاطر الشحن؟',
            questionEn: 'Under Incoterms, which term places all transport cost & risk on the buyer from the seller’s factory door?',
            optionsAr: ['DDP', 'CIF', 'EXW (Ex Works)', 'DAP'],
            optionsEn: ['DDP', 'CIF', 'EXW (Ex Works)', 'DAP'],
            correctIndex: 2,
            explanationAr: 'EXW يحمل المشتري كامل مسؤولية النقل والتخليص والتأمين من لحظة التحميل في مصنع البائع.',
            explanationEn: 'Under EXW, seller makes goods available at premises while buyer bears full transit cost/risk.',
          },
          {
            id: 'tr-q3',
            questionAr: 'ما المقصود بمشكلة "الرحلة الفارغة" (Empty Backhaul)؟',
            questionEn: 'What is an Empty Backhaul in freight management?',
            optionsAr: ['شاحنة ممتلئة 100%', 'عودة الشاحنة من نقطة التفريغ فارغة دون حمولة عكسية تعوّض تكلفة العودة', 'تحميل زائد عن الحد', 'شحن بحري'],
            optionsEn: ['100% loaded truck', 'Return leg running empty with zero revenue payload', 'Overweight axle', 'Air cargo'],
            correctIndex: 1,
            explanationAr: 'إيجاد حمولات رجوع (Backhaul) يخفض تكلفة الشحن الصافية للرحلة الدائرية بنسبة كبيرة.',
            explanationEn: 'Securing return payloads transforms deadhead miles into revenue-producing backhauls.',
          },
          {
            id: 'tr-q4',
            questionAr: 'ماذا يقيس مؤشر OTIF في تقييم شركات الشحن اللوجستية؟',
            questionEn: 'What does OTIF measure when auditing 3PL carrier performance?',
            optionsAr: ['سرعة الإنترنت', 'التسليم في الوقت المحدد وبالكمية الكاملة السليمة (On-Time In-Full)', 'تكلفة الوقود فقط', 'لون الشاحنة'],
            optionsEn: ['Internet speed', 'On-Time In-Full perfect delivery compliance', 'Fuel tariff only', 'Fleet paint'],
            correctIndex: 1,
            explanationAr: 'OTIF = (الشحنات التي وصلت في الموعد دون نقص أو تلف ÷ إجمالي الشحنات) × 100%.',
            explanationEn: 'OTIF requires shipments to arrive both on schedule and 100% intact/complete.',
          },
          {
            id: 'tr-q5',
            questionAr: 'في تقييم تكلفة وسيلة الشحن (جوي مقابل بحري)، لماذا لا نقارن فاتورة الشحن وحدها؟',
            questionEn: 'When comparing Air vs. Ocean freight, why compare Total Landed Cost instead of freight rate alone?',
            optionsAr: ['لأن الشحن الأبطأ (البحري) يزيد مخزون الطريق (Pipeline Inventory) ومخزون الأمان المطلوب', 'لأن البحر أسرع', 'لأن الطائرة أرخص من السفينة دائماً', 'لا فرق بينهما'],
            optionsEn: ['Slower ocean transit requires higher pipeline inventory and Safety Stock holding capital', 'Ocean is faster', 'Air is always cheaper', 'Identical transit'],
            correctIndex: 0,
            explanationAr: 'الشحن البحري الرخيص قد يفرض حجز بضاعة 40 يوماً في البحر، مما يرفع تكلفة رأس المال ومخزون الأمان.',
            explanationEn: 'Longer lead times inflate in-transit working capital and Safety Stock requirements.',
          },
        ],
      },
      {
        slug: 'warehouse-management',
        branchSlug: 'logistics-supply-chain',
        pillarId: 'industrial-engineering',
        code: '2.5.2',
        titleAr: 'إدارة المستودعات وتصنيف ABC ودوران المخزون',
        titleEn: 'Warehouse Management, ABC & Inventory Turnover',
        rolloutPhase: 3,
        intro: {
          whatIsAr:
            'تصميم تخطيط المستودع (Layout & Slotting)، تطبيق تصنيف ABC للأصناف حسب قيمتها/حركتها، ورفع معدل دوران المخزون عبر أنظمة WMS.',
          whatIsEn:
            'Warehouse layout & slotting design, Pareto ABC classification, and Inventory Turnover maximization via Warehouse Management Systems (WMS).',
          whyImportantAr:
            'يمثل وقت المشي والبحث (Travel Time) نحو 50% من عمل موظف المستودع؛ الترتيب الهندسي يضاعف سرعة تجهيز الطلبات.',
          whyImportantEn:
            'Order-picking travel consumes ~50% of warehouse labor; ABC slotting near dock gates multiplies throughput.',
        },
        concepts: [
          {
            id: 'abc-slotting',
            termAr: 'تحليل وتصنيف ABC للأصناف',
            termEn: 'ABC Inventory Classification & Slotting',
            shortDescAr: 'فئة A (~20% من الأصناف تمثل ~80% من القيمة/السحب) توضع قرب مداخل الشحن.',
            shortDescEn: 'Class A (~20% SKUs = ~80% annual value/picks) slotted in Golden-Zone racks closest to shipping docks.',
            glossaryDetailAr:
              'تقليل مسافة المشي المتكرر لأصناف الفئة A يخفض تكلفة العمالة ويحمي دقة الجرد الدوري (Cycle Counting).',
            glossaryDetailEn:
              'Prioritizing Class A SKUs lowers pick travel distance and focuses frequent cycle counts.',
            formulaOrStandard: 'A: 0–80% Value | B: 80–95% | C: 95–100%',
          },
          {
            id: 'inv-turnover',
            termAr: 'معدل دوران المخزون وأيام الاحتفاظ (DOH)',
            termEn: 'Inventory Turnover & Days on Hand (DOH)',
            shortDescAr: 'معدل الدوران = تكلفة البضاعة المباعة (COGS) ÷ متوسط المخزون؛ والأيام = 365 ÷ الدوران.',
            shortDescEn: 'Turnover = Annual COGS / Average Inventory Value; Days Inventory Outstanding = 365 / Turnover.',
            glossaryDetailAr:
              'دوران أعلى يعني سرعة تحويل المخزون إلى مبيعات ونقد، وتجنب التقادم وانتهاء الصلاحية.',
            glossaryDetailEn:
              'Higher turnover reflects lean working capital velocity and lower obsolescence risk.',
            formulaOrStandard: 'Turnover = COGS / Avg Inv | DOH = 365 / Turnover',
          },
        ],
        tools: {
          softwareList: ['Manhattan WMS', 'SAP EWM', 'Odoo WMS', 'MuhkamWare Supply Chain'],
          interactiveCalculatorPath: '/departments/industrial-engineering/supply-chain-logistics',
          interactiveCalculatorLabelAr: 'افتح وحدة المستودعات وسلاسل الإمداد',
          interactiveCalculatorLabelEn: 'Launch Supply Chain & ABC Warehouse Studio',
          excelTemplateId: 'inventory-abc-xyz-rop',
          excelTitleAr: 'نموذج تصنيف ABC/XYZ وتحليل دوران المخزون (.xlsx محمي)',
          excelTitleEn: 'ABC/XYZ Slotting & Inventory Turnover Workbook (Protected .xlsx)',
          excelFormulaGuideAr:
            'يرتب الأصناف تنازلياً حسب القيمة السنوية ويحسب النسبة التراكمية وتصنيف A/B/C تلقائياً ومعدل الدوران داخل خلايا محمية.',
          excelFormulaGuideEn:
            'Protected workbook automatically calculating annual usage value, cumulative share %, ABC class assignment, and DOH.',
          professionalGuideAr:
            'ممارسات المستودع: ضع الأصناف الثقيلة في الرفوف السفلية وA سريعة الحركة على ارتفاع الخصر (Golden Zone) واستخدم FIFO/FEFO للصلاحية.',
          professionalGuideEn:
            'WMS Best Practice: slot Class A fast-movers at waist-height Golden Zones near pack benches, and enforce FIFO/FEFO batch control.',
        },
        caseStudy: {
          companyAr: 'المستودع المركزي لتوزيع الأدوات الصحية وقطع الغيار (سحاب)',
          companyEn: 'Central Sanitary & Spare Parts Distribution Hub',
          challengeAr:
            'زمن تجهيز الطلب الواحد 42 دقيقة مع دوران مخزون بطيء (2.4 مرة/سنة) وتكدس ممرات الانتقاء.',
          challengeEn:
            'Average order-pick cycle took 42 minutes with sluggish 2.4× annual inventory turnover.',
          solutionAr:
            'تصنيف ABC لـ 1,800 صنف، نقل فئة A لأقرب ممرين لمنصة التحميل، واعتماد الجرد الدوري الأسبوعي للفئة A.',
          solutionEn:
            'Ran ABC analysis across 1,800 SKUs, re-slotted Class A items into the closest 2 dock aisles, and applied weekly A-class cycle counts.',
          impactMetricAr: 'انخفض زمن تجهيز الطلب إلى 19 دقيقة (-55%) وارتفع دوران المخزون إلى 4.1 مرة/سنة.',
          impactMetricEn: 'Cut pick cycle time from 42 to 19 min (-55%) while lifting turnover from 2.4× to 4.1×.',
        },
        learningPath: [
          {
            stageAr: 'المرحلة 1: أساسيات المستودعات وتصنيف ABC',
            stageEn: 'Stage 1: Warehousing & ABC Control',
            booksAr: 'World-Class Warehousing and Material Handling — إدوارد فرازيلي',
            booksEn: 'World-Class Warehousing and Material Handling — Edward Frazelle',
            coursesAr: 'تصميم المستودعات وإدارة المخزون ABC وCycle Counting',
            coursesEn: 'Warehouse Slotting, Cycle Counting & WMS Workflows',
            certificationAr: 'شهادة إدارة المستودعات المعتمدة (CLTD / WERC)',
            certificationEn: 'ASCM CLTD / WERC Warehousing Benchmark',
          },
          {
            stageAr: 'المرحلة 2: أتمتة WMS والمناولة المتقدمة',
            stageEn: 'Stage 2: Automated WMS & Fulfillment',
            booksAr: 'Warehouse & Distribution Science — جون بارثولدي',
            booksEn: 'Warehouse & Distribution Science — John J. Bartholdi',
            coursesAr: 'أنظمة الباركود/RFID وSAP EWM ومؤشرات KPI للمستودع',
            coursesEn: 'RF/RFID Fulfillment, Cross-Docking & SAP EWM',
            certificationAr: 'محترف سلاسل الإمداد (ASCM CSCP)',
            certificationEn: 'ASCM CSCP',
          },
        ],
        quiz: [
          {
            id: 'wh-q1',
            questionAr: 'في تحليل ABC للمخزون، أين يجب تخزين أصناف الفئة A داخل المستودع؟',
            questionEn: 'Where should Class A items be slotted inside a distribution warehouse?',
            optionsAr: ['في أبعد رف أعلى المستودع', 'في أقرب منطقة لمنصات الاستلام والشحن وعلى ارتفاع مريح (Golden Zone)', 'خارج المستودع', 'عشوائياً حسب الفراغ'],
            optionsEn: ['Farthest top rack', 'Closest Golden Zone racks near shipping/packing docks', 'Outside gate', 'Random empty slot'],
            correctIndex: 1,
            explanationAr: 'بما أن الفئة A تشكل نحو 80% من سحوبات العمل، فتقريبها يوفر الجزء الأكبر من مسافات المشي.',
            explanationEn: 'Because Class A drives ~80% of picks, placing it nearest the pack zone saves most labor travel.',
          },
          {
            id: 'wh-q2',
            questionAr: 'إذا كانت تكلفة البضاعة المباعة السنوية COGS = 600,000 ومتوسط قيمة المخزون = 150,000، فما معدل دوران المخزون؟',
            questionEn: 'If annual COGS = 600,000 and Average Inventory = 150,000, what is Inventory Turnover?',
            optionsAr: ['0.25 مرة', '2.5 مرة', '4 مرات سنوياً', '6 مرات'],
            optionsEn: ['0.25×', '2.5×', '4.0× per year', '6.0×'],
            correctIndex: 2,
            explanationAr: 'معدل الدوران = 600,000 ÷ 150,000 = 4.0 مرات سنوياً (أي يبقى المخزون ~91 يوماً في المتوسط).',
            explanationEn: 'Turnover = 600,000 / 150,000 = 4.0× per year (~91 Days on Hand).',
          },
          {
            id: 'wh-q3',
            questionAr: 'ما الفائدة من "الجرد الدوري المستمر" (Cycle Counting) مقارنة بإغلاق المستودع للجرد السنوي الشامل؟',
            questionEn: 'Why prefer Cycle Counting over an annual full warehouse shutdown inventory count?',
            optionsAr: ['يكشف أخطاء الرصيد باستمرار طوال السنة دون تعطيل الشحن والمبيعات ويركز على فئة A', 'يزيد التوقفات', 'يلغي الباركود', 'أغلى تكلفة'],
            optionsEn: ['Catches record inaccuracies year-round without halting shipments, prioritizing Class A SKUs', 'Stops shipping', 'Removes barcodes', 'Never counts Class A'],
            correctIndex: 0,
            explanationAr: 'Cycle Counting يحافظ على دقة الجرد فوق 99% باستمرار دون إيقاف تشغيل المصنع.',
            explanationEn: 'Cycle counting keeps ERP record accuracy >99% continuously with zero plant downtime.',
          },
          {
            id: 'wh-q4',
            questionAr: 'ما الفارق بين نظام الصرف FIFO و FEFO؟',
            questionEn: 'What separates FIFO from FEFO warehouse picking rules?',
            optionsAr: ['FIFO يصرف الأقدم دخولاً أولاً، بينما FEFO يصرف الأقرب انتهاء صلاحية أولاً (للأغذية والأدوية)', 'لا يوجد فرق', 'FEFO للأثاث الحديدي فقط', 'FIFO يعني الرفض'],
            optionsEn: ['FIFO issues earliest received first; FEFO issues earliest expiry date first (food/pharma)', 'Identical', 'FEFO for steel beams', 'FIFO means scrap'],
            correctIndex: 0,
            explanationAr: 'في الأغذية والأدوية قد تصل شحنة جديدة بتاريخ صلاحية أقصر من القديمة، لذا يلزم FEFO لمنع التلف.',
            explanationEn: 'In perishables/pharma, newer receipts can have shorter shelf-life dates, making FEFO vital.',
          },
          {
            id: 'wh-q5',
            questionAr: 'أي نشاط يستنزف النسبة الأكبر من ساعات عمل موظفي تجهيز الطلبات في المستودع التقليدي؟',
            questionEn: 'Which activity consumes the single largest share of manual warehouse order-picking labor time?',
            optionsAr: ['الطباعة', 'المشي والتنقل بين الممرات (Travel Time ~50%)', 'القهوة', 'قفل الأبواب'],
            optionsEn: ['Printing labels', 'Walking/traveling between aisles (~50% of pick labor)', 'Coffee breaks', 'Locking gates'],
            correctIndex: 1,
            explanationAr: 'لهذا السبب يركز المهندس الصناعي على ABC Slotting وتقليل الممرات وتجميع الأوامر (Batch Picking).',
            explanationEn: 'Because ~50% of labor is travel, IE slotting and wave/batch picking yield huge productivity gains.',
          },
        ],
      },
    ],
  },
];

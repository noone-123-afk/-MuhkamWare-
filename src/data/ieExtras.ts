export interface IEExcelTemplateSpec {
  id: string;
  axisId: string;
  subFieldCode: string;
  fileName: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  sheetsAr: string[];
  sheetsEn: string[];
  formulasSummary: string;
  presetType:
    | 'lp-solver'
    | 'transportation'
    | 'assignment'
    | 'sensitivity'
    | 'shortest-path'
    | 'monte-carlo'
    | 'queueing'
    | 'scenario'
    | 'decision-tree'
    | 'payoff'
    | 'mps'
    | 'mrp'
    | 'forecast'
    | 'gantt'
    | 'oee'
    | 'vsm'
    | 'audit-5s'
    | 'kanban'
    | 'a3-kaizen'
    | 'takt'
    | 'from-to'
    | 'rel-layout'
    | 'factor-rating'
    | 'time-study'
    | 'work-sampling'
    | 'line-balance'
    | 'kpi-dashboard'
    | 'eoq'
    | 'abc'
    | 'stock-card'
    | 'safety-rop'
    | 'supplier-eval'
    | 'tco'
    | 'spc-charts'
    | 'pareto'
    | 'fishbone-check'
    | 'cpk'
    | 'fmea'
    | 'sampling'
    | 'pm-schedule'
    | 'mtbf-mttr'
    | 'lcc'
    | 'reba-rula'
    | 'niosh'
    | 'risk-matrix'
    | 'trir'
    | 'npv-irr'
    | 'breakeven'
    | 'depreciation'
    | 'wbs-evm'
    | 'raci'
    | 'rtm'
    | 'weighted-matrix'
    | 'regression-ts'
    | 'clinic-queue'
    | 'oee-six-losses'
    | 'abc-xyz-rop'
    | 'sustainable-lca';
  interactivePath?: string;
}

export interface IEVideoLesson {
  id: string;
  axisId: string;
  subFieldCodes: string[];
  titleAr: string;
  titleEn: string;
  provider: string;
  duration: string;
  levelAr: string;
  levelEn: string;
  summaryAr: string;
  summaryEn: string;
  keyTakeawaysAr: string[];
  keyTakeawaysEn: string[];
  youtubeId?: string;
  externalUrl: string;
}

export type DiscussionRole = 'student' | 'engineer';

export interface IEDiscussionMessage {
  id: string;
  roomId: string; // axisId OR subFieldCode like '1.1', '2.1', or 'axis:operations-research'
  authorName: string;
  role: DiscussionRole;
  createdAt: string;
  bodyAr: string;
  bodyEn: string;
  helpfulCount: number;
}

export interface IEQuizQuestion {
  id: string;
  axisId: string;
  subFieldCode: string;
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr: string;
  explanationEn: string;
}

export const IE_EXCEL_TEMPLATES: IEExcelTemplateSpec[] = [
  // Axis 01: Operations Research
  {
    id: 'lp-solver',
    axisId: 'operations-research',
    subFieldCode: '1.1',
    fileName: 'MuhkamWare_1_1_LP_Solver.xlsx',
    titleAr: 'نموذج Solver للبرمجة الخطية (خلطة المنتجات)',
    titleEn: 'Linear Programming Solver Model (Product Mix)',
    descriptionAr: 'نموذج جاهز لـ Excel Solver لتعظيم الربح في ظل قيود ساعات الآلات والعمالة والمواد الخام.',
    descriptionEn: 'Ready-to-solve Excel LP formulation maximizing profit under machine, labor, and material limits.',
    sheetsAr: ['ابدأ هنا', 'المدخلات', 'النموذج', 'الفحص'],
    sheetsEn: ['Start_Here', 'Inputs', 'Model', 'Checks'],
    formulasSummary: '=SUMPRODUCT(Units, Profit) | Constraints <= Available',
    presetType: 'lp-solver',
    interactivePath: '/departments/industrial-engineering/operations-research/product-mix',
  },
  {
    id: 'transportation-matrix',
    axisId: 'operations-research',
    subFieldCode: '1.1',
    fileName: 'MuhkamWare_1_1_Transportation.xlsx',
    titleAr: 'نموذج النقل وتوزيع المستودعات',
    titleEn: 'Transportation & Distribution Matrix Model',
    descriptionAr: 'توزيع الشحنات بين المصانع والمستودعات بأقل تكلفة نقل إجمالية مع موازنة العرض والطلب.',
    descriptionEn: 'Minimum-cost shipment allocation between plants and warehouses with supply-demand balance checks.',
    sheetsAr: ['ابدأ هنا', 'المدخلات', 'مصفوفة النقل', 'الفحص'],
    sheetsEn: ['Start_Here', 'Inputs', 'Transport_Matrix', 'Checks'],
    formulasSummary: '=SUMPRODUCT(ShipQty, UnitCost) | RowSum<=Supply | ColSum=Demand',
    presetType: 'transportation',
    interactivePath: '/departments/industrial-engineering/operations-research/transportation',
  },
  {
    id: 'assignment-model',
    axisId: 'operations-research',
    subFieldCode: '1.1',
    fileName: 'MuhkamWare_1_1_Assignment.xlsx',
    titleAr: 'نموذج التخصيص الثنائي (عمال / آلات / مهام)',
    titleEn: 'Binary Assignment Matrix (Workers / Machines / Tasks)',
    descriptionAr: 'تعيين كل عامل أو آلة لمهمة واحدة بأقل زمن أو تكلفة باستخدام قيود ثنائية (0/1).',
    descriptionEn: 'One-to-one worker-to-task binary assignment minimizing total cost or cycle time.',
    sheetsAr: ['ابدأ هنا', 'مصفوفة التكلفة', 'مصفوفة التخصيص', 'الفحص'],
    sheetsEn: ['Start_Here', 'Cost_Matrix', 'Assignment_Model', 'Checks'],
    formulasSummary: '=SUMPRODUCT(Assign, Cost) | RowSum=1 | ColSum=1',
    presetType: 'assignment',
  },
  {
    id: 'sensitivity-report',
    axisId: 'operations-research',
    subFieldCode: '1.1',
    fileName: 'MuhkamWare_1_1_Sensitivity_Report.xlsx',
    titleAr: 'نموذج تقرير الحساسية وأسعار الظل',
    titleEn: 'Sensitivity Analysis & Shadow Price Model',
    descriptionAr: 'تقييم أثر توسعة الموارد الحرجة وتغير هوامش الربح على الحل الأمثل.',
    descriptionEn: 'Evaluates bottleneck shadow prices, slack resources, and allowable RHS increases.',
    sheetsAr: ['ابدأ هنا', 'المعطيات', 'تقرير الحساسية', 'الفحص'],
    sheetsEn: ['Start_Here', 'Parameters', 'Sensitivity_Model', 'Checks'],
    formulasSummary: 'Slack = Available - Used | ShadowPrice_Impact = Delta * ShadowPrice',
    presetType: 'sensitivity',
  },
  {
    id: 'shortest-path',
    axisId: 'operations-research',
    subFieldCode: '1.1',
    fileName: 'MuhkamWare_1_1_Shortest_Path.xlsx',
    titleAr: 'نموذج المسار الأقصر في الشبكات',
    titleEn: 'Network Shortest Path Model',
    descriptionAr: 'حساب أقصر مسار لوجستي أو زمني بين عقد الشبكة باستخدام توازن التدفق.',
    descriptionEn: 'Finds the minimum-distance route across network arcs using node flow conservation.',
    sheetsAr: ['ابدأ هنا', 'الأقواس والعقد', 'توازن التدفق', 'الفحص'],
    sheetsEn: ['Start_Here', 'Network_Arcs', 'Flow_Balance', 'Checks'],
    formulasSummary: '=SUMPRODUCT(Flow, Distance) | Outflow - Inflow = NetSupply',
    presetType: 'shortest-path',
  },
  {
    id: 'monte-carlo-sim',
    axisId: 'operations-research',
    subFieldCode: '1.2',
    fileName: 'MuhkamWare_1_2_Monte_Carlo.xlsx',
    titleAr: 'محاكاة مونت كارلو (تقييم المخاطر والربح)',
    titleEn: 'Monte Carlo Simulation (Profit & Risk)',
    descriptionAr: 'توليد سيناريوهات عشوائية لتوزيع مثلثي/طبيعي وحساب المتوسط والانحراف واحتمال الخسارة.',
    descriptionEn: 'Stochastic simulation using normal/triangular sampling with mean, std dev, and VaR checks.',
    sheetsAr: ['ابدأ هنا', 'المعاملات', 'التجارب', 'الفحص'],
    sheetsEn: ['Start_Here', 'Assumptions', 'Trials', 'Checks'],
    formulasSummary: '=NORM.INV(RAND(), Mean, SD) | =PERCENTILE.INC(Profit, 0.05)',
    presetType: 'monte-carlo',
    interactivePath: '/departments/industrial-engineering/operations-research/monte-carlo',
  },
  {
    id: 'simple-queue-sim',
    axisId: 'operations-research',
    subFieldCode: '1.2',
    fileName: 'MuhkamWare_1_2_Queue_Simulation.xlsx',
    titleAr: 'محاكاة طابور بسيط وحاسبة صفوف الانتظار',
    titleEn: 'Single & Multi-Server Queue Simulation Model',
    descriptionAr: 'تتبع أوقات الوصول والخدمة والانتظار لـ 25 عميلاً ومقارنتها بمؤشرات M/M/1.',
    descriptionEn: 'Tracks arrival, service start/end, and waiting time across customers vs M/M/1 benchmarks.',
    sheetsAr: ['ابدأ هنا', 'المدخلات', 'محاكاة الطابور', 'الفحص'],
    sheetsEn: ['Start_Here', 'Inputs', 'Queue_Sim', 'Checks'],
    formulasSummary: 'Wait = MAX(0, PrevEnd - Arrival) | Util = Lambda / (c * Mu)',
    presetType: 'queueing',
    interactivePath: '/departments/industrial-engineering/operations-research/queueing',
  },
  {
    id: 'clinic-queue-scheduling',
    axisId: 'operations-research',
    subFieldCode: '1.2',
    fileName: 'Clinic_Queue_Scheduling_Model.xlsx',
    titleAr: 'نموذج العيادات والمؤسسات الخدمية: طوابير M/M/s وجدولة المواعيد',
    titleEn: 'Healthcare & Service Ops: M/M/s Queueing & Appointment Scheduling Model',
    descriptionAr:
      'نموذج احترافي من 4 أوراق مترابطة لحساب ρ وP0 وPw (Erlang-C) وLq وWq بالاستناد إلى سعة العيادات، مع جدول جدولة المواعيد (No-Show / Walk-In / Overbooking) وسجل الأداء اليومي.',
    descriptionEn:
      '4-tab linked workbook computing M/M/s Erlang-C queueing KPIs (ρ, P0, Pw, Lq, Wq, Ws), sensitivity scenarios, No-Show/Walk-In appointment capacity scheduling, and Daily KPI logs.',
    sheetsAr: [
      'Inputs_Parameters',
      'Queueing_MMs_Engine',
      'Appointment_Schedule',
      'Daily_KPI_Log',
    ],
    sheetsEn: [
      'Inputs_Parameters',
      'Queueing_MMs_Engine',
      'Appointment_Schedule',
      'Daily_KPI_Log',
    ],
    formulasSummary: 'ρ = λ/(s·μ) | Wq = (Lq/λ)·60 | Wait = IF(Status="Attended", MAX(0,(Start-Arrival)*1440),"")',
    presetType: 'clinic-queue',
    interactivePath: '/departments/industrial-engineering/operations-research/queueing',
  },
  {
    id: 'scenario-analysis',
    axisId: 'operations-research',
    subFieldCode: '1.2',
    fileName: 'MuhkamWare_1_2_Scenario_Analysis.xlsx',
    titleAr: 'نموذج تحليل السيناريوهات التشغيلية',
    titleEn: 'Operational Scenario Analysis Workbook',
    descriptionAr: 'مقارنة السيناريو المتفائل والأساسي والمتحفظ على الطاقة والربحية.',
    descriptionEn: 'Compares best-case, base-case, and conservative operational scenarios side by side.',
    sheetsAr: ['ابدأ هنا', 'السيناريوهات', 'المقارنة', 'الفحص'],
    sheetsEn: ['Start_Here', 'Scenarios', 'Comparison', 'Checks'],
    formulasSummary: '=CHOOSE(ScenarioIdx, Opt, Base, Cons) | =ExpectedValue',
    presetType: 'scenario',
  },
  {
    id: 'decision-tree-evpi',
    axisId: 'operations-research',
    subFieldCode: '1.3',
    fileName: 'MuhkamWare_1_3_Decision_Tree_EVPI.xlsx',
    titleAr: 'نموذج شجرة القرار وحساب EVPI',
    titleEn: 'Decision Tree & EVPI Valuation Workbook',
    descriptionAr: 'حساب القيمة النقدية المتوقعة EMV* والقيمة المتوقعة للمعلومات التامة EVPI.',
    descriptionEn: 'Computes rollback EMV*, EPPI under certainty, and EVPI maximum information value.',
    sheetsAr: ['ابدأ هنا', 'العقد والاحتمالات', 'حساب EVPI', 'الفحص'],
    sheetsEn: ['Start_Here', 'Nodes_Probs', 'EVPI_Calc', 'Checks'],
    formulasSummary: 'EMV = SUMPRODUCT(Probs, Payoffs) | EVPI = EPPI - MAX(EMV)',
    presetType: 'decision-tree',
    interactivePath: '/departments/industrial-engineering/operations-research/decision-tree-evpi',
  },
  {
    id: 'payoff-matrix',
    axisId: 'operations-research',
    subFieldCode: '1.3',
    fileName: 'MuhkamWare_1_3_Payoff_Matrix.xlsx',
    titleAr: 'مصفوفة العوائد (Maximax / Maximin / Laplace / Hurwicz)',
    titleEn: 'Decision Payoff Matrix (Under Uncertainty & Risk)',
    descriptionAr: 'تطبيق كافة معايير اتخاذ القرار الاستراتيجي تحت عدم اليقين والمخاطرة.',
    descriptionEn: 'Applies Maximax, Maximin, Minimax Regret, Hurwicz, and EMV rules simultaneously.',
    sheetsAr: ['ابدأ هنا', 'مصفوفة العوائد', 'مصفوفة الندم', 'الفحص'],
    sheetsEn: ['Start_Here', 'Payoff_Matrix', 'Regret_Matrix', 'Checks'],
    formulasSummary: '=MAX(Row) | =MIN(Row) | =SUMPRODUCT(Probs, Row)',
    presetType: 'payoff',
  },

  // Axis 02: Manufacturing & Production
  {
    id: 'mps-schedule',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    fileName: 'MuhkamWare_2_1_MPS_Schedule.xlsx',
    titleAr: 'خطة الإنتاج الرئيسية (MPS)',
    titleEn: 'Master Production Schedule (MPS) Template',
    descriptionAr: 'حساب الرصيد المتاح، الكميات المطلوب إنتاجها (MPS)، والمخزون المتاح للوعد (ATP).',
    descriptionEn: 'Calculates projected available balance, MPS quantities, and Available-to-Promise (ATP).',
    sheetsAr: ['ابدأ هنا', 'المدخلات', 'جدول MPS', 'الفحص'],
    sheetsEn: ['Start_Here', 'Inputs', 'MPS_Grid', 'Checks'],
    formulasSummary: 'PAB = Prev_PAB + MPS - MAX(Forecast, Orders)',
    presetType: 'mps',
  },
  {
    id: 'mrp-explosion',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    fileName: 'MuhkamWare_2_1_MRP_Table.xlsx',
    titleAr: 'جدول تخطيط الاحتياجات من المواد (MRP)',
    titleEn: 'Material Requirements Planning (MRP) Explosion Sheet',
    descriptionAr: 'حساب الاحتياج الإجمالي والصافي وإطلاق أوامر الشراء/التصنيع وفق مهلة التوريد وحجم الدفعة.',
    descriptionEn: 'Computes gross/net requirements and planned order releases with lead-time offsetting.',
    sheetsAr: ['ابدأ هنا', 'قائمة المواد BOM', 'جدول MRP', 'الفحص'],
    sheetsEn: ['Start_Here', 'BOM_Inputs', 'MRP_Schedule', 'Checks'],
    formulasSummary: 'NetReq = MAX(0, GrossReq - ScheduledRec - PrevOnHand)',
    presetType: 'mrp',
  },
  {
    id: 'demand-forecasting',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    fileName: 'MuhkamWare_2_1_Demand_Forecast.xlsx',
    titleAr: 'نموذج التنبؤ بالطلب (المتوسط المتحرك والتمهيد الأسي)',
    titleEn: 'Demand Forecasting (Moving Average & Exponential Smoothing)',
    descriptionAr: 'مقارنة طرق التنبؤ وحساب مقاييس الدقة MAD وMAPE وMSE لاختيار النموذج الأدق.',
    descriptionEn: 'Compares 3-period Moving Average vs Exponential Smoothing with MAD and MAPE error checks.',
    sheetsAr: ['ابدأ هنا', 'البيانات التاريخية', 'مقارنة النماذج', 'الفحص'],
    sheetsEn: ['Start_Here', 'History', 'Forecast_Compare', 'Checks'],
    formulasSummary: 'Ft = Alpha*At-1 + (1-Alpha)*Ft-1 | =AVERAGE(ABS(Err)/Actual)',
    presetType: 'forecast',
  },
  {
    id: 'gantt-production',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    fileName: 'MuhkamWare_2_1_Gantt_Dashboard.xlsx',
    titleAr: 'مخطط Gantt ولوحة الإنتاج اليومي',
    titleEn: 'Scheduling Gantt Chart & Daily Production Dashboard',
    descriptionAr: 'جدولة أوامر الإنتاج حسب الآلة والتاريخ مع متابعة الإنتاج اليومي ونسبة الإنجاز.',
    descriptionEn: 'Tracks job start/duration timelines and daily actual-vs-target production variance.',
    sheetsAr: ['ابدأ هنا', 'أوامر الإنتاج', 'مخطط Gantt', 'الفحص'],
    sheetsEn: ['Start_Here', 'Job_Orders', 'Gantt_Tracker', 'Checks'],
    formulasSummary: 'End = Start + Duration - 1 | Attainment = Actual / Target',
    presetType: 'gantt',
  },
  {
    id: 'oee-calculator-xlsx',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    fileName: 'MuhkamWare_2_1_OEE_Calculator.xlsx',
    titleAr: 'حاسبة الفعالية الشاملة للمعدات (OEE Calculator)',
    titleEn: 'Overall Equipment Effectiveness (OEE) Workbook',
    descriptionAr: 'حساب التوافر والأداء والجودة ونسبة OEE عبر الورديات ومقارنتها بالمعيار العالمي 85%.',
    descriptionEn: 'Calculates Availability, Performance, Quality, and OEE across shifts vs 85% benchmark.',
    sheetsAr: ['ابدأ هنا', 'بيانات الورديات', 'حاسبة OEE', 'الفحص'],
    sheetsEn: ['Start_Here', 'Shift_Logs', 'OEE_Model', 'Checks'],
    formulasSummary: 'OEE = (RunTime/Planned) * ((IdealCycle*Total)/(RunTime*60)) * (Good/Total)',
    presetType: 'oee',
  },
  {
    id: 'factory-oee-six-losses',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    fileName: 'Factory_OEE_Six_Big_Losses.xlsx',
    titleAr: 'نموذج المصانع المتكامل: OEE وتحليل الخسائر الست الكبرى وباريتو',
    titleEn: 'Factory OEE, Six Big Losses & Pareto 80/20 Action Plan Workbook',
    descriptionAr:
      'نموذج من 4 أوراق مترابطة (Master_Equipment، Shift_Log_OEE، Six_Big_Losses، Pareto_Action_Plan) لحساب OEE الموزون دون ازدواجية الخسائر وترتيب أولويات التحسين وفق 80/20.',
    descriptionEn:
      '4-tab linked manufacturing workbook (Master_Equipment, Shift_Log_OEE, Six_Big_Losses, Pareto_Action_Plan) with weighted aggregate OEE and 80/20 Pareto corrective action tracking.',
    sheetsAr: [
      'Master_Equipment',
      'Shift_Log_OEE',
      'Six_Big_Losses',
      'Pareto_Action_Plan',
    ],
    sheetsEn: [
      'Master_Equipment',
      'Shift_Log_OEE',
      'Six_Big_Losses',
      'Pareto_Action_Plan',
    ],
    formulasSummary: 'OEE = A × P × Q (Weighted) | Pareto Cumulative % | Non-overlapping Six Big Losses',
    presetType: 'oee-six-losses',
    interactivePath: '/departments/industrial-engineering/manufacturing-production/oee-calculator',
  },
  {
    id: 'vsm-template',
    axisId: 'manufacturing-production',
    subFieldCode: '2.2',
    fileName: 'MuhkamWare_2_2_Value_Stream_Map.xlsx',
    titleAr: 'خريطة تدفق القيمة (VSM) وحاسبة زمن Takt',
    titleEn: 'Value Stream Mapping (VSM) & Takt Time Calculator',
    descriptionAr: 'قياس زمن القيمة المضافة مقابل زمن الانتظار وحساب كفاءة دورة العملية (PCE) وزمن Takt.',
    descriptionEn: 'Measures Value-Added vs Non-Value-Added lead time, Process Cycle Efficiency, and Takt Time.',
    sheetsAr: ['ابدأ هنا', 'خطوات العملية', 'تحليل VSM وTakt', 'الفحص'],
    sheetsEn: ['Start_Here', 'Process_Steps', 'VSM_Takt', 'Checks'],
    formulasSummary: 'Takt = NetAvailableTime / Demand | PCE = VA_Time / TotalLeadTime',
    presetType: 'vsm',
  },
  {
    id: 'lean-5s-kanban-kaizen',
    axisId: 'manufacturing-production',
    subFieldCode: '2.2',
    fileName: 'MuhkamWare_2_2_5S_Kanban_Kaizen.xlsx',
    titleAr: 'حزمة Lean: تدقيق 5S، لوحة Kanban، وتقرير A3/Kaizen',
    titleEn: 'Lean Toolkit: 5S Audit, Kanban Sizing & A3 Kaizen Tracker',
    descriptionAr: 'نموذج موحد لتدقيق 5S (25 بنداً)، حساب بطاقات Kanban، ومتابعة مشاريع التحسين المستمر.',
    descriptionEn: 'Combined Lean workbook covering 5S shop-floor audit scores, Kanban loop sizing, and A3 actions.',
    sheetsAr: ['ابدأ هنا', 'تدقيق 5S', 'Kanban وKaizen', 'الفحص'],
    sheetsEn: ['Start_Here', '5S_Audit', 'Kanban_Kaizen', 'Checks'],
    formulasSummary: '5S_Score = SUM(Scores)/MaxScore | KanbanCards = D*L*(1+SS)/Container',
    presetType: 'audit-5s',
  },
  {
    id: 'facility-from-to-rel',
    axisId: 'manufacturing-production',
    subFieldCode: '2.3',
    fileName: 'MuhkamWare_2_3_Facility_FromTo_REL.xlsx',
    titleAr: 'مصفوفة From-To ومخطط العلاقات REL وحساب المساحات',
    titleEn: 'Facility From-To Matrix, REL Chart & Space Calculator',
    descriptionAr: 'حساب تدفقات المواد بين الأقسام، تكلفة المناولة، ومساحات الممرات ومحطات العمل.',
    descriptionEn: 'Quantifies inter-department material flow, handling load-distance cost, and area totals.',
    sheetsAr: ['ابدأ هنا', 'مصفوفة From-To', 'المساحات والعلاقات', 'الفحص'],
    sheetsEn: ['Start_Here', 'FromTo_Matrix', 'Space_REL', 'Checks'],
    formulasSummary: 'LoadDist = SUMPRODUCT(FlowMatrix, DistanceMatrix)',
    presetType: 'from-to',
  },
  {
    id: 'location-factor-rating',
    axisId: 'manufacturing-production',
    subFieldCode: '2.3',
    fileName: 'MuhkamWare_2_3_Location_Factor_Rating.xlsx',
    titleAr: 'نموذج مقارنة المواقع بالأوزان (Factor Rating)',
    titleEn: 'Weighted Factor Rating Location Selection Model',
    descriptionAr: 'تقييم ومقارنة المواقع الصناعية المرشحة عبر أوزان المعايير والمجموع المرجح.',
    descriptionEn: 'Scores candidate facility locations across weighted criteria with sum-of-weights validation.',
    sheetsAr: ['ابدأ هنا', 'المعايير والأوزان', 'المقارنة', 'الفحص'],
    sheetsEn: ['Start_Here', 'Criteria_Weights', 'Comparison', 'Checks'],
    formulasSummary: '=SUMPRODUCT(Weights, SiteScores) | Check: SUM(Weights)=100%',
    presetType: 'factor-rating',
  },
  {
    id: 'work-study-standard-time',
    axisId: 'manufacturing-production',
    subFieldCode: '2.4',
    fileName: 'MuhkamWare_2_4_Time_Study_Line_Balance.xlsx',
    titleAr: 'دراسة الزمن، الزمن المعياري، وأخذ العينات وموازنة الخط',
    titleEn: 'Time Study, Standard Time, Work Sampling & Line Balancing',
    descriptionAr: 'حساب الزمن الطبيعي والمعياري بعامل الأداء والسماحات، وكفاءة موازنة خط التجميع (محمي المعادلات).',
    descriptionEn: 'Computes Normal Time, Standard Time with allowance, work sampling p-ratios, and line efficiency (Protected Sheet).',
    sheetsAr: ['ابدأ هنا', 'دراسة الزمن', 'موازنة الخط', 'الفحص'],
    sheetsEn: ['Start_Here', 'Time_Study', 'Line_Balance', 'Checks'],
    formulasSummary: 'Normal = Observed*Rating | Standard = Normal*(1+Allowance)',
    presetType: 'time-study',
    interactivePath: '/departments/industrial-engineering/calculators/time-study',
  },
  {
    id: 'breakeven-cvp',
    axisId: 'engineering-management-economics',
    subFieldCode: '6.1',
    fileName: 'MuhkamWare_6_1_BreakEven_CVP_Protected.xlsx',
    titleAr: 'نموذج تحليل التعادل والتكلفة-الحجم-الربح (Break-Even & CVP)',
    titleEn: 'Break-Even Point & Cost-Volume-Profit Analysis Model',
    descriptionAr: 'حساب نقطة التعادل بالوحدات والمبيعات، هامش المساهمة، هامش الأمان، ومستهدف الربح بأوراق محمية المعادلات.',
    descriptionEn: 'Computes BEP units & revenue, contribution margin, margin of safety, and target-profit units (Protected Sheet).',
    sheetsAr: ['ابدأ هنا', 'النموذج', 'الفحص'],
    sheetsEn: ['Start_Here', 'Model', 'Checks'],
    formulasSummary: 'BEP = FC / (P - VC) | MOS% = (Q - BEP) / Q | Q_target = (FC + Target) / CM',
    presetType: 'breakeven',
    interactivePath: '/departments/industrial-engineering/calculators/break-even',
  },
  {
    id: 'industry4-kpi-downtime',
    axisId: 'manufacturing-production',
    subFieldCode: '2.5',
    fileName: 'MuhkamWare_2_5_Smart_Ops_KPI_Log.xlsx',
    titleAr: 'لوحة مؤشرات التصنيع الذكي وقاعدة بيانات الأعطال والتوقفات',
    titleEn: 'Smart Manufacturing KPI Dashboard & Downtime Database',
    descriptionAr: 'جدول مهيكل لتسجيل توقفات الآلات وتحليل الأسباب الجذرية ومؤشرات خطوط الإنتاج.',
    descriptionEn: 'Structured IIoT downtime event register linked to Pareto root-cause and throughput KPIs.',
    sheetsAr: ['ابدأ هنا', 'سجل التوقفات', 'لوحة المؤشرات', 'الفحص'],
    sheetsEn: ['Start_Here', 'Downtime_Log', 'KPI_Dashboard', 'Checks'],
    formulasSummary: '=SUMIFS(Downtime, Machine, A5) | Availability = 1 - Down/Planned',
    presetType: 'kpi-dashboard',
  },
  {
    id: 'sustainable-ie-lca',
    axisId: 'manufacturing-production',
    subFieldCode: '2.5',
    fileName: 'MuhkamWare_2_5_Sustainable_IE_LCA.xlsx',
    titleAr: 'الهندسة الصناعية المستدامة: كفاءة الطاقة وتحليل دورة الحياة المبسطة (LCA)',
    titleEn: 'Sustainable IE: Process Energy Efficiency & Simplified LCA Model',
    descriptionAr:
      'نموذج متكامل للمشاريع الصغيرة والمتوسطة لحساب كثافة الطاقة (SEC)، البصمة الكربونية Gate-to-Gate، هدر الخردة، والاسترداد الأخضر (SDG 9 & 12).',
    descriptionEn:
      'SME manufacturing workbook computing Specific Energy Consumption (SEC), Gate-to-Gate CO₂e footprint, scrap yield carbon penalty, and solar/efficiency abatement payback.',
    sheetsAr: ['ابدأ هنا', 'المدخلات', 'نموذج الطاقة وLCA', 'الفحص'],
    sheetsEn: ['Start_Here', 'Inputs', 'LCA_Energy_Engine', 'Checks'],
    formulasSummary: 'SEC = (Elec + Fuel*277.78)/Units | GrossMass = NetMass/(1-Scrap) | CF = Mat + Scope1 + Scope2 + Freight',
    presetType: 'sustainable-lca',
    interactivePath: '/departments/industrial-engineering/calculators/sustainable-ie',
  },

  // Axis 03: Supply Chain & Logistics
  {
    id: 'eoq-rop-safety',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.1',
    fileName: 'MuhkamWare_3_1_EOQ_ROP_SafetyStock.xlsx',
    titleAr: 'حاسبة EOQ ومخزون الأمان ونقطة إعادة الطلب (ROP)',
    titleEn: 'EOQ, Safety Stock & Reorder Point (ROP) Workbook',
    descriptionAr: 'حساب الكمية الاقتصادية للطلب وتكلفة المخزون ومخزون الأمان عند مستوى خدمة مستهدف.',
    descriptionEn: 'Calculates exact EOQ, annual ordering/holding cost balance, Safety Stock, and ROP.',
    sheetsAr: ['ابدأ هنا', 'المدخلات', 'نموذج EOQ وROP', 'الفحص'],
    sheetsEn: ['Start_Here', 'Inputs', 'EOQ_ROP_Model', 'Checks'],
    formulasSummary: 'EOQ = SQRT(2*D*S/H) | SS = Z*Sigma*SQRT(L) | ROP = d*L + SS',
    presetType: 'eoq',
  },
  {
    id: 'abc-stock-card',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.1',
    fileName: 'MuhkamWare_3_1_ABC_Stock_Card.xlsx',
    titleAr: 'تحليل ABC للمخزون، بطاقة الصنف، وجدول الجرد الدوري',
    titleEn: 'ABC Inventory Classification, Stock Card & Cycle Count Sheet',
    descriptionAr: 'تصنيف الأصناف حسب الأهمية المالية التراكمية مع سجل حركات الوارد والصادر والجرد.',
    descriptionEn: 'Pareto ABC classification by annual usage value paired with Stock Card and cycle count variance.',
    sheetsAr: ['ابدأ هنا', 'تحليل ABC', 'بطاقة الصنف والجرد', 'الفحص'],
    sheetsEn: ['Start_Here', 'ABC_Analysis', 'Stock_Card', 'Checks'],
    formulasSummary: 'AnnualVal = Qty*UnitCost | Class = IF(CumPct<=80%,"A",IF(<=95%,"B","C"))',
    presetType: 'abc',
  },
  {
    id: 'freight-route-comparison',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.2',
    fileName: 'MuhkamWare_3_2_Freight_Route_Optimizer.xlsx',
    titleAr: 'مقارنة تكلفة الشحن ومصفوفة النقل وتحسين المسارات',
    titleEn: 'Freight Cost Comparison & Distribution Routing Matrix',
    descriptionAr: 'تقييم الناقلين حسب التكلفة للطن والالتزام بالزمن وموازنة شحنات مراكز التوزيع.',
    descriptionEn: 'Compares carrier rates per ton-km, transit lead times, and regional distribution lanes.',
    sheetsAr: ['ابدأ هنا', 'مقارنة الناقلين', 'مصفوفة التوزيع', 'الفحص'],
    sheetsEn: ['Start_Here', 'Carrier_Rates', 'Distribution_Lanes', 'Checks'],
    formulasSummary: 'TotalFreight = Distance*Weight*Rate + FixedFee',
    presetType: 'transportation',
  },
  {
    id: 'supplier-otif-tco',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.3',
    fileName: 'MuhkamWare_3_3_Supplier_Scorecard_OTIF_TCO.xlsx',
    titleAr: 'بطاقة تقييم الموردين، لوحة OTIF، وحاسبة TCO ومقارنة العروض',
    titleEn: 'Supplier Scorecard, OTIF Dashboard & TCO Comparison Workbook',
    descriptionAr: 'قياس أداء الموردين (الجودة، التسليم في الوقت OTIF، السعر) وحساب التكلفة الإجمالية للملكية.',
    descriptionEn: 'Scores vendors on OTIF delivery, quality PPM, and full Total Cost of Ownership (TCO).',
    sheetsAr: ['ابدأ هنا', 'تقييم الموردين OTIF', 'حاسبة TCO', 'الفحص'],
    sheetsEn: ['Start_Here', 'Scorecard_OTIF', 'TCO_Compare', 'Checks'],
    formulasSummary: 'OTIF = (OnTimeOrders/Total) * (InFullOrders/Total) | TCO = Price+Freight+QualityCost',
    presetType: 'supplier-eval',
  },
  {
    id: 'inventory-abc-xyz-rop',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.1',
    fileName: 'Inventory_ABC_XYZ_ROP_Model.xlsx',
    titleAr: 'نموذج تحليل المخزون ثنائي الأبعاد (ABC-XYZ) وحساب مخزون الأمان وROP',
    titleEn: '2D Inventory Matrix (ABC-XYZ), Safety Stock & Reorder Point (ROP) Workbook',
    descriptionAr:
      'نموذج متكامل من 4 أوراق (Policy_Settings، Item_Master_Demand، ABC_XYZ_Engine، Action_Dashboard) يربط مصفوفة القيمة والتذبذب بحساب SS وROP لتقلبات الطلب وزمن التوريد مع تنبيهات الشراء.',
    descriptionEn:
      '4-tab linked workbook (Policy_Settings, Item_Master_Demand, ABC_XYZ_Engine, Action_Dashboard) classifying SKUs by ABC value and XYZ demand CV, computing combined demand/lead-time Safety Stock, ROP, and PO triggers.',
    sheetsAr: [
      'Policy_Settings',
      'Item_Master_Demand',
      'ABC_XYZ_Engine',
      'Action_Dashboard',
    ],
    sheetsEn: [
      'Policy_Settings',
      'Item_Master_Demand',
      'ABC_XYZ_Engine',
      'Action_Dashboard',
    ],
    formulasSummary: 'CV = STDEV.S/AVERAGE | SS = ROUNDUP(Z*SQRT(L*σ_d² + d²*σ_L²),0) | ROP = d·L + SS',
    presetType: 'abc-xyz-rop',
    interactivePath: '/departments/industrial-engineering/supply-chain-logistics',
  },

  // Axis 04: Quality & Reliability
  {
    id: 'spc-control-charts',
    axisId: 'quality-reliability',
    subFieldCode: '4.1',
    fileName: 'MuhkamWare_4_1_SPC_Charts_Cpk.xlsx',
    titleAr: 'خرائط التحكم الإحصائية (X̄-R وP وC) وحاسبة Cp/Cpk',
    titleEn: 'SPC Control Charts (X̄-R, P, C) & Cp/Cpk Capability Model',
    descriptionAr: 'حساب حدود التحكم العليا والدنيا تلقائياً ومؤشرات مقدرة العملية Cp وCpk وتنبيه الخروج عن السيطرة.',
    descriptionEn: 'Auto-calculates UCL/CL/LCL limits, Cp/Cpk capability ratios, and out-of-control alerts.',
    sheetsAr: ['ابدأ هنا', 'بيانات العينات', 'خرائط التحكم وCpk', 'الفحص'],
    sheetsEn: ['Start_Here', 'Sample_Data', 'SPC_Capability', 'Checks'],
    formulasSummary: 'UCL = Xbar + A2*Rbar | Cpk = MIN((USL-Mean)/(3s), (Mean-LSL)/(3s))',
    presetType: 'spc-charts',
  },
  {
    id: 'fmea-pareto-quality',
    axisId: 'quality-reliability',
    subFieldCode: '4.1',
    fileName: 'MuhkamWare_4_1_FMEA_Pareto_CheckSheet.xlsx',
    titleAr: 'جدول FMEA، مخطط باريتو، عظمة السمكة، وورقة الفحص وجداول القبول',
    titleEn: 'FMEA Worksheet, Pareto, Ishikawa & Acceptance Sampling Kit',
    descriptionAr: 'تقييم مخاطر الفشل (RPN = S×O×D) مع تحليل باريتو للعيوب وسجل الفحص والمعاينة.',
    descriptionEn: 'Failure Mode & Effects Analysis (RPN) paired with Pareto defect summary and inspection log.',
    sheetsAr: ['ابدأ هنا', 'جدول FMEA', 'باريتو والفحص', 'الفحص'],
    sheetsEn: ['Start_Here', 'FMEA_Sheet', 'Pareto_CheckSheet', 'Checks'],
    formulasSummary: 'RPN = Severity * Occurrence * Detection | CumPct = SUM($B$2:B2)/SUM($B$2:$B$10)',
    presetType: 'fmea',
  },
  {
    id: 'reliability-mtbf-pm',
    axisId: 'quality-reliability',
    subFieldCode: '4.2',
    fileName: 'MuhkamWare_4_2_MTBF_MTTR_PM_LCC.xlsx',
    titleAr: 'حاسبة MTBF/MTTR والتوافر، سجل الأعطال، الصيانة الوقائية وLCC',
    titleEn: 'MTBF/MTTR Availability, Failure Log, PM Schedule & LCC Workbook',
    descriptionAr: 'حساب الاعتمادية الأسية R(t) والتوافر الجوهري، وجدولة الصيانة الوقائية وأوامر العمل وتكلفة دورة الحياة.',
    descriptionEn: 'Computes MTBF, MTTR, Availability, R(t)=EXP(-t/MTBF), PM schedule, and Life Cycle Cost.',
    sheetsAr: ['ابدأ هنا', 'سجل الأعطال وMTBF', 'الصيانة وLCC', 'الفحص'],
    sheetsEn: ['Start_Here', 'Failure_MTBF', 'PM_LCC', 'Checks'],
    formulasSummary: 'MTBF = Uptime/Failures | Ai = MTBF/(MTBF+MTTR) | R(t) = EXP(-t/MTBF)',
    presetType: 'mtbf-mttr',
  },

  // Axis 05: Human Factors & HSE
  {
    id: 'ergonomics-reba-niosh',
    axisId: 'human-factors-hse',
    subFieldCode: '5.1',
    fileName: 'MuhkamWare_5_1_REBA_RULA_NIOSH.xlsx',
    titleAr: 'نموذج تقييم REBA/RULA ومعادلة NIOSH للرفع وفحص محطة العمل',
    titleEn: 'REBA / RULA Ergonomics, NIOSH Lifting & Workstation Checklist',
    descriptionAr: 'حساب حدود الوزن الموصى به (RWL) ومؤشر الرفع (LI) ودرجات مخاطر الوضعية الجسدية.',
    descriptionEn: 'Calculates NIOSH Recommended Weight Limit (RWL), Lifting Index (LI), and REBA risk tiers.',
    sheetsAr: ['ابدأ هنا', 'معادلة NIOSH', 'REBA وفحص المحطة', 'الفحص'],
    sheetsEn: ['Start_Here', 'NIOSH_Lifting', 'REBA_Checklist', 'Checks'],
    formulasSummary: 'RWL = 23*HM*VM*DM*AM*FM*CM | LI = LoadWeight / RWL',
    presetType: 'niosh',
  },
  {
    id: 'hse-risk-trir',
    axisId: 'human-factors-hse',
    subFieldCode: '5.2',
    fileName: 'MuhkamWare_5_2_HSE_Risk_Matrix_TRIR.xlsx',
    titleAr: 'مصفوفة تقييم المخاطر، سجل الحوادث، ومعدل الإصابة TRIR',
    titleEn: 'HSE Risk Matrix, Incident Log, TRIR & Training Tracker',
    descriptionAr: 'تصنيف المخاطر (الاحتمالية × الشدة) وحساب معدلات OSHA (TRIR وLTIFR) وجدولة التفتيش.',
    descriptionEn: 'Scores operational hazards (Likelihood × Severity) and computes OSHA TRIR & LTIFR rates.',
    sheetsAr: ['ابدأ هنا', 'مصفوفة المخاطر', 'سجل الحوادث وTRIR', 'الفحص'],
    sheetsEn: ['Start_Here', 'Risk_Matrix', 'Incidents_TRIR', 'Checks'],
    formulasSummary: 'TRIR = (RecordableCases * 200000) / TotalHoursWorked',
    presetType: 'trir',
  },

  // Axis 06: Engineering Management & Economics
  {
    id: 'eng-econ-npv-irr',
    axisId: 'engineering-management-economics',
    subFieldCode: '6.1',
    fileName: 'MuhkamWare_6_1_NPV_IRR_BreakEven_Dep.xlsx',
    titleAr: 'نموذج NPV/IRR، نقطة التعادل، دراسة الجدوى، بدائل المعدات والإهلاك',
    titleEn: 'NPV/IRR Feasibility, Break-Even, Unit Cost & Depreciation Model',
    descriptionAr: 'تقييم التدفقات النقدية المخصومة، نقطة التعادل بالوحدات والمبيعات، ومقارنة بدائل المعدات.',
    descriptionEn: 'Evaluates discounted NPV, IRR, Payback, Break-Even Point, Unit Cost, and Straight-Line/MACRS.',
    sheetsAr: ['ابدأ هنا', 'الجدوى NPV وIRR', 'التعادل والإهلاك', 'الفحص'],
    sheetsEn: ['Start_Here', 'Feasibility_NPV_IRR', 'BreakEven_Dep', 'Checks'],
    formulasSummary: 'NPV = C0 + NPV(r, C1:Cn) | BEP_Units = FixedCost / (Price - VarCost)',
    presetType: 'npv-irr',
  },
  {
    id: 'project-wbs-evm-raci',
    axisId: 'engineering-management-economics',
    subFieldCode: '6.2',
    fileName: 'MuhkamWare_6_2_Project_WBS_EVM_RACI.xlsx',
    titleAr: 'مخطط Gantt، هيكل WBS، القيمة المكتسبة EVM، المخاطر وRACI',
    titleEn: 'Engineering Project Gantt, WBS, Earned Value (EVM) & RACI',
    descriptionAr: 'تتبع الأداء الزمني والمالي للمشروع عبر CPI وSPI وتقدير التكلفة عند الإكمال EAC.',
    descriptionEn: 'Tracks WBS tasks, Earned Value SPI/CPI indices, EAC cost projection, Risk log, and RACI.',
    sheetsAr: ['ابدأ هنا', 'WBS وGantt وEVM', 'المخاطر وRACI', 'الفحص'],
    sheetsEn: ['Start_Here', 'WBS_Gantt_EVM', 'Risks_RACI', 'Checks'],
    formulasSummary: 'CPI = EV / AC | SPI = EV / PV | EAC = BAC / CPI',
    presetType: 'wbs-evm',
  },

  // Axis 07: Systems & Data Analytics
  {
    id: 'systems-rtm-decision',
    axisId: 'systems-data-analytics',
    subFieldCode: '7.1',
    fileName: 'MuhkamWare_7_1_RTM_WeightedMatrix_ICD.xlsx',
    titleAr: 'مصفوفة تتبع المتطلبات (RTM)، مصفوفة القرار المرجحة، وسجل الواجهات',
    titleEn: 'Requirements Traceability (RTM), Weighted Matrix & Interface Register',
    descriptionAr: 'ربط متطلبات النظام باختبارات التحقق V-Model وتقييم البدائل المعمارية بالأوزان المرجحة.',
    descriptionEn: 'Maps system requirements to V-Model verification tests, interface controls, and trade-offs.',
    sheetsAr: ['ابدأ هنا', 'تتبع المتطلبات RTM', 'مصفوفة القرار', 'الفحص'],
    sheetsEn: ['Start_Here', 'RTM_Interfaces', 'Tradeoff_Matrix', 'Checks'],
    formulasSummary: '=SUMPRODUCT(CriteriaWeights, OptionScores) | VerifiedPct = COUNTIF("Pass")/Total',
    presetType: 'rtm',
  },
  {
    id: 'analytics-regression-ts',
    axisId: 'systems-data-analytics',
    subFieldCode: '7.2',
    fileName: 'MuhkamWare_7_2_Analytics_Regression_TS.xlsx',
    titleAr: 'لوحات Dashboard وتحليل الانحدار والتنبؤ بالسلاسل الزمنية',
    titleEn: 'Industrial Analytics Dashboard, Regression & Time-Series Model',
    descriptionAr: 'حساب معادلة الانحدار الخطي (SLOPE / INTERCEPT / RSQ) وتفكيك السلاسل الزمنية للمؤشرات الصناعية.',
    descriptionEn: 'Computes linear regression slope, intercept, R², and seasonal time-series forecasts.',
    sheetsAr: ['ابدأ هنا', 'بيانات الإنتاج', 'الانحدار والتنبؤ', 'الفحص'],
    sheetsEn: ['Start_Here', 'Raw_Telemetry', 'Regression_TS', 'Checks'],
    formulasSummary: 'Slope = SLOPE(Y,X) | R2 = RSQ(Y,X) | Forecast = Slope*X + Intercept',
    presetType: 'regression-ts',
  },
];

export const IE_VIDEOS: IEVideoLesson[] = [
  // Axis 01
  {
    id: 'vid-or-1',
    axisId: 'operations-research',
    subFieldCodes: ['1.1'],
    titleAr: 'مقدمة في البرمجة الخطية والطريقة السمبلكس (Simplex & LP)',
    titleEn: 'Linear Programming & Simplex Optimization Fundamentals',
    provider: 'MIT OpenCourseWare',
    duration: '48 min',
    levelAr: 'أساسي / جامعي',
    levelEn: 'Foundational / University',
    summaryAr: 'شرح صياغة متغيرات القرار والقيود ودالة الهدف مع التفسير الهندسي والجدول القياسي.',
    summaryEn: 'Covers decision variables, constraints, objective functions, graphical regions, and Simplex pivots.',
    keyTakeawaysAr: [
      'صياغة مسائل تعظيم الربح وتقليل التكلفة رياضياً',
      'التعرف على الموارد الحرجة وأسعار الظل',
      'تفسير تقارير الحساسية في Excel Solver',
    ],
    keyTakeawaysEn: [
      'Formulate profit maximization and cost minimization LPs',
      'Identify binding bottleneck resources and shadow prices',
      'Interpret Excel Solver sensitivity ranges',
    ],
    youtubeId: 'K7TGSd0rL0Q',
    externalUrl: 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/',
  },
  {
    id: 'vid-or-2',
    axisId: 'operations-research',
    subFieldCodes: ['1.2', '1.3'],
    titleAr: 'محاكاة الأحداث المتقطعة ومونت كارلو واتخاذ القرار تحت عدم اليقين',
    titleEn: 'Discrete-Event Simulation, Monte Carlo & Decision Analysis',
    provider: 'MIT OCW / Operations Analytics',
    duration: '42 min',
    levelAr: 'متوسط',
    levelEn: 'Intermediate',
    summaryAr: 'متى نختار المحاكاة بدل البرمجة الخطية، نمذجة صفوف الانتظار، وحساب القيمة المتوقعة EVPI.',
    summaryEn: 'When simulation outperforms deterministic LP, queueing mechanics, and EVPI decision trees.',
    keyTakeawaysAr: [
      'توليد المتغيرات العشوائية وتحليل توزيع المخاطر',
      'فهم طوابير M/M/c ومعدل الاستغلال ρ',
      'حساب EMV وEPPI وقيمة المعلومات التامة EVPI',
    ],
    keyTakeawaysEn: [
      'Sampling random variables and risk percentiles',
      'M/M/c queue dynamics and server utilization ρ',
      'Computing rollback EMV*, EPPI, and EVPI',
    ],
    externalUrl: 'https://www.coursera.org/learn/wharton-operations-analytics',
  },

  // Axis 02
  {
    id: 'vid-mfg-1',
    axisId: 'manufacturing-production',
    subFieldCodes: ['2.1'],
    titleAr: 'تخطيط الإنتاج MPS وMRP وقياس الفعالية الشاملة للمعدات OEE',
    titleEn: 'Production Planning (MPS / MRP) & OEE Measurement',
    provider: 'MIT OCW · Manufacturing Systems',
    duration: '45 min',
    levelAr: 'تطبيقي',
    levelEn: 'Applied',
    summaryAr: 'ربط خطة الإنتاج الرئيسية بجدول الاحتياجات MRP وتشخيص الفواقد الستة عبر مؤشر OEE.',
    summaryEn: 'Connects Master Production Scheduling to MRP explosion and Six Big Losses via OEE.',
    keyTakeawaysAr: [
      'الفرق بين التنبؤ الإجمالي وجدولة MPS/MRP',
      'حساب التوافر × الأداء × الجودة لمؤشر OEE',
      'رفع استغلال الطاقة الإنتاجية وتقليل WIP',
    ],
    keyTakeawaysEn: [
      'Distinguishing aggregate planning from MPS/MRP',
      'Calculating Availability × Performance × Quality for OEE',
      'Increasing capacity utilization and cutting WIP',
    ],
    externalUrl: 'https://ocw.mit.edu/courses/2-854-introduction-to-manufacturing-systems-fall-2016/',
  },
  {
    id: 'vid-mfg-2',
    axisId: 'manufacturing-production',
    subFieldCodes: ['2.2', '2.3', '2.4'],
    titleAr: 'التصنيع الرشيق VSM و5S ودراسة العمل وموازنة الخطوط',
    titleEn: 'Lean VSM, 5S, Time Study & Assembly Line Balancing',
    provider: 'TU Munich (edX)',
    duration: '38 min',
    levelAr: 'تطبيقي',
    levelEn: 'Applied',
    summaryAr: 'رسم خريطة تدفق القيمة وتحديد زمن Takt، وحساب الزمن المعياري وتصميم التخطيط الخلوي للمصانع.',
    summaryEn: 'Value stream mapping, Takt Time pacing, standard time allowances, and cellular layout design.',
    keyTakeawaysAr: [
      'اكتشاف الهدر السبعة وتطبيق 5S وSMED',
      'استخدام مصفوفة From-To ومخطط REL لتقليل المناولة',
      'حساب الزمن المعياري وموازنة محطات العمل',
    ],
    keyTakeawaysEn: [
      'Spotting the Seven Wastes and applying 5S & SMED',
      'Minimizing handling distance with From-To and REL',
      'Standard time rating and workstation line balancing',
    ],
    externalUrl: 'https://www.edx.org',
  },

  // Axis 03
  {
    id: 'vid-sc-1',
    axisId: 'supply-chain-logistics',
    subFieldCodes: ['3.1'],
    titleAr: 'الكمية الاقتصادية للطلب EOQ ونقطة إعادة الطلب وتصنيف ABC',
    titleEn: 'EOQ Inventory Policy, Reorder Point & ABC Classification',
    provider: 'Rutgers / MIT Supply Chain',
    duration: '36 min',
    levelAr: 'أساسي / تطبيقي',
    levelEn: 'Core / Applied',
    summaryAr: 'الموازنة بين تكاليف الطلب والتخزين وحساب مخزون الأمان وتجنب نفاد المخزون وتأثير السوط.',
    summaryEn: 'Balancing ordering vs holding costs, sizing safety stock for service levels, and curbing stockouts.',
    keyTakeawaysAr: [
      'اشتقاق معادلة EOQ والتحقق من توازن التكلفة',
      'حساب مخزون الأمان بدلالة Z والانحراف المعياري σ',
      'تطبيق سياسات المراجعة المستمرة (Q,R) والدورية (s,S)',
    ],
    keyTakeawaysEn: [
      'Deriving exact EOQ and verifying order/hold cost parity',
      'Sizing Safety Stock with Z-score and demand σ',
      'Comparing continuous (Q,R) vs periodic (s,S) policies',
    ],
    externalUrl: 'https://www.coursera.org/specializations/supply-chain-management',
  },
  {
    id: 'vid-sc-2',
    axisId: 'supply-chain-logistics',
    subFieldCodes: ['3.2', '3.3'],
    titleAr: 'تصميم شبكات التوزيع ومؤشرات الموردين OTIF وTCO',
    titleEn: 'Distribution Network Design, OTIF & Supplier TCO',
    provider: 'ASCM / Rutgers Supply Chain',
    duration: '40 min',
    levelAr: 'متوسط',
    levelEn: 'Intermediate',
    summaryAr: 'مسائل تحديد مسارات المركبات VRP وتقليل تأثير السوط Bullwhip وتقييم الموردين وفق التكلفة الكلية.',
    summaryEn: 'Vehicle routing (VRP), mitigating the Bullwhip Effect, and evaluating suppliers via TCO.',
    keyTakeawaysAr: [
      'اختيار مواقع المستودعات وتخطيط شبكات التوزيع',
      'حساب مؤشر OTIF وبطاقات أداء الموردين',
      'تطبيق التكلفة الإجمالية للملكية TCO عند التفاوض',
    ],
    keyTakeawaysEn: [
      'Warehouse siting and multi-echelon freight routing',
      'Measuring supplier OTIF and vendor scorecards',
      'Negotiating procurement contracts using full TCO',
    ],
    externalUrl: 'https://www.coursera.org/specializations/supply-chain-management',
  },

  // Axis 04
  {
    id: 'vid-qr-1',
    axisId: 'quality-reliability',
    subFieldCodes: ['4.1'],
    titleAr: 'الرقابة الإحصائية على العمليات SPC وخرائط التحكم ومقدرة العملية Cpk',
    titleEn: 'Statistical Process Control (SPC) Charts & Process Capability (Cpk)',
    provider: 'ASQ / University System of Georgia',
    duration: '44 min',
    levelAr: 'تطبيقي',
    levelEn: 'Applied',
    summaryAr: 'بناء خرائط X̄-R وP وC والتمييز بين التباين الطبيعي والخاص وتفسير Cp وCpk وتحليل FMEA.',
    summaryEn: 'Building X̄-R, P, and C charts, separating common vs special variation, Cpk, and FMEA.',
    keyTakeawaysAr: [
      'قراءة حدود التحكم وقواعد الخروج عن السيطرة',
      'الفرق بين Cp (التشتت) وCpk (التمركز والتشتت)',
      'تطبيق تحليل أنماط الفشل FMEA ومخطط باريتو',
    ],
    keyTakeawaysEn: [
      'Interpreting UCL/LCL rules and out-of-control signals',
      'Distinguishing Cp spread from Cpk centering',
      'Prioritizing risks with FMEA RPN and Pareto charts',
    ],
    externalUrl: 'https://www.coursera.org/specializations/six-sigma-yellow-belt',
  },
  {
    id: 'vid-qr-2',
    axisId: 'quality-reliability',
    subFieldCodes: ['4.2'],
    titleAr: 'هندسة الاعتمادية: توزيع Weibull ومؤشرات MTBF وMTTR وTPM/RCM',
    titleEn: 'Reliability Engineering: Weibull, MTBF, MTTR & TPM / RCM',
    provider: 'SMRP / Reliability Engineering',
    duration: '39 min',
    levelAr: 'متوسط / متقدم',
    levelEn: 'Intermediate / Advanced',
    summaryAr: 'حساب التوافر الجوهري للمعدات وتحليل منحنى حوض الاستحمام (Bathtub) وبناء خطط الصيانة الوقائية.',
    summaryEn: 'Calculating inherent availability, interpreting Weibull bathtub curves, and structuring RCM/TPM.',
    keyTakeawaysAr: [
      'الفرق بين MTBF وMTTF ومتوسط زمن الإصلاح MTTR',
      'استخدام دالة الاعتمادية R(t) لتقدير احتمالية التشغيل',
      'تصميم برنامج صيانة مركز على الاعتمادية RCM',
    ],
    keyTakeawaysEn: [
      'Distinguishing MTBF, MTTF, and repair duration MTTR',
      'Projecting mission reliability R(t) = exp(-t/MTBF)',
      'Designing Reliability-Centered Maintenance (RCM)',
    ],
    externalUrl: 'https://asq.org/training',
  },

  // Axis 05
  {
    id: 'vid-hf-1',
    axisId: 'human-factors-hse',
    subFieldCodes: ['5.1', '5.2'],
    titleAr: 'الأرغونوميكس (REBA / RULA / NIOSH) وإدارة السلامة المهنية OSHA',
    titleEn: 'Ergonomics Assessments (REBA / RULA / NIOSH) & OSHA Safety',
    provider: 'OSHA Education / LinkedIn Learning',
    duration: '35 min',
    levelAr: 'تطبيقي',
    levelEn: 'Applied',
    summaryAr: 'تصميم محطات العمل لتقليل الإجهاد العضلي وتطبيق تحليل مخاطر المهام JSA وحساب معدل TRIR.',
    summaryEn: 'Workstation ergonomics to prevent musculoskeletal injuries, Job Safety Analysis (JSA), and TRIR.',
    keyTakeawaysAr: [
      'تطبيق معادلة NIOSH لحساب حدود الرفع الآمن',
      'استخدام قوائم REBA وRULA لتقييم وضعيات العمل',
      'بناء مصفوفة المخاطر وحساب معدل الإصابات TRIR',
    ],
    keyTakeawaysEn: [
      'Applying NIOSH lifting multipliers to protect workers',
      'Scoring upper-limb and full-body posture via RULA/REBA',
      'Building risk matrices and calculating OSHA TRIR',
    ],
    externalUrl: 'https://www.osha.gov/training',
  },

  // Axis 06
  {
    id: 'vid-em-1',
    axisId: 'engineering-management-economics',
    subFieldCodes: ['6.1', '6.2'],
    titleAr: 'الاقتصاد الهندسي (NPV وIRR) وإدارة المشاريع CPM/PERT والقيمة المكتسبة EVM',
    titleEn: 'Engineering Economics (NPV/IRR) & Project EVM / CPM Scheduling',
    provider: 'Rice University / Coursera',
    duration: '50 min',
    levelAr: 'متوسط',
    levelEn: 'Intermediate',
    summaryAr: 'تقييم البدائل الرأسمالية بالقيمة الزمنية للنقود وتتبع الجدول والتكلفة للمشاريع الهندسية بـ EVM.',
    summaryEn: 'Evaluating capital alternatives with TVM/NPV/IRR and controlling project baselines with CPM & EVM.',
    keyTakeawaysAr: [
      'حساب NPV وIRR وفترة الاسترداد ونقطة التعادل',
      'تحديد المسار الحرج CPM وهيكلة العمل WBS',
      'تفسير مؤشرات القيمة المكتسبة CPI وSPI وتوقع EAC',
    ],
    keyTakeawaysEn: [
      'Comparing projects via NPV, IRR, Payback, and Break-Even',
      'Critical Path scheduling (CPM) and WBS decomposition',
      'Diagnosing schedule/cost performance via SPI and CPI',
    ],
    externalUrl: 'https://www.coursera.org/specializations/engineering-project-management',
  },

  // Axis 07
  {
    id: 'vid-sys-1',
    axisId: 'systems-data-analytics',
    subFieldCodes: ['7.1', '7.2'],
    titleAr: 'هندسة النظم المعقدة (V-Model / SysML) وتحليل البيانات الصناعية بـ Python وPower BI',
    titleEn: 'Complex Systems Engineering (V-Model / SysML) & Industrial Analytics',
    provider: 'IBM / Microsoft Learn / edX',
    duration: '46 min',
    levelAr: 'متوسط / متقدم',
    levelEn: 'Intermediate / Advanced',
    summaryAr: 'التفكير النظمي وتتبع المتطلبات، وبناء لوحات Power BI ونماذج الصيانة التنبؤية والتنبؤ بالسلاسل الزمنية.',
    summaryEn: 'Systems lifecycle V-Model, requirements traceability, Power BI telemetry, and predictive ML models.',
    keyTakeawaysAr: [
      'إدارة دورة حياة النظام ومصفوفة تتبع المتطلبات RTM',
      'استخدام SQL وPower Query لتنظيف البيانات الصناعية',
      'تطبيق الانحدار والتعلم الآلي في الصيانة التنبؤية',
    ],
    keyTakeawaysEn: [
      'Managing system V-Model verification via RTM matrices',
      'Cleaning industrial logs with SQL and Power Query',
      'Regression and ML workflows for predictive maintenance',
    ],
    externalUrl: 'https://learn.microsoft.com',
  },
];

export const IE_STARTER_DISCUSSIONS: IEDiscussionMessage[] = [
  {
    id: 'disc-1',
    roomId: 'axis:operations-research',
    authorName: 'م. طارق المنصور',
    role: 'engineer',
    createdAt: '2026-11-26',
    bodyAr: 'نصيحة عملية عند استخدام Excel Solver في خلطة المنتجات: افصل دائماً خلايا المعاملات في ورقة المدخلات وتحقق من تقرير الحساسية؛ إذا كان سعر الظل لمورد ما موجباً والاستهلاك 100% فهو عنق الزجاجة الحقيقي.',
    bodyEn: 'Practical tip when running Excel Solver on product mix: isolate coefficient cells on a dedicated Inputs sheet and inspect the Sensitivity Report—any binding constraint with a positive shadow price is your true bottleneck.',
    helpfulCount: 14,
  },
  {
    id: 'disc-2',
    roomId: 'axis:operations-research',
    authorName: 'سارة العلي (طالبة سنة 4)',
    role: 'student',
    createdAt: '2026-11-27',
    bodyAr: 'هل يختفي تقرير الحساسية في Excel إذا أضفنا قيد الأعداد الصحيحة (Integer)؟ وكيف نناقشه في مشروع التخرج؟',
    bodyEn: 'Does Excel suppress the Sensitivity Report whenever we add an integer constraint? How should we explain that in our capstone report?',
    helpfulCount: 7,
  },
  {
    id: 'disc-3',
    roomId: '1.1',
    authorName: 'د. مازن الخطيب',
    role: 'engineer',
    createdAt: '2026-11-25',
    bodyAr: 'نعم، Excel Solver لا يُنتج تقرير حساسية في نماذج MILP لعدم استمرارية الحل. الطريقة الهندسية الصحيحة هي حل النموذج المستمر LP أولاً لتحليل أسعار الظل ثم مقارنة الفجوة مع الحل الصحيح ILP.',
    bodyEn: 'Yes—Excel Solver omits Sensitivity Reports for MILP models due to non-convexity. Solve the continuous LP relaxation first for shadow prices, then compare against the exact integer solution.',
    helpfulCount: 19,
  },
  {
    id: 'disc-4',
    roomId: '2.1',
    authorName: 'م. ريم الحسن',
    role: 'engineer',
    createdAt: '2026-11-24',
    bodyAr: 'في مصانع التعبئة غالباً ما يكون الانخفاض الأكبر في OEE ناتجاً عن خسائر التغيير السريع SMED والانتظار المصغّر (الأداء) وليس جودة المنتج. ابدأ بقياس التوقفات الدقيقة في ورقة Shift Log.',
    bodyEn: 'In packaging plants, the biggest OEE drop usually comes from changeover losses and micro-stops (Performance & Availability) rather than Quality rejects. Start logging micro-stops per shift.',
    helpfulCount: 11,
  },
  {
    id: 'disc-5',
    roomId: '3.1',
    authorName: 'خالد الدوسري (طالب)',
    role: 'student',
    createdAt: '2026-11-26',
    bodyAr: 'عند حساب مخزون الأمان لمورد تتذبذب مهلة التوريد لديه وليس الطلب فقط، هل نستخدم معادلة الجذر التربيعي المشتركة أم يكفي Z × σ × √L؟',
    bodyEn: 'When supplier lead time also varies alongside daily demand, should we use the combined variance safety stock formula instead of Z × σ × √L?',
    helpfulCount: 9,
  },
  {
    id: 'disc-6',
    roomId: '4.2',
    authorName: 'م. عمر الشهابي',
    role: 'engineer',
    createdAt: '2026-11-23',
    bodyAr: 'لا تنسَ فصل الصيانة الوقائية المخططة عن الأعطال المفاجئة عند حساب MTBF؛ خلطهما يشوّه تقدير معدل الفشل λ ويؤدي لجدولة خاطئة لقطع الغيار.',
    bodyEn: 'Always exclude planned preventive maintenance windows from failure counts when computing MTBF—mixing them distorts λ and leads to over-ordering spare parts.',
    helpfulCount: 16,
  },
  {
    id: 'disc-7',
    roomId: '6.1',
    authorName: 'لينا السالم (طالبة)',
    role: 'student',
    createdAt: '2026-11-27',
    bodyAr: 'ما الفرق الجوهري عند مقارنة آلتين بأعمار إنتاجية مختلفة: هل نستخدم NPV المباشر أم التكلفة السنوية المكافئة EAC / EUAC؟',
    bodyEn: 'When comparing two machines with unequal useful lives, should we use standard NPV or Equivalent Annual Cost (EUAC)?',
    helpfulCount: 8,
  },
  {
    id: 'disc-8',
    roomId: '7.2',
    authorName: 'م. يوسف التميمي',
    role: 'engineer',
    createdAt: '2026-11-22',
    bodyAr: 'قبل بناء أي نموذج تعلم آلي للصيانة التنبؤية في Python، نظّف سجل الأعطال بـ SQL وPower Query واربطه بأكواد أخطاء SCADA لأن جودة التسمية تحدد 80% من دقة التنبؤ.',
    bodyEn: 'Before training any predictive maintenance ML model in Python, clean downtime logs in SQL/Power Query and align SCADA alarm codes—label quality drives 80% of model accuracy.',
    helpfulCount: 13,
  },
];

export const IE_QUIZ_QUESTIONS: IEQuizQuestion[] = [
  // Axis 01 (Operations Research)
  {
    id: 'q-or-1',
    axisId: 'operations-research',
    subFieldCode: '1.1',
    questionAr: 'في نموذج البرمجة الخطية، إذا كان سعر الظل (Shadow Price) لمورد ساعات الآلات يساوي 15 وكان استهلاكه 100%، فماذا يعني ذلك؟',
    questionEn: 'In a Linear Programming model, if Machine Hours are 100% utilized with a Shadow Price of 15, what does that indicate?',
    optionsAr: [
      'المورد فائض ويجب تقليله',
      'زيادة المورد بوحدة واحدة ترفع دالة الهدف بمقدار 15 ضمن النطاق المسموح',
      'الحل غير ممكن رياضياً',
      'يجب حذف المورد من القيود',
    ],
    optionsEn: [
      'The resource has excess slack and should be cut',
      'Adding 1 extra unit of this resource improves the objective by 15 within the allowable range',
      'The problem is infeasible',
      'The constraint can be removed safely',
    ],
    correctIndex: 1,
    explanationAr: 'المورد المستهلك بنسبة 100% يُعد قيداً ملزماً (Binding)، وسعر الظل يمثل معدل تحسن دالة الهدف لكل وحدة إضافية منه ضمن النطاق المسموح للزيادة.',
    explanationEn: 'A 100%-utilized constraint is binding; its shadow price gives the exact objective improvement per additional unit within the allowable RHS increase.',
  },
  {
    id: 'q-or-2',
    axisId: 'operations-research',
    subFieldCode: '1.2',
    questionAr: 'في نظام صفوف الانتظار M/M/1 أو M/M/c، متى يصبح الطابور غير مستقر (ينمو إلى ما لا نهاية)؟',
    questionEn: 'In an M/M/c queueing system, when does the queue become unstable and grow without bound?',
    optionsAr: [
      'عندما يكون معامل الاستغلال ρ < 0.5',
      'عندما يتجاوز معدل الوصول طاقة الخدمة الكلية (ρ ≥ 1)',
      'عندما يكون عدد الموظفين أكبر من 2',
      'عندما تكون أوقات الخدمة ثابتة',
    ],
    optionsEn: [
      'When server utilization ρ < 0.5',
      'When arrival rate equals or exceeds total service capacity (ρ ≥ 1)',
      'Whenever staffing exceeds 2 servers',
      'When service times are deterministic',
    ],
    correctIndex: 1,
    explanationAr: 'لضمان استقرار النظام يجب أن يكون معدل الوصول λ أقل من طاقة الخدمة الكلية c×μ، أي ρ = λ/(c×μ) < 1.',
    explanationEn: 'Stability requires arrival rate λ < total capacity c·μ, i.e., utilization ρ = λ/(c·μ) < 1.',
  },
  {
    id: 'q-or-3',
    axisId: 'operations-research',
    subFieldCode: '1.3',
    questionAr: 'ما هو التعريف الدقيق للقيمة المتوقعة للمعلومات التامة (EVPI)؟',
    questionEn: 'What is the exact definition of the Expected Value of Perfect Information (EVPI)?',
    optionsAr: [
      'EPPI − EMV* (الفرق بين القيمة المتوقعة في ظل معرفة تامة وأفضل قرار حالي)',
      'أعلى عائد ممكن مطروحاً منه أقل تكلفة',
      'مجموع الاحتمالات مضروباً في التكلفة الثابتة',
      'التكلفة الكلية للاستثمار مقسومة على فترة الاسترداد',
    ],
    optionsEn: [
      'EPPI − EMV* (Expected Payoff with Perfect Information minus best EMV without it)',
      'Maximum payoff minus minimum cost',
      'Sum of probabilities times fixed costs',
      'Total investment divided by payback period',
    ],
    correctIndex: 0,
    explanationAr: 'EVPI = EPPI − EMV* وتمثل الحد الأقصى للمبلغ الذي يُنصح بإنفاقه للحصول على تنبؤ مثالي قبل اتخاذ القرار.',
    explanationEn: 'EVPI = EPPI − EMV*, representing the maximum rational budget to pay for perfect information prior to deciding.',
  },
  {
    id: 'q-or-4',
    axisId: 'operations-research',
    subFieldCode: '1.2',
    questionAr: 'لماذا نلجأ إلى محاكاة مونت كارلو (Monte Carlo) في تقييم المشاريع؟',
    questionEn: 'Why do engineers apply Monte Carlo simulation to project evaluation?',
    optionsAr: [
      'لرسم المخططات المعمارية للمصنع',
      'لتوليد آلاف السيناريوهات العشوائية وقياس توزيع المخاطر واحتمال الخسارة بدلاً من الاعتماد على متوسط واحد',
      'لإلغاء الحاجة إلى بيانات تاريخية نهائياً',
      'لتشغيل آلات CNC مباشرة',
    ],
    optionsEn: [
      'To draft CAD building blueprints',
      'To sample thousands of random trials and quantify risk probabilities instead of relying on single-point averages',
      'To eliminate historical data analysis entirely',
      'To program CNC machines directly',
    ],
    correctIndex: 1,
    explanationAr: 'الاعتماد على المتوسط فقط يخفي «عيب المتوسطات»؛ مونت كارلو تكشف احتمالات التجاوز أو الخسارة P(Profit < 0).',
    explanationEn: 'Point averages hide the flaw of averages; Monte Carlo reveals tail risk and loss probability P(Profit < 0).',
  },

  // Axis 02 (Manufacturing & Production)
  {
    id: 'q-mfg-1',
    axisId: 'manufacturing-production',
    subFieldCode: '2.1',
    questionAr: 'إذا كان التوافر 90% والأداء 85% والجودة 95%، فما قيمة الفعالية الشاملة للمعدات OEE؟',
    questionEn: 'If Availability = 90%, Performance = 85%, and Quality = 95%, what is the overall OEE?',
    optionsAr: ['90.0%', '72.7%', '85.0%', '68.4%'],
    optionsEn: ['90.0%', '72.7%', '85.0%', '68.4%'],
    correctIndex: 1,
    explanationAr: 'OEE = 0.90 × 0.85 × 0.95 = 0.72675 أي 72.7% تقريباً.',
    explanationEn: 'OEE = 0.90 × 0.85 × 0.95 = 0.72675 ≈ 72.7%.',
  },
  {
    id: 'q-mfg-2',
    axisId: 'manufacturing-production',
    subFieldCode: '2.2',
    questionAr: 'إذا كان الوقت التشغيلي المتاح يومياً 450 دقيقة وطلب العملاء 150 وحدة يومياً، فما هو زمن Takt Time؟',
    questionEn: 'With 450 net operating minutes/day and customer demand of 150 units/day, what is the Takt Time?',
    optionsAr: ['1.5 دقيقة/وحدة', '3.0 دقائق/وحدة', '0.33 دقيقة/وحدة', '5.0 دقائق/وحدة'],
    optionsEn: ['1.5 min/unit', '3.0 min/unit', '0.33 min/unit', '5.0 min/unit'],
    correctIndex: 1,
    explanationAr: 'Takt Time = الوقت المتاح ÷ الطلب = 450 ÷ 150 = 3.0 دقائق لكل وحدة.',
    explanationEn: 'Takt Time = Net Available Time / Customer Demand = 450 / 150 = 3.0 minutes per unit.',
  },
  {
    id: 'q-mfg-3',
    axisId: 'manufacturing-production',
    subFieldCode: '2.4',
    questionAr: 'ما المعادلة الصحيحة لحساب الزمن المعياري (Standard Time) في دراسة العمل؟',
    questionEn: 'What is the correct formula for Standard Time in Work Study?',
    optionsAr: [
      'الزمن الملاحظ ÷ عامل الأداء',
      '(الزمن الملاحظ × عامل الأداء) × (1 + نسبة السماحات)',
      'الطلب السنوي × الزمن المثالي',
      'زمن التوقف ÷ عدد الوحدات',
    ],
    optionsEn: [
      'Observed Time / Rating Factor',
      '(Observed Time × Performance Rating) × (1 + Allowance Factor)',
      'Annual Demand × Ideal Cycle Time',
      'Downtime / Total Units',
    ],
    correctIndex: 1,
    explanationAr: 'الزمن الطبيعي = الزمن الملاحظ × تقييم الأداء، ثم يُضاف إليه عامل السماحات (الراحة والاحتياجات الشخصية والتعب) لإنتاج الزمن المعياري.',
    explanationEn: 'Normal Time = Observed Time × Performance Rating, then multiplied by (1 + Allowance) to get Standard Time.',
  },
  {
    id: 'q-mfg-4',
    axisId: 'manufacturing-production',
    subFieldCode: '2.3',
    questionAr: 'أي أداة تُستخدم لقياس شدة تدفق المواد وتكلفة المناولة بين أقسام المصنع؟',
    questionEn: 'Which tool quantifies material flow intensity and handling distances between factory departments?',
    optionsAr: ['خريطة P-Chart', 'مصفوفة من-إلى (From-To Chart)', 'جدول الإهلاك', 'تحليل TRIR'],
    optionsEn: ['P-Chart', 'From-To Matrix', 'Depreciation Schedule', 'TRIR Calculation'],
    correctIndex: 1,
    explanationAr: 'مصفوفة من-إلى (From-To) تقيس حجم الحركة بين كل قسمين لترتيب الأقسام المترابطة متجاورةً وخفض تكلفة المناولة.',
    explanationEn: 'The From-To Matrix measures material flows between pairs of departments to minimize material handling cost.',
  },

  // Axis 03 (Supply Chain)
  {
    id: 'q-sc-1',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.1',
    questionAr: 'عند نقطة الكمية الاقتصادية للطلب (EOQ) المثلى تماماً، ما العلاقة بين تكلفة الطلب السنوية وتكلفة التخزين السنوية؟',
    questionEn: 'At the exact Economic Order Quantity (EOQ), how do annual ordering cost and annual holding cost compare?',
    optionsAr: [
      'تكلفة الطلب ضعف تكلفة التخزين',
      'تتساوى التكلفة السنوية للطلب مع التكلفة السنوية للتخزين',
      'تكلفة التخزين تساوي صفراً',
      'لا توجد علاقة رياضية بينهما',
    ],
    optionsEn: [
      'Ordering cost is twice holding cost',
      'Annual Ordering Cost equals Annual Holding Cost',
      'Holding cost equals zero',
      'They are mathematically unrelated',
    ],
    correctIndex: 1,
    explanationAr: 'النقطة المثلى EOQ = √(2DS/H) هي نقطة التقاطع التي يتساوى عندها (D/Q)×S مع (Q/2)×H.',
    explanationEn: 'Exact EOQ = √(2DS/H) occurs where annual ordering cost (D/Q)·S equals annual holding cost (Q/2)·H.',
  },
  {
    id: 'q-sc-2',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.1',
    questionAr: 'في تصنيف ABC للمخزون، تمثل الفئة A عادةً:',
    questionEn: 'In ABC inventory classification, Class A items typically represent:',
    optionsAr: [
      'الأصناف الأقل قيمة والأعلى عدداً',
      'نحو 15–20% من الأصناف لكنها تشكل 70–80% من القيمة السنوية للمخزون',
      'الأصناف التالفة فقط',
      'الأصناف ذات مهلة التوريد الصفرية',
    ],
    optionsEn: [
      'Lowest value and highest item count',
      'Roughly 15–20% of SKUs driving 70–80% of annual inventory value',
      'Damaged items only',
      'Zero-lead-time items only',
    ],
    correctIndex: 1,
    explanationAr: 'وفق مبدأ باريتو (80/20)، تحظى أصناف الفئة A بأعلى رقابة وجرد دوري متكرر نظراً لأثرها المالي الكبير.',
    explanationEn: 'Following Pareto (80/20), Class A SKUs receive the tightest inventory controls and frequent cycle counts.',
  },
  {
    id: 'q-sc-3',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.3',
    questionAr: 'ماذا يصف «تأثير السوط» (Bullwhip Effect) في سلاسل الإمداد؟',
    questionEn: 'What does the "Bullwhip Effect" describe in supply chains?',
    optionsAr: [
      'انخفاض أسعار الشحن البحري صيفاً',
      'تضخم تذبذب الطلبات كلما اتجهنا صعوداً من تجار التجزئة نحو المصنع والموردين',
      'زيادة سرعة خط التجميع الآلي',
      'توحيد عقود المشتريات السنوية',
    ],
    optionsEn: [
      'Seasonal drops in ocean freight rates',
      'Amplification of order variability moving upstream from retail to manufacturers and suppliers',
      'Speeding up robotic assembly lines',
      'Consolidating annual purchasing contracts',
    ],
    correctIndex: 1,
    explanationAr: 'تؤدي التغييرات البسيطة في طلب المستهلك إلى تقلبات حادة في طلبات التصنيع والمواد الخام عند غياب مشاركة البيانات الفورية.',
    explanationEn: 'Small retail demand shifts amplify into large upstream order swings when real-time POS data is not shared.',
  },
  {
    id: 'q-sc-4',
    axisId: 'supply-chain-logistics',
    subFieldCode: '3.3',
    questionAr: 'ما المعادلة الصحيحة لنقطة إعادة الطلب (ROP) مع وجود مخزون أمان؟',
    questionEn: 'What is the correct Reorder Point (ROP) formula with Safety Stock?',
    optionsAr: [
      'ROP = (الطلب اليومي × مهلة التوريد) + مخزون الأمان',
      'ROP = الطلب السنوي ÷ تكلفة التخزين',
      'ROP = EOQ − مخزون الأمان',
      'ROP = مهلة التوريد × تكلفة الطلب',
    ],
    optionsEn: [
      'ROP = (Average Daily Demand × Lead Time) + Safety Stock',
      'ROP = Annual Demand / Holding Cost',
      'ROP = EOQ − Safety Stock',
      'ROP = Lead Time × Order Cost',
    ],
    correctIndex: 0,
    explanationAr: 'يتم إطلاق طلب الشراء عندما يصل المخزون إلى ما يكفي لتغطية الطلب المتوقع خلال مهلة التوريد مضافاً إليه مخزون الأمان.',
    explanationEn: 'An order is triggered when stock reaches expected demand during lead time plus the Safety Stock buffer.',
  },

  // Axis 04 (Quality & Reliability)
  {
    id: 'q-qr-1',
    axisId: 'quality-reliability',
    subFieldCode: '4.1',
    questionAr: 'ماذا يعني حصول عملية إنتاجية على مؤشر Cpk ≥ 1.33؟',
    questionEn: 'What does a process capability index of Cpk ≥ 1.33 signify?',
    optionsAr: [
      'العملية غير قادرة وتنتج عيوباً مرتفعة',
      'العملية متمركزة وقادرة إحصائياً على تلبية حدود المواصفة بهامش أمان صناعي مقبول',
      'العملية خارجة عن السيطرة الإحصائية',
      'نسبة التوافر تساوي 33%',
    ],
    optionsEn: [
      'The process is incapable and produces high scrap',
      'The process is centered and statistically capable of meeting spec limits with accepted industrial margin',
      'The process is out of statistical control',
      'Machine availability equals 33%',
    ],
    correctIndex: 1,
    explanationAr: 'Cpk يأخذ بالاعتبار تمركز المتوسط وتشتت العملية معاً، والقيمة ≥ 1.33 هي المعيار الصناعي الشائع للقدرة الكافية.',
    explanationEn: 'Cpk accounts for both process centering and spread; 1.33+ (4-sigma capability) is a standard industrial benchmark.',
  },
  {
    id: 'q-qr-2',
    axisId: 'quality-reliability',
    subFieldCode: '4.1',
    questionAr: 'في تحليل FMEA، كيف يُحسب رقم أولوية المخاطرة (RPN)؟',
    questionEn: 'In FMEA, how is the Risk Priority Number (RPN) computed?',
    optionsAr: [
      'الشدة + الاحتمالية + الاكتشاف',
      'الشدة (Severity) × الاحتمالية (Occurrence) × صعوبة الاكتشاف (Detection)',
      'عدد العيوب ÷ عدد الوحدات',
      'MTBF ÷ MTTR',
    ],
    optionsEn: [
      'Severity + Occurrence + Detection',
      'Severity × Occurrence × Detection',
      'Defects / Total Units',
      'MTBF / MTTR',
    ],
    correctIndex: 1,
    explanationAr: 'RPN = S × O × D (يتراوح عادة بين 1 و1000) لتحديد أولويات الإجراءات الوقائية قبل وقوع العيوب.',
    explanationEn: 'RPN = S × O × D (typically 1–1000) to prioritize corrective and preventive controls.',
  },
  {
    id: 'q-qr-3',
    axisId: 'quality-reliability',
    subFieldCode: '4.2',
    questionAr: 'إذا عمل خط إنتاج لمدة 1,960 ساعة صافية وتوقف 40 ساعة بسبب 8 أعطال، فما قيمة MTBF والتوافر الجوهري؟',
    questionEn: 'If a line achieved 1,960 net operating hours and had 40 repair hours across 8 failures, what are MTBF and Inherent Availability?',
    optionsAr: [
      'MTBF = 245 ساعة · التوافر = 98.0%',
      'MTBF = 250 ساعة · التوافر = 95.0%',
      'MTBF = 196 ساعة · التوافر = 92.0%',
      'MTBF = 40 ساعة · التوافر = 99.0%',
    ],
    optionsEn: [
      'MTBF = 245 hrs · Ai = 98.0%',
      'MTBF = 250 hrs · Ai = 95.0%',
      'MTBF = 196 hrs · Ai = 92.0%',
      'MTBF = 40 hrs · Ai = 99.0%',
    ],
    correctIndex: 0,
    explanationAr: 'MTBF = 1960 ÷ 8 = 245 ساعة، MTTR = 40 ÷ 8 = 5 ساعات، التوافر = 245 ÷ (245 + 5) = 98.0%.',
    explanationEn: 'MTBF = 1960/8 = 245 hrs, MTTR = 40/8 = 5 hrs, Availability = 245/(245+5) = 98.0%.',
  },
  {
    id: 'q-qr-4',
    axisId: 'quality-reliability',
    subFieldCode: '4.2',
    questionAr: 'ما هي دالة الاعتمادية R(t) عند معدل فشل ثابت λ = 1 / MTBF؟',
    questionEn: 'For a constant failure rate λ = 1 / MTBF, what is the mission reliability function R(t)?',
    optionsAr: ['R(t) = 1 + λt', 'R(t) = e^(−t / MTBF)', 'R(t) = MTBF / t', 'R(t) = t × MTTR'],
    optionsEn: ['R(t) = 1 + λt', 'R(t) = e^(−t / MTBF)', 'R(t) = MTBF / t', 'R(t) = t × MTTR'],
    correctIndex: 1,
    explanationAr: 'في مرحلة العمر الإنتاجي المستقر (معدل فشل ثابت)، يتبع زمن التشغيل التوزيع الأسي R(t) = e^(−λt) = e^(−t/MTBF).',
    explanationEn: 'During the useful-life constant failure rate phase, reliability follows the exponential distribution e^(−t/MTBF).',
  },

  // Axis 05 (Human Factors & HSE)
  {
    id: 'q-hf-1',
    axisId: 'human-factors-hse',
    subFieldCode: '5.1',
    questionAr: 'في معادلة NIOSH للرفع اليدوي، متى تصبح المهمة عالية الخطورة وتتطلب إعادة تصميم هندسي لمحطة العمل؟',
    questionEn: 'In the NIOSH Lifting Equation, when is a manual lifting task deemed hazardous requiring ergonomic redesign?',
    optionsAr: [
      'عندما يكون مؤشر الرفع LI ≤ 0.5',
      'عندما يتجاوز مؤشر الرفع LI القيمة 1.0 (أي الوزن المرفوع > الحد الموصى به RWL)',
      'عندما يساوي الوزن 5 كغ دائماً',
      'عند استخدام طاولة قابلة لتعديل الارتفاع',
    ],
    optionsEn: [
      'When Lifting Index LI ≤ 0.5',
      'When Lifting Index LI > 1.0 (Actual Load exceeds Recommended Weight Limit RWL)',
      'Whenever load equals 5 kg',
      'When using a height-adjustable workbench',
    ],
    correctIndex: 1,
    explanationAr: 'مؤشر الرفع LI = الوزن الفعلي ÷ RWL؛ أي قيمة فوق 1.0 تزيد احتمال الإصابات العضلية الهيكلية وتستدعي التدخل الهندسي.',
    explanationEn: 'LI = Load / RWL; values above 1.0 elevate risk of lower-back injury and call for workstation redesign.',
  },
  {
    id: 'q-hf-2',
    axisId: 'human-factors-hse',
    subFieldCode: '5.2',
    questionAr: 'ماذا يقيس مؤشر TRIR في السلامة والصحة المهنية؟',
    questionEn: 'What does the OSHA TRIR metric measure in occupational safety?',
    optionsAr: [
      'كفاءة الخط الإنتاجي بالساعة',
      'معدل الحوادث القابلة للتسجيل لكل 100 عامل بدوام كامل سنوياً (200,000 ساعة عمل)',
      'تكلفة معدات الوقاية الشخصية',
      'عدد ساعات الصيانة الوقائية',
    ],
    optionsEn: [
      'Hourly production line throughput',
      'Total Recordable Incident Rate per 100 full-time workers per year (200,000 hours)',
      'Cost of personal protective equipment',
      'Scheduled preventive maintenance hours',
    ],
    correctIndex: 1,
    explanationAr: 'TRIR = (عدد الحوادث المسجلة × 200,000) ÷ إجمالي ساعات العمل الفعلية، وهو المعيار العالمي لمقارنة أداء السلامة.',
    explanationEn: 'TRIR = (Recordable Cases × 200,000) / Total Employee Hours Worked.',
  },
  {
    id: 'q-hf-3',
    axisId: 'human-factors-hse',
    subFieldCode: '5.1',
    questionAr: 'فيما يُستخدم تقييم RULA مقارنةً بتقييم REBA في الأرغونوميكس؟',
    questionEn: 'How does RULA differ in primary focus from REBA in workplace ergonomics?',
    optionsAr: [
      'RULA يركز على الأطراف العلوية (الرقبة، الذراعين، المعصم، الجذع) بينما REBA يشمل كامل الجسم بما في ذلك الساقين والحمل المتغير',
      'RULA لقياس التكلفة المالية فقط',
      'REBA خاص بتحليل البرمجة الخطية',
      'لا يوجد فرق بينهما مطلقاً',
    ],
    optionsEn: [
      'RULA focuses on upper limbs/neck/trunk while REBA assesses full-body posture including legs and dynamic loads',
      'RULA only evaluates financial cost',
      'REBA is a linear programming solver',
      'There is no distinction between them',
    ],
    correctIndex: 0,
    explanationAr: 'Rapid Upper Limb Assessment (RULA) مناسب للمهام الجالسة أو أعمال التجميع الدقيقة، بينما Rapid Entire Body Assessment (REBA) يغطي الحركة الكاملة للجسم.',
    explanationEn: 'RULA targets upper-limb seated/assembly work, whereas REBA evaluates whole-body postures and manual handling.',
  },

  // Axis 06 (Engineering Management & Economics)
  {
    id: 'q-em-1',
    axisId: 'engineering-management-economics',
    subFieldCode: '6.1',
    questionAr: 'في تحليل المشروع الهندسي، متى يكون الاستثمار مجدياً اقتصادياً وفق صافي القيمة الحالية (NPV)؟',
    questionEn: 'In engineering economics, when is a project financially viable based on Net Present Value (NPV)?',
    optionsAr: [
      'عندما يكون NPV < 0',
      'عندما يكون NPV > 0 بمعدل الخصم المعتمد MARR',
      'عندما تتساوى التكاليف الثابتة مع الإهلاك',
      'عندما يكون IRR < MARR',
    ],
    optionsEn: [
      'When NPV < 0',
      'When NPV > 0 at the Minimum Attractive Rate of Return (MARR)',
      'When fixed cost equals depreciation',
      'When IRR < MARR',
    ],
    correctIndex: 1,
    explanationAr: 'القيمة الموجبة لـ NPV تعني أن المشروع يحقق عائداً يفوق معدل العائد الأدنى المقبول (MARR) ويضيف قيمة صافية للمنشأة.',
    explanationEn: 'NPV > 0 confirms the investment earns more than the hurdle rate (MARR) and generates net economic value.',
  },
  {
    id: 'q-em-2',
    axisId: 'engineering-management-economics',
    subFieldCode: '6.2',
    questionAr: 'في إدارة القيمة المكتسبة (EVM)، إذا كان CPI = 0.85 وSPI = 1.08، فماذا يعني ذلك عن حالة المشروع؟',
    questionEn: 'In Earned Value Management (EVM), if CPI = 0.85 and SPI = 1.08, what is the project status?',
    optionsAr: [
      'المشروع متقدم عن الجدول الزمني لكنه يتجاوز الميزانية المخططة',
      'المشروع متأخر زمنياً ويوفر في التكلفة',
      'المشروع مكتمل 100%',
      'لا يمكن تحديد الحالة بدون RACI',
    ],
    optionsEn: [
      'Ahead of schedule (SPI > 1) but over budget (CPI < 1)',
      'Behind schedule and under budget',
      '100% completed',
      'Cannot be determined without RACI',
    ],
    correctIndex: 0,
    explanationAr: 'SPI > 1 تعني أن الإنجاز أسرع من الخطة، بينما CPI < 1 تعني أن التكلفة الفعلية أعلى من القيمة المكتسبة.',
    explanationEn: 'SPI > 1 indicates ahead-of-schedule progress, whereas CPI < 1 signals cost overrun against earned value.',
  },
  {
    id: 'q-em-3',
    axisId: 'engineering-management-economics',
    subFieldCode: '6.1',
    questionAr: 'إذا كانت التكاليف الثابتة 60,000 وسعر بيع الوحدة 50 والتكلفة المتغيرة للوحدة 30، فما نقطة التعادل؟',
    questionEn: 'If Fixed Cost = 60,000, Selling Price = 50/unit, and Variable Cost = 30/unit, what is the Break-Even volume?',
    optionsAr: ['1,200 وحدة', '3,000 وحدة', '2,000 وحدة', '6,000 وحدة'],
    optionsEn: ['1,200 units', '3,000 units', '2,000 units', '6,000 units'],
    correctIndex: 1,
    explanationAr: 'نقطة التعادل = التكاليف الثابتة ÷ (السعر − المتغيرة) = 60,000 ÷ (50 − 30) = 3,000 وحدة.',
    explanationEn: 'Break-Even = Fixed Cost / (Price − Variable Cost) = 60,000 / 20 = 3,000 units.',
  },

  // Axis 07 (Systems & Data Analytics)
  {
    id: 'q-sys-1',
    axisId: 'systems-data-analytics',
    subFieldCode: '7.1',
    questionAr: 'ما الغرض الأساسي من مصفوفة تتبع المتطلبات (RTM) في نموذج V-Model؟',
    questionEn: 'What is the core role of a Requirements Traceability Matrix (RTM) in the Systems V-Model?',
    optionsAr: [
      'حساب إهلاك المعدات السنوي',
      'ضمان ربط كل متطلب هندسي بمكون التصميم واختبار التحقق والتحقيق الخاص به دون ثغرات',
      'تصميم ملصقات السلامة 5S',
      'توليد أرقام عشوائية في مونت كارلو',
    ],
    optionsEn: [
      'Calculating annual equipment depreciation',
      'Ensuring every requirement maps end-to-end to design elements and verification/validation test cases',
      'Printing 5S floor labels',
      'Generating Monte Carlo random seeds',
    ],
    correctIndex: 1,
    explanationAr: 'تمنع RTM ضياع المتطلبات أثناء التطوير وتضمن إثبات استيفاء جميع وظائف النظام المعقد عند التسليم.',
    explanationEn: 'An RTM prevents scope gaps by linking every system requirement directly to verification and validation tests.',
  },
  {
    id: 'q-sys-2',
    axisId: 'systems-data-analytics',
    subFieldCode: '7.2',
    questionAr: 'أي أداة في Excel تُستخدم لتنظيف ودمج جداول البيانات الصناعية تلقائياً قبل بناء الجداول المحورية وPower BI؟',
    questionEn: 'Which Excel tool automates cleaning, transforming, and merging raw industrial tables before Pivot Tables or Power BI?',
    optionsAr: ['Solver', 'Power Query', 'Goal Seek', 'Watch Window'],
    optionsEn: ['Solver', 'Power Query', 'Goal Seek', 'Watch Window'],
    correctIndex: 1,
    explanationAr: 'Power Query تُنفّذ خطوات ETL (استخراج وتحويل وتحميل) بصورة متكررة دون برمجة معقدة.',
    explanationEn: 'Power Query builds repeatable ETL data-cleaning pipelines prior to pivot modeling or Power BI reporting.',
  },
  {
    id: 'q-sys-3',
    axisId: 'systems-data-analytics',
    subFieldCode: '7.2',
    questionAr: 'في الصيانة التنبؤية المعتمدة على البيانات (Predictive Maintenance)، أي نوع من البيانات يُعد حاسماً للتنبؤ بالأعطال قبل وقوعها؟',
    questionEn: 'In data-driven Predictive Maintenance, which data stream is essential to forecast equipment failures before breakdown?',
    optionsAr: [
      'بيانات حساسات IIoT (الاهتزاز، الحرارة، التيار) مربوطة بسجل الأعطال التاريخي عبر SQL/Python',
      'أسماء الموردين فقط',
      'معدل الضرائب السنوي',
      'أوزان الطرود البريدية فقط',
    ],
    optionsEn: [
      'IIoT sensor telemetry (vibration, temperature, current) aligned with historical failure logs via SQL/Python',
      'Vendor company names only',
      'Annual tax brackets',
      'Postal package weights only',
    ],
    correctIndex: 0,
    explanationAr: 'الربط بين قراءات الحساسات الزمنية وسجلات الأعطال التاريخية يتيح لنماذج التعلم الآلي تقدير العمر المتبقي RUL واكتشاف الشذوذ مبكراً.',
    explanationEn: 'Correlating time-series IIoT telemetry with tagged breakdown logs enables ML models to detect anomalies and predict RUL.',
  },
];

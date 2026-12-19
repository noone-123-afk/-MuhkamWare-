import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Download,
  FileSpreadsheet,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Layers,
  Play,
  RotateCcw,
  Scale,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  buildTreeFromMatrix,
  computeMatrixProbabilitySensitivity,
  evaluateDecisionTree,
  PHARMA_EXPANSION_MATRIX_AR,
  PHARMA_EXPANSION_MATRIX_EN,
  type DecisionTreeAnalysis,
  type DecisionTreeNode,
  type PayoffMatrixInput,
} from '../utils/decisionTreeSolver';
import { downloadDecisionTreeWorkbook } from '../utils/decisionTreeExcel';
import {
  DEFAULT_PRODUCT_MIX_AR,
  DEFAULT_PRODUCT_MIX_EN,
  solveProductMix,
} from '../utils/productMixSolver';
import { downloadProductMixWorkbook } from '../utils/productMixExcel';
import {
  downloadBreakEvenWorkbook,
  downloadDecisionTreeAdvancedWorkbook,
  downloadPayoffTableAnalyzerWorkbook,
  downloadQueuingMM1Workbook,
} from '../utils/unit1ExcelHub';

export type Unit1ActiveTool =
  | 'overview'
  | 'decision-tree'
  | 'break-even'
  | 'linear-programming'
  | 'queueing';

interface Unit1SectionProps {
  activeTool?: Unit1ActiveTool;
  defaultConceptsExpanded?: boolean;
  /** Live state when hosted inside DecisionTreeEvpiView */
  liveMatrix?: PayoffMatrixInput;
  liveTree?: DecisionTreeNode;
  liveAnalysis?: DecisionTreeAnalysis;
  liveBuilderMode?: 'matrix' | 'tree';
  hurwiczAlpha?: number;
  currency?: string;
  studyCost?: number;
  onLoadPharmaCaseStudy?: () => void;
}

const IE_FIVE_UNIT_ROADMAP = [
  {
    num: '01',
    active: true,
    ar: 'بحوث العمليات واتخاذ القرار',
    en: 'Operations Research & Decision Making',
    to: '/departments/industrial-engineering/operations-research',
  },
  {
    num: '02',
    active: false,
    ar: 'إدارة المخزون وسلسلة التوريد',
    en: 'Inventory & Supply Chain Management',
    to: '/departments/industrial-engineering/supply-chain-logistics',
  },
  {
    num: '03',
    active: false,
    ar: 'ضبط الجودة الإحصائي وستة سيجما',
    en: 'Statistical Quality Control & Six Sigma',
    to: '/departments/industrial-engineering/calculators/spc',
  },
  {
    num: '04',
    active: false,
    ar: 'دراسة العمل وقياس الزمن',
    en: 'Work Study & Time Measurement',
    to: '/departments/industrial-engineering/calculators',
  },
  {
    num: '05',
    active: false,
    ar: 'تخطيط الإنتاج والصيانة',
    en: 'Production Planning & Maintenance',
    to: '/departments/industrial-engineering/calculators/oee',
  },
] as const;

export const Unit1RoadmapAndTheorySection: React.FC<Unit1SectionProps> = ({
  activeTool = 'decision-tree',
  defaultConceptsExpanded = true,
  liveMatrix,
  liveTree,
  liveAnalysis,
  liveBuilderMode = 'matrix',
  hurwiczAlpha = 0.6,
  currency,
  studyCost = 0,
  onLoadPharmaCaseStudy,
}) => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const [conceptsOpen, setConceptsOpen] = useState(defaultConceptsExpanded);
  const [theoryOpen, setTheoryOpen] = useState(defaultConceptsExpanded);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const activeCurrency = currency || (isAr ? 'SAR' : 'USD');

  const exportContext = useMemo(() => {
    const fallbackMatrix = isAr ? PHARMA_EXPANSION_MATRIX_AR : PHARMA_EXPANSION_MATRIX_EN;
    const mat = liveMatrix ?? fallbackMatrix;
    const tr = liveTree ?? buildTreeFromMatrix(mat);
    const an = liveAnalysis ?? evaluateDecisionTree(tr);
    const sens = computeMatrixProbabilitySensitivity(mat, 20, 0);
    return { mat, tr, an, sens };
  }, [isAr, liveMatrix, liveTree, liveAnalysis]);

  const handleDownloadModel = async (
    key: 'dtree-std' | 'dtree-adv' | 'payoff' | 'breakeven' | 'product-mix' | 'queuing-mm1'
  ) => {
    setDownloadingKey(key);
    try {
      const { mat, tr, an, sens } = exportContext;
      if (key === 'dtree-std') {
        await downloadDecisionTreeWorkbook({
          lang,
          builderMode: liveBuilderMode,
          matrix: mat,
          tree: tr,
          analysis: an,
          sensitivityPoints: sens,
          sensitivityTargetLabel: mat.states[0]?.name,
          currency: activeCurrency,
          studyCost,
        });
      } else if (key === 'dtree-adv') {
        await downloadDecisionTreeAdvancedWorkbook({
          lang,
          builderMode: liveBuilderMode,
          matrix: mat,
          tree: tr,
          analysis: an,
          sensitivityPoints: sens,
          sensitivityTargetLabel: mat.states[0]?.name,
          currency: activeCurrency,
          studyCost,
        });
      } else if (key === 'payoff') {
        await downloadPayoffTableAnalyzerWorkbook({
          lang,
          matrix: mat,
          hurwiczAlpha,
          currency: activeCurrency,
          studyCost,
        });
      } else if (key === 'breakeven') {
        await downloadBreakEvenWorkbook({
          lang,
          input: {
            fixedCosts: 24000,
            variableCostPerUnit: 18,
            sellingPricePerUnit: 30,
            expectedUnits: 2800,
            targetProfit: 12000,
          },
          currency: activeCurrency,
        });
      } else if (key === 'product-mix') {
        const pmIn = isAr ? DEFAULT_PRODUCT_MIX_AR : DEFAULT_PRODUCT_MIX_EN;
        const pmRes = solveProductMix(pmIn);
        await downloadProductMixWorkbook({ lang, input: pmIn, result: pmRes });
      } else {
        await downloadQueuingMM1Workbook({
          lang,
          input: { lambda: 10, mu: 12 },
        });
      }
    } finally {
      setDownloadingKey(null);
    }
  };

  const coreConcepts = isAr
    ? [
        {
          code: '01',
          term: 'الحالات الطبيعية (States of Nature)',
          summary:
            'الظروف المستقبلية غير المؤكدة الخارجة عن سيطرة الإدارة (مثل: طلب مرتفع، طلب متوسط، أو ركود)، ولكل منها احتمال حدوث يساوي مجموعها 100%.',
        },
        {
          code: '02',
          term: 'البدائل (Alternatives)',
          summary:
            'الخيارات الاستراتيجية أو التشغيلية المتاحة أمام متخذ القرار للاختيار بينها (مثل: بناء مصنع كبير، مصنع صغير، أو الاستعانة بمقاول خارجي).',
        },
        {
          code: '03',
          term: 'القيمة المتوقعة (EMV)',
          summary:
            'متوسط العائد المالي المرجّح باحتمالات حدوث الحالات الطبيعية: EMV = Σ[P(S_j) × Payoff] − التكلفة الأولية، ويُختار البديل ذو القيمة الأعلى.',
        },
        {
          code: '04',
          term: 'ندامة الفرصة الضائعة (Regret / Opportunity Loss)',
          summary:
            'الفرق بين أفضل عائد ممكن عند تحقق حالة طبيعة معينة والعائد الفعلي للبديل المختار. القاعدة الذهبية: أقل ندامة متوقعة Min(EOL) تطابق تماماً قيمة المعلومات الكاملة EVPI.',
        },
      ]
    : [
        {
          code: '01',
          term: 'States of Nature',
          summary:
            'Uncertain future environmental outcomes outside management control (e.g., high demand, moderate growth, or recession), whose mutually exclusive probabilities sum strictly to 100%.',
        },
        {
          code: '02',
          term: 'Alternatives',
          summary:
            'Actionable strategic or operational options under executive control (e.g., expand plant, outsource production, or maintain status quo).',
        },
        {
          code: '03',
          term: 'Expected Monetary Value (EMV)',
          summary:
            'Probability-weighted average financial payoff across all states of nature minus upfront investment cost: EMV = Σ[P(S_j) × Payoff] − Cost.',
        },
        {
          code: '04',
          term: 'Regret / Opportunity Loss (EOL)',
          summary:
            'Gap between the best attainable payoff in a realized state and the chosen alternative’s payoff. Fundamental identity: Minimum Expected Opportunity Loss (Min EOL) equals EVPI.',
        },
      ];

  const unit1Tools = [
    {
      id: 'decision-tree' as const,
      icon: GitBranch,
      badge: isAr ? 'الأداة 1 · المختبر التفاعلي' : 'Tool 1 · Interactive Lab',
      title: isAr ? 'شجرة القرارات الديناميكية و EVPI' : 'Dynamic Decision Tree & EVPI',
      desc: isAr
        ? 'حساب EMV* و EPPI و EVPI ومعايير عدم التأكد ومصفوفة الندامة EOL عبر D3 وملف Excel المدقق.'
        : 'Backward-induction EMV*, EPPI, EVPI, Uncertainty Criteria & Regret Matrix with D3 & .xlsx.',
      to: '/departments/industrial-engineering/operations-research/decision-tree-evpi',
    },
    {
      id: 'break-even' as const,
      icon: Scale,
      badge: isAr ? 'الأداة 2 · نقطة الأمان' : 'Tool 2 · Profit Safety',
      title: isAr ? 'تحليل التعادل (Break-Even)' : 'Break-Even Analysis (CVP)',
      desc: isAr
        ? 'تحديد حجم الإنتاج والمبيعات الآمن لتغطية التكاليف الثابتة والمتغيرة وهامش الأمان.'
        : 'Determine exact zero-loss volume, contribution margin, and Margin of Safety.',
      to: '/departments/industrial-engineering/calculators/break-even',
    },
    {
      id: 'linear-programming' as const,
      icon: TrendingUp,
      badge: isAr ? 'الأداة 3 · تخصيص الموارد' : 'Tool 3 · Simplex / LP',
      title: isAr ? 'البرمجة الخطية (خلطة المنتجات)' : 'Linear Programming (Product Mix)',
      desc: isAr
        ? 'توزيع الموارد المحدودة (ساعات، خامات، عمالة) لتعظيم الربح أو تقليل التكلفة.'
        : 'Allocate constrained machine hours, labor, and materials to maximize profit.',
      to: '/departments/industrial-engineering/operations-research/product-mix',
    },
    {
      id: 'queueing' as const,
      icon: Clock,
      badge: isAr ? 'الأداة 4 · صفوف الانتظار' : 'Tool 4 · Queuing Theory',
      title: isAr ? 'نظرية الطوابير (M/M/1 & M/M/c)' : 'Queuing Theory (M/M/1 & M/M/c)',
      desc: isAr
        ? 'قياس إشغال الخوادم وأطوال طوابير الانتظار وتحديد العدد الأمثل لقنوات الخدمة.'
        : 'Evaluate server utilization, wait times, and optimal parallel channel staffing.',
      to: '/departments/industrial-engineering/operations-research/queueing',
    },
  ];

  const uncertaintyCriteriaList = isAr
    ? [
        {
          tag: 'Maximax',
          subtitle: 'معيار المتفائل (Optimistic)',
          rule: 'يختار البديل الذي يحقق أعلى عائد ممكن على الإطلاق: Max_i [ Max_j(Payoff_ij) ]. مناسب للفرص عالية العائد مع تقبل الخسائر المحتملة.',
        },
        {
          tag: 'Maximin',
          subtitle: 'معيار المتحفظ / والد (Conservative Wald)',
          rule: 'يفترض الأسوأ ويختار البديل صاحب أفضل «أسوأ نتيجة»: Max_i [ Min_j(Payoff_ij) ]. يحمي استمرارية المنشأة وقت الأزمات.',
        },
        {
          tag: 'Laplace',
          subtitle: 'معيار تساوي الاحتمالات (Equal Likelihood)',
          rule: 'بغياب بيانات الاحتمال، يساوي بين جميع الحالات (1/n) ويختار أعلى متوسط حسابي: Max_i [ Σ Payoff_ij / n ].',
        },
        {
          tag: 'Hurwicz (α)',
          subtitle: 'معيار الواقعية المرجّحة (Realism Index)',
          rule: 'يمزج بين التفاؤل والتحفظ عبر معامل α ∈ [0,1]: H_i = α·Max_i + (1−α)·Min_i. عندما α=1 يطابق Maximax وعندما α=0 يطابق Maximin.',
        },
      ]
    : [
        {
          tag: 'Maximax',
          subtitle: 'Optimistic Criterion',
          rule: 'Maximizes the maximum attainable payoff: Max_i [ Max_j(Payoff_ij) ]. Fits aggressive growth bets accepting downside swings.',
        },
        {
          tag: 'Maximin',
          subtitle: 'Conservative Wald Criterion',
          rule: 'Protects downside by picking the best worst-case outcome: Max_i [ Min_j(Payoff_ij) ]. Standard for solvency protection.',
        },
        {
          tag: 'Laplace',
          subtitle: 'Equal Likelihood Criterion',
          rule: 'Assigns equal weights (1/n) across all states and maximizes the arithmetic mean: Max_i [ Σ Payoff_ij / n ].',
        },
        {
          tag: 'Hurwicz (α)',
          subtitle: 'Weighted Realism Criterion',
          rule: 'Blends best and worst payoffs via optimism index α ∈ [0,1]: H_i = α·Max_i + (1−α)·Min_i.',
        },
      ];

  const excelHubItems = [
    {
      key: 'dtree-adv' as const,
      filename: 'Decision_Tree_Advanced.xlsx',
      title: isAr ? 'نموذج شجرة القرارات المتقدم' : 'Advanced Decision Tree Workbook',
      desc: isAr
        ? 'للتحليل متعدد المراحل مع طي القيم EMV* وحساسية ±10%/±20% وفحص CHK.'
        : 'Multi-stage rollback EMV*, ±10%/±20% sensitivity shifts, and CHK gate.',
    },
    {
      key: 'payoff' as const,
      filename: 'Payoff_Table_Analyzer.xlsx',
      title: isAr ? 'محلل مصفوفات العائد وعدم التأكد' : 'Payoff Table & Uncertainty Analyzer',
      desc: isAr
        ? 'يحسب آلياً Maximax و Maximin و Laplace و Hurwicz (α) مع EMV و EVPI و EOL.'
        : 'Computes Maximax, Maximin, Laplace, Hurwicz (α) alongside EMV, EVPI & EOL.',
    },
    {
      key: 'dtree-std' as const,
      filename: 'MuhkamWare_Decision_Tree_Model.xlsx',
      title: isAr ? 'نموذج القرار القياسي (4 أوراق)' : 'Standard Decision Tree Model',
      desc: isAr
        ? 'المرجع الأساسي لأوراق Inputs و Calculations و Sensitivity Analysis و CHK.'
        : 'Flagship 4-sheet workbook linking Inputs, Calculations, Sensitivity & CHK.',
    },
    {
      key: 'breakeven' as const,
      filename: 'MuhkamWare_BreakEven_Model.xlsx',
      title: isAr ? 'نموذج نقطة التعادل (Break-Even)' : 'Break-Even & CVP Model',
      desc: isAr
        ? 'يضم نقطة التعادل بالوحدات والقيمة، هامش الأمان MOS%، وورقة Chart Data و CHK.'
        : 'Includes BEP units & revenue, MOS%, live formula Chart Data sheet & CHK.',
    },
    {
      key: 'product-mix' as const,
      filename: 'OptiTools_03_ProductMix_v1.0.xlsx',
      title: isAr ? 'نموذج البرمجة الخطية (Simplex LP)' : 'Linear Programming (Product Mix)',
      desc: isAr
        ? 'حل خلطة المنتجات المثلى، استغلال الموارد وأسعار الظل وتحليل الحساسية و CHK.'
        : 'Product Mix optimization, bottleneck shadow prices, sensitivity & CHK gate.',
    },
    {
      key: 'queuing-mm1' as const,
      filename: 'MuhkamWare_Queuing_Model.xlsx',
      title: isAr ? 'نموذج نظرية الطوابير (M/M/1 & Sensitivity)' : 'M/M/1 Queuing & Sensitivity Model',
      desc: isAr
        ? 'حساب ρ و L و W و Lq مع تنبيه الاستقرار التلقائي ومحاكاة تغيّر معدل الخدمة μ و CHK.'
        : 'Calculates ρ, L, W, Lq with automated collapse alerts, μ sensitivity & CHK.',
    },
  ];

  return (
    <section className="my-6 bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
      {/* 5-Unit Industrial Engineering Roadmap Strip */}
      <div className="space-y-2.5 pb-5 border-b border-[#EFECE4]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#9E7823] inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'خارطة طريق قسم الهندسة الصناعية (5 وحدات متكاملة)'
                : 'Industrial Engineering 5-Unit Master Roadmap'}
            </span>
          </p>
          <span className="text-[11px] font-mono-num text-[#5A6B7C]">
            {isAr ? 'التركيز الحالي: الوحدة الأولى' : 'Active Focus: Unit 01'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {IE_FIVE_UNIT_ROADMAP.map((u) => (
            <Link
              key={u.num}
              to={localizedPath(u.to)}
              className={`p-3 border transition-colors flex flex-col justify-between gap-1 ${
                u.active
                  ? 'bg-[#122D4A] border-[#122D4A] text-white'
                  : 'bg-[#FAF9F6] border-[#E3E0D8] text-[#3B4E62] hover:border-[#122D4A]'
              }`}
            >
              <span
                className={`text-[10px] font-mono-num font-bold ${
                  u.active ? 'text-[#E6C770]' : 'text-[#9E7823]'
                }`}
              >
                {isAr ? `الوحدة ${u.num}` : `Unit ${u.num}`}
              </span>
              <span className="text-xs font-bold leading-snug">
                {isAr ? u.ar : u.en}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Unit 1 Header: Quantitative Decision Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold text-[#9E7823]">
            {isAr
              ? 'الوحدة الأولى · بحوث العمليات واتخاذ القرار'
              : 'Unit 01 · Operations Research & Decision Making'}
          </p>
          <h2 className="text-2xl font-bold text-[#122D4A]">
            {isAr
              ? 'تحليل القرارات الكمي (Quantitative Decision Analysis)'
              : 'Quantitative Decision Analysis'}
          </h2>
          <p className="text-xs font-bold text-[#0B5394]">
            {isAr
              ? 'الأدوات الكمية لاتخاذ القرارات الإدارية والهندسية'
              : 'Quantitative Tools for Managerial & Engineering Decisions'}
          </p>
          <blockquote className="text-sm text-[#3B4E62] leading-relaxed bg-[#FAF9F6] border-s-2 border-[#C89B3C] px-4 py-3">
            {isAr
              ? '«في عالم الأعمال، لا نملك رفاهية التخمين. تعتمد الهندسة الصناعية على تحويل البيانات الغامضة إلى قرارات رقمية دقيقة. في هذه الوحدة، ستتعلم كيف تختار البديل الأمثل تحت ظروف المخاطرة وعدم التأكد، وكيف تحدد حجم إنتاجك الآمن، وكيف توزع مواردك المحدودة بأفضل طريقة ممكنة.»'
              : '“In modern operations, guesswork is a liability. Industrial engineering transforms ambiguous uncertainty into rigorous numerical decisions—helping you choose optimal strategies under risk and uncertainty, lock in break-even production safety, and allocate constrained resources.”'}
          </blockquote>
        </div>

        {/* 3 Unit 1 Flagship Tools Links */}
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs font-bold text-[#122D4A]">
            {isAr
              ? 'المختبر التفاعلي وأدوات الوحدة الأولى:'
              : 'Interactive Lab & Unit 01 Core Tools:'}
          </p>
          <div className="space-y-2">
            {unit1Tools.map((tool) => {
              const Icon = tool.icon;
              const isCurrent = activeTool === tool.id;
              return (
                <Link
                  key={tool.id}
                  to={localizedPath(tool.to)}
                  className={`block p-3 border transition-colors ${
                    isCurrent
                      ? 'bg-[#EEF4FB] border-[#122D4A]'
                      : 'bg-[#FAF9F6] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <Icon className="w-4 h-4 text-[#9E7823] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-semibold text-[#9E7823]">
                          {tool.badge}
                        </p>
                        <p className="text-xs font-bold text-[#122D4A]">
                          {tool.title}
                        </p>
                        <p className="text-[11px] text-[#4A5E73] leading-relaxed mt-0.5">
                          {tool.desc}
                        </p>
                      </div>
                    </div>
                    <ForwardArrow className="w-3.5 h-3.5 text-[#122D4A] shrink-0 mt-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Theoretical Deep Dive: Risk vs Uncertainty + 4 Criteria */}
      <div className="pt-4 border-t border-[#EFECE4] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#0B5394]" />
            <h3 className="text-sm font-bold text-[#122D4A]">
              {isAr
                ? 'القسم النظري: المخاطرة مقابل عدم التأكد ومعايير اتخاذ القرار (Maximax, Maximin, Laplace, Hurwicz)'
                : 'Theory: Risk vs. Uncertainty & Non-Probabilistic Criteria (Maximax, Maximin, Laplace, Hurwicz)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setTheoryOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5394] hover:text-[#122D4A]"
          >
            <span>
              {theoryOpen
                ? isAr
                  ? 'طي الإطار النظري'
                  : 'Collapse Theory'
                : isAr
                ? 'عرض الإطار النظري والمعايير'
                : 'Expand Theory & Criteria'}
            </span>
            {theoryOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {theoryOpen && (
          <div className="space-y-4">
            {/* Risk vs Uncertainty Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-1.5">
                <p className="text-[11px] font-mono-num font-bold text-[#137333]">
                  {isAr ? 'بيئة 01 · اليقين التام (Certainty)' : 'Environment 01 · Certainty'}
                </p>
                <p className="text-xs font-bold text-[#122D4A]">
                  {isAr ? 'معلومة واحدة مؤكدة (P = 100%)' : 'Known Single Outcome (P = 100%)'}
                </p>
                <p className="text-xs text-[#3B4E62] leading-relaxed">
                  {isAr
                    ? 'نتائج كل بديل معروفة بدقة مسبقة؛ يقتصر القرار على المقارنة المباشرة أو البرمجة الخطية الحتمية.'
                    : 'Every payoff is known with certainty; selection reduces to deterministic comparison or Linear Programming.'}
                </p>
              </div>
              <div className="bg-[#EEF4FB] border border-[#D3E0EE] p-4 space-y-1.5">
                <p className="text-[11px] font-mono-num font-bold text-[#0B5394]">
                  {isAr ? 'بيئة 02 · تحت المخاطرة (Under Risk)' : 'Environment 02 · Under Risk'}
                </p>
                <p className="text-xs font-bold text-[#122D4A]">
                  {isAr ? 'احتمالات موضوعية معروفة (EMV & EVPI)' : 'Known Probabilities (EMV & EVPI)'}
                </p>
                <p className="text-xs text-[#3B4E62] leading-relaxed">
                  {isAr
                    ? 'توجد بيانات تاريخية أو توزيعات احتمالية P(S_j)؛ نستخدم القيمة المتوقعة EMV والندم المتوقع EOL وقيمة المعلومات الكاملة EVPI.'
                    : 'Historical or expert state probabilities exist; decisions optimize EMV, EOL, and price information via EVPI.'}
                </p>
              </div>
              <div className="bg-[#FFFDF6] border border-[#E6C770] p-4 space-y-1.5">
                <p className="text-[11px] font-mono-num font-bold text-[#9E7823]">
                  {isAr ? 'بيئة 03 · عدم التأكد (Uncertainty)' : 'Environment 03 · Uncertainty'}
                </p>
                <p className="text-xs font-bold text-[#122D4A]">
                  {isAr ? 'غياب الاحتمالات (Maximax / Maximin...)' : 'Unknown Probabilities (4 Criteria)'}
                </p>
                <p className="text-xs text-[#3B4E62] leading-relaxed">
                  {isAr
                    ? 'عند دخول أسواق جديدة أو أزمات لا تتوافر لها احتمالات موثوقة، يعتمد المدير على سلوكه تجاه المخاطرة عبر المعايير الأربعة أدناه.'
                    : 'When probabilities cannot be assigned credibly, managers rely on risk posture rules: Maximax, Maximin, Laplace, or Hurwicz.'}
                </p>
              </div>
            </div>

            {/* 4 Criteria Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {uncertaintyCriteriaList.map((crit) => (
                <article
                  key={crit.tag}
                  className="bg-white border border-[#E3E0D8] p-4 space-y-1.5"
                >
                  <p className="font-mono-num text-xs font-bold text-[#9E7823]">{crit.tag}</p>
                  <h4 className="text-xs font-bold text-[#122D4A]">{crit.subtitle}</h4>
                  <p className="text-xs text-[#3B4E62] leading-relaxed">{crit.rule}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4 Explained Core Concepts */}
      <div className="pt-4 border-t border-[#EFECE4]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#9E7823]" />
            <h3 className="text-sm font-bold text-[#122D4A]">
              {isAr
                ? 'المفاهيم الأساسية في اتخاذ القرار تحت المخاطرة'
                : 'Core Decision Analysis Concepts Under Risk'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setConceptsOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5394] hover:text-[#122D4A]"
          >
            <span>
              {conceptsOpen
                ? isAr
                  ? 'طي المفاهيم'
                  : 'Collapse'
                : isAr
                ? 'عرض المفاهيم الأربعة'
                : 'Expand 4 Concepts'}
            </span>
            {conceptsOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {conceptsOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {coreConcepts.map((c) => (
              <article
                key={c.code}
                className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-1.5"
              >
                <span className="font-mono-num text-[11px] font-bold text-[#9E7823]">
                  {c.code}
                </span>
                <h4 className="text-xs font-bold text-[#122D4A]">{c.term}</h4>
                <p className="text-xs text-[#3B4E62] leading-relaxed">{c.summary}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Unit 1 Excel Hub (Download Center) */}
      <div className="pt-5 border-t border-[#EFECE4] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#137333]" />
            <h3 className="text-sm font-bold text-[#122D4A]">
              {isAr
                ? 'مركز التحميل الهندسي (Excel Hub — قوالب محمية بمعادلات حية)'
                : 'Unit 01 Excel Hub (Partially Protected Workbooks with Live Formulas)'}
            </h3>
          </div>
          <span className="text-[11px] font-mono-num text-[#5A6B7C]">
            {isAr ? '6 ملفات .xlsx مدققة' : '6 Audited .xlsx Workbooks'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {excelHubItems.map((item) => {
            const busy = downloadingKey === item.key;
            return (
              <div
                key={item.key}
                className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <p dir="ltr" className="font-mono-num text-[11px] font-bold text-[#0B5394] break-all">
                    {item.filename}
                  </p>
                  <h4 className="text-xs font-bold text-[#122D4A]">{item.title}</h4>
                  <p className="text-[11px] text-[#4A5E73] leading-relaxed">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadModel(item.key)}
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {busy
                      ? isAr
                        ? 'جاري التجهيز...'
                        : 'Exporting...'
                      : isAr
                      ? 'تحميل النموذج (.xlsx)'
                      : 'Download .xlsx'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real Case Study: Pharmaceutical Factory Line Expansion */}
      <div className="pt-5 border-t border-[#EFECE4]">
        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E3E0D8] pb-4">
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#9E7823] inline-flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'دراسة حالة صناعية واقعية · مصنع أدوية' : 'Real Industrial Case Study · Pharma Plant'}
                </span>
              </p>
              <h3 className="text-base sm:text-lg font-bold text-[#122D4A]">
                {isAr
                  ? 'قرار توسعة خط إنتاج في مصنع أدوية'
                  : 'Pharmaceutical Production Line Expansion Decision'}
              </h3>
            </div>

            {onLoadPharmaCaseStudy ? (
              <button
                type="button"
                onClick={onLoadPharmaCaseStudy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#9E7823] text-white hover:bg-[#7A5B11] transition-colors shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'تشغيل دراسة الحالة في الحاسبة الآن' : 'Load Case Study into Lab'}
                </span>
              </button>
            ) : (
              <Link
                to={localizedPath(
                  '/departments/industrial-engineering/operations-research/decision-tree-evpi?preset=pharma'
                )}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#9E7823] text-white hover:bg-[#7A5B11] transition-colors shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'فتح دراسة الحالة في المختبر التفاعلي' : 'Open Case Study in Interactive Lab'}
                </span>
              </Link>
            )}
          </div>

          <p className="text-xs sm:text-sm text-[#3B4E62] leading-relaxed">
            {isAr
              ? 'يدرس مجلس إدارة مصنع أدوية ثلاثة بدائل استثمارية لمواجهة طلب تصدير محتمل: (1) بناء خط تعقيم عالي الطاقة بتكلفة أولية 120,000، (2) خط تعبئة معياري مرن بتكلفة 60,000، أو (3) التصنيع التعاقدي الخارجي (CMO) بتكلفة 10,000؛ وذلك في ظل ثلاث حالات سوقية: طلب دوائي مرتفع (45%)، نمو مستقر (35%)، أو تباطؤ تنظيمي (20%).'
              : 'A pharmaceutical manufacturer evaluates three strategic options: (1) High-Capacity Sterile Line ($120k upfront), (2) Modular Packaging Line ($60k), or (3) Contract Manufacturing CMO ($10k), facing three regulatory/market demand states: High Export Demand (45%), Stable Growth (35%), and Slowdown (20%).'}
          </p>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-white border border-[#E3E0D8] p-3">
              <p className="text-[11px] text-[#5A6B7C]">
                {isAr ? 'الأمثل حسب EMV* (خط التعقيم)' : 'EMV* Optimal (Sterile Line)'}
              </p>
              <p dir="ltr" className="text-base font-bold font-mono-num text-[#137333] mt-0.5">
                353,500
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-3">
              <p className="text-[11px] text-[#5A6B7C]">
                {isAr ? 'الأمثل تحفظاً Maximin (CMO)' : 'Conservative Maximin (CMO)'}
              </p>
              <p dir="ltr" className="text-base font-bold font-mono-num text-[#122D4A] mt-0.5">
                150,000
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-3">
              <p className="text-[11px] text-[#5A6B7C]">
                {isAr ? 'أعلى متوسط Laplace (المعياري)' : 'Laplace Choice (Modular)'}
              </p>
              <p dir="ltr" className="text-base font-bold font-mono-num text-[#0B5394] mt-0.5">
                260,000
              </p>
            </div>
            <div className="bg-[#FFFDF6] border border-[#E6C770] p-3">
              <p className="text-[11px] text-[#7A5B11]">
                {isAr ? 'سقف دراسة الجدوى (EVPI = Min EOL)' : 'Max Study Budget (EVPI)'}
              </p>
              <p dir="ltr" className="text-base font-bold font-mono-num text-[#9E7823] mt-0.5">
                96,500
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 5-Question Applied Quiz */}
      <Unit1AppliedQuiz isAr={isAr} />
    </section>
  );
};

interface QuizQuestion {
  id: number;
  qAr: string;
  qEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIdx: number;
  expAr: string;
  expEn: string;
}

const UNIT1_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    qAr: 'ما الفرق الجوهري بين اتخاذ القرار «تحت المخاطرة (Risk)» واتخاذ القرار «تحت عدم التأكد (Uncertainty)»؟',
    qEn: 'What is the core distinction between decision-making under Risk vs. under Uncertainty?',
    optionsAr: [
      'تحت المخاطرة نعرف احتمالات الحالات الطبيعية، أما تحت عدم التأكد فلا تتوفر احتمالات موثوقة.',
      'تحت المخاطرة تكون جميع العوائد موجبة دائماً، وتحت عدم التأكد تكون سالبة.',
      'لا يوجد فرق رياضي بينهما وكلاهما يستخدم Maximax فقط.',
      'عدم التأكد يستخدم البرمجة الخطية بينما المخاطرة تستخدم نقطة التعادل.',
    ],
    optionsEn: [
      'Under Risk, state probabilities are known; under Uncertainty, credible probabilities are unavailable.',
      'Under Risk payoffs are always positive; under Uncertainty they are negative.',
      'Both strictly apply Maximax without numeric differences.',
      'Uncertainty requires Linear Programming whereas Risk only uses Break-Even.',
    ],
    correctIdx: 0,
    expAr:
      'صحيح! توفر الاحتمالات ينقل المسألة من بيئة عدم التأكد (Maximax/Maximin/Laplace/Hurwicz) إلى بيئة المخاطرة (EMV/EOL/EVPI).',
    expEn:
      'Correct! Credible state probabilities move the problem from Uncertainty criteria to Risk analysis (EMV, EOL, EVPI).',
  },
  {
    id: 2,
    qAr: 'في مصفوفة عوائد مصنع الأدوية، إذا كان لدى الشركة تحفظ شديد تجاه الخسارة أثناء الركود التنظيمي، أي معيار تستخدم؟',
    qEn: 'When a pharmaceutical board prioritizes protecting against worst-case recession loss without relying on probabilities, which criterion fits best?',
    optionsAr: [
      'Maximax (المتفائل)',
      'Maximin (معيار والد المتحفظ)',
      'Laplace',
      'نقطة التعادل الحدية',
    ],
    optionsEn: [
      'Maximax (Optimistic)',
      'Maximin (Conservative Wald)',
      'Laplace',
      'Marginal Break-Even',
    ],
    correctIdx: 1,
    expAr:
      'صحيح! معيار Maximin يفحص أسوأ نتيجة لكل بديل ويختار أعلى حد أدنى لحماية استمرارية الشركة.',
    expEn:
      'Correct! Maximin evaluates the minimum payoff of each alternative and picks the best worst-case protection.',
  },
  {
    id: 3,
    qAr: 'إذا كان أفضل عائد لبديل معين = 400,000 وأسوأ عائد له = 100,000، ومعامل التفاؤل Hurwicz α = 0.70، فكم تبلغ قيمة Hurwicz؟',
    qEn: 'If an alternative has max payoff = 400,000 and min payoff = 100,000 with Hurwicz α = 0.70, what is its Hurwicz score?',
    optionsAr: ['250,000', '310,000', '280,000', '340,000'],
    optionsEn: ['250,000', '310,000', '280,000', '340,000'],
    correctIdx: 1,
    expAr:
      'صحيح! المعادلة: (0.70 × 400,000) + (0.30 × 100,000) = 280,000 + 30,000 = 310,000.',
    expEn:
      'Correct! Formula: (0.70 × 400,000) + (0.30 × 100,000) = 280,000 + 30,000 = 310,000.',
  },
  {
    id: 4,
    qAr: 'بلغت قيمة المعلومات الكاملة EVPI لمشروع توسعة مصنع الأدوية 96,500، وعرض مكتب استشاري دراسة سوق بتكلفة 110,000. ما القرار الهندسي السليم؟',
    qEn: 'If EVPI for the plant expansion equals 96,500 and a consultant charges 110,000 for a demand study, what should management decide?',
    optionsAr: [
      'الموافقة على الدراسة لأن العائد الإجمالي للمصنع أكبر من 110,000.',
      'رفض الدراسة لأن تكلفتها (110,000) تتجاوز السقف الأعلى لقيمة المعلومات (EVPI = 96,500).',
      'تخفيض مجموع الاحتمالات إلى 80% لتعويض التكلفة.',
      'التوقف عن الإنتاج فوراً.',
    ],
    optionsEn: [
      'Approve the study because gross factory payoff exceeds 110,000.',
      'Reject the study because its fee (110,000) exceeds the maximum ceiling EVPI (96,500).',
      'Reduce state probabilities to 80% to offset fees.',
      'Shut down operations immediately.',
    ],
    correctIdx: 1,
    expAr:
      'صحيح! قيمة المعلومات الكاملة EVPI (والمطابقة لـ Min EOL) هي السقف الأعلى المطلق لتكلفة أي دراسة أو بحث سوقي.',
    expEn:
      'Correct! EVPI (= Min EOL) is the strict economic ceiling for any market research or consulting engagement.',
  },
  {
    id: 5,
    qAr: 'في تحليل التعادل (Break-Even)، إذا كانت التكاليف الثابتة FC = 24,000، سعر البيع P = 30، والتكلفة المتغيرة VC = 18، والمبيعات المتوقعة Q = 2,500 وحدة، فكم نقطة التعادل وكم هامش الأمان (MOS) بالوحدات؟',
    qEn: 'In Break-Even analysis, if FC = 24,000, Selling Price P = 30, Variable Cost VC = 18, and Expected Volume Q = 2,500, what are BEP Units and Margin of Safety (MOS) Units?',
    optionsAr: [
      'نقطة التعادل = 2,000 وحدة، وهامش الأمان = 500 وحدة (20%).',
      'نقطة التعادل = 1,200 وحدة، وهامش الأمان = 1,300 وحدة.',
      'نقطة التعادل = 800 وحدة، وهامش الأمان = 1,700 وحدة.',
      'لا يمكن الوصول للتعادل لأن هامش المساهمة سالب.',
    ],
    optionsEn: [
      'BEP = 2,000 units and Margin of Safety = 500 units (20%).',
      'BEP = 1,200 units and MOS = 1,300 units.',
      'BEP = 800 units and MOS = 1,700 units.',
      'Break-even is unreachable because CM is negative.',
    ],
    correctIdx: 0,
    expAr:
      'صحيح! هامش المساهمة CM = 30 - 18 = 12، إذن نقطة التعادل = 24,000 / 12 = 2,000 وحدة، وهامش الأمان = 2,500 - 2,000 = 500 وحدة (20% من المبيعات).',
    expEn:
      'Correct! CM = 30 - 18 = 12 -> BEP = 24,000 / 12 = 2,000 units, and MOS = 2,500 - 2,000 = 500 units (20%).',
  },
];

const Unit1AppliedQuiz: React.FC<{ isAr: boolean }> = ({ isAr }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const score = useMemo(
    () =>
      UNIT1_QUIZ_QUESTIONS.reduce(
        (acc, q) => (answers[q.id] === q.correctIdx ? acc + 1 : acc),
        0
      ),
    [answers]
  );

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="pt-5 border-t border-[#EFECE4] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#0B5394]" />
          <h3 className="text-sm font-bold text-[#122D4A]">
            {isAr
              ? 'الاختبار القصير التطبيقي للوحدة الأولى (5 أسئلة)'
              : 'Unit 01 Applied Knowledge Check (5 Questions)'}
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono-num">
          {submitted && (
            <span
              className={`px-3 py-1 font-bold border inline-flex items-center gap-1.5 ${
                score >= 4
                  ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#0F5C29]'
                  : 'bg-[#FFFDF6] border-[#E6C770] text-[#7A5B11]'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>
                {isAr ? `النتيجة: ${score} / 5` : `Score: ${score} / 5`}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={resetQuiz}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'إعادة' : 'Reset'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {UNIT1_QUIZ_QUESTIONS.map((q) => {
          const picked = answers[q.id];
          const options = isAr ? q.optionsAr : q.optionsEn;
          const isCorrect = picked === q.correctIdx;

          return (
            <div
              key={q.id}
              className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-2.5"
            >
              <p className="text-xs font-bold text-[#122D4A]">
                <span className="font-mono-num text-[#9E7823] me-1.5">
                  Q{q.id}.
                </span>
                {isAr ? q.qAr : q.qEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {options.map((opt, idx) => {
                  const isSelected = picked === idx;
                  const showRight = submitted && idx === q.correctIdx;
                  const showWrong = submitted && isSelected && idx !== q.correctIdx;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                      }
                      className={`text-start p-2.5 text-xs border transition-colors flex items-start gap-2 ${
                        showRight
                          ? 'bg-[#E6F4EA] border-[#137333] text-[#0F5C29] font-semibold'
                          : showWrong
                          ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                          : isSelected
                          ? 'bg-[#EEF4FB] border-[#122D4A] text-[#122D4A] font-semibold'
                          : 'bg-white border-[#E3E0D8] text-[#3B4E62] hover:border-[#122D4A]'
                      }`}
                    >
                      <span className="font-mono-num font-bold shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`flex items-start gap-2 text-[11px] p-2.5 border ${
                    isCorrect
                      ? 'bg-[#E6F4EA]/60 border-[#9CD4AC] text-[#0F5C29]'
                      : 'bg-[#FFFDF6] border-[#E6C770] text-[#7A5B11]'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  )}
                  <span>{isAr ? q.expAr : q.expEn}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#5A6B7C] font-mono-num">
          {isAr
            ? `أجبت على ${answeredCount} من أصل 5 أسئلة`
            : `Answered ${answeredCount} of 5 questions`}
        </span>
        {!submitted && (
          <button
            type="button"
            disabled={answeredCount === 0}
            onClick={() => setSubmitted(true)}
            className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-40 transition-colors cursor-pointer"
          >
            {isAr ? 'تصحيح الاختبار وعرض النتيجة' : 'Grade Quiz & View Answers'}
          </button>
        )}
      </div>
    </div>
  );
};

export const Unit1ProfessionalGuidelinesSection: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const guidelines = isAr
    ? [
        {
          icon: Compass,
          step: '01 · الاستخدام',
          title: 'متى تستخدم شجرة القرارات؟',
          tone: 'border-[#E3E0D8] bg-white',
          accent: 'text-[#122D4A]',
          points: [
            'عند المفاضلة بين استثمارات رأسمالية أو عقود توريد متعددة تحت طلب مستقبلي غير مؤكد.',
            'عند وجود قرارات متسلسلة على مراحل (مثل: إجراء دراسة سوق تجريبية ← ثم اتخاذ قرار الإطلاق أو التوقف).',
            'عند الحاجة لتسعير قيمة الحد من عدم اليقين قبل دفع أموال لأبحاث السوق أو المستشارين.',
          ],
        },
        {
          icon: AlertTriangle,
          step: '02 · الحذر المنهجي',
          title: 'محاذير الاستخدام (تجنّب التخمين)',
          tone: 'border-[#E6C770] bg-[#FFFDF6]',
          accent: 'text-[#7A5B11]',
          points: [
            'لا تعتمد على التخمين الأعمى في تقدير الاحتمالات؛ القاعدة الهندسية: مدخلات عشوائية تعني قرارات مضللة.',
            'استند إلى بيانات المبيعات التاريخية، سجلات الموردين الفعلية، أو تقديرات خبراء موثقة (Expert Elicitation).',
            'اختبر صلابة التوصية عبر تبديل الاحتمالات ±10% ومراقبة معامل الاختلاف (CV%) لاحتمال التباين الحاد.',
          ],
        },
        {
          icon: Briefcase,
          step: '03 · التطبيق الإداري',
          title: 'إقناع الإدارة بميزانيات الدراسات',
          tone: 'border-[#9CD4AC] bg-[#E6F4EA]/35',
          accent: 'text-[#0F5C29]',
          points: [
            'استخدم قيمة EVPI كحجة مالية حاسمة أمام الإدارة العليا لتحديد سقف ميزانية دراسة الجدوى أو استشارة السوق.',
            'إذا كانت EVPI = 120,000 وتكلفة الدراسة = 45,000، فالدراسة ذات جدوى اقتصادية صافية (الفائض المحتمل حتى 75,000).',
            'ارفق ملف MuhkamWare_Decision_Tree_Model.xlsx أو Payoff_Table_Analyzer.xlsx مع أوراق Sensitivity و CHK لتوثيق شفافية القرار.',
          ],
        },
      ]
    : [
        {
          icon: Compass,
          step: '01 · Deployment',
          title: 'When to Use Decision Trees',
          tone: 'border-[#E3E0D8] bg-white',
          accent: 'text-[#122D4A]',
          points: [
            'Capital expansion, supplier sourcing, or capacity decisions facing uncertain market demand.',
            'Sequential staged commitments (e.g., run a pilot study first, then scale or abort based on findings).',
            'Quantifying the financial ceiling for market intelligence or risk-mitigation contracts.',
          ],
        },
        {
          icon: AlertTriangle,
          step: '02 · Caution',
          title: 'Avoiding Blind Guesswork',
          tone: 'border-[#E6C770] bg-[#FFFDF6]',
          accent: 'text-[#7A5B11]',
          points: [
            'Never assign arbitrary probabilities without empirical grounding (Garbage In, Garbage Out).',
            'Anchor state probabilities in historical demand data, supplier lead-time logs, or structured expert elicitation.',
            'Stress-test every commitment with ±10% probability shifts and review CV% dispersion before executive sign-off.',
          ],
        },
        {
          icon: Briefcase,
          step: '03 · Governance',
          title: 'Executive Study Budget Justification',
          tone: 'border-[#9CD4AC] bg-[#E6F4EA]/35',
          accent: 'text-[#0F5C29]',
          points: [
            'Use EVPI as an objective financial cap when requesting executive budgets for feasibility or market studies.',
            'If EVPI = 120,000 and a vendor study costs 45,000, the research ceiling supports approval; fees above EVPI destroy value.',
            'Attach MuhkamWare_Decision_Tree_Model.xlsx or Payoff_Table_Analyzer.xlsx (with Sensitivity and CHK sheets) to board decision memos.',
          ],
        },
      ];

  return (
    <section className="mt-10 bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-5">
      <div className="pb-4 border-b border-[#EFECE4]">
        <p className="text-xs font-semibold text-[#9E7823] mb-1">
          {isAr
            ? 'الخطوة 4 · الدليل المهني والتنفيذي للوحدة الأولى'
            : 'Step 4 · Professional Guidelines & Executive Governance'}
        </p>
        <h2 className="text-xl font-bold text-[#122D4A]">
          {isAr
            ? 'إرشادات الاستخدام العملي وحوكمة القرارات في الشركات والمصانع'
            : 'Practical Usage Rules, Cautions & Boardroom Budget Justification'}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {guidelines.map((g) => {
          const Icon = g.icon;
          return (
            <article key={g.step} className={`border p-5 space-y-3 ${g.tone}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono-num font-bold text-[#9E7823]">
                  {g.step}
                </span>
                <Icon className={`w-4 h-4 ${g.accent}`} />
              </div>
              <h3 className={`text-base font-bold ${g.accent}`}>{g.title}</h3>
              <ul className="space-y-2 text-xs text-[#3B4E62] leading-relaxed">
                {g.points.map((pt) => (
                  <li key={pt}>· {pt}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
};

import Decimal from 'decimal.js';

export type TreeNodeType = 'decision' | 'chance' | 'terminal';

export interface DecisionTreeNode {
  id: string;
  type: TreeNodeType;
  label: string;
  /** Immediate cash flow on the branch entering this node (e.g., -20000 for cost, 0 default) */
  branchCashFlow: number;
  /** Probability on the branch entering this node (used only when parent is 'chance', 0..1) */
  probability: number;
  /** Terminal payoff at leaf nodes (used when type === 'terminal') */
  payoff: number;
  /** Optional shared event group key so identical market states across alternatives correlate under EVPI */
  sharedEventGroup?: string;
  /** Optional index into shared state (e.g., 0 = High, 1 = Low) when part of sharedEventGroup */
  sharedStateIndex?: number;
  children: DecisionTreeNode[];
}

export interface EvaluatedNode {
  id: string;
  type: TreeNodeType;
  label: string;
  branchCashFlow: number;
  probability: number;
  /** Expected value of node BEFORE adding incoming branchCashFlow */
  ev: number;
  /** Total value from parent's perspective = branchCashFlow + ev */
  totalFromParent: number;
  optimalChildId: string | null;
  probSum: number | null;
  probValid: boolean;
  children: EvaluatedNode[];
}

export interface EVPIBreakdownScenario {
  label: string;
  probability: number;
  bestAlternativeLabel: string;
  bestPayoff: number;
}

export interface ProbabilitySensitivityPoint {
  p0: number; // 0..1 for swept state/branch probability
  bestAltLabel: string;
  bestAltIndex: number;
  emvStar: number;
  eppi: number;
  evpi: number;
  /** EMV of each top-level alternative at this swept probability */
  altEmvs?: number[];
}

export interface ChanceNodeBranchInfo {
  index: number;
  id: string;
  label: string;
  probability: number;
}

export interface ChanceNodeInfo {
  id: string;
  label: string;
  branches: ChanceNodeBranchInfo[];
}

export interface SensitivitySwitch {
  fromLabel: string;
  toLabel: string;
  thresholdProb: number;
  fromStepProb: number;
  toStepProb: number;
}

export interface TreeSensitivityResult {
  points: ProbabilitySensitivityPoint[];
  rootAlternativeLabels: string[];
  baselineProb: number;
}

export interface DecisionTreeAnalysis {
  valid: boolean;
  errorCode?: 'EMPTY_TREE' | 'INVALID_PROBABILITY_SUM' | 'NEGATIVE_PROBABILITY' | 'INVALID_NUMBER';
  invalidChanceNodeLabels: string[];
  evaluatedRoot: EvaluatedNode | null;
  emvStar: number;
  bestRootDecisionLabel: string;
  eppi: number;
  evpi: number;
  evpiRatioPercent: number;
  /** Per-scenario optimal choice under perfect information (when shared states or root chance events exist) */
  scenarios: EVPIBreakdownScenario[];
  minTerminalTotal: number;
  maxTerminalTotal: number;
  nodeCount: number;
  terminalCount: number;
}

export interface PayoffMatrixInput {
  decisionLabel: string;
  alternatives: { name: string; upfrontCost: number }[];
  states: { name: string; probability: number }[];
  /** payoffs[altIndex][stateIndex] (gross payoff before upfrontCost) */
  payoffs: number[][];
}

export const DEFAULT_MATRIX_AR: PayoffMatrixInput = {
  decisionLabel: 'قرار التوسع الاستراتيجي',
  alternatives: [
    { name: 'توسعة المصنع بالكامل', upfrontCost: 0 },
    { name: 'الاستعانة بمقاول خارجي', upfrontCost: 0 },
    { name: 'الإبقاء على الوضع الحالي', upfrontCost: 0 },
  ],
  states: [
    { name: 'طلب مرتفع', probability: 0.6 },
    { name: 'طلب منخفض', probability: 0.4 },
  ],
  payoffs: [
    [500000, -200000],
    [300000, 50000],
    [150000, 100000],
  ],
};

export const DEFAULT_MATRIX_EN: PayoffMatrixInput = {
  decisionLabel: 'Strategic Capacity Decision',
  alternatives: [
    { name: 'Expand Plant Capacity', upfrontCost: 0 },
    { name: 'Outsource Production', upfrontCost: 0 },
    { name: 'Maintain Status Quo', upfrontCost: 0 },
  ],
  states: [
    { name: 'High Demand', probability: 0.6 },
    { name: 'Low Demand', probability: 0.4 },
  ],
  payoffs: [
    [500000, -200000],
    [300000, 50000],
    [150000, 100000],
  ],
};

export const SUPPLIER_MATRIX_AR: PayoffMatrixInput = {
  decisionLabel: 'قرار اختيار الموردين وسلاسل التوريد',
  alternatives: [
    { name: 'عقد حصري مع المورد أ (خصم حجم)', upfrontCost: 15000 },
    { name: 'توريد مزدوج 60% أ / 40% ب (تحوّط)', upfrontCost: 22000 },
    { name: 'شراء فوري من السوق المفتوحة (Spot)', upfrontCost: 0 },
  ],
  states: [
    { name: 'استقرار سلاسل الإمداد', probability: 0.55 },
    { name: 'تأخر جمركي متوسط', probability: 0.3 },
    { name: 'اضطراب حاد بالموانئ', probability: 0.15 },
  ],
  payoffs: [
    [410000, 195000, -110000],
    [350000, 260000, 125000],
    [255000, 165000, 35000],
  ],
};

export const SUPPLIER_MATRIX_EN: PayoffMatrixInput = {
  decisionLabel: 'Supplier Sourcing & Resilience Decision',
  alternatives: [
    { name: 'Single-Source Contract (Vendor A)', upfrontCost: 15000 },
    { name: 'Dual Sourcing (60% A / 40% B)', upfrontCost: 22000 },
    { name: 'Open Spot-Market Purchasing', upfrontCost: 0 },
  ],
  states: [
    { name: 'Smooth Supply Flow', probability: 0.55 },
    { name: 'Moderate Customs Delay', probability: 0.3 },
    { name: 'Severe Port Disruption', probability: 0.15 },
  ],
  payoffs: [
    [410000, 195000, -110000],
    [350000, 260000, 125000],
    [255000, 165000, 35000],
  ],
};

export const LAUNCH_3X3_MATRIX_AR: PayoffMatrixInput = {
  decisionLabel: 'استراتيجية تسعير ودخول السوق',
  alternatives: [
    { name: 'دخول واسع + حملة قوية', upfrontCost: 60000 },
    { name: 'دخول متدرج للشركات', upfrontCost: 25000 },
    { name: 'شراكة توزيع محلية', upfrontCost: 5000 },
  ],
  states: [
    { name: 'تبنٍّ سريع', probability: 0.35 },
    { name: 'نمو معتدل', probability: 0.45 },
    { name: 'ركود وتباطؤ', probability: 0.2 },
  ],
  payoffs: [
    [620000, 240000, -140000],
    [360000, 210000, 40000],
    [190000, 145000, 85000],
  ],
};

export const LAUNCH_3X3_MATRIX_EN: PayoffMatrixInput = {
  decisionLabel: 'Market Entry & Pricing Strategy',
  alternatives: [
    { name: 'Aggressive Full Entry', upfrontCost: 60000 },
    { name: 'Phased B2B Rollout', upfrontCost: 25000 },
    { name: 'Local Partner Licensing', upfrontCost: 5000 },
  ],
  states: [
    { name: 'Rapid Adoption', probability: 0.35 },
    { name: 'Moderate Growth', probability: 0.45 },
    { name: 'Slowdown', probability: 0.2 },
  ],
  payoffs: [
    [620000, 240000, -140000],
    [360000, 210000, 40000],
    [190000, 145000, 85000],
  ],
};

export const PHARMA_EXPANSION_MATRIX_AR: PayoffMatrixInput = {
  decisionLabel: 'قرار توسعة خط إنتاج في مصنع أدوية (دراسة الحالة)',
  alternatives: [
    { name: 'خط تعقيم عالي الطاقة (توسعة كبرى)', upfrontCost: 120000 },
    { name: 'خط تعبئة معياري مرن (توسعة متدرجة)', upfrontCost: 60000 },
    { name: 'التصنيع التعاقدي الخارجي (CMO)', upfrontCost: 10000 },
  ],
  states: [
    { name: 'طلب دوائي مرتفع واعتماد تصدير', probability: 0.45 },
    { name: 'نمو سوقي مستقر', probability: 0.35 },
    { name: 'تباطؤ وتشديد تنظيمي', probability: 0.2 },
  ],
  payoffs: [
    [820000, 390000, -160000],
    [480000, 360000, 120000],
    [290000, 230000, 160000],
  ],
};

export const PHARMA_EXPANSION_MATRIX_EN: PayoffMatrixInput = {
  decisionLabel: 'Pharmaceutical Production Line Expansion (Case Study)',
  alternatives: [
    { name: 'High-Capacity Sterile Line (Full Expansion)', upfrontCost: 120000 },
    { name: 'Modular Flexible Packaging Line', upfrontCost: 60000 },
    { name: 'Contract Manufacturing Organization (CMO)', upfrontCost: 10000 },
  ],
  states: [
    { name: 'High Demand & Export Approval', probability: 0.45 },
    { name: 'Stable Domestic Growth', probability: 0.35 },
    { name: 'Regulatory Tightening & Slowdown', probability: 0.2 },
  ],
  payoffs: [
    [820000, 390000, -160000],
    [480000, 360000, 120000],
    [290000, 230000, 160000],
  ],
};

export const SEQUENTIAL_TREE_PRESET_AR: DecisionTreeNode = {
  id: 'n-root',
  type: 'decision',
  label: 'قرار إطلاق المنتج الجديد',
  branchCashFlow: 0,
  probability: 1,
  payoff: 0,
  children: [
    {
      id: 'n-pilot',
      type: 'chance',
      label: 'إجراء دراسة تجريبية للسوق',
      branchCashFlow: -20000,
      probability: 1,
      payoff: 0,
      children: [
        {
          id: 'n-pilot-fav',
          type: 'decision',
          label: 'نتيجة الدراسة: إيجابية',
          branchCashFlow: 0,
          probability: 0.65,
          payoff: 0,
          children: [
            {
              id: 'n-pilot-fav-launch',
              type: 'chance',
              label: 'إطلاق وطني شامل',
              branchCashFlow: 0,
              probability: 1,
              payoff: 0,
              children: [
                {
                  id: 'n-pfl-strong',
                  type: 'terminal',
                  label: 'طلب قوي',
                  branchCashFlow: 0,
                  probability: 0.8,
                  payoff: 450000,
                  children: [],
                },
                {
                  id: 'n-pfl-weak',
                  type: 'terminal',
                  label: 'طلب ضعيف',
                  branchCashFlow: 0,
                  probability: 0.2,
                  payoff: -80000,
                  children: [],
                },
              ],
            },
            {
              id: 'n-pilot-fav-ip',
              type: 'terminal',
              label: 'بيع حقوق الملكية',
              branchCashFlow: 0,
              probability: 1,
              payoff: 120000,
              children: [],
            },
          ],
        },
        {
          id: 'n-pilot-unfav',
          type: 'decision',
          label: 'نتيجة الدراسة: سلبية',
          branchCashFlow: 0,
          probability: 0.35,
          payoff: 0,
          children: [
            {
              id: 'n-pilot-unfav-launch',
              type: 'chance',
              label: 'المجازفة بالإطلاق',
              branchCashFlow: 0,
              probability: 1,
              payoff: 0,
              children: [
                {
                  id: 'n-pul-strong',
                  type: 'terminal',
                  label: 'طلب قوي',
                  branchCashFlow: 0,
                  probability: 0.15,
                  payoff: 450000,
                  children: [],
                },
                {
                  id: 'n-pul-weak',
                  type: 'terminal',
                  label: 'طلب ضعيف',
                  branchCashFlow: 0,
                  probability: 0.85,
                  payoff: -80000,
                  children: [],
                },
              ],
            },
            {
              id: 'n-pilot-unfav-abort',
              type: 'terminal',
              label: 'إلغاء المشروع وتجنب الخسارة',
              branchCashFlow: 0,
              probability: 1,
              payoff: 0,
              children: [],
            },
          ],
        },
      ],
    },
    {
      id: 'n-direct',
      type: 'chance',
      label: 'إطلاق مباشر بدون دراسة',
      branchCashFlow: 0,
      probability: 1,
      payoff: 0,
      children: [
        {
          id: 'n-dir-strong',
          type: 'terminal',
          label: 'طلب قوي',
          branchCashFlow: 0,
          probability: 0.55,
          payoff: 450000,
          children: [],
        },
        {
          id: 'n-dir-weak',
          type: 'terminal',
          label: 'طلب ضعيف',
          branchCashFlow: 0,
          probability: 0.45,
          payoff: -80000,
          children: [],
        },
      ],
    },
    {
      id: 'n-cancel',
      type: 'terminal',
      label: 'عدم الإطلاق',
      branchCashFlow: 0,
      probability: 1,
      payoff: 0,
      children: [],
    },
  ],
};

export const SEQUENTIAL_TREE_PRESET_EN: DecisionTreeNode = {
  id: 'n-root',
  type: 'decision',
  label: 'New Product Launch Strategy',
  branchCashFlow: 0,
  probability: 1,
  payoff: 0,
  children: [
    {
      id: 'n-pilot',
      type: 'chance',
      label: 'Run Market Pilot Study',
      branchCashFlow: -20000,
      probability: 1,
      payoff: 0,
      children: [
        {
          id: 'n-pilot-fav',
          type: 'decision',
          label: 'Pilot Outcome: Favorable',
          branchCashFlow: 0,
          probability: 0.65,
          payoff: 0,
          children: [
            {
              id: 'n-pilot-fav-launch',
              type: 'chance',
              label: 'National Rollout',
              branchCashFlow: 0,
              probability: 1,
              payoff: 0,
              children: [
                {
                  id: 'n-pfl-strong',
                  type: 'terminal',
                  label: 'Strong Market',
                  branchCashFlow: 0,
                  probability: 0.8,
                  payoff: 450000,
                  children: [],
                },
                {
                  id: 'n-pfl-weak',
                  type: 'terminal',
                  label: 'Weak Market',
                  branchCashFlow: 0,
                  probability: 0.2,
                  payoff: -80000,
                  children: [],
                },
              ],
            },
            {
              id: 'n-pilot-fav-ip',
              type: 'terminal',
              label: 'License / Sell IP',
              branchCashFlow: 0,
              probability: 1,
              payoff: 120000,
              children: [],
            },
          ],
        },
        {
          id: 'n-pilot-unfav',
          type: 'decision',
          label: 'Pilot Outcome: Unfavorable',
          branchCashFlow: 0,
          probability: 0.35,
          payoff: 0,
          children: [
            {
              id: 'n-pilot-unfav-launch',
              type: 'chance',
              label: 'Launch Anyway',
              branchCashFlow: 0,
              probability: 1,
              payoff: 0,
              children: [
                {
                  id: 'n-pul-strong',
                  type: 'terminal',
                  label: 'Strong Market',
                  branchCashFlow: 0,
                  probability: 0.15,
                  payoff: 450000,
                  children: [],
                },
                {
                  id: 'n-pul-weak',
                  type: 'terminal',
                  label: 'Weak Market',
                  branchCashFlow: 0,
                  probability: 0.85,
                  payoff: -80000,
                  children: [],
                },
              ],
            },
            {
              id: 'n-pilot-unfav-abort',
              type: 'terminal',
              label: 'Abort Project',
              branchCashFlow: 0,
              probability: 1,
              payoff: 0,
              children: [],
            },
          ],
        },
      ],
    },
    {
      id: 'n-direct',
      type: 'chance',
      label: 'Direct Full Launch',
      branchCashFlow: 0,
      probability: 1,
      payoff: 0,
      children: [
        {
          id: 'n-dir-strong',
          type: 'terminal',
          label: 'Strong Market',
          branchCashFlow: 0,
          probability: 0.55,
          payoff: 450000,
          children: [],
        },
        {
          id: 'n-dir-weak',
          type: 'terminal',
          label: 'Weak Market',
          branchCashFlow: 0,
          probability: 0.45,
          payoff: -80000,
          children: [],
        },
      ],
    },
    {
      id: 'n-cancel',
      type: 'terminal',
      label: 'Cancel Launch',
      branchCashFlow: 0,
      probability: 1,
      payoff: 0,
      children: [],
    },
  ],
};

/**
 * Converts a PayoffMatrixInput into a structured DecisionTreeNode where every alternative's
 * Chance node references sharedEventGroup='shared-states' so EVPI treats the states of nature
 * as the same underlying world event across alternatives.
 */
export function buildTreeFromMatrix(matrix: PayoffMatrixInput): DecisionTreeNode {
  return {
    id: 'root-decision',
    type: 'decision',
    label: matrix.decisionLabel,
    branchCashFlow: 0,
    probability: 1,
    payoff: 0,
    children: matrix.alternatives.map((alt, aIdx) => ({
      id: `alt-${aIdx}`,
      type: 'chance',
      label: alt.name,
      branchCashFlow: -Math.abs(alt.upfrontCost),
      probability: 1,
      payoff: 0,
      sharedEventGroup: 'shared-states',
      children: matrix.states.map((st, sIdx) => ({
        id: `alt-${aIdx}-st-${sIdx}`,
        type: 'terminal',
        label: st.name,
        branchCashFlow: 0,
        probability: st.probability,
        payoff: matrix.payoffs[aIdx]?.[sIdx] ?? 0,
        sharedStateIndex: sIdx,
        children: [],
      })),
    })),
  };
}

function cleanZero(n: number): number {
  if (!Number.isFinite(n) || Number.isNaN(n)) return 0;
  return Math.abs(n) < 1e-9 ? 0 : Number(n.toFixed(4));
}

/**
 * Recursive backward-induction evaluator.
 * If forcedSharedStateIndex is provided, any Chance node with sharedEventGroup === 'shared-states'
 * deterministically collapses to its child with sharedStateIndex === forcedSharedStateIndex.
 */
function rollbackNode(
  node: DecisionTreeNode,
  invalidChanceNodeLabels: string[],
  stats: { minTerm: number; maxTerm: number; nodeCount: number; terminalCount: number },
  accumulatedFlow: number,
  forcedSharedStateIndex?: number,
  forcedIndependentChoice?: Map<string, number>
): { evalNode: EvaluatedNode; hasInvalidNumber: boolean; hasNegativeProb: boolean } {
  stats.nodeCount++;
  if (!Number.isFinite(node.branchCashFlow) || !Number.isFinite(node.probability) || !Number.isFinite(node.payoff)) {
    return {
      evalNode: {
        id: node.id,
        type: node.type,
        label: node.label,
        branchCashFlow: 0,
        probability: 0,
        ev: 0,
        totalFromParent: 0,
        optimalChildId: null,
        probSum: null,
        probValid: false,
        children: [],
      },
      hasInvalidNumber: true,
      hasNegativeProb: false,
    };
  }

  const nextFlow = accumulatedFlow + node.branchCashFlow;

  if (node.type === 'terminal' || node.children.length === 0) {
    stats.terminalCount++;
    const fullPathVal = nextFlow + node.payoff;
    if (fullPathVal < stats.minTerm) stats.minTerm = fullPathVal;
    if (fullPathVal > stats.maxTerm) stats.maxTerm = fullPathVal;
    return {
      evalNode: {
        id: node.id,
        type: node.type === 'terminal' ? 'terminal' : node.type,
        label: node.label,
        branchCashFlow: node.branchCashFlow,
        probability: node.probability,
        ev: cleanZero(node.payoff),
        totalFromParent: cleanZero(node.branchCashFlow + node.payoff),
        optimalChildId: null,
        probSum: null,
        probValid: true,
        children: [],
      },
      hasInvalidNumber: false,
      hasNegativeProb: false,
    };
  }

  let hasInvalidNumber = false;
  let hasNegativeProb = false;
  const evalChildren: EvaluatedNode[] = [];

  for (const ch of node.children) {
    if (node.type === 'chance' && (ch.probability < 0 || ch.probability > 1 + 1e-9)) {
      hasNegativeProb = true;
    }
    const sub = rollbackNode(
      ch,
      invalidChanceNodeLabels,
      stats,
      nextFlow,
      forcedSharedStateIndex,
      forcedIndependentChoice
    );
    if (sub.hasInvalidNumber) hasInvalidNumber = true;
    if (sub.hasNegativeProb) hasNegativeProb = true;
    evalChildren.push(sub.evalNode);
  }

  if (node.type === 'chance') {
    const probSumDec = node.children.reduce(
      (s, c) => s.plus(new Decimal(c.probability)),
      new Decimal(0)
    );
    const probSum = probSumDec.toDecimalPlaces(6).toNumber();
    const probValid =
      probSumDec.minus(1).abs().lte(0.001) && !hasNegativeProb && !hasInvalidNumber;
    if (!probValid) {
      invalidChanceNodeLabels.push(node.label);
    }

    let ev = 0;
    if (
      forcedSharedStateIndex !== undefined &&
      node.sharedEventGroup === 'shared-states'
    ) {
      const targetChild = evalChildren.find(
        (_, idx) => (node.children[idx].sharedStateIndex ?? idx) === forcedSharedStateIndex
      );
      ev = targetChild ? targetChild.totalFromParent : 0;
    } else if (forcedIndependentChoice && forcedIndependentChoice.has(node.id)) {
      const chosenIdx = forcedIndependentChoice.get(node.id)!;
      ev = evalChildren[chosenIdx]?.totalFromParent ?? 0;
    } else {
      ev = evalChildren
        .reduce(
          (acc, ch, idx) =>
            acc.plus(new Decimal(node.children[idx].probability).times(ch.totalFromParent)),
          new Decimal(0)
        )
        .toNumber();
    }

    const totalFromParent = new Decimal(node.branchCashFlow).plus(ev).toNumber();

    return {
      evalNode: {
        id: node.id,
        type: 'chance',
        label: node.label,
        branchCashFlow: node.branchCashFlow,
        probability: node.probability,
        ev: cleanZero(ev),
        totalFromParent: cleanZero(totalFromParent),
        optimalChildId: null,
        probSum: Number(probSum.toFixed(4)),
        probValid,
        children: evalChildren,
      },
      hasInvalidNumber,
      hasNegativeProb,
    };
  }

  // Decision node: pick max totalFromParent among children
  let bestVal = -Infinity;
  let bestId: string | null = null;
  for (const ch of evalChildren) {
    if (ch.totalFromParent > bestVal) {
      bestVal = ch.totalFromParent;
      bestId = ch.id;
    }
  }
  const finalEv = bestVal === -Infinity ? 0 : bestVal;

  return {
    evalNode: {
      id: node.id,
      type: 'decision',
      label: node.label,
      branchCashFlow: node.branchCashFlow,
      probability: node.probability,
      ev: cleanZero(finalEv),
      totalFromParent: cleanZero(node.branchCashFlow + finalEv),
      optimalChildId: bestId,
      probSum: null,
      probValid: true,
      children: evalChildren,
    },
    hasInvalidNumber,
    hasNegativeProb,
  };
}

function collectSharedStateProbabilities(node: DecisionTreeNode): { label: string; prob: number }[] | null {
  if (node.type === 'chance' && node.sharedEventGroup === 'shared-states' && node.children.length > 0) {
    return node.children.map((c) => ({ label: c.label, prob: c.probability }));
  }
  for (const ch of node.children) {
    const found = collectSharedStateProbabilities(ch);
    if (found) return found;
  }
  return null;
}

function collectIndependentChanceNodes(node: DecisionTreeNode, out: DecisionTreeNode[] = []): DecisionTreeNode[] {
  if (node.type === 'chance' && node.sharedEventGroup !== 'shared-states' && node.children.length > 0) {
    out.push(node);
  }
  for (const ch of node.children) {
    collectIndependentChanceNodes(ch, out);
  }
  return out;
}

export function evaluateDecisionTree(root: DecisionTreeNode): DecisionTreeAnalysis {
  if (!root || !root.id) {
    return {
      valid: false,
      errorCode: 'EMPTY_TREE',
      invalidChanceNodeLabels: [],
      evaluatedRoot: null,
      emvStar: 0,
      bestRootDecisionLabel: '',
      eppi: 0,
      evpi: 0,
      evpiRatioPercent: 0,
      scenarios: [],
      minTerminalTotal: 0,
      maxTerminalTotal: 0,
      nodeCount: 0,
      terminalCount: 0,
    };
  }

  const invalidChanceNodeLabels: string[] = [];
  const stats = { minTerm: Infinity, maxTerm: -Infinity, nodeCount: 0, terminalCount: 0 };
  const baseRun = rollbackNode(root, invalidChanceNodeLabels, stats, 0);

  if (baseRun.hasInvalidNumber) {
    return {
      valid: false,
      errorCode: 'INVALID_NUMBER',
      invalidChanceNodeLabels,
      evaluatedRoot: baseRun.evalNode,
      emvStar: 0,
      bestRootDecisionLabel: '',
      eppi: 0,
      evpi: 0,
      evpiRatioPercent: 0,
      scenarios: [],
      minTerminalTotal: 0,
      maxTerminalTotal: 0,
      nodeCount: stats.nodeCount,
      terminalCount: stats.terminalCount,
    };
  }

  if (baseRun.hasNegativeProb) {
    return {
      valid: false,
      errorCode: 'NEGATIVE_PROBABILITY',
      invalidChanceNodeLabels,
      evaluatedRoot: baseRun.evalNode,
      emvStar: 0,
      bestRootDecisionLabel: '',
      eppi: 0,
      evpi: 0,
      evpiRatioPercent: 0,
      scenarios: [],
      minTerminalTotal: 0,
      maxTerminalTotal: 0,
      nodeCount: stats.nodeCount,
      terminalCount: stats.terminalCount,
    };
  }

  if (invalidChanceNodeLabels.length > 0) {
    return {
      valid: false,
      errorCode: 'INVALID_PROBABILITY_SUM',
      invalidChanceNodeLabels,
      evaluatedRoot: baseRun.evalNode,
      emvStar: 0,
      bestRootDecisionLabel: '',
      eppi: 0,
      evpi: 0,
      evpiRatioPercent: 0,
      scenarios: [],
      minTerminalTotal: 0,
      maxTerminalTotal: 0,
      nodeCount: stats.nodeCount,
      terminalCount: stats.terminalCount,
    };
  }

  const emvStar = baseRun.evalNode.ev;
  const bestChild = baseRun.evalNode.children.find((c) => c.id === baseRun.evalNode.optimalChildId);
  const bestRootDecisionLabel = bestChild ? bestChild.label : baseRun.evalNode.label;

  // Compute EPPI & EVPI
  const sharedStates = collectSharedStateProbabilities(root);
  const scenarios: EVPIBreakdownScenario[] = [];
  let eppi = emvStar;

  if (sharedStates && sharedStates.length > 0) {
    eppi = 0;
    sharedStates.forEach((st, sIdx) => {
      const dummyStats = { minTerm: Infinity, maxTerm: -Infinity, nodeCount: 0, terminalCount: 0 };
      const cond = rollbackNode(root, [], dummyStats, 0, sIdx);
      const val = cond.evalNode.ev;
      const optChild = cond.evalNode.children.find((c) => c.id === cond.evalNode.optimalChildId);
      eppi += st.prob * val;
      scenarios.push({
        label: st.label,
        probability: st.prob,
        bestAlternativeLabel: optChild ? optChild.label : cond.evalNode.label,
        bestPayoff: cleanZero(val),
      });
    });
  } else {
    // Independent chance nodes clairvoyance: enumerate Cartesian product when tractable (<= 256 scenarios)
    const chanceNodes = collectIndependentChanceNodes(root);
    const totalCombos = chanceNodes.reduce((prod, cn) => prod * Math.max(1, cn.children.length), 1);

    if (chanceNodes.length > 0 && totalCombos <= 256) {
      eppi = 0;
      const enumerate = (
        depth: number,
        probAcc: number,
        choices: Map<string, number>,
        labels: string[]
      ) => {
        if (depth === chanceNodes.length) {
          const dummyStats = { minTerm: Infinity, maxTerm: -Infinity, nodeCount: 0, terminalCount: 0 };
          const cond = rollbackNode(root, [], dummyStats, 0, undefined, choices);
          const val = cond.evalNode.ev;
          const optChild = cond.evalNode.children.find((c) => c.id === cond.evalNode.optimalChildId);
          eppi += probAcc * val;
          scenarios.push({
            label: labels.join(' × '),
            probability: probAcc,
            bestAlternativeLabel: optChild ? optChild.label : cond.evalNode.label,
            bestPayoff: cleanZero(val),
          });
          return;
        }
        const cn = chanceNodes[depth];
        cn.children.forEach((ch, idx) => {
          if (ch.probability <= 0) return;
          choices.set(cn.id, idx);
          enumerate(depth + 1, probAcc * ch.probability, choices, [...labels, ch.label]);
          choices.delete(cn.id);
        });
      };
      enumerate(0, 1, new Map(), []);
    } else if (chanceNodes.length > 0) {
      // Fallback for huge trees (>256 combos): evaluate clairvoyance on the primary (first) chance node
      const primary = chanceNodes[0];
      eppi = 0;
      primary.children.forEach((ch, idx) => {
        const map = new Map<string, number>([[primary.id, idx]]);
        const dummyStats = { minTerm: Infinity, maxTerm: -Infinity, nodeCount: 0, terminalCount: 0 };
        const cond = rollbackNode(root, [], dummyStats, 0, undefined, map);
        const val = cond.evalNode.ev;
        const optChild = cond.evalNode.children.find((c) => c.id === cond.evalNode.optimalChildId);
        eppi += ch.probability * val;
        scenarios.push({
          label: `${primary.label}: ${ch.label}`,
          probability: ch.probability,
          bestAlternativeLabel: optChild ? optChild.label : cond.evalNode.label,
          bestPayoff: cleanZero(val),
        });
      });
    }
  }

  eppi = cleanZero(eppi);
  const evpiDec = Decimal.max(0, new Decimal(eppi).minus(emvStar));
  const evpi = cleanZero(evpiDec.toNumber());
  const evpiRatioPercent =
    Math.abs(emvStar) > 1e-6
      ? evpiDec.div(Math.abs(emvStar)).times(100).toDecimalPlaces(2).toNumber()
      : 0;

  return {
    valid: true,
    invalidChanceNodeLabels: [],
    evaluatedRoot: baseRun.evalNode,
    emvStar: cleanZero(emvStar),
    bestRootDecisionLabel,
    eppi,
    evpi,
    evpiRatioPercent,
    scenarios,
    minTerminalTotal: stats.minTerm === Infinity ? 0 : cleanZero(stats.minTerm),
    maxTerminalTotal: stats.maxTerm === -Infinity ? 0 : cleanZero(stats.maxTerm),
    nodeCount: stats.nodeCount,
    terminalCount: stats.terminalCount,
  };
}

/**
 * Computes how EMV*, EPPI, EVPI, and per-alternative EMVs vary as the probability of
 * `targetStateIndex` sweeps 0%..100% (scaling remaining states proportionally).
 */
export function computeMatrixProbabilitySensitivity(
  matrix: PayoffMatrixInput,
  steps = 20,
  targetStateIndex = 0
): ProbabilitySensitivityPoint[] {
  if (matrix.states.length < 2 || matrix.alternatives.length === 0) return [];
  const safeTargetIdx = Math.max(0, Math.min(targetStateIndex, matrix.states.length - 1));
  const otherSum = matrix.states.reduce(
    (s, st, idx) => (idx === safeTargetIdx ? s : s + Math.max(0, st.probability)),
    0
  );
  const points: ProbabilitySensitivityPoint[] = [];

  for (let k = 0; k <= steps; k++) {
    const p0 = Number((k / steps).toFixed(4));
    const rem = 1 - p0;
    const probs = matrix.states.map((st, idx) => {
      if (idx === safeTargetIdx) return p0;
      if (otherSum > 1e-9) return (Math.max(0, st.probability) / otherSum) * rem;
      return rem / (matrix.states.length - 1);
    });

    let emvStar = -Infinity;
    let bestAltIndex = 0;
    const altEmvs: number[] = [];

    matrix.alternatives.forEach((alt, aIdx) => {
      const expected =
        probs.reduce((s, p, sIdx) => s + p * (matrix.payoffs[aIdx]?.[sIdx] ?? 0), 0) -
        Math.abs(alt.upfrontCost);
      altEmvs.push(cleanZero(expected));
      if (expected > emvStar) {
        emvStar = expected;
        bestAltIndex = aIdx;
      }
    });

    let eppi = 0;
    probs.forEach((p, sIdx) => {
      const bestForState = Math.max(
        ...matrix.alternatives.map(
          (alt, aIdx) => (matrix.payoffs[aIdx]?.[sIdx] ?? 0) - Math.abs(alt.upfrontCost)
        )
      );
      eppi += p * bestForState;
    });

    points.push({
      p0,
      bestAltLabel: matrix.alternatives[bestAltIndex]?.name ?? '',
      bestAltIndex,
      emvStar: cleanZero(emvStar),
      eppi: cleanZero(eppi),
      evpi: cleanZero(Math.max(0, eppi - emvStar)),
      altEmvs,
    });
  }
  return points;
}

/**
 * Collects all chance nodes in a decision tree that have at least 2 outcome branches.
 */
export function collectChanceNodes(
  root: DecisionTreeNode,
  out: ChanceNodeInfo[] = []
): ChanceNodeInfo[] {
  if (root.type === 'chance' && root.children.length >= 2) {
    out.push({
      id: root.id,
      label: root.label,
      branches: root.children.map((ch, idx) => ({
        index: idx,
        id: ch.id,
        label: ch.label,
        probability: ch.probability,
      })),
    });
  }
  for (const ch of root.children) {
    collectChanceNodes(ch, out);
  }
  return out;
}

function cloneTreeWithChanceSweep(
  node: DecisionTreeNode,
  targetChanceNodeId: string,
  targetBranchIndex: number,
  targetProb: number
): DecisionTreeNode {
  if (node.id === targetChanceNodeId && node.type === 'chance' && node.children.length >= 2) {
    const safeIdx = Math.max(0, Math.min(targetBranchIndex, node.children.length - 1));
    const otherSum = node.children.reduce(
      (s, ch, idx) => (idx === safeIdx ? s : s + Math.max(0, ch.probability)),
      0
    );
    const rem = 1 - targetProb;
    return {
      ...node,
      children: node.children.map((ch, idx) => {
        const nextProb =
          idx === safeIdx
            ? targetProb
            : otherSum > 1e-9
            ? (Math.max(0, ch.probability) / otherSum) * rem
            : rem / (node.children.length - 1);
        return {
          ...ch,
          probability: nextProb,
          children: ch.children.map((sub) =>
            cloneTreeWithChanceSweep(sub, targetChanceNodeId, targetBranchIndex, targetProb)
          ),
        };
      }),
    };
  }

  return {
    ...node,
    children: node.children.map((ch) =>
      cloneTreeWithChanceSweep(ch, targetChanceNodeId, targetBranchIndex, targetProb)
    ),
  };
}

/**
 * Computes sensitivity across 0%..100% for a selected chance node & outcome branch
 * in an arbitrary multi-stage decision tree.
 */
export function computeTreeChanceSensitivity(
  root: DecisionTreeNode,
  targetChanceNodeId: string,
  targetBranchIndex = 0,
  steps = 10
): TreeSensitivityResult {
  const chanceNodes = collectChanceNodes(root);
  const targetNode =
    chanceNodes.find((cn) => cn.id === targetChanceNodeId) ?? chanceNodes[0];

  if (!targetNode || targetNode.branches.length < 2) {
    return {
      points: [],
      rootAlternativeLabels: root.children.map((c) => c.label),
      baselineProb: 0,
    };
  }

  const safeBranchIdx = Math.max(
    0,
    Math.min(targetBranchIndex, targetNode.branches.length - 1)
  );
  const baselineProb = targetNode.branches[safeBranchIdx]?.probability ?? 0;
  const rootAlternativeLabels = root.children.map((c) => c.label);
  const points: ProbabilitySensitivityPoint[] = [];

  for (let k = 0; k <= steps; k++) {
    const p0 = Number((k / steps).toFixed(4));
    const sweptTree = cloneTreeWithChanceSweep(
      root,
      targetNode.id,
      safeBranchIdx,
      p0
    );
    const res = evaluateDecisionTree(sweptTree);
    if (!res.valid || !res.evaluatedRoot) continue;

    const evalChildren = res.evaluatedRoot.children;
    const altEmvs = evalChildren.map((c) => cleanZero(c.totalFromParent));
    let bestAltIndex = 0;
    if (res.evaluatedRoot.optimalChildId) {
      const idx = evalChildren.findIndex((c) => c.id === res.evaluatedRoot!.optimalChildId);
      if (idx >= 0) bestAltIndex = idx;
    }

    points.push({
      p0,
      bestAltLabel: res.bestRootDecisionLabel,
      bestAltIndex,
      emvStar: res.emvStar,
      eppi: res.eppi,
      evpi: res.evpi,
      altEmvs,
    });
  }

  return {
    points,
    rootAlternativeLabels,
    baselineProb,
  };
}

/**
 * Detects decision-switching points across ordered probability sensitivity points
 * and estimates exact linear indifference thresholds when per-alternative EMVs exist.
 */
export function summarizeSensitivitySwitches(
  points: ProbabilitySensitivityPoint[]
): SensitivitySwitch[] {
  const switches: SensitivitySwitch[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (prev.bestAltIndex !== curr.bestAltIndex || prev.bestAltLabel !== curr.bestAltLabel) {
      let thresholdProb = Number(((prev.p0 + curr.p0) / 2).toFixed(4));
      if (
        prev.altEmvs &&
        curr.altEmvs &&
        prev.altEmvs[prev.bestAltIndex] !== undefined &&
        prev.altEmvs[curr.bestAltIndex] !== undefined &&
        curr.altEmvs[prev.bestAltIndex] !== undefined &&
        curr.altEmvs[curr.bestAltIndex] !== undefined
      ) {
        const d1 = prev.altEmvs[prev.bestAltIndex] - prev.altEmvs[curr.bestAltIndex];
        const d2 = curr.altEmvs[prev.bestAltIndex] - curr.altEmvs[curr.bestAltIndex];
        if (d1 - d2 > 1e-9) {
          const frac = Math.max(0, Math.min(1, d1 / (d1 - d2)));
          thresholdProb = Number((prev.p0 + (curr.p0 - prev.p0) * frac).toFixed(4));
        }
      }
      switches.push({
        fromLabel: prev.bestAltLabel,
        toLabel: curr.bestAltLabel,
        thresholdProb,
        fromStepProb: prev.p0,
        toStepProb: curr.p0,
      });
    }
  }
  return switches;
}

/**
 * Applies probability delta overrides (e.g., +0.10 or -0.10) to a PayoffMatrixInput
 * while preserving the 100% probability sum constraint.
 */
export function applyMatrixProbabilityOverrides(
  matrix: PayoffMatrixInput,
  stateDeltas: Record<number, number>
): PayoffMatrixInput {
  const n = matrix.states.length;
  if (n < 2) return matrix;

  const activeEntries = Object.entries(stateDeltas)
    .map(([k, v]) => [Number(k), v] as const)
    .filter(([idx, delta]) => idx >= 0 && idx < n && Math.abs(delta) > 1e-6);

  if (activeEntries.length === 0) return matrix;

  let nextProbs: number[];

  if (activeEntries.length === 1) {
    const [targetIdx, delta] = activeEntries[0];
    const targetProb = Math.max(0, Math.min(1, matrix.states[targetIdx].probability + delta));
    const otherSum = matrix.states.reduce(
      (s, st, i) => (i === targetIdx ? s : s + Math.max(0, st.probability)),
      0
    );
    const rem = 1 - targetProb;
    nextProbs = matrix.states.map((st, i) => {
      if (i === targetIdx) return targetProb;
      if (otherSum > 1e-9) return (Math.max(0, st.probability) / otherSum) * rem;
      return rem / (n - 1);
    });
  } else {
    const raw = matrix.states.map((st, i) =>
      Math.max(0, st.probability + (stateDeltas[i] ?? 0))
    );
    const total = raw.reduce((s, v) => s + v, 0);
    nextProbs =
      total > 1e-9
        ? raw.map((v) => v / total)
        : matrix.states.map(() => 1 / n);
  }

  // Round cleanly while ensuring exact 1.0 sum
  const rounded = nextProbs.map((p) => Number(p.toFixed(4)));
  const sumExceptLast = rounded.slice(0, -1).reduce((s, p) => s + p, 0);
  rounded[n - 1] = Number(Math.max(0, 1 - sumExceptLast).toFixed(4));

  return {
    ...matrix,
    states: matrix.states.map((st, i) => ({
      ...st,
      probability: rounded[i],
    })),
  };
}

/**
 * Applies probability delta overrides to one or more chance nodes in a decision tree
 * (each override targets one branch of a chance node and scales siblings proportionally).
 */
export function applyTreeChanceOverrides(
  node: DecisionTreeNode,
  overrides: Record<string, { branchIndex: number; delta: number }>
): DecisionTreeNode {
  const ov = overrides[node.id];
  if (
    ov &&
    Math.abs(ov.delta) > 1e-6 &&
    node.type === 'chance' &&
    node.children.length >= 2
  ) {
    const safeIdx = Math.max(0, Math.min(ov.branchIndex, node.children.length - 1));
    const baseProb = node.children[safeIdx]?.probability ?? 0;
    const targetProb = Math.max(0, Math.min(1, baseProb + ov.delta));
    const otherSum = node.children.reduce(
      (s, ch, idx) => (idx === safeIdx ? s : s + Math.max(0, ch.probability)),
      0
    );
    const rem = 1 - targetProb;
    const rawProbs = node.children.map((ch, idx) => {
      if (idx === safeIdx) return targetProb;
      if (otherSum > 1e-9) return (Math.max(0, ch.probability) / otherSum) * rem;
      return rem / (node.children.length - 1);
    });
    const rounded = rawProbs.map((p) => Number(p.toFixed(4)));
    const sumExceptLast = rounded.slice(0, -1).reduce((s, p) => s + p, 0);
    rounded[node.children.length - 1] = Number(Math.max(0, 1 - sumExceptLast).toFixed(4));

    return {
      ...node,
      children: node.children.map((ch, idx) => ({
        ...ch,
        probability: rounded[idx],
        children: ch.children.map((sub) => applyTreeChanceOverrides(sub, overrides)),
      })),
    };
  }

  return {
    ...node,
    children: node.children.map((ch) => applyTreeChanceOverrides(ch, overrides)),
  };
}

export type SensitivityMatrixAxisMode = 'shift' | 'absolute';

export interface DistributionShiftRow {
  delta: number;
  targetProb: number;
  isBaseline: boolean;
  /** Resulting full probability distribution vector across the swept state/node branches */
  distribution: { label: string; probability: number }[];
  altEmvs: number[];
  bestAltIndex: number;
  bestAltLabel: string;
  emvStar: number;
  deltaEmvStar: number;
  eppi: number;
  evpi: number;
  runnerUpMargin: number;
  decisionSwitched: boolean;
}

export interface CrossDistributionMatrixResult {
  targetLabel: string;
  alternativeLabels: string[];
  baselineEmvStar: number;
  baselineDecisionLabel: string;
  rows: DistributionShiftRow[];
}

export interface TwoWayMatrixCell {
  rowIndex: number;
  colIndex: number;
  rowValue: number; // delta in 'shift' mode, probability in 'absolute' mode
  colValue: number;
  rowProb: number;
  colProb: number;
  feasible: boolean;
  isBaseline: boolean;
  emvStar: number;
  deltaEmvStar: number;
  eppi: number;
  evpi: number;
  bestAltIndex: number;
  bestAltLabel: string;
  decisionSwitched: boolean;
  altEmvs: number[];
  distributionSummary: { label: string; probability: number }[];
}

export interface TwoWayProbabilityMatrixResult {
  supported: boolean;
  axisMode: SensitivityMatrixAxisMode;
  rowAxisLabel: string;
  colAxisLabel: string;
  rowBaselineProb: number;
  colBaselineProb: number;
  rowTicks: number[];
  colTicks: number[];
  alternativeLabels: string[];
  baselineDecisionLabel: string;
  baselineEmvStar: number;
  baselineEvpi: number;
  cells: TwoWayMatrixCell[][]; // cells[rowIndex][colIndex]
  summary: {
    feasibleCount: number;
    stableCount: number;
    stabilityPercent: number;
    minEmvStar: number;
    maxEmvStar: number;
    maxEvpi: number;
    peakEvpiRowProb: number;
    peakEvpiColProb: number;
  };
}

function setNodeBranchProbability(
  node: DecisionTreeNode,
  targetChanceNodeId: string,
  targetBranchIndex: number,
  targetProb: number
): DecisionTreeNode {
  return cloneTreeWithChanceSweep(node, targetChanceNodeId, targetBranchIndex, targetProb);
}

function setTwoBranchesOnSameNode(
  node: DecisionTreeNode,
  targetChanceNodeId: string,
  branchIdxA: number,
  probA: number,
  branchIdxB: number,
  probB: number
): DecisionTreeNode {
  if (node.id === targetChanceNodeId && node.type === 'chance' && node.children.length >= 3) {
    const otherSum = node.children.reduce(
      (s, ch, idx) =>
        idx === branchIdxA || idx === branchIdxB ? s : s + Math.max(0, ch.probability),
      0
    );
    const rem = Math.max(0, 1 - probA - probB);
    return {
      ...node,
      children: node.children.map((ch, idx) => {
        let nextProb = ch.probability;
        if (idx === branchIdxA) nextProb = probA;
        else if (idx === branchIdxB) nextProb = probB;
        else if (otherSum > 1e-9) nextProb = (Math.max(0, ch.probability) / otherSum) * rem;
        else nextProb = rem / (node.children.length - 2);

        return {
          ...ch,
          probability: Number(nextProb.toFixed(6)),
          children: ch.children.map((sub) =>
            setTwoBranchesOnSameNode(
              sub,
              targetChanceNodeId,
              branchIdxA,
              probA,
              branchIdxB,
              probB
            )
          ),
        };
      }),
    };
  }

  return {
    ...node,
    children: node.children.map((ch) =>
      setTwoBranchesOnSameNode(ch, targetChanceNodeId, branchIdxA, probA, branchIdxB, probB)
    ),
  };
}

/**
 * Computes a Cross-Distribution EMV Sensitivity Matrix across probability shifts
 * for a selected state (Matrix mode) or chance node branch (Tree mode).
 */
export function computeCrossDistributionSensitivityMatrix(
  params:
    | {
        mode: 'matrix';
        matrix: PayoffMatrixInput;
        targetStateIndex: number;
        deltas?: number[];
      }
    | {
        mode: 'tree';
        tree: DecisionTreeNode;
        targetChanceNodeId: string;
        targetBranchIndex: number;
        deltas?: number[];
      }
): CrossDistributionMatrixResult {
  const defaultDeltas = [-0.3, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2, 0.3];
  const deltas = params.deltas ?? defaultDeltas;

  if (params.mode === 'matrix') {
    const { matrix } = params;
    const baseEval = evaluateDecisionTree(buildTreeFromMatrix(matrix));
    const safeIdx = Math.max(0, Math.min(params.targetStateIndex, matrix.states.length - 1));
    const baseProb = matrix.states[safeIdx]?.probability ?? 0;
    const altLabels = matrix.alternatives.map((a) => a.name);

    const seenTargets = new Set<string>();
    const rows: DistributionShiftRow[] = [];

    for (const d of deltas) {
      const targetProb = Number(Math.max(0, Math.min(1, baseProb + d)).toFixed(4));
      const actualDelta = Number((targetProb - baseProb).toFixed(4));
      const dedupKey = targetProb.toFixed(4);
      if (seenTargets.has(dedupKey) && Math.abs(actualDelta) > 1e-6) continue;
      seenTargets.add(dedupKey);

      const shiftedMatrix = applyMatrixProbabilityOverrides(matrix, { [safeIdx]: actualDelta });
      const res = evaluateDecisionTree(buildTreeFromMatrix(shiftedMatrix));
      if (!res.valid || !res.evaluatedRoot) continue;

      const altEmvs = res.evaluatedRoot.children.map((c) => cleanZero(c.totalFromParent));
      const bestAltIndex = Math.max(
        0,
        res.evaluatedRoot.children.findIndex((c) => c.id === res.evaluatedRoot!.optimalChildId)
      );
      const sortedEmvs = [...altEmvs].sort((a, b) => b - a);
      const runnerUpMargin =
        sortedEmvs.length >= 2 ? cleanZero(sortedEmvs[0] - sortedEmvs[1]) : 0;

      rows.push({
        delta: actualDelta,
        targetProb,
        isBaseline: Math.abs(actualDelta) < 1e-6,
        distribution: shiftedMatrix.states.map((st) => ({
          label: st.name,
          probability: st.probability,
        })),
        altEmvs,
        bestAltIndex,
        bestAltLabel: res.bestRootDecisionLabel,
        emvStar: res.emvStar,
        deltaEmvStar: cleanZero(res.emvStar - baseEval.emvStar),
        eppi: res.eppi,
        evpi: res.evpi,
        runnerUpMargin,
        decisionSwitched: res.bestRootDecisionLabel !== baseEval.bestRootDecisionLabel,
      });
    }

    rows.sort((a, b) => a.targetProb - b.targetProb);

    return {
      targetLabel: matrix.states[safeIdx]?.name ?? '',
      alternativeLabels: altLabels,
      baselineEmvStar: baseEval.emvStar,
      baselineDecisionLabel: baseEval.bestRootDecisionLabel,
      rows,
    };
  }

  // Tree mode
  const { tree, targetChanceNodeId, targetBranchIndex } = params;
  const baseEval = evaluateDecisionTree(tree);
  const chanceNodes = collectChanceNodes(tree);
  const targetNode = chanceNodes.find((c) => c.id === targetChanceNodeId) ?? chanceNodes[0];

  if (!targetNode || !baseEval.valid) {
    return {
      targetLabel: '',
      alternativeLabels: tree.children.map((c) => c.label),
      baselineEmvStar: baseEval.emvStar,
      baselineDecisionLabel: baseEval.bestRootDecisionLabel,
      rows: [],
    };
  }

  const safeBranchIdx = Math.max(
    0,
    Math.min(targetBranchIndex, targetNode.branches.length - 1)
  );
  const baseProb = targetNode.branches[safeBranchIdx]?.probability ?? 0;
  const altLabels = tree.children.map((c) => c.label);
  const seenTargets = new Set<string>();
  const rows: DistributionShiftRow[] = [];

  for (const d of deltas) {
    const targetProb = Number(Math.max(0, Math.min(1, baseProb + d)).toFixed(4));
    const actualDelta = Number((targetProb - baseProb).toFixed(4));
    const dedupKey = targetProb.toFixed(4);
    if (seenTargets.has(dedupKey) && Math.abs(actualDelta) > 1e-6) continue;
    seenTargets.add(dedupKey);

    const sweptTree = setNodeBranchProbability(tree, targetNode.id, safeBranchIdx, targetProb);
    const res = evaluateDecisionTree(sweptTree);
    if (!res.valid || !res.evaluatedRoot) continue;

    const sweptNode = collectChanceNodes(sweptTree).find((c) => c.id === targetNode.id);
    const altEmvs = res.evaluatedRoot.children.map((c) => cleanZero(c.totalFromParent));
    const bestAltIndex = Math.max(
      0,
      res.evaluatedRoot.children.findIndex((c) => c.id === res.evaluatedRoot!.optimalChildId)
    );
    const sortedEmvs = [...altEmvs].sort((a, b) => b - a);
    const runnerUpMargin =
      sortedEmvs.length >= 2 ? cleanZero(sortedEmvs[0] - sortedEmvs[1]) : 0;

    rows.push({
      delta: actualDelta,
      targetProb,
      isBaseline: Math.abs(actualDelta) < 1e-6,
      distribution: (sweptNode?.branches ?? targetNode.branches).map((br) => ({
        label: br.label,
        probability: br.probability,
      })),
      altEmvs,
      bestAltIndex,
      bestAltLabel: res.bestRootDecisionLabel,
      emvStar: res.emvStar,
      deltaEmvStar: cleanZero(res.emvStar - baseEval.emvStar),
      eppi: res.eppi,
      evpi: res.evpi,
      runnerUpMargin,
      decisionSwitched: res.bestRootDecisionLabel !== baseEval.bestRootDecisionLabel,
    });
  }

  rows.sort((a, b) => a.targetProb - b.targetProb);

  return {
    targetLabel: `${targetNode.label} (${targetNode.branches[safeBranchIdx]?.label ?? ''})`,
    alternativeLabels: altLabels,
    baselineEmvStar: baseEval.emvStar,
    baselineDecisionLabel: baseEval.bestRootDecisionLabel,
    rows,
  };
}

/**
 * Computes a Two-Way Joint Probability Sensitivity Matrix evaluating how simultaneous
 * shifts (or absolute sweeps) across two probability dimensions alter EMV*, optimal choice, and EVPI.
 */
export function computeTwoWayProbabilitySensitivityMatrix(
  params:
    | {
        mode: 'matrix';
        matrix: PayoffMatrixInput;
        rowStateIndex: number;
        colStateIndex: number;
        axisMode: SensitivityMatrixAxisMode;
      }
    | {
        mode: 'tree';
        tree: DecisionTreeNode;
        rowChanceNodeId: string;
        rowBranchIndex: number;
        colChanceNodeId: string;
        colBranchIndex: number;
        axisMode: SensitivityMatrixAxisMode;
      }
): TwoWayProbabilityMatrixResult {
  const shiftTicks = [-0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2];
  const absTicks = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const rowTicks = params.axisMode === 'shift' ? shiftTicks : absTicks;
  const colTicks = params.axisMode === 'shift' ? shiftTicks : absTicks;

  if (params.mode === 'matrix') {
    const { matrix, axisMode } = params;
    const baseEval = evaluateDecisionTree(buildTreeFromMatrix(matrix));

    if (matrix.states.length < 3 || !baseEval.valid) {
      return {
        supported: false,
        axisMode,
        rowAxisLabel: '',
        colAxisLabel: '',
        rowBaselineProb: 0,
        colBaselineProb: 0,
        rowTicks,
        colTicks,
        alternativeLabels: matrix.alternatives.map((a) => a.name),
        baselineDecisionLabel: baseEval.bestRootDecisionLabel,
        baselineEmvStar: baseEval.emvStar,
        baselineEvpi: baseEval.evpi,
        cells: [],
        summary: {
          feasibleCount: 0,
          stableCount: 0,
          stabilityPercent: 100,
          minEmvStar: baseEval.emvStar,
          maxEmvStar: baseEval.emvStar,
          maxEvpi: baseEval.evpi,
          peakEvpiRowProb: 0,
          peakEvpiColProb: 0,
        },
      };
    }

    const rIdx = Math.max(0, Math.min(params.rowStateIndex, matrix.states.length - 1));
    let cIdx = Math.max(0, Math.min(params.colStateIndex, matrix.states.length - 1));
    if (cIdx === rIdx) {
      cIdx = (rIdx + 1) % matrix.states.length;
    }

    const rBase = matrix.states[rIdx].probability;
    const cBase = matrix.states[cIdx].probability;
    const otherSum = matrix.states.reduce(
      (s, st, i) => (i === rIdx || i === cIdx ? s : s + Math.max(0, st.probability)),
      0
    );
    const otherCount = matrix.states.length - 2;

    let feasibleCount = 0;
    let stableCount = 0;
    let minEmvStar = Infinity;
    let maxEmvStar = -Infinity;
    let maxEvpi = -Infinity;
    let peakEvpiRowProb = rBase;
    let peakEvpiColProb = cBase;

    const cells: TwoWayMatrixCell[][] = rowTicks.map((rTick, rowIndex) =>
      colTicks.map((cTick, colIndex) => {
        const rawR = axisMode === 'shift' ? rBase + rTick : rTick;
        const rawC = axisMode === 'shift' ? cBase + cTick : cTick;
        const feasible =
          rawR >= -1e-6 && rawC >= -1e-6 && rawR + rawC <= 1 + 1e-6;

        const rowProb = Math.max(0, Math.min(1, Number(rawR.toFixed(4))));
        const colProb = Math.max(0, Math.min(1, Number(rawC.toFixed(4))));
        const isBaseline =
          axisMode === 'shift'
            ? Math.abs(rTick) < 1e-6 && Math.abs(cTick) < 1e-6
            : Math.abs(rowProb - rBase) <= 0.05 && Math.abs(colProb - cBase) <= 0.05;

        if (!feasible) {
          return {
            rowIndex,
            colIndex,
            rowValue: rTick,
            colValue: cTick,
            rowProb,
            colProb,
            feasible: false,
            isBaseline: false,
            emvStar: 0,
            deltaEmvStar: 0,
            eppi: 0,
            evpi: 0,
            bestAltIndex: 0,
            bestAltLabel: '',
            decisionSwitched: false,
            altEmvs: [],
            distributionSummary: [],
          };
        }

        const rem = Math.max(0, 1 - rowProb - colProb);
        const nextProbs = matrix.states.map((st, i) => {
          if (i === rIdx) return rowProb;
          if (i === cIdx) return colProb;
          if (otherSum > 1e-9) return (Math.max(0, st.probability) / otherSum) * rem;
          return otherCount > 0 ? rem / otherCount : 0;
        });

        const shiftedMatrix: PayoffMatrixInput = {
          ...matrix,
          states: matrix.states.map((st, i) => ({
            ...st,
            probability: Number(nextProbs[i].toFixed(4)),
          })),
        };
        const res = evaluateDecisionTree(buildTreeFromMatrix(shiftedMatrix));
        const altEmvs =
          res.evaluatedRoot?.children.map((c) => cleanZero(c.totalFromParent)) ?? [];
        const bestAltIndex = Math.max(
          0,
          res.evaluatedRoot?.children.findIndex((c) => c.id === res.evaluatedRoot?.optimalChildId) ??
            0
        );
        const decisionSwitched = res.bestRootDecisionLabel !== baseEval.bestRootDecisionLabel;

        feasibleCount++;
        if (!decisionSwitched) stableCount++;
        if (res.emvStar < minEmvStar) minEmvStar = res.emvStar;
        if (res.emvStar > maxEmvStar) maxEmvStar = res.emvStar;
        if (res.evpi > maxEvpi) {
          maxEvpi = res.evpi;
          peakEvpiRowProb = rowProb;
          peakEvpiColProb = colProb;
        }

        return {
          rowIndex,
          colIndex,
          rowValue: rTick,
          colValue: cTick,
          rowProb,
          colProb,
          feasible: true,
          isBaseline,
          emvStar: res.emvStar,
          deltaEmvStar: cleanZero(res.emvStar - baseEval.emvStar),
          eppi: res.eppi,
          evpi: res.evpi,
          bestAltIndex,
          bestAltLabel: res.bestRootDecisionLabel,
          decisionSwitched,
          altEmvs,
          distributionSummary: shiftedMatrix.states.map((st) => ({
            label: st.name,
            probability: st.probability,
          })),
        };
      })
    );

    return {
      supported: true,
      axisMode,
      rowAxisLabel: matrix.states[rIdx].name,
      colAxisLabel: matrix.states[cIdx].name,
      rowBaselineProb: rBase,
      colBaselineProb: cBase,
      rowTicks,
      colTicks,
      alternativeLabels: matrix.alternatives.map((a) => a.name),
      baselineDecisionLabel: baseEval.bestRootDecisionLabel,
      baselineEmvStar: baseEval.emvStar,
      baselineEvpi: baseEval.evpi,
      cells,
      summary: {
        feasibleCount,
        stableCount,
        stabilityPercent:
          feasibleCount > 0 ? Number(((stableCount / feasibleCount) * 100).toFixed(1)) : 100,
        minEmvStar: minEmvStar === Infinity ? baseEval.emvStar : minEmvStar,
        maxEmvStar: maxEmvStar === -Infinity ? baseEval.emvStar : maxEmvStar,
        maxEvpi: maxEvpi === -Infinity ? baseEval.evpi : maxEvpi,
        peakEvpiRowProb,
        peakEvpiColProb,
      },
    };
  }

  // Tree mode
  const { tree, axisMode } = params;
  const baseEval = evaluateDecisionTree(tree);
  const chanceNodes = collectChanceNodes(tree);
  const rowNode = chanceNodes.find((c) => c.id === params.rowChanceNodeId) ?? chanceNodes[0];
  let colNode = chanceNodes.find((c) => c.id === params.colChanceNodeId) ?? chanceNodes[1] ?? chanceNodes[0];

  const canRunTwoAxis =
    baseEval.valid &&
    rowNode &&
    colNode &&
    (rowNode.id !== colNode.id || rowNode.branches.length >= 3);

  if (!canRunTwoAxis || !rowNode || !colNode) {
    return {
      supported: false,
      axisMode,
      rowAxisLabel: '',
      colAxisLabel: '',
      rowBaselineProb: 0,
      colBaselineProb: 0,
      rowTicks,
      colTicks,
      alternativeLabels: tree.children.map((c) => c.label),
      baselineDecisionLabel: baseEval.bestRootDecisionLabel,
      baselineEmvStar: baseEval.emvStar,
      baselineEvpi: baseEval.evpi,
      cells: [],
      summary: {
        feasibleCount: 0,
        stableCount: 0,
        stabilityPercent: 100,
        minEmvStar: baseEval.emvStar,
        maxEmvStar: baseEval.emvStar,
        maxEvpi: baseEval.evpi,
        peakEvpiRowProb: 0,
        peakEvpiColProb: 0,
      },
    };
  }

  const rBrIdx = Math.max(0, Math.min(params.rowBranchIndex, rowNode.branches.length - 1));
  let cBrIdx = Math.max(0, Math.min(params.colBranchIndex, colNode.branches.length - 1));
  const sameNode = rowNode.id === colNode.id;
  if (sameNode && cBrIdx === rBrIdx) {
    cBrIdx = (rBrIdx + 1) % colNode.branches.length;
  }

  const rBase = rowNode.branches[rBrIdx].probability;
  const cBase = colNode.branches[cBrIdx].probability;

  let feasibleCount = 0;
  let stableCount = 0;
  let minEmvStar = Infinity;
  let maxEmvStar = -Infinity;
  let maxEvpi = -Infinity;
  let peakEvpiRowProb = rBase;
  let peakEvpiColProb = cBase;

  const cells: TwoWayMatrixCell[][] = rowTicks.map((rTick, rowIndex) =>
    colTicks.map((cTick, colIndex) => {
      const rawR = axisMode === 'shift' ? rBase + rTick : rTick;
      const rawC = axisMode === 'shift' ? cBase + cTick : cTick;
      const feasible = sameNode
        ? rawR >= -1e-6 && rawC >= -1e-6 && rawR + rawC <= 1 + 1e-6
        : rawR >= -1e-6 && rawR <= 1 + 1e-6 && rawC >= -1e-6 && rawC <= 1 + 1e-6;

      const rowProb = Math.max(0, Math.min(1, Number(rawR.toFixed(4))));
      const colProb = Math.max(0, Math.min(1, Number(rawC.toFixed(4))));
      const isBaseline =
        axisMode === 'shift'
          ? Math.abs(rTick) < 1e-6 && Math.abs(cTick) < 1e-6
          : Math.abs(rowProb - rBase) <= 0.05 && Math.abs(colProb - cBase) <= 0.05;

      if (!feasible) {
        return {
          rowIndex,
          colIndex,
          rowValue: rTick,
          colValue: cTick,
          rowProb,
          colProb,
          feasible: false,
          isBaseline: false,
          emvStar: 0,
          deltaEmvStar: 0,
          eppi: 0,
          evpi: 0,
          bestAltIndex: 0,
          bestAltLabel: '',
          decisionSwitched: false,
          altEmvs: [],
          distributionSummary: [],
        };
      }

      const modifiedTree = sameNode
        ? setTwoBranchesOnSameNode(tree, rowNode.id, rBrIdx, rowProb, cBrIdx, colProb)
        : setNodeBranchProbability(
            setNodeBranchProbability(tree, rowNode.id, rBrIdx, rowProb),
            colNode.id,
            cBrIdx,
            colProb
          );

      const res = evaluateDecisionTree(modifiedTree);
      const altEmvs =
        res.evaluatedRoot?.children.map((c) => cleanZero(c.totalFromParent)) ?? [];
      const bestAltIndex = Math.max(
        0,
        res.evaluatedRoot?.children.findIndex((c) => c.id === res.evaluatedRoot?.optimalChildId) ??
          0
      );
      const decisionSwitched = res.bestRootDecisionLabel !== baseEval.bestRootDecisionLabel;

      feasibleCount++;
      if (!decisionSwitched) stableCount++;
      if (res.emvStar < minEmvStar) minEmvStar = res.emvStar;
      if (res.emvStar > maxEmvStar) maxEmvStar = res.emvStar;
      if (res.evpi > maxEvpi) {
        maxEvpi = res.evpi;
        peakEvpiRowProb = rowProb;
        peakEvpiColProb = colProb;
      }

      return {
        rowIndex,
        colIndex,
        rowValue: rTick,
        colValue: cTick,
        rowProb,
        colProb,
        feasible: true,
        isBaseline,
        emvStar: res.emvStar,
        deltaEmvStar: cleanZero(res.emvStar - baseEval.emvStar),
        eppi: res.eppi,
        evpi: res.evpi,
        bestAltIndex,
        bestAltLabel: res.bestRootDecisionLabel,
        decisionSwitched,
        altEmvs,
        distributionSummary: [
          { label: `${rowNode.label}: ${rowNode.branches[rBrIdx].label}`, probability: rowProb },
          { label: `${colNode.label}: ${colNode.branches[cBrIdx].label}`, probability: colProb },
        ],
      };
    })
  );

  return {
    supported: true,
    axisMode,
    rowAxisLabel: `${rowNode.label} · ${rowNode.branches[rBrIdx].label}`,
    colAxisLabel: `${colNode.label} · ${colNode.branches[cBrIdx].label}`,
    rowBaselineProb: rBase,
    colBaselineProb: cBase,
    rowTicks,
    colTicks,
    alternativeLabels: tree.children.map((c) => c.label),
    baselineDecisionLabel: baseEval.bestRootDecisionLabel,
    baselineEmvStar: baseEval.emvStar,
    baselineEvpi: baseEval.evpi,
    cells,
    summary: {
      feasibleCount,
      stableCount,
      stabilityPercent:
        feasibleCount > 0 ? Number(((stableCount / feasibleCount) * 100).toFixed(1)) : 100,
      minEmvStar: minEmvStar === Infinity ? baseEval.emvStar : minEmvStar,
      maxEmvStar: maxEmvStar === -Infinity ? baseEval.emvStar : maxEmvStar,
      maxEvpi: maxEvpi === -Infinity ? baseEval.evpi : maxEvpi,
      peakEvpiRowProb,
      peakEvpiColProb,
    },
  };
}

// =====================================================================
// AXIS 1 & 4 ANALYTICAL UPGRADES:
// 1. Statistical Risk Metrics (Variance, StdDev, CV%, High-Risk >30%)
// 2. Expected Utility Theory (Exponential CARA U(x) = 1 - e^(-x/R) & CE)
// 3. Interactive Break-Even Probability Solver
// 4. Bayesian Imperfect Information (EVII) Engine
// 5. Integrated 10,000-Trial Monte Carlo Payoff Simulator
// =====================================================================

export type RiskAssessmentLevel = 'low' | 'medium' | 'high';

export interface AlternativeRiskMetrics {
  id: string;
  label: string;
  emv: number;
  variance: number;
  stdDev: number;
  cvPercent: number;
  riskLevel: RiskAssessmentLevel;
  riskLevelAr: string;
  riskLevelEn: string;
  highRiskCvOver30: boolean;
  minPayoff: number;
  maxPayoff: number;
  expectedUtility: number;
  certaintyEquivalent: number;
  isEmvOptimal: boolean;
  isEutOptimal: boolean;
}

export interface EngineeringRecommendationResult {
  recommendedAltLabel: string;
  recommendedAltId: string | null;
  bestFinancialAltLabel: string;
  bestFinancialRiskLevel: RiskAssessmentLevel;
  overriddenForLowerRisk: boolean;
  relativeDiffPct: number | null;
  reasonAr: string;
  reasonEn: string;
  eutDiffNoticeAr: string | null;
  eutDiffNoticeEn: string | null;
}

export interface EutNodeEvaluation {
  nodeId: string;
  certaintyEquivalent: number;
  expectedUtility: number;
  optimalChildId: string | null;
}

export function exponentialUtility(x: number, riskToleranceR: number): number {
  const safeR = Math.max(1e-3, riskToleranceR);
  const ratio = -x / safeR;
  if (ratio > 50) return -Number.MAX_VALUE;
  if (ratio < -50) return 1;
  return 1 - Math.exp(ratio);
}

/**
 * Extracts exact downstream outcome distribution (probability, full net payoff)
 * for any EvaluatedNode under optimal downstream decisions.
 */
function collectOutcomeDistribution(
  node: EvaluatedNode,
  prefixFlow: number,
  branchProbWeight: number,
  out: { prob: number; payoff: number }[]
) {
  const nextFlow = prefixFlow + node.branchCashFlow;
  if (node.type === 'terminal' || node.children.length === 0) {
    out.push({
      prob: branchProbWeight,
      payoff: nextFlow + node.ev,
    });
    return;
  }

  if (node.type === 'decision') {
    const optChild =
      node.children.find((c) => c.id === node.optimalChildId) ?? node.children[0];
    if (optChild) {
      collectOutcomeDistribution(optChild, nextFlow, branchProbWeight, out);
    }
    return;
  }

  // Chance node: split probability weight across all branches
  for (const ch of node.children) {
    collectOutcomeDistribution(
      ch,
      nextFlow,
      branchProbWeight * Math.max(0, ch.probability),
      out
    );
  }
}

/**
 * Evaluates full-precision statistical Risk Metrics (Variance, StdDev, CV%, 3-tier Risk Level),
 * Exponential Expected Utility EU = sum(P_i * (1 - e^(-X_i/R))) & Certainty Equivalent,
 * and applies Unit 5 Engineering Recommendation logic.
 */
export function computeAlternativeRiskAndUtilityMetrics(
  analysis: DecisionTreeAnalysis,
  riskToleranceR = 300000
): {
  alternatives: AlternativeRiskMetrics[];
  bestEutAltLabel: string;
  bestEutAltId: string | null;
  bestExpectedUtility: number;
  bestCertaintyEquivalent: number;
  eutDiffersFromEmv: boolean;
  recommendation: EngineeringRecommendationResult;
} {
  if (!analysis.valid || !analysis.evaluatedRoot) {
    return {
      alternatives: [],
      bestEutAltLabel: '',
      bestEutAltId: null,
      bestExpectedUtility: 0,
      bestCertaintyEquivalent: 0,
      eutDiffersFromEmv: false,
      recommendation: {
        recommendedAltLabel: '',
        recommendedAltId: null,
        bestFinancialAltLabel: '',
        bestFinancialRiskLevel: 'low',
        overriddenForLowerRisk: false,
        relativeDiffPct: null,
        reasonAr: '',
        reasonEn: '',
        eutDiffNoticeAr: null,
        eutDiffNoticeEn: null,
      },
    };
  }

  const safeR = Math.max(100, riskToleranceR);
  const root = analysis.evaluatedRoot;
  const rawAlts = root.children.map((altNode) => {
    const outcomes: { prob: number; payoff: number }[] = [];
    collectOutcomeDistribution(altNode, root.branchCashFlow, 1, outcomes);

    const totalProb = outcomes.reduce((s, o) => s + o.prob, 0) || 1;
    const normOutcomes = outcomes.map((o) => ({
      prob: o.prob / totalProb,
      payoff: o.payoff,
    }));

    // Full internal Decimal.js precision — zero IEEE-754 drift
    const emvDec = normOutcomes.reduce(
      (s, o) => s.plus(new Decimal(o.prob).times(o.payoff)),
      new Decimal(0)
    );
    const emv = emvDec.toNumber();
    const varianceDec = normOutcomes.reduce((s, o) => {
      const diff = new Decimal(o.payoff).minus(emvDec);
      return s.plus(new Decimal(o.prob).times(diff.times(diff)));
    }, new Decimal(0));
    const variance = varianceDec.toNumber();
    const stdDevDec = Decimal.max(0, varianceDec).sqrt();
    const stdDev = stdDevDec.toNumber();
    // Unit 2 rule: if |EMV| < 1e-6, CV = 0 to prevent division by zero
    const cvPercent =
      Math.abs(emv) < 1e-6
        ? 0
        : stdDevDec.div(Math.abs(emv)).times(100).toNumber();

    const riskLevel: RiskAssessmentLevel =
      cvPercent > 30 ? 'high' : cvPercent > 15 ? 'medium' : 'low';
    const riskLevelAr =
      riskLevel === 'high' ? 'مرتفع' : riskLevel === 'medium' ? 'متوسط' : 'منخفض';
    const riskLevelEn =
      riskLevel === 'high' ? 'High' : riskLevel === 'medium' ? 'Medium' : 'Low';
    const highRiskCvOver30 = cvPercent > 30;

    const payoffs = normOutcomes.map((o) => o.payoff);
    const minPayoff = payoffs.length > 0 ? Math.min(...payoffs) : emv;
    const maxPayoff = payoffs.length > 0 ? Math.max(...payoffs) : emv;

    // Direct Expected Utility EU = sum(P_i * U(X_i)) + log-sum-exp Certainty Equivalent
    const expectedUtility = normOutcomes.reduce(
      (s, o) => s + o.prob * exponentialUtility(o.payoff, safeR),
      0
    );
    const exponents = normOutcomes.map((o) => -o.payoff / safeR);
    const maxExp = exponents.length > 0 ? Math.max(...exponents) : 0;
    const scaledSum = normOutcomes.reduce(
      (s, o, idx) => s + Math.max(1e-15, o.prob) * Math.exp(exponents[idx] - maxExp),
      0
    );
    const certaintyEquivalent = -safeR * (maxExp + Math.log(Math.max(1e-15, scaledSum)));

    return {
      id: altNode.id,
      label: altNode.label,
      emv,
      variance,
      stdDev,
      cvPercent,
      riskLevel,
      riskLevelAr,
      riskLevelEn,
      highRiskCvOver30,
      minPayoff,
      maxPayoff,
      expectedUtility,
      certaintyEquivalent,
      isEmvOptimal: root.optimalChildId === altNode.id,
    };
  });

  // Sort rankings by EU (higher Certainty Equivalent <=> strictly higher EU under CARA)
  let bestEutIdx = 0;
  for (let i = 1; i < rawAlts.length; i++) {
    if (rawAlts[i].certaintyEquivalent > rawAlts[bestEutIdx].certaintyEquivalent) {
      bestEutIdx = i;
    }
  }

  const bestEutAlt = rawAlts[bestEutIdx];
  const alternatives: AlternativeRiskMetrics[] = rawAlts.map((a, idx) => ({
    ...a,
    isEutOptimal: idx === bestEutIdx,
  }));

  const sortedByEmv = [...alternatives].sort((a, b) => b.emv - a.emv);
  const bestFinancial = sortedByEmv[0];
  const eutDiffersFromEmv = Boolean(
    bestEutAlt && bestFinancial && bestEutAlt.id !== bestFinancial.id
  );

  // Unit 5 Recommendation Engine
  let recommendation: EngineeringRecommendationResult = {
    recommendedAltLabel: bestFinancial?.label ?? '',
    recommendedAltId: bestFinancial?.id ?? null,
    bestFinancialAltLabel: bestFinancial?.label ?? '',
    bestFinancialRiskLevel: bestFinancial?.riskLevel ?? 'low',
    overriddenForLowerRisk: false,
    relativeDiffPct: null,
    reasonAr: bestFinancial
      ? `نوصي باختيار [${bestFinancial.label}]. يوفر هذا البديل أعلى قيمة نقدية متوقعة مع مستوى مخاطرة ${bestFinancial.riskLevelAr}.`
      : '',
    reasonEn: bestFinancial
      ? `We recommend [${bestFinancial.label}]. It delivers the highest Expected Monetary Value with ${bestFinancial.riskLevelEn} risk.`
      : '',
    eutDiffNoticeAr:
      eutDiffersFromEmv && bestFinancial && bestEutAlt
        ? `التوصية المالية (EMV): البديل [${bestFinancial.label}]. لكن التوصية بناءً على تجنب المخاطرة (EU): البديل [${bestEutAlt.label}].`
        : null,
    eutDiffNoticeEn:
      eutDiffersFromEmv && bestFinancial && bestEutAlt
        ? `Financial EMV Recommendation: [${bestFinancial.label}]. Risk-Averse Expected Utility (EU) Recommendation: [${bestEutAlt.label}].`
        : null,
  };

  if (bestFinancial && bestFinancial.riskLevel === 'high') {
    const saferAlt = sortedByEmv.find(
      (alt) => alt.id !== bestFinancial.id && (alt.riskLevel === 'low' || alt.riskLevel === 'medium')
    );
    if (saferAlt && Math.abs(bestFinancial.emv) > 1e-6) {
      const diffRatio = (bestFinancial.emv - saferAlt.emv) / Math.abs(bestFinancial.emv);
      if (diffRatio < 0.10) {
        recommendation = {
          ...recommendation,
          recommendedAltLabel: saferAlt.label,
          recommendedAltId: saferAlt.id,
          overriddenForLowerRisk: true,
          relativeDiffPct: Number((diffRatio * 100).toFixed(1)),
          reasonAr: `نوصي باختيار [${saferAlt.label}]. على الرغم من أن العائد المالي للبديل الآخر أعلى قليلاً، إلا أن هذا البديل يوفر استقراراً أفضل مع مخاطرة أقل بكثير.`,
          reasonEn: `We recommend [${saferAlt.label}]. Although "${bestFinancial.label}" has a slightly higher EMV (+${(diffRatio * 100).toFixed(1)}%), "${saferAlt.label}" delivers far superior stability with ${saferAlt.riskLevelEn} risk.`,
        };
      }
    }
  }

  return {
    alternatives,
    bestEutAltLabel: bestEutAlt?.label ?? '',
    bestEutAltId: bestEutAlt?.id ?? null,
    bestExpectedUtility: bestEutAlt?.expectedUtility ?? 0,
    bestCertaintyEquivalent: bestEutAlt?.certaintyEquivalent ?? 0,
    eutDiffersFromEmv,
    recommendation,
  };
}

export interface BreakEvenAnalysisResult {
  altAIndex: number;
  altBIndex: number;
  altALabel: string;
  altBLabel: string;
  targetStateLabel: string;
  currentProb: number;
  feasible: boolean;
  parallel: boolean;
  pBreakEven: number | null;
  emvAtBreakEven: number | null;
  /** Which alternative dominates for p > pBreakEven */
  winnerAboveLabel: string;
  /** Which alternative dominates for p < pBreakEven */
  winnerBelowLabel: string;
  lineA: { p0Emv: number; p1Emv: number };
  lineB: { p0Emv: number; p1Emv: number };
}

/**
 * Exact Break-Even Probability solver between two alternatives across a target state probability p in [0, 1].
 * Solves p(X1) + (1-p)(Y1) = p(X2) + (1-p)(Y2), scaling non-target states proportionally when >2 states exist.
 */
export function computeMatrixBreakEvenProbability(
  matrix: PayoffMatrixInput,
  targetStateIdx: number,
  altAIndex = 0,
  altBIndex = 1
): BreakEvenAnalysisResult | null {
  if (matrix.alternatives.length < 2 || matrix.states.length < 2) return null;
  const sIdx = Math.max(0, Math.min(targetStateIdx, matrix.states.length - 1));
  const iA = Math.max(0, Math.min(altAIndex, matrix.alternatives.length - 1));
  let iB = Math.max(0, Math.min(altBIndex, matrix.alternatives.length - 1));
  if (iB === iA) iB = (iA + 1) % matrix.alternatives.length;

  const altA = matrix.alternatives[iA];
  const altB = matrix.alternatives[iB];

  const getEndpoints = (altIdx: number, upfront: number) => {
    const x1 = (matrix.payoffs[altIdx]?.[sIdx] ?? 0) - Math.abs(upfront);
    const otherProbsSum = matrix.states.reduce(
      (s, st, j) => (j === sIdx ? s : s + Math.max(0, st.probability)),
      0
    );
    let y0 = 0;
    if (otherProbsSum > 1e-9) {
      y0 = matrix.states.reduce(
        (s, st, j) =>
          j === sIdx
            ? s
            : s + (Math.max(0, st.probability) / otherProbsSum) * (matrix.payoffs[altIdx]?.[j] ?? 0),
        0
      );
    } else {
      const otherCount = Math.max(1, matrix.states.length - 1);
      y0 =
        matrix.states.reduce(
          (s, _, j) => (j === sIdx ? s : s + (matrix.payoffs[altIdx]?.[j] ?? 0)),
          0
        ) / otherCount;
    }
    y0 -= Math.abs(upfront);
    return { p0Emv: cleanZero(y0), p1Emv: cleanZero(x1) };
  };

  const lineA = getEndpoints(iA, altA.upfrontCost);
  const lineB = getEndpoints(iB, altB.upfrontCost);

  const slopeADec = new Decimal(lineA.p1Emv).minus(lineA.p0Emv);
  const slopeBDec = new Decimal(lineB.p1Emv).minus(lineB.p0Emv);
  const denomDec = slopeADec.minus(slopeBDec);

  const parallel = denomDec.abs().lt(1e-9);
  const rawP = parallel
    ? Number.NaN
    : new Decimal(lineB.p0Emv).minus(lineA.p0Emv).div(denomDec).toNumber();
  const feasible = !parallel && Number.isFinite(rawP) && rawP >= -1e-6 && rawP <= 1 + 1e-6;
  const pBreakEven = feasible
    ? new Decimal(Math.max(0, Math.min(1, rawP))).toDecimalPlaces(4).toNumber()
    : null;
  const emvAtBreakEven =
    pBreakEven !== null
      ? cleanZero(new Decimal(lineA.p0Emv).plus(slopeADec.times(pBreakEven)).toNumber())
      : null;

  const slopeA = slopeADec.toNumber();
  const slopeB = slopeBDec.toNumber();

  const winnerAboveLabel =
    slopeA > slopeB || (Math.abs(slopeA - slopeB) < 1e-9 && lineA.p0Emv >= lineB.p0Emv)
      ? altA.name
      : altB.name;
  const winnerBelowLabel = winnerAboveLabel === altA.name ? altB.name : altA.name;

  return {
    altAIndex: iA,
    altBIndex: iB,
    altALabel: altA.name,
    altBLabel: altB.name,
    targetStateLabel: matrix.states[sIdx].name,
    currentProb: matrix.states[sIdx].probability,
    feasible,
    parallel,
    pBreakEven,
    emvAtBreakEven,
    winnerAboveLabel,
    winnerBelowLabel,
    lineA,
    lineB,
  };
}

export interface BayesianSignalAnalysis {
  signalIndex: number;
  signalLabel: string;
  marginalProb: number;
  posteriors: number[];
  altExpectedEmvs: number[];
  bestAltIndex: number;
  bestAltLabel: string;
  bestConditionalEmv: number;
}

export interface BayesianEviiResult {
  valid: boolean;
  errorMsg?: string;
  signalLabels: string[];
  signals: BayesianSignalAnalysis[];
  baselineEmvStar: number;
  baselineBestAltLabel: string;
  emvWithImperfectInfo: number;
  evpi: number;
  evii: number;
  eviiEfficiencyPct: number;
  consultingFee: number;
  netGainAfterFee: number;
  shouldPurchaseStudy: boolean;
}

/**
 * Generates a default symmetric likelihood confusion matrix P(Signal_k | State_j)
 * with diagonal accuracy alpha (e.g. 0.80) and off-diagonal probability (1 - alpha) / (n - 1).
 */
export function buildDefaultLikelihoodMatrix(
  stateCount: number,
  diagonalAccuracy = 0.8
): number[][] {
  const n = Math.max(2, stateCount);
  const acc = Math.max(1 / n, Math.min(1, diagonalAccuracy));
  const off = n > 1 ? (1 - acc) / (n - 1) : 0;

  return Array.from({ length: n }, (_, j) =>
    Array.from({ length: n }, (__, k) =>
      Number((j === k ? acc : off).toFixed(4))
    )
  );
}

/**
 * Solves Bayesian updating + Imperfect Information Valuation (EVII) via Bayes' Theorem:
 * P(S_j | I_k) = [P(S_j) * P(I_k | S_j)] / sum_m [P(S_m) * P(I_k | S_m)]
 */
export function computeBayesianEvii(params: {
  matrix: PayoffMatrixInput;
  likelihoodMatrix: number[][]; // likelihoodMatrix[stateIdx][signalIdx]
  signalLabels: string[];
  consultingFee: number;
}): BayesianEviiResult {
  const { matrix, likelihoodMatrix, signalLabels, consultingFee } = params;
  const numStates = matrix.states.length;
  const numSignals = Math.max(2, signalLabels.length);

  const baseTree = evaluateDecisionTree(buildTreeFromMatrix(matrix));
  if (!baseTree.valid) {
    return {
      valid: false,
      errorMsg: 'Baseline probability matrix is invalid.',
      signalLabels,
      signals: [],
      baselineEmvStar: 0,
      baselineBestAltLabel: '',
      emvWithImperfectInfo: 0,
      evpi: 0,
      evii: 0,
      eviiEfficiencyPct: 0,
      consultingFee,
      netGainAfterFee: -consultingFee,
      shouldPurchaseStudy: false,
    };
  }

  for (let sIdx = 0; sIdx < numStates; sIdx++) {
    const row = likelihoodMatrix[sIdx] ?? [];
    const rowSum = row.slice(0, numSignals).reduce((s, p) => s + (Number.isFinite(p) ? p : -1), 0);
    if (row.slice(0, numSignals).some((p) => !Number.isFinite(p) || p < 0 || p > 1)) {
      return {
        valid: false,
        errorMsg: 'CHK-02: Conditional likelihoods must be in [0.00, 1.00].',
        signalLabels,
        signals: [],
        baselineEmvStar: baseTree.emvStar,
        baselineBestAltLabel: baseTree.bestRootDecisionLabel,
        emvWithImperfectInfo: baseTree.emvStar,
        evpi: baseTree.evpi,
        evii: 0,
        eviiEfficiencyPct: 0,
        consultingFee,
        netGainAfterFee: -consultingFee,
        shouldPurchaseStudy: false,
      };
    }
    if (Math.abs(rowSum - 1) > 0.001) {
      return {
        valid: false,
        errorMsg: `CHK-01: Conditional row sum for "${matrix.states[sIdx].name}" is ${rowSum.toFixed(4)} ≠ 1.00.`,
        signalLabels,
        signals: [],
        baselineEmvStar: baseTree.emvStar,
        baselineBestAltLabel: baseTree.bestRootDecisionLabel,
        emvWithImperfectInfo: baseTree.emvStar,
        evpi: baseTree.evpi,
        evii: 0,
        eviiEfficiencyPct: 0,
        consultingFee,
        netGainAfterFee: -consultingFee,
        shouldPurchaseStudy: false,
      };
    }
  }

  const signals: BayesianSignalAnalysis[] = [];
  let emvWithImperfectInfo = 0;

  for (let k = 0; k < numSignals; k++) {
    const jointProbs = matrix.states.map((st, j) => {
      const pS = Math.max(0, st.probability);
      const pIkGivenSj = Math.max(0, likelihoodMatrix[j]?.[k] ?? 0);
      return pS * pIkGivenSj;
    });
    const marginalProb = jointProbs.reduce((s, v) => s + v, 0);
    const posteriors =
      marginalProb > 1e-12
        ? jointProbs.map((jv) => jv / marginalProb)
        : matrix.states.map((st) => st.probability);

    const altExpectedEmvs = matrix.alternatives.map((alt, aIdx) => {
      const gross = matrix.states.reduce(
        (s, _, sIdx) => s + posteriors[sIdx] * (matrix.payoffs[aIdx]?.[sIdx] ?? 0),
        0
      );
      return cleanZero(gross - Math.abs(alt.upfrontCost));
    });

    let bestAltIdx = 0;
    for (let i = 1; i < altExpectedEmvs.length; i++) {
      if (altExpectedEmvs[i] > altExpectedEmvs[bestAltIdx]) bestAltIdx = i;
    }
    const bestConditionalEmv = altExpectedEmvs[bestAltIdx] ?? 0;
    emvWithImperfectInfo += marginalProb * bestConditionalEmv;

    signals.push({
      signalIndex: k,
      signalLabel: signalLabels[k] ?? `Signal ${k + 1}`,
      marginalProb: Number(marginalProb.toFixed(4)),
      posteriors: posteriors.map((p) => Number(p.toFixed(4))),
      altExpectedEmvs,
      bestAltIndex: bestAltIdx,
      bestAltLabel: matrix.alternatives[bestAltIdx]?.name ?? '',
      bestConditionalEmv,
    });
  }

  const evii = Math.max(0, cleanZero(emvWithImperfectInfo - baseTree.emvStar));
  const eviiEfficiencyPct =
    baseTree.evpi > 1e-6 ? Number(Math.min(100, (evii / baseTree.evpi) * 100).toFixed(1)) : 0;
  const cleanFee = Math.max(0, Number.isFinite(consultingFee) ? consultingFee : 0);
  const netGainAfterFee = cleanZero(evii - cleanFee);

  return {
    valid: true,
    signalLabels: signalLabels.slice(0, numSignals),
    signals,
    baselineEmvStar: baseTree.emvStar,
    baselineBestAltLabel: baseTree.bestRootDecisionLabel,
    emvWithImperfectInfo: cleanZero(emvWithImperfectInfo),
    evpi: baseTree.evpi,
    evii,
    eviiEfficiencyPct,
    consultingFee: cleanFee,
    netGainAfterFee,
    shouldPurchaseStudy: netGainAfterFee > 0,
  };
}

export interface MonteCarloAltDistributionInput {
  label: string;
  mean: number;
  stdDev: number;
}

export interface MonteCarloHistogramBin {
  index: number;
  min: number;
  max: number;
  label: string;
  count: number;
  pct: number;
  cumulativePct: number;
  isRiskZone: boolean;
  isThresholdBin?: boolean;
}

export interface MonteCarloAltSummary {
  index: number;
  label: string;
  simulatedMean: number;
  simulatedStdDev: number;
  p5: number;
  p50: number;
  p95: number;
  probLossPct: number;
  winRatePct: number;
}

export interface DecisionMonteCarloResult {
  trials: number;
  targetThreshold: number;
  selectedAltIndex: number;
  bins: MonteCarloHistogramBin[];
  altSummaries: MonteCarloAltSummary[];
  probBelowThresholdPct: number;
  probAboveThresholdPct: number;
  minSample: number;
  maxSample: number;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Runs a 10,000-trial Normal Monte Carlo simulation across competing decision alternatives
 * using deterministic seeded Box-Muller Gaussian sampling.
 */
export function runDecisionMonteCarloSimulation(params: {
  alternatives: MonteCarloAltDistributionInput[];
  selectedAltIndex: number;
  targetThreshold?: number;
  trials?: number;
  seed?: number;
}): DecisionMonteCarloResult {
  const {
    alternatives,
    selectedAltIndex,
    targetThreshold = 0,
    trials = 10000,
    seed = 42019,
  } = params;

  const safeTrials = Math.max(100, Math.min(25000, Math.round(trials)));
  const safeAlts = alternatives.length > 0 ? alternatives : [{ label: 'Default', mean: 0, stdDev: 1 }];
  const safeSelIdx = Math.max(0, Math.min(selectedAltIndex, safeAlts.length - 1));
  const rand = createMulberry32(seed);

  const samplesPerAlt: Float64Array[] = safeAlts.map(() => new Float64Array(safeTrials));
  const winCounts = new Array<number>(safeAlts.length).fill(0);

  for (let t = 0; t < safeTrials; t++) {
    let bestVal = -Infinity;
    let bestIdx = 0;

    for (let a = 0; a < safeAlts.length; a++) {
      const u1 = Math.max(1e-12, rand());
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const val = safeAlts[a].mean + Math.max(0, safeAlts[a].stdDev) * z;
      samplesPerAlt[a][t] = val;
      if (val > bestVal) {
        bestVal = val;
        bestIdx = a;
      }
    }
    winCounts[bestIdx]++;
  }

  const altSummaries: MonteCarloAltSummary[] = safeAlts.map((alt, aIdx) => {
    const arr = Array.from(samplesPerAlt[aIdx]).sort((a, b) => a - b);
    const sum = arr.reduce((s, v) => s + v, 0);
    const simMean = sum / safeTrials;
    const simVar = arr.reduce((s, v) => s + Math.pow(v - simMean, 2), 0) / safeTrials;
    const simStd = Math.sqrt(Math.max(0, simVar));
    const lossCount = arr.filter((v) => v < targetThreshold).length;

    return {
      index: aIdx,
      label: alt.label,
      simulatedMean: Number(simMean.toFixed(2)),
      simulatedStdDev: Number(simStd.toFixed(2)),
      p5: Number(arr[Math.floor(0.05 * (safeTrials - 1))].toFixed(2)),
      p50: Number(arr[Math.floor(0.5 * (safeTrials - 1))].toFixed(2)),
      p95: Number(arr[Math.floor(0.95 * (safeTrials - 1))].toFixed(2)),
      probLossPct: Number(((lossCount / safeTrials) * 100).toFixed(1)),
      winRatePct: Number(((winCounts[aIdx] / safeTrials) * 100).toFixed(1)),
    };
  });

  const selArr = Array.from(samplesPerAlt[safeSelIdx]);
  const minSample = Math.min(...selArr);
  const maxSample = Math.max(...selArr);
  const span = Math.max(1, maxSample - minSample);
  const binCount = 24;
  const binWidth = span / binCount;
  const counts = new Array<number>(binCount).fill(0);

  let belowThreshold = 0;
  for (const val of selArr) {
    if (val < targetThreshold) belowThreshold++;
    const idx = Math.min(binCount - 1, Math.max(0, Math.floor((val - minSample) / binWidth)));
    counts[idx]++;
  }

  let running = 0;
  const bins: MonteCarloHistogramBin[] = counts.map((count, idx) => {
    const bMin = minSample + idx * binWidth;
    const bMax = idx === binCount - 1 ? maxSample : minSample + (idx + 1) * binWidth;
    running += count;
    const pct = Number(((count / safeTrials) * 100).toFixed(1));
    const cumulativePct = Number(((running / safeTrials) * 100).toFixed(1));
    const isThresholdBin = targetThreshold >= bMin && targetThreshold <= bMax;
    const isRiskZone = bMax <= targetThreshold;

    return {
      index: idx,
      min: bMin,
      max: bMax,
      label: `${Math.round(bMin).toLocaleString('en-US')}–${Math.round(bMax).toLocaleString('en-US')}`,
      count,
      pct,
      cumulativePct,
      isRiskZone,
      isThresholdBin,
    };
  });

  const probBelowThresholdPct = Number(((belowThreshold / safeTrials) * 100).toFixed(1));

  return {
    trials: safeTrials,
    targetThreshold,
    selectedAltIndex: safeSelIdx,
    bins,
    altSummaries,
    probBelowThresholdPct,
    probAboveThresholdPct: Number((100 - probBelowThresholdPct).toFixed(1)),
    minSample: Number(minSample.toFixed(0)),
    maxSample: Number(maxSample.toFixed(0)),
  };
}

// =====================================================================
// UNIT 1 ADDITION: OPPORTUNITY LOSS / REGRET MATRIX (EOL & MINIMAX REGRET)
// =====================================================================

export interface RegretMatrixAlternativeRow {
  altIndex: number;
  altLabel: string;
  emv: number;
  /** Net payoff under each state of nature */
  netPayoffs: number[];
  /** Opportunity loss (regret) under each state = max_i(Net_ij) - Net_ij */
  regrets: number[];
  /** Expected Opportunity Loss = sum_j(P_j * Regret_ij) */
  eol: number;
  /** Maximum regret across all states (Minimax Regret criterion) */
  maxRegret: number;
  isMinEol: boolean;
  isMinimaxRegret: boolean;
}

export interface RegretMatrixAnalysis {
  valid: boolean;
  stateLabels: string[];
  probabilities: number[];
  bestNetPerState: number[];
  bestAltPerState: string[];
  rows: RegretMatrixAlternativeRow[];
  minEol: number;
  minEolAltLabel: string;
  minimaxRegret: number;
  minimaxRegretAltLabel: string;
  emvStar: number;
  eppi: number;
  evpi: number;
  /** Mathematical identity check |min(EOL) - EVPI| (expected <= 0.01) */
  evpiParityDiff: number;
}

/**
 * Computes the Opportunity Loss / Regret Matrix, Expected Opportunity Loss (EOL),
 * and Minimax Regret from a PayoffMatrixInput using Decimal.js precision.
 * Satisfies the fundamental identity: min_i EOL(A_i) === EVPI.
 */
export function computeRegretOpportunityLoss(
  matrix: PayoffMatrixInput
): RegretMatrixAnalysis {
  const empty: RegretMatrixAnalysis = {
    valid: false,
    stateLabels: [],
    probabilities: [],
    bestNetPerState: [],
    bestAltPerState: [],
    rows: [],
    minEol: 0,
    minEolAltLabel: '',
    minimaxRegret: 0,
    minimaxRegretAltLabel: '',
    emvStar: 0,
    eppi: 0,
    evpi: 0,
    evpiParityDiff: 0,
  };

  if (matrix.alternatives.length < 1 || matrix.states.length < 1) return empty;

  const probInvalid = matrix.states.some(
    (s) => !Number.isFinite(s.probability) || s.probability < 0 || s.probability > 1
  );
  const probSumDec = matrix.states.reduce(
    (acc, s) => acc.plus(Number.isFinite(s.probability) ? s.probability : 0),
    new Decimal(0)
  );
  if (probInvalid || probSumDec.minus(1).abs().gt(0.001)) return empty;

  const numA = matrix.alternatives.length;
  const numS = matrix.states.length;

  // Net payoff matrix [aIdx][sIdx] = grossPayoff - |upfrontCost|
  const netGrid: Decimal[][] = [];
  for (let i = 0; i < numA; i++) {
    const cost = Math.abs(
      Number.isFinite(matrix.alternatives[i].upfrontCost)
        ? matrix.alternatives[i].upfrontCost
        : 0
    );
    const row: Decimal[] = [];
    for (let j = 0; j < numS; j++) {
      const raw = matrix.payoffs[i]?.[j];
      if (!Number.isFinite(raw)) return empty;
      row.push(new Decimal(raw).minus(cost));
    }
    netGrid.push(row);
  }

  // Best net payoff & best alternative per state
  const bestNetPerStateDec: Decimal[] = [];
  const bestAltPerState: string[] = [];
  for (let j = 0; j < numS; j++) {
    let bestVal = netGrid[0][j];
    let bestIdx = 0;
    for (let i = 1; i < numA; i++) {
      if (netGrid[i][j].gt(bestVal)) {
        bestVal = netGrid[i][j];
        bestIdx = i;
      }
    }
    bestNetPerStateDec.push(bestVal);
    bestAltPerState.push(matrix.alternatives[bestIdx].name);
  }

  // Compute EPPI = sum(P_j * bestNetPerState_j)
  const eppiDec = matrix.states.reduce(
    (acc, st, j) => acc.plus(new Decimal(st.probability).times(bestNetPerStateDec[j])),
    new Decimal(0)
  );

  // Per alternative: EMV, Regrets, EOL, MaxRegret
  let minEolDec = new Decimal(Infinity);
  let minEolIdx = 0;
  let minimaxRegretDec = new Decimal(Infinity);
  let minimaxIdx = 0;
  let emvStarDec = new Decimal(-Infinity);

  const prelimRows = matrix.alternatives.map((alt, i) => {
    let emvDec = new Decimal(0);
    let eolDec = new Decimal(0);
    let maxRegDec = new Decimal(0);
    const netPayoffs: number[] = [];
    const regrets: number[] = [];

    for (let j = 0; j < numS; j++) {
      const pDec = new Decimal(matrix.states[j].probability);
      const netDec = netGrid[i][j];
      const regDec = Decimal.max(0, bestNetPerStateDec[j].minus(netDec));

      emvDec = emvDec.plus(pDec.times(netDec));
      eolDec = eolDec.plus(pDec.times(regDec));
      if (regDec.gt(maxRegDec)) maxRegDec = regDec;

      netPayoffs.push(cleanZero(netDec.toNumber()));
      regrets.push(cleanZero(regDec.toNumber()));
    }

    if (emvDec.gt(emvStarDec)) emvStarDec = emvDec;
    if (eolDec.lt(minEolDec)) {
      minEolDec = eolDec;
      minEolIdx = i;
    }
    if (maxRegDec.lt(minimaxRegretDec)) {
      minimaxRegretDec = maxRegDec;
      minimaxIdx = i;
    }

    return {
      altIndex: i,
      altLabel: alt.name,
      emv: cleanZero(emvDec.toNumber()),
      netPayoffs,
      regrets,
      eol: cleanZero(eolDec.toNumber()),
      maxRegret: cleanZero(maxRegDec.toNumber()),
    };
  });

  const evpiDec = Decimal.max(0, eppiDec.minus(emvStarDec));
  const parityDiff = minEolDec.minus(evpiDec).abs().toDecimalPlaces(6).toNumber();

  const rows: RegretMatrixAlternativeRow[] = prelimRows.map((r, i) => ({
    ...r,
    isMinEol: i === minEolIdx,
    isMinimaxRegret: i === minimaxIdx,
  }));

  return {
    valid: true,
    stateLabels: matrix.states.map((s) => s.name),
    probabilities: matrix.states.map((s) => s.probability),
    bestNetPerState: bestNetPerStateDec.map((d) => cleanZero(d.toNumber())),
    bestAltPerState,
    rows,
    minEol: cleanZero(minEolDec.toNumber()),
    minEolAltLabel: matrix.alternatives[minEolIdx]?.name ?? '',
    minimaxRegret: cleanZero(minimaxRegretDec.toNumber()),
    minimaxRegretAltLabel: matrix.alternatives[minimaxIdx]?.name ?? '',
    emvStar: cleanZero(emvStarDec.toNumber()),
    eppi: cleanZero(eppiDec.toNumber()),
    evpi: cleanZero(evpiDec.toNumber()),
    evpiParityDiff: parityDiff,
  };
}

// =====================================================================
// UNIT 1 ADDITION: DECISION CRITERIA UNDER UNCERTAINTY
// (MAXIMAX, MAXIMIN, LAPLACE, HURWICZ)
// =====================================================================

export interface UncertaintyCriterionRow {
  altIndex: number;
  altLabel: string;
  netPayoffs: number[];
  maxPayoff: number;
  minPayoff: number;
  laplaceAvg: number;
  hurwiczValue: number;
  isMaximax: boolean;
  isMaximin: boolean;
  isLaplace: boolean;
  isHurwicz: boolean;
}

export interface UncertaintyCriterionWinner {
  altIndex: number;
  altLabel: string;
  value: number;
}

export interface UncertaintyCriteriaAnalysis {
  valid: boolean;
  alpha: number;
  stateLabels: string[];
  rows: UncertaintyCriterionRow[];
  maximax: UncertaintyCriterionWinner;
  maximin: UncertaintyCriterionWinner;
  laplace: UncertaintyCriterionWinner;
  hurwicz: UncertaintyCriterionWinner;
}

/**
 * Computes classical non-probabilistic decision criteria under uncertainty:
 * Maximax (optimistic), Maximin (Wald conservative), Laplace (equal likelihood),
 * and Hurwicz (realism index alpha in [0, 1]).
 */
export function computeUncertaintyCriteria(
  matrix: PayoffMatrixInput,
  hurwiczAlpha = 0.6
): UncertaintyCriteriaAnalysis {
  const safeAlpha = Number.isFinite(hurwiczAlpha)
    ? Math.min(1, Math.max(0, hurwiczAlpha))
    : 0.6;
  const emptyWinner: UncertaintyCriterionWinner = { altIndex: -1, altLabel: '', value: 0 };
  const empty: UncertaintyCriteriaAnalysis = {
    valid: false,
    alpha: safeAlpha,
    stateLabels: [],
    rows: [],
    maximax: emptyWinner,
    maximin: emptyWinner,
    laplace: emptyWinner,
    hurwicz: emptyWinner,
  };

  if (matrix.alternatives.length < 1 || matrix.states.length < 1) return empty;

  const numA = matrix.alternatives.length;
  const numS = matrix.states.length;
  const alphaDec = new Decimal(safeAlpha);
  const oneMinusAlphaDec = new Decimal(1).minus(alphaDec);

  let maximaxVal = new Decimal(-Infinity);
  let maximaxIdx = 0;
  let maximinVal = new Decimal(-Infinity);
  let maximinIdx = 0;
  let laplaceVal = new Decimal(-Infinity);
  let laplaceIdx = 0;
  let hurwiczVal = new Decimal(-Infinity);
  let hurwiczIdx = 0;

  const prelim: Omit<
    UncertaintyCriterionRow,
    'isMaximax' | 'isMaximin' | 'isLaplace' | 'isHurwicz'
  >[] = [];

  for (let i = 0; i < numA; i++) {
    const cost = Math.abs(
      Number.isFinite(matrix.alternatives[i].upfrontCost)
        ? matrix.alternatives[i].upfrontCost
        : 0
    );
    const netsDec: Decimal[] = [];
    for (let j = 0; j < numS; j++) {
      const raw = matrix.payoffs[i]?.[j];
      if (!Number.isFinite(raw)) return empty;
      netsDec.push(new Decimal(raw).minus(cost));
    }

    let rowMax = netsDec[0];
    let rowMin = netsDec[0];
    let rowSum = new Decimal(0);
    for (const v of netsDec) {
      if (v.gt(rowMax)) rowMax = v;
      if (v.lt(rowMin)) rowMin = v;
      rowSum = rowSum.plus(v);
    }

    const rowLaplace = rowSum.div(numS);
    const rowHurwicz = alphaDec.times(rowMax).plus(oneMinusAlphaDec.times(rowMin));

    if (rowMax.gt(maximaxVal)) {
      maximaxVal = rowMax;
      maximaxIdx = i;
    }
    if (rowMin.gt(maximinVal)) {
      maximinVal = rowMin;
      maximinIdx = i;
    }
    if (rowLaplace.gt(laplaceVal)) {
      laplaceVal = rowLaplace;
      laplaceIdx = i;
    }
    if (rowHurwicz.gt(hurwiczVal)) {
      hurwiczVal = rowHurwicz;
      hurwiczIdx = i;
    }

    prelim.push({
      altIndex: i,
      altLabel: matrix.alternatives[i].name,
      netPayoffs: netsDec.map((d) => cleanZero(d.toNumber())),
      maxPayoff: cleanZero(rowMax.toNumber()),
      minPayoff: cleanZero(rowMin.toNumber()),
      laplaceAvg: cleanZero(rowLaplace.toDecimalPlaces(2).toNumber()),
      hurwiczValue: cleanZero(rowHurwicz.toDecimalPlaces(2).toNumber()),
    });
  }

  const rows: UncertaintyCriterionRow[] = prelim.map((r, i) => ({
    ...r,
    isMaximax: i === maximaxIdx,
    isMaximin: i === maximinIdx,
    isLaplace: i === laplaceIdx,
    isHurwicz: i === hurwiczIdx,
  }));

  return {
    valid: true,
    alpha: safeAlpha,
    stateLabels: matrix.states.map((s) => s.name),
    rows,
    maximax: {
      altIndex: maximaxIdx,
      altLabel: matrix.alternatives[maximaxIdx]?.name ?? '',
      value: cleanZero(maximaxVal.toNumber()),
    },
    maximin: {
      altIndex: maximinIdx,
      altLabel: matrix.alternatives[maximinIdx]?.name ?? '',
      value: cleanZero(maximinVal.toNumber()),
    },
    laplace: {
      altIndex: laplaceIdx,
      altLabel: matrix.alternatives[laplaceIdx]?.name ?? '',
      value: cleanZero(laplaceVal.toDecimalPlaces(2).toNumber()),
    },
    hurwicz: {
      altIndex: hurwiczIdx,
      altLabel: matrix.alternatives[hurwiczIdx]?.name ?? '',
      value: cleanZero(hurwiczVal.toDecimalPlaces(2).toNumber()),
    },
  };
}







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
    const probSum = node.children.reduce((s, c) => s + c.probability, 0);
    const probValid = Math.abs(probSum - 1) <= 0.001 && !hasNegativeProb && !hasInvalidNumber;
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
      ev = evalChildren.reduce(
        (acc, ch, idx) => acc + node.children[idx].probability * ch.totalFromParent,
        0
      );
    }

    return {
      evalNode: {
        id: node.id,
        type: 'chance',
        label: node.label,
        branchCashFlow: node.branchCashFlow,
        probability: node.probability,
        ev: cleanZero(ev),
        totalFromParent: cleanZero(node.branchCashFlow + ev),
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
  const evpi = cleanZero(Math.max(0, eppi - emvStar));
  const evpiRatioPercent =
    Math.abs(emvStar) > 1e-6 ? Number(((evpi / Math.abs(emvStar)) * 100).toFixed(2)) : 0;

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



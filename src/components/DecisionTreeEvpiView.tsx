import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';
import { LatexEquationBox } from './LatexMath';
import {
  applyMatrixProbabilityOverrides,
  applyTreeChanceOverrides,
  buildTreeFromMatrix,
  collectChanceNodes,
  computeAlternativeRiskAndUtilityMetrics,
  computeMatrixProbabilitySensitivity,
  computeRegretOpportunityLoss,
  computeTreeChanceSensitivity,
  computeUncertaintyCriteria,
  DEFAULT_MATRIX_AR,
  DEFAULT_MATRIX_EN,
  type DecisionTreeNode,
  evaluateDecisionTree,
  type EvaluatedNode,
  LAUNCH_3X3_MATRIX_AR,
  LAUNCH_3X3_MATRIX_EN,
  type PayoffMatrixInput,
  PHARMA_EXPANSION_MATRIX_AR,
  PHARMA_EXPANSION_MATRIX_EN,
  SEQUENTIAL_TREE_PRESET_AR,
  SEQUENTIAL_TREE_PRESET_EN,
  summarizeSensitivitySwitches,
  SUPPLIER_MATRIX_AR,
  SUPPLIER_MATRIX_EN,
  type TreeNodeType,
} from '../utils/decisionTreeSolver';
import {
  DECISION_TREE_EXCEL_FILENAME,
  downloadDecisionTreeWorkbook,
} from '../utils/decisionTreeExcel';
import { downloadAuditedDecisionTreeSheetJs } from '../utils/decisionTreeSheetJsExport';
import {
  downloadAuditedDecisionTreePdf,
  type PdfVisualSnapshot,
} from '../utils/decisionTreePdfAuditExport';
import {
  captureSvgElementToPngDataUrl,
  D3DecisionTreeDiagram,
} from './D3DecisionTreeDiagram';
import { ChkSheetPanel } from './ChkSheetPanel';
import { DecisionSensitivityMatrix } from './DecisionSensitivityMatrix';
import { InfoTooltip } from './InfoTooltip';
import { DecisionBreakEvenChart } from './DecisionBreakEvenChart';
import { DecisionEviiBayesPanel } from './DecisionEviiBayesPanel';
import { DecisionMonteCarloPanel } from './DecisionMonteCarloPanel';
import { DecisionMonteCarloBatchPanel } from './DecisionMonteCarloBatchPanel';
import type { MonteCarloBatchRunnerOutput } from '../utils/decisionTreeMonteCarlo';
import Decimal from 'decimal.js';
import {
  DECISION_TREE_CHK_I18N_KEYS,
  runDecisionTreeChkMiddleware,
  toChkSuiteReport,
} from '../utils/decisionTreeChk';
import {
  calculateNetEMV,
  generateRecommendation,
} from '../utils/decisionTreeEngine';
import { DecisionTree } from './DecisionTree';
import {
  Unit1ProfessionalGuidelinesSection,
  Unit1RoadmapAndTheorySection,
} from './Unit1OperationsResearchGuide';

type ActiveTab = 'workspace' | 'studio' | 'formulas' | 'methodology';
type BuilderMode = 'matrix' | 'tree';
type PresetKey = 'capacity' | 'suppliers' | 'launch3x3' | 'pharma' | 'sequential' | 'custom';

interface SavedDecisionScenario {
  id: string;
  name: string;
  savedAt: string;
  builderMode: BuilderMode;
  matrix: PayoffMatrixInput;
  customTree: DecisionTreeNode;
}

const SCENARIO_STORAGE_KEY = 'muhkamware_dtree_scenarios_v1';

function isValidMatrixInput(obj: unknown): obj is PayoffMatrixInput {
  if (!obj || typeof obj !== 'object') return false;
  const m = obj as Partial<PayoffMatrixInput>;
  return (
    typeof m.decisionLabel === 'string' &&
    Array.isArray(m.alternatives) &&
    m.alternatives.length >= 2 &&
    Array.isArray(m.states) &&
    m.states.length >= 2 &&
    Array.isArray(m.payoffs) &&
    m.payoffs.length === m.alternatives.length
  );
}

function isValidTreeNode(obj: unknown): obj is DecisionTreeNode {
  if (!obj || typeof obj !== 'object') return false;
  const n = obj as Partial<DecisionTreeNode>;
  return (
    typeof n.id === 'string' &&
    (n.type === 'decision' || n.type === 'chance' || n.type === 'terminal') &&
    typeof n.label === 'string' &&
    typeof n.branchCashFlow === 'number' &&
    typeof n.probability === 'number' &&
    typeof n.payoff === 'number' &&
    Array.isArray(n.children)
  );
}

function csvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function updateNodeRecursive(
  node: DecisionTreeNode,
  targetId: string,
  updater: (n: DecisionTreeNode) => DecisionTreeNode
): DecisionTreeNode {
  if (node.id === targetId) return updater(node);
  return {
    ...node,
    children: node.children.map((ch) => updateNodeRecursive(ch, targetId, updater)),
  };
}

function deleteNodeRecursive(node: DecisionTreeNode, targetId: string): DecisionTreeNode {
  return {
    ...node,
    children: node.children
      .filter((ch) => ch.id !== targetId)
      .map((ch) => deleteNodeRecursive(ch, targetId)),
  };
}

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const NodeSymbol: React.FC<{ type: TreeNodeType }> = ({ type }) => {
  if (type === 'decision') {
    return (
      <span
        aria-hidden="true"
        className="inline-block w-3.5 h-3.5 bg-[#122D4A] border border-[#122D4A] shrink-0"
      />
    );
  }
  if (type === 'chance') {
    return (
      <span
        aria-hidden="true"
        className="inline-block w-3.5 h-3.5 rounded-full bg-[#C89B3C] border border-[#9E7823] shrink-0"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-block w-0 h-0 border-y-[6px] border-y-transparent border-s-[10px] border-s-[#4A5E73] shrink-0"
    />
  );
};

interface VisualTreeBranchProps {
  node: EvaluatedNode;
  depth: number;
  parentType: TreeNodeType | null;
  isOptimalPath: boolean;
  isAr: boolean;
}

const VisualTreeBranch: React.FC<VisualTreeBranchProps> = ({
  node,
  depth,
  parentType,
  isOptimalPath,
  isAr,
}) => {
  const isPruned = parentType === 'decision' && !isOptimalPath;

  return (
    <div className={depth > 0 ? 'ms-6 ps-4 border-s border-[#D5D0C5]' : ''}>
      <div
        className={`my-2 p-3 border flex flex-wrap items-center justify-between gap-3 transition-colors ${
          isOptimalPath
            ? 'bg-[#E6F4EA]/55 border-[#137333]'
            : isPruned
            ? 'bg-[#FAF9F6] border-[#E3E0D8] opacity-70'
            : 'bg-white border-[#E3E0D8]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <NodeSymbol type={node.type} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {isPruned && (
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-bold text-[#64748B]"
                  title={isAr ? 'فرع مستبعد (أقل من الأمثل)' : 'Pruned Suboptimal Branch'}
                >
                  //
                </span>
              )}
              <span
                className={`text-sm ${
                  isOptimalPath
                    ? 'font-bold text-[#0F5C29]'
                    : isPruned
                    ? 'font-medium text-[#64748B] line-through'
                    : 'font-medium text-[#3B4E62]'
                }`}
              >
                {node.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
              {parentType === 'chance' && (
                <span>
                  P = {(node.probability * 100).toFixed(1)}%
                </span>
              )}
              {node.branchCashFlow !== 0 && (
                <span>
                  {isAr ? 'تدفق الفرع:' : 'Flow:'}{' '}
                  {node.branchCashFlow >= 0 ? '+' : ''}
                  {node.branchCashFlow.toLocaleString('en-US')}
                </span>
              )}
              {node.type === 'chance' && node.probSum !== null && (
                <span className={node.probValid ? 'text-[#137333]' : 'text-[#C5221F] font-bold'}>
                  ΣP = {(node.probSum * 100).toFixed(1)}%
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-end shrink-0">
          <span className="block text-[10px] text-[#5A6B7C]">
            {node.type === 'terminal'
              ? isAr
                ? 'صافي العائد'
                : 'Net Payoff'
              : isAr
              ? 'القيمة المتوقعة EV'
              : 'Rollback EMV'}
          </span>
          <span
            dir="ltr"
            className={`font-mono-num text-sm font-bold ${
              node.totalFromParent < 0
                ? 'text-[#C5221F]'
                : isOptimalPath
                ? 'text-[#122D4A]'
                : 'text-[#3B4E62]'
            }`}
          >
            {node.ev.toLocaleString('en-US', { maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {node.children.length > 0 && (
        <div>
          {node.children.map((ch) => {
            const childOpt =
              isOptimalPath && (node.type !== 'decision' || node.optimalChildId === ch.id);
            return (
              <VisualTreeBranch
                key={ch.id}
                node={ch}
                depth={depth + 1}
                parentType={node.type}
                isOptimalPath={childOpt}
                isAr={isAr}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

interface TreeEditorRowProps {
  node: DecisionTreeNode;
  depth: number;
  parentType: TreeNodeType | null;
  isRoot: boolean;
  isAr: boolean;
  onUpdate: (id: string, updater: (n: DecisionTreeNode) => DecisionTreeNode) => void;
  onDelete: (id: string) => void;
}

const TreeEditorRow: React.FC<TreeEditorRowProps> = ({
  node,
  depth,
  parentType,
  isRoot,
  isAr,
  onUpdate,
  onDelete,
}) => {
  const probSum =
    node.type === 'chance'
      ? node.children.reduce((s, c) => s + c.probability, 0)
      : null;

  const addChild = (childType: TreeNodeType) => {
    const newChild: DecisionTreeNode = {
      id: makeUid('node'),
      type: childType,
      label:
        childType === 'decision'
          ? isAr
            ? 'عقدة قرار جديدة'
            : 'New Decision'
          : childType === 'chance'
          ? isAr
            ? 'عقدة فرصة جديدة'
            : 'New Chance Event'
          : isAr
          ? 'نتيجة نهائية'
          : 'Terminal Outcome',
      branchCashFlow: 0,
      probability: node.type === 'chance' ? 0.5 : 1,
      payoff: 100000,
      children:
        childType === 'chance'
          ? [
              {
                id: makeUid('leaf'),
                type: 'terminal',
                label: isAr ? 'حالة متفائلة' : 'Favorable',
                branchCashFlow: 0,
                probability: 0.5,
                payoff: 150000,
                children: [],
              },
              {
                id: makeUid('leaf'),
                type: 'terminal',
                label: isAr ? 'حالة متشائمة' : 'Unfavorable',
                branchCashFlow: 0,
                probability: 0.5,
                payoff: 50000,
                children: [],
              },
            ]
          : childType === 'decision'
          ? [
              {
                id: makeUid('leaf'),
                type: 'terminal',
                label: isAr ? 'خيار A' : 'Option A',
                branchCashFlow: 0,
                probability: 1,
                payoff: 80000,
                children: [],
              },
            ]
          : [],
    };
    onUpdate(node.id, (n) => ({ ...n, children: [...n.children, newChild] }));
  };

  const normalizeChildProbs = () => {
    if (node.type !== 'chance' || node.children.length === 0) return;
    const sum = node.children.reduce((s, c) => s + Math.max(0, c.probability), 0);
    onUpdate(node.id, (n) => {
      const len = n.children.length;
      const even = Number((1 / len).toFixed(4));
      return {
        ...n,
        children: n.children.map((ch, idx) => ({
          ...ch,
          probability:
            sum > 0
              ? idx === len - 1
                ? Number(
                    Math.max(
                      0,
                      1 -
                        n.children
                          .slice(0, -1)
                          .reduce(
                            (a, x) => a + Number((Math.max(0, x.probability) / sum).toFixed(4)),
                            0
                          )
                    ).toFixed(4)
                  )
                : Number((Math.max(0, ch.probability) / sum).toFixed(4))
              : idx === len - 1
              ? Number(Math.max(0, 1 - even * (len - 1)).toFixed(4))
              : even,
        })),
      };
    });
  };

  return (
    <div className={depth > 0 ? 'ms-5 ps-4 border-s border-[#D5D0C5]' : ''}>
      <div className="my-2 p-3.5 bg-white border border-[#E3E0D8] space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <NodeSymbol type={node.type} />
          <select
            value={node.type}
            disabled={isRoot}
            onChange={(e) => {
              const nextType = e.target.value as TreeNodeType;
              onUpdate(node.id, (n) => ({
                ...n,
                type: nextType,
                children:
                  nextType === 'terminal'
                    ? []
                    : n.children.length > 0
                    ? n.children
                    : [
                        {
                          id: makeUid('leaf'),
                          type: 'terminal',
                          label: isAr ? 'فرع 1' : 'Branch 1',
                          branchCashFlow: 0,
                          probability: nextType === 'chance' ? 0.5 : 1,
                          payoff: 100000,
                          children: [],
                        },
                        {
                          id: makeUid('leaf'),
                          type: 'terminal',
                          label: isAr ? 'فرع 2' : 'Branch 2',
                          branchCashFlow: 0,
                          probability: nextType === 'chance' ? 0.5 : 1,
                          payoff: 0,
                          children: [],
                        },
                      ],
              }));
            }}
            className="py-1 px-2 text-xs font-semibold bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]"
          >
            <option value="decision">{isAr ? 'عقدة قرار □' : 'Decision □'}</option>
            <option value="chance">{isAr ? 'عقدة فرصة ○' : 'Chance ○'}</option>
            {!isRoot && <option value="terminal">{isAr ? 'نهاية ◁' : 'Terminal ◁'}</option>}
          </select>

          <input
            type="text"
            value={node.label}
            onChange={(e) =>
              onUpdate(node.id, (n) => ({ ...n, label: e.target.value }))
            }
            className="flex-1 min-w-[160px] py-1 px-2.5 text-xs sm:text-sm font-medium bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
          />

          {!isRoot && parentType === 'chance' && (
            <label className="inline-flex items-center gap-1.5 text-xs">
              <span className="text-[#5A6B7C]">{isAr ? 'الاحتمال %:' : 'Prob %:'}</span>
              <input
                type="number"
                min={0}
                max={100}
                step="any"
                value={
                  Number.isFinite(node.probability)
                    ? Number((node.probability * 100).toFixed(2))
                    : ''
                }
                onChange={(e) => {
                  const raw = e.target.value;
                  const val = raw.trim() === '' ? Number.NaN : Number(raw) / 100;
                  onUpdate(node.id, (n) => ({
                    ...n,
                    probability: val,
                  }));
                }}
                className={`w-20 py-1 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                  !Number.isFinite(node.probability) || node.probability < 0 || node.probability > 1
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                }`}
              />
            </label>
          )}

          {!isRoot && (
            <label className="inline-flex items-center gap-1.5 text-xs">
              <span className="text-[#5A6B7C]">{isAr ? 'تدفق الفرع:' : 'Flow:'}</span>
              <input
                type="number"
                step="any"
                value={Number.isFinite(node.branchCashFlow) ? node.branchCashFlow : ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  const val = raw.trim() === '' ? Number.NaN : Number(raw);
                  onUpdate(node.id, (n) => ({
                    ...n,
                    branchCashFlow: val,
                  }));
                }}
                className={`w-24 py-1 px-2 text-center font-mono-num border focus:outline-none ${
                  !Number.isFinite(node.branchCashFlow)
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#122D4A] bg-[#FAF9F6] border-[#E3E0D8]'
                }`}
              />
            </label>
          )}

          {node.type === 'terminal' && (
            <label className="inline-flex items-center gap-1.5 text-xs">
              <span className="text-[#5A6B7C]">{isAr ? 'العائد النهائي:' : 'Payoff:'}</span>
              <input
                type="number"
                step="any"
                value={Number.isFinite(node.payoff) ? node.payoff : ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  const val = raw.trim() === '' ? Number.NaN : Number(raw);
                  onUpdate(node.id, (n) => ({ ...n, payoff: val }));
                }}
                className={`w-28 py-1 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                  !Number.isFinite(node.payoff)
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                }`}
              />
            </label>
          )}

          {!isRoot && (
            <button
              type="button"
              onClick={() => onDelete(node.id)}
              className="p-1.5 text-[#5A6B7C] hover:text-[#C5221F] border border-transparent hover:border-[#F2B8B5]"
              aria-label={isAr ? 'حذف الفرع' : 'Delete branch'}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Child action bar for decision/chance nodes */}
        {node.type !== 'terminal' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFECE4]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => addChild('decision')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <Plus className="w-3 h-3" />
                <span>{isAr ? 'قرار □' : 'Decision □'}</span>
              </button>
              <button
                type="button"
                onClick={() => addChild('chance')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <Plus className="w-3 h-3" />
                <span>{isAr ? 'فرصة ○' : 'Chance ○'}</span>
              </button>
              <button
                type="button"
                onClick={() => addChild('terminal')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <Plus className="w-3 h-3" />
                <span>{isAr ? 'نهاية ◁' : 'Terminal ◁'}</span>
              </button>
            </div>

            {probSum !== null && (
              <div className="flex items-center gap-2 text-[11px] font-mono-num">
                <span
                  className={
                    Number.isFinite(probSum) && Math.abs(probSum - 1) <= 1e-6
                      ? 'text-[#137333] font-semibold'
                      : 'text-[#C5221F] font-bold'
                  }
                >
                  {isAr ? 'مجموع الاحتمالات:' : 'Prob Sum:'}{' '}
                  {Number.isFinite(probSum) ? `${(probSum * 100).toFixed(1)}%` : '—'}
                </span>
                {(!Number.isFinite(probSum) || Math.abs(probSum - 1) > 1e-6) && (
                  <button
                    type="button"
                    onClick={normalizeChildProbs}
                    className="px-2 py-0.5 text-[10px] font-semibold bg-[#FCE8E6] text-[#C5221F] border border-[#F2B8B5] hover:bg-[#F9D7D4]"
                  >
                    {isAr ? 'ضبط لـ 100%' : 'Normalize 100%'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {node.children.map((ch) => (
        <TreeEditorRow
          key={ch.id}
          node={ch}
          depth={depth + 1}
          parentType={node.type}
          isRoot={false}
          isAr={isAr}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export const DecisionTreeEvpiView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const [searchParams] = useSearchParams();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const initialPharma = searchParams.get('preset') === 'pharma';

  const [activeTab, setActiveTab] = useState<ActiveTab>('workspace');
  const [builderMode, setBuilderMode] = useState<BuilderMode>('matrix');
  const [activePreset, setActivePreset] = useState<PresetKey>(
    initialPharma ? 'pharma' : 'capacity'
  );
  const [matrix, setMatrix] = useState<PayoffMatrixInput>(() =>
    initialPharma
      ? isAr
        ? PHARMA_EXPANSION_MATRIX_AR
        : PHARMA_EXPANSION_MATRIX_EN
      : isAr
      ? DEFAULT_MATRIX_AR
      : DEFAULT_MATRIX_EN
  );
  const [customTree, setCustomTree] = useState<DecisionTreeNode>(() =>
    isAr ? SEQUENTIAL_TREE_PRESET_AR : SEQUENTIAL_TREE_PRESET_EN
  );
  const [downloading, setDownloading] = useState(false);
  const [hurwiczAlpha, setHurwiczAlpha] = useState<number>(0.6);
  const [selectedMatrixStateIdx, setSelectedMatrixStateIdx] = useState(0);
  const [selectedTreeChanceId, setSelectedTreeChanceId] = useState('');
  const [selectedTreeBranchIdx, setSelectedTreeBranchIdx] = useState(0);
  const [perturbStep, setPerturbStep] = useState<number>(0.1);
  const [matrixStateDeltas, setMatrixStateDeltas] = useState<Record<number, number>>({});
  const [treeChanceDeltas, setTreeChanceDeltas] = useState<
    Record<string, { branchIndex: number; delta: number }>
  >({});
  const [treePerturbBranches, setTreePerturbBranches] = useState<Record<string, number>>({});
  const [diagramView, setDiagramView] = useState<'d3' | 'outline'>('d3');
  const [riskAverseEnabled, setRiskAverseEnabled] = useState(false);
  const [riskToleranceR, setRiskToleranceR] = useState(300000);
  const [currency, setCurrency] = useState<string>(() => (isAr ? 'SAR' : 'USD'));
  const [studyCost, setStudyCost] = useState<number>(0);
  const [mcBatchResult, setMcBatchResult] = useState<MonteCarloBatchRunnerOutput | null>(null);

  // LocalStorage saved scenarios + JSON import feedback
  const [scenarioName, setScenarioName] = useState('');
  const [savedScenarios, setSavedScenarios] = useState<SavedDecisionScenario[]>(() => {
    try {
      const raw = localStorage.getItem(SCENARIO_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [ioNotice, setIoNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  // Sync untouched built-in presets whenever user toggles Arabic / English in TopBar
  useEffect(() => {
    if (activePreset === 'capacity') {
      setMatrix(isAr ? DEFAULT_MATRIX_AR : DEFAULT_MATRIX_EN);
    } else if (activePreset === 'suppliers') {
      setMatrix(isAr ? SUPPLIER_MATRIX_AR : SUPPLIER_MATRIX_EN);
    } else if (activePreset === 'launch3x3') {
      setMatrix(isAr ? LAUNCH_3X3_MATRIX_AR : LAUNCH_3X3_MATRIX_EN);
    } else if (activePreset === 'pharma') {
      setMatrix(isAr ? PHARMA_EXPANSION_MATRIX_AR : PHARMA_EXPANSION_MATRIX_EN);
    } else if (activePreset === 'sequential') {
      setCustomTree(isAr ? SEQUENTIAL_TREE_PRESET_AR : SEQUENTIAL_TREE_PRESET_EN);
    }
  }, [isAr, activePreset]);

  const activeTree = useMemo(
    () => (builderMode === 'matrix' ? buildTreeFromMatrix(matrix) : customTree),
    [builderMode, matrix, customTree]
  );

  const analysis = useMemo(() => evaluateDecisionTree(activeTree), [activeTree]);

  const riskUtilitySummary = useMemo(
    () => computeAlternativeRiskAndUtilityMetrics(analysis, riskToleranceR),
    [analysis, riskToleranceR]
  );

  const activeRecommendedLabel =
    riskAverseEnabled && riskUtilitySummary.bestEutAltLabel
      ? riskUtilitySummary.bestEutAltLabel
      : analysis.bestRootDecisionLabel;

  const activeOptimalRootChildId = riskAverseEnabled
    ? riskUtilitySummary.bestEutAltId
    : analysis.evaluatedRoot?.optimalChildId ?? null;

  const topTwoAltIndices = useMemo<[number, number]>(() => {
    if (riskUtilitySummary.alternatives.length < 2) return [0, 1];
    const ranked = riskUtilitySummary.alternatives
      .map((alt, idx) => ({ idx, emv: alt.emv }))
      .sort((a, b) => b.emv - a.emv);
    return [ranked[0].idx, ranked[1].idx];
  }, [riskUtilitySummary.alternatives]);

  const hasActivePerturbations = useMemo(() => {
    if (builderMode === 'matrix') {
      return Object.values(matrixStateDeltas).some((d) => Math.abs(d) > 1e-6);
    }
    return Object.values(treeChanceDeltas).some((ov) => Math.abs(ov.delta) > 1e-6);
  }, [builderMode, matrixStateDeltas, treeChanceDeltas]);

  const simulatedMatrix = useMemo(
    () => applyMatrixProbabilityOverrides(matrix, matrixStateDeltas),
    [matrix, matrixStateDeltas]
  );

  const simulatedTree = useMemo(() => {
    if (builderMode === 'matrix') {
      return buildTreeFromMatrix(simulatedMatrix);
    }
    return applyTreeChanceOverrides(customTree, treeChanceDeltas);
  }, [builderMode, simulatedMatrix, customTree, treeChanceDeltas]);

  const simulatedAnalysis = useMemo(
    () => (hasActivePerturbations ? evaluateDecisionTree(simulatedTree) : analysis),
    [hasActivePerturbations, simulatedTree, analysis]
  );

  const safeMatrixStateIdx = Math.min(
    selectedMatrixStateIdx,
    Math.max(0, matrix.states.length - 1)
  );

  const treeChanceNodes = useMemo(
    () => collectChanceNodes(customTree),
    [customTree]
  );

  const activeTreeChanceNode = useMemo(
    () =>
      treeChanceNodes.find((cn) => cn.id === selectedTreeChanceId) ??
      treeChanceNodes[0] ??
      null,
    [treeChanceNodes, selectedTreeChanceId]
  );

  const safeTreeBranchIdx = activeTreeChanceNode
    ? Math.min(selectedTreeBranchIdx, Math.max(0, activeTreeChanceNode.branches.length - 1))
    : 0;

  const tableSensitivity = useMemo(() => {
    if (builderMode === 'matrix') {
      return {
        points: computeMatrixProbabilitySensitivity(matrix, 10, safeMatrixStateIdx),
        rootAltLabels: matrix.alternatives.map((a) => a.name),
        baselineProb: matrix.states[safeMatrixStateIdx]?.probability ?? 0,
        targetLabel: matrix.states[safeMatrixStateIdx]?.name ?? '',
      };
    }
    if (!activeTreeChanceNode) {
      return {
        points: [],
        rootAltLabels: [],
        baselineProb: 0,
        targetLabel: '',
      };
    }
    const res = computeTreeChanceSensitivity(
      customTree,
      activeTreeChanceNode.id,
      safeTreeBranchIdx,
      10
    );
    const branchName = activeTreeChanceNode.branches[safeTreeBranchIdx]?.label ?? '';
    return {
      points: res.points,
      rootAltLabels: res.rootAlternativeLabels,
      baselineProb: res.baselineProb,
      targetLabel: `${activeTreeChanceNode.label} (${branchName})`,
    };
  }, [
    builderMode,
    matrix,
    safeMatrixStateIdx,
    customTree,
    activeTreeChanceNode,
    safeTreeBranchIdx,
  ]);

  const chartSensitivityPoints = useMemo(() => {
    if (builderMode === 'matrix') {
      return computeMatrixProbabilitySensitivity(matrix, 20, safeMatrixStateIdx);
    }
    if (!activeTreeChanceNode) return [];
    return computeTreeChanceSensitivity(
      customTree,
      activeTreeChanceNode.id,
      safeTreeBranchIdx,
      20
    ).points;
  }, [
    builderMode,
    matrix,
    safeMatrixStateIdx,
    customTree,
    activeTreeChanceNode,
    safeTreeBranchIdx,
  ]);

  const sensitivitySwitches = useMemo(
    () => summarizeSensitivitySwitches(chartSensitivityPoints),
    [chartSensitivityPoints]
  );

  const dynamicPerturbationRows = useMemo(() => {
    if (!analysis.valid) return [];

    if (builderMode === 'matrix') {
      return matrix.states.map((st, sIdx) => {
        const baseProb = st.probability;
        const delta = matrixStateDeltas[sIdx] ?? 0;
        const simProb = simulatedMatrix.states[sIdx]?.probability ?? baseProb;

        const minusMatrix = applyMatrixProbabilityOverrides(matrix, { [sIdx]: -perturbStep });
        const plusMatrix = applyMatrixProbabilityOverrides(matrix, { [sIdx]: perturbStep });
        const minusEval = evaluateDecisionTree(buildTreeFromMatrix(minusMatrix));
        const plusEval = evaluateDecisionTree(buildTreeFromMatrix(plusMatrix));

        const minusShift = minusEval.emvStar - analysis.emvStar;
        const plusShift = plusEval.emvStar - analysis.emvStar;
        const maxAbsShift = Math.max(Math.abs(minusShift), Math.abs(plusShift));
        const switchesDecision =
          minusEval.bestRootDecisionLabel !== analysis.bestRootDecisionLabel ||
          plusEval.bestRootDecisionLabel !== analysis.bestRootDecisionLabel;

        return {
          key: `m-state-${sIdx}`,
          nodeId: String(sIdx),
          nodeLabel: st.name,
          branches: null as null | { index: number; id: string; label: string; probability: number }[],
          activeBranchIdx: 0,
          baseProb,
          simProb,
          delta,
          minusProb: minusMatrix.states[sIdx]?.probability ?? Math.max(0, baseProb - perturbStep),
          plusProb: plusMatrix.states[sIdx]?.probability ?? Math.min(1, baseProb + perturbStep),
          minusDecision: minusEval.bestRootDecisionLabel,
          minusEmv: minusEval.emvStar,
          plusDecision: plusEval.bestRootDecisionLabel,
          plusEmv: plusEval.emvStar,
          maxAbsShift,
          switchesDecision,
        };
      });
    }

    return treeChanceNodes.map((cn) => {
      const brIdx = Math.min(treePerturbBranches[cn.id] ?? 0, cn.branches.length - 1);
      const baseProb = cn.branches[brIdx]?.probability ?? 0;
      const ov = treeChanceDeltas[cn.id];
      const delta = ov && ov.branchIndex === brIdx ? ov.delta : 0;

      const simNode = collectChanceNodes(simulatedTree).find((n) => n.id === cn.id);
      const simProb = simNode?.branches[brIdx]?.probability ?? baseProb;

      const minusTree = applyTreeChanceOverrides(customTree, {
        [cn.id]: { branchIndex: brIdx, delta: -perturbStep },
      });
      const plusTree = applyTreeChanceOverrides(customTree, {
        [cn.id]: { branchIndex: brIdx, delta: perturbStep },
      });
      const minusEval = evaluateDecisionTree(minusTree);
      const plusEval = evaluateDecisionTree(plusTree);

      const minusShift = minusEval.emvStar - analysis.emvStar;
      const plusShift = plusEval.emvStar - analysis.emvStar;
      const maxAbsShift = Math.max(Math.abs(minusShift), Math.abs(plusShift));
      const switchesDecision =
        minusEval.bestRootDecisionLabel !== analysis.bestRootDecisionLabel ||
        plusEval.bestRootDecisionLabel !== analysis.bestRootDecisionLabel;

      return {
        key: cn.id,
        nodeId: cn.id,
        nodeLabel: cn.label,
        branches: cn.branches,
        activeBranchIdx: brIdx,
        baseProb,
        simProb,
        delta,
        minusProb: Math.max(0, baseProb - perturbStep),
        plusProb: Math.min(1, baseProb + perturbStep),
        minusDecision: minusEval.bestRootDecisionLabel,
        minusEmv: minusEval.emvStar,
        plusDecision: plusEval.bestRootDecisionLabel,
        plusEmv: plusEval.emvStar,
        maxAbsShift,
        switchesDecision,
      };
    });
  }, [
    analysis,
    builderMode,
    matrix,
    matrixStateDeltas,
    simulatedMatrix,
    perturbStep,
    treeChanceNodes,
    treePerturbBranches,
    treeChanceDeltas,
    simulatedTree,
    customTree,
  ]);

  const matrixProbSum = useMemo(
    () => matrix.states.reduce((s, st) => s + st.probability, 0),
    [matrix.states]
  );

  const regretAnalysis = useMemo(
    () => computeRegretOpportunityLoss(matrix),
    [matrix]
  );

  const uncertaintyCriteria = useMemo(
    () => computeUncertaintyCriteria(matrix, hurwiczAlpha),
    [matrix, hurwiczAlpha]
  );

  const decisionChkMiddleware = useMemo(() => {
    const langCode: 'ar' | 'en' = isAr ? 'ar' : 'en';

    if (builderMode === 'matrix') {
      return runDecisionTreeChkMiddleware(
        {
          probabilities: matrix.states.map((st) => st.probability),
          stateLabels: matrix.states.map((st) => st.name),
          nodeLabel: matrix.decisionLabel,
          alternativesCount: matrix.alternatives.length,
          statesCount: matrix.states.length,
          payoffs: matrix.payoffs,
          allowAsymmetricRows: false,
          currencies: [currency],
          studyCost,
          upfrontCosts: matrix.alternatives.map((a) => a.upfrontCost),
          calculationsReady: analysis.valid,
          emvStar: analysis.emvStar,
          eppi: analysis.eppi,
          evpi: analysis.evpi,
        },
        { stopOnFirstCritical: false, lang: langCode }
      );
    }

    const offendingNode = treeChanceNodes.find((cn) => {
      const hasInvalidRange = cn.branches.some(
        (b) =>
          !Number.isFinite(b.probability) ||
          b.probability < 0 ||
          b.probability > 1
      );
      if (hasInvalidRange) return true;
      const sum = cn.branches.reduce(
        (acc, b) =>
          acc.plus(
            Number.isFinite(b.probability) ? new Decimal(b.probability) : new Decimal(0)
          ),
        new Decimal(0)
      );
      return sum.minus(1).abs().gt(0.001);
    });
    const targetNode = offendingNode ?? treeChanceNodes[0];

    const collectBranchNumericValues = (n: DecisionTreeNode): number[] => {
      const vals: number[] = [n.branchCashFlow];
      if (n.type === 'terminal' || n.children.length === 0) {
        vals.push(n.payoff);
      } else {
        for (const child of n.children) {
          vals.push(...collectBranchNumericValues(child));
        }
      }
      return vals;
    };

    const treePayoffRows = customTree.children.map((child) =>
      collectBranchNumericValues(child)
    );

    return runDecisionTreeChkMiddleware(
      {
        probabilities: targetNode
          ? targetNode.branches.map((b) => b.probability)
          : [1],
        stateLabels: targetNode
          ? targetNode.branches.map((b) => b.label)
          : undefined,
        nodeLabel: targetNode?.label,
        alternativesCount: customTree.children.length,
        statesCount: targetNode ? targetNode.branches.length : 2,
        payoffs: treePayoffRows,
        allowAsymmetricRows: true,
        currencies: [currency],
        studyCost,
        upfrontCosts: [],
        calculationsReady: analysis.valid,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
      },
      { stopOnFirstCritical: false, lang: langCode }
    );
  }, [
    isAr,
    builderMode,
    matrix.decisionLabel,
    matrix.states,
    matrix.alternatives,
    matrix.payoffs,
    treeChanceNodes,
    customTree,
    currency,
    studyCost,
    analysis.valid,
    analysis.emvStar,
    analysis.eppi,
    analysis.evpi,
  ]);

  const decisionChkReport = useMemo(
    () => toChkSuiteReport(decisionChkMiddleware),
    [decisionChkMiddleware]
  );

  const netEmv = useMemo(() => {
    if (!analysis.valid || !Number.isFinite(studyCost) || studyCost < 0) {
      return Number.NaN;
    }
    return calculateNetEMV(analysis.emvStar, studyCost);
  }, [analysis.valid, analysis.emvStar, studyCost]);

  const engineRecommendationText = useMemo(() => {
    if (!analysis.valid) return '';
    return generateRecommendation({
      optimalName: analysis.bestRootDecisionLabel,
      emvStar: analysis.emvStar,
      eppi: analysis.eppi,
      evpi: analysis.evpi,
      studyCost: Number.isFinite(studyCost) && studyCost >= 0 ? studyCost : 0,
      netEmv: Number.isFinite(netEmv) ? netEmv : analysis.emvStar,
      currency,
      lang: isAr ? 'ar' : 'en',
    });
  }, [
    analysis.valid,
    analysis.bestRootDecisionLabel,
    analysis.emvStar,
    analysis.eppi,
    analysis.evpi,
    studyCost,
    netEmv,
    currency,
    isAr,
  ]);
  void engineRecommendationText;

  // Keep i18n key map referenced for external i18next resource wiring
  void DECISION_TREE_CHK_I18N_KEYS;

  const updateUserMatrix = (updater: (prev: PayoffMatrixInput) => PayoffMatrixInput) => {
    setActivePreset('custom');
    setMatrix(updater);
  };

  const normalizeMatrixProbs = () => {
    const sum = matrix.states.reduce((s, st) => s + Math.max(0, st.probability), 0);
    updateUserMatrix((prev) => {
      const len = prev.states.length;
      const even = Number((1 / len).toFixed(4));
      return {
        ...prev,
        states: prev.states.map((st, idx) => ({
          ...st,
          probability:
            sum > 0
              ? idx === len - 1
                ? Number(
                    Math.max(
                      0,
                      1 -
                        prev.states
                          .slice(0, -1)
                          .reduce(
                            (a, x) => a + Number((Math.max(0, x.probability) / sum).toFixed(4)),
                            0
                          )
                    ).toFixed(4)
                  )
                : Number((Math.max(0, st.probability) / sum).toFixed(4))
              : idx === len - 1
              ? Number(Math.max(0, 1 - even * (len - 1)).toFixed(4))
              : even,
        })),
      };
    });
  };

  const addAlternative = () => {
    if (matrix.alternatives.length >= 8) return;
    const idx = matrix.alternatives.length + 1;
    updateUserMatrix((prev) => ({
      ...prev,
      alternatives: [
        ...prev.alternatives,
        { name: isAr ? `بديل استراتيجي ${idx}` : `Alternative ${idx}`, upfrontCost: 0 },
      ],
      payoffs: [...prev.payoffs, new Array(prev.states.length).fill(100000)],
    }));
  };

  const removeAlternative = (idx: number) => {
    if (matrix.alternatives.length <= 2) return;
    updateUserMatrix((prev) => ({
      ...prev,
      alternatives: prev.alternatives.filter((_, i) => i !== idx),
      payoffs: prev.payoffs.filter((_, i) => i !== idx),
    }));
  };

  const addState = () => {
    if (matrix.states.length >= 6) return;
    const idx = matrix.states.length + 1;
    setMatrixStateDeltas({});
    updateUserMatrix((prev) => ({
      ...prev,
      states: [
        ...prev.states,
        { name: isAr ? `حالة سوق ${idx}` : `Market State ${idx}`, probability: 0 },
      ],
      payoffs: prev.payoffs.map((row) => [...row, 0]),
    }));
  };

  const removeState = (idx: number) => {
    if (matrix.states.length <= 2) return;
    setMatrixStateDeltas({});
    updateUserMatrix((prev) => ({
      ...prev,
      states: prev.states.filter((_, i) => i !== idx),
      payoffs: prev.payoffs.map((row) => row.filter((_, j) => j !== idx)),
    }));
  };

  const loadPreset = (
    preset: 'capacity' | 'suppliers' | 'launch3x3' | 'pharma' | 'sequential'
  ) => {
    setSelectedMatrixStateIdx(0);
    setSelectedTreeChanceId('');
    setSelectedTreeBranchIdx(0);
    setMatrixStateDeltas({});
    setTreeChanceDeltas({});
    setTreePerturbBranches({});
    setIoNotice(null);
    setActivePreset(preset);
    if (preset === 'capacity') {
      setBuilderMode('matrix');
      setMatrix(isAr ? DEFAULT_MATRIX_AR : DEFAULT_MATRIX_EN);
    } else if (preset === 'suppliers') {
      setBuilderMode('matrix');
      setMatrix(isAr ? SUPPLIER_MATRIX_AR : SUPPLIER_MATRIX_EN);
    } else if (preset === 'launch3x3') {
      setBuilderMode('matrix');
      setMatrix(isAr ? LAUNCH_3X3_MATRIX_AR : LAUNCH_3X3_MATRIX_EN);
    } else if (preset === 'pharma') {
      setBuilderMode('matrix');
      setMatrix(isAr ? PHARMA_EXPANSION_MATRIX_AR : PHARMA_EXPANSION_MATRIX_EN);
    } else {
      setBuilderMode('tree');
      setCustomTree(isAr ? SEQUENTIAL_TREE_PRESET_AR : SEQUENTIAL_TREE_PRESET_EN);
    }
  };

  const handleTreeUpdate = (
    targetId: string,
    updater: (n: DecisionTreeNode) => DecisionTreeNode
  ) => {
    setActivePreset('custom');
    setCustomTree((prev) => updateNodeRecursive(prev, targetId, updater));
  };

  const handleTreeDelete = (targetId: string) => {
    setActivePreset('custom');
    setCustomTree((prev) => deleteNodeRecursive(prev, targetId));
  };

  const handleConvertMatrixToTree = () => {
    setSelectedTreeChanceId('');
    setSelectedTreeBranchIdx(0);
    setMatrixStateDeltas({});
    setTreeChanceDeltas({});
    setTreePerturbBranches({});
    setActivePreset('custom');
    setCustomTree(buildTreeFromMatrix(matrix));
    setBuilderMode('tree');
  };

  const persistScenarios = (next: SavedDecisionScenario[]) => {
    setSavedScenarios(next);
    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues safely
    }
  };

  const handleSaveScenario = () => {
    const fallbackTitle =
      builderMode === 'matrix' ? matrix.decisionLabel : customTree.label;
    const cleanName = scenarioName.trim() || fallbackTitle;
    const item: SavedDecisionScenario = {
      id: makeUid('scn'),
      name: cleanName,
      savedAt: new Date().toISOString().slice(0, 10),
      builderMode,
      matrix,
      customTree,
    };
    persistScenarios([item, ...savedScenarios].slice(0, 12));
    setScenarioName('');
    setIoNotice({
      type: 'ok',
      text: isAr
        ? `تم حفظ السيناريو "${cleanName}" محلياً في المتصفح.`
        : `Saved scenario "${cleanName}" locally in browser storage.`,
    });
  };

  const handleLoadScenario = (scn: SavedDecisionScenario) => {
    setActivePreset('custom');
    setBuilderMode(scn.builderMode);
    setMatrix(scn.matrix);
    setCustomTree(scn.customTree);
    setMatrixStateDeltas({});
    setTreeChanceDeltas({});
    setTreePerturbBranches({});
    setIoNotice({
      type: 'ok',
      text: isAr
        ? `تم تحميل السيناريو "${scn.name}".`
        : `Loaded scenario "${scn.name}".`,
    });
  };

  const handleDeleteScenario = (id: string) => {
    persistScenarios(savedScenarios.filter((s) => s.id !== id));
  };

  const handleExportJson = () => {
    const payload = {
      platform: 'MuhkamWare',
      schema: 'decision-tree-evpi-v1',
      exportedAt: new Date().toISOString(),
      builderMode,
      matrix,
      customTree,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-decision-scenario-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (
          !parsed ||
          (parsed.builderMode !== 'matrix' && parsed.builderMode !== 'tree') ||
          !isValidMatrixInput(parsed.matrix) ||
          !isValidTreeNode(parsed.customTree)
        ) {
          setIoNotice({
            type: 'err',
            text: isAr
              ? 'تعذر الاستيراد: بنية ملف JSON غير متوافقة مع نموذج شجرة القرارات.'
              : 'Import failed: JSON file does not match the Decision Tree scenario schema.',
          });
          return;
        }
        setActivePreset('custom');
        setBuilderMode(parsed.builderMode);
        setMatrix(parsed.matrix);
        setCustomTree(parsed.customTree);
        setMatrixStateDeltas({});
        setTreeChanceDeltas({});
        setIoNotice({
          type: 'ok',
          text: isAr
            ? `تم استيراد السيناريو "${file.name}" بنجاح.`
            : `Imported scenario "${file.name}" successfully.`,
        });
      } catch {
        setIoNotice({
          type: 'err',
          text: isAr
            ? 'ملف JSON غير صالح أو تالف.'
            : 'Invalid or corrupted JSON file.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    if (!analysis.valid || !decisionChkMiddleware.criticalPassed) return;
    const lines: string[] = [];
    lines.push(
      [
        csvCell(isAr ? 'البند / المقياس' : 'Metric / Item'),
        csvCell(isAr ? 'القيمة / النتيجة' : 'Value / Output'),
      ].join(',')
    );
    lines.push([csvCell(isAr ? 'وحدة العملة' : 'Currency Unit'), csvCell(currency)].join(','));
    lines.push([csvCell(isAr ? 'القرار الأمثل' : 'Optimal Decision'), csvCell(analysis.bestRootDecisionLabel)].join(','));
    lines.push([csvCell(`EMV* (${currency})`), csvCell(analysis.emvStar)].join(','));
    lines.push([csvCell(`C_study (${currency})`), csvCell(studyCost)].join(','));
    lines.push([csvCell(`Net EMV = EMV* - C_study (${currency})`), csvCell(Number.isFinite(netEmv) ? netEmv : analysis.emvStar)].join(','));
    lines.push([csvCell(`EPPI (${currency})`), csvCell(analysis.eppi)].join(','));
    lines.push([csvCell(`EVPI (${currency})`), csvCell(analysis.evpi)].join(','));
    lines.push([csvCell('EVPI / EMV* (%)'), csvCell(`${analysis.evpiRatioPercent}%`)].join(','));
    lines.push('');

    if (analysis.scenarios.length > 0) {
      lines.push(
        [
          csvCell(isAr ? 'الحالة / السيناريو' : 'Scenario'),
          csvCell(isAr ? 'الاحتمال P' : 'Probability P'),
          csvCell(isAr ? 'أفضل قرار عند المعرفة التامة' : 'Best Choice Under Info'),
          csvCell(isAr ? 'العائد المحقق' : 'Conditional Payoff'),
        ].join(',')
      );
      analysis.scenarios.forEach((sc) => {
        lines.push(
          [
            csvCell(sc.label),
            csvCell(`${(sc.probability * 100).toFixed(1)}%`),
            csvCell(sc.bestAlternativeLabel),
            csvCell(sc.bestPayoff),
          ].join(',')
        );
      });
      lines.push('');
    }

    if (tableSensitivity.points.length > 0) {
      lines.push(
        [
          csvCell(`${isAr ? 'حساسية الاحتمال:' : 'Probability Sweep:'} ${tableSensitivity.targetLabel}`),
          csvCell(isAr ? 'القرار الأمثل' : 'Optimal Decision'),
          csvCell('EMV*'),
          csvCell('EPPI'),
          csvCell('EVPI'),
        ].join(',')
      );
      tableSensitivity.points.forEach((pt) => {
        lines.push(
          [
            csvCell(`${Math.round(pt.p0 * 100)}%`),
            csvCell(pt.bestAltLabel),
            csvCell(pt.emvStar),
            csvCell(pt.eppi),
            csvCell(pt.evpi),
          ].join(',')
        );
      });
    }

    const csvContent = `\uFEFF${lines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-evpi-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleMatrixStateDelta = (stateIdx: number, stepDelta: number, baseProb: number) => {
    setMatrixStateDeltas((prev) => {
      const cur = prev[stateIdx] ?? 0;
      const nextRaw = Number((cur + stepDelta).toFixed(4));
      const clamped = Math.max(-baseProb, Math.min(1 - baseProb, nextRaw));
      if (Math.abs(clamped) < 1e-6) {
        const copy = { ...prev };
        delete copy[stateIdx];
        return copy;
      }
      return { ...prev, [stateIdx]: Number(clamped.toFixed(4)) };
    });
  };

  const toggleTreeChanceDelta = (
    chanceId: string,
    branchIdx: number,
    stepDelta: number,
    baseProb: number
  ) => {
    setTreeChanceDeltas((prev) => {
      const existing = prev[chanceId];
      const cur = existing && existing.branchIndex === branchIdx ? existing.delta : 0;
      const nextRaw = Number((cur + stepDelta).toFixed(4));
      const clamped = Math.max(-baseProb, Math.min(1 - baseProb, nextRaw));
      if (Math.abs(clamped) < 1e-6) {
        const copy = { ...prev };
        delete copy[chanceId];
        return copy;
      }
      return {
        ...prev,
        [chanceId]: { branchIndex: branchIdx, delta: Number(clamped.toFixed(4)) },
      };
    });
  };

  const resetAllPerturbations = () => {
    setMatrixStateDeltas({});
    setTreeChanceDeltas({});
  };

  const applyPerturbationsToModel = () => {
    if (!hasActivePerturbations) return;
    if (builderMode === 'matrix') {
      setMatrix(simulatedMatrix);
      setMatrixStateDeltas({});
    } else {
      setCustomTree(simulatedTree);
      setTreeChanceDeltas({});
    }
  };

  const handleApplyMatrixDistribution = (nextProbs: number[]) => {
    setMatrixStateDeltas({});
    updateUserMatrix((prev) => {
      if (prev.states.length !== nextProbs.length || prev.states.length === 0) return prev;
      const rounded = nextProbs.map((p) => Number(Math.max(0, Math.min(1, p)).toFixed(4)));
      const sumExceptLast = rounded.slice(0, -1).reduce((s, p) => s + p, 0);
      rounded[rounded.length - 1] = Number(Math.max(0, 1 - sumExceptLast).toFixed(4));
      return {
        ...prev,
        states: prev.states.map((st, idx) => ({
          ...st,
          probability: rounded[idx] ?? st.probability,
        })),
      };
    });
  };

  const handleApplyTreeDistribution = (
    updates: { chanceNodeId: string; branchIndex: number; targetProb: number }[]
  ) => {
    if (updates.length === 0) return;
    setTreeChanceDeltas({});
    setActivePreset('custom');

    const applyUpdatesRecursive = (node: DecisionTreeNode): DecisionTreeNode => {
      const nodeUpdates = updates.filter((u) => u.chanceNodeId === node.id);
      let nextChildren = node.children.map((ch) => applyUpdatesRecursive(ch));

      if (node.type === 'chance' && nodeUpdates.length > 0 && nextChildren.length >= 2) {
        const pinnedMap = new Map<number, number>();
        for (const u of nodeUpdates) {
          if (u.branchIndex >= 0 && u.branchIndex < nextChildren.length) {
            pinnedMap.set(u.branchIndex, Math.max(0, Math.min(1, u.targetProb)));
          }
        }
        const pinnedSum = Array.from(pinnedMap.values()).reduce((s, p) => s + p, 0);
        const rem = Math.max(0, 1 - pinnedSum);
        const unpinnedIndices = nextChildren
          .map((_, idx) => idx)
          .filter((idx) => !pinnedMap.has(idx));
        const otherSum = unpinnedIndices.reduce(
          (s, idx) => s + Math.max(0, nextChildren[idx].probability),
          0
        );

        const rawProbs = nextChildren.map((ch, idx) => {
          if (pinnedMap.has(idx)) return pinnedMap.get(idx)!;
          if (otherSum > 1e-9) return (Math.max(0, ch.probability) / otherSum) * rem;
          return unpinnedIndices.length > 0 ? rem / unpinnedIndices.length : 0;
        });

        const rounded = rawProbs.map((p) => Number(p.toFixed(4)));
        const sumExceptLast = rounded.slice(0, -1).reduce((s, p) => s + p, 0);
        rounded[rounded.length - 1] = Number(Math.max(0, 1 - sumExceptLast).toFixed(4));

        nextChildren = nextChildren.map((ch, idx) => ({
          ...ch,
          probability: rounded[idx],
        }));
      }

      return {
        ...node,
        children: nextChildren,
      };
    };

    setCustomTree((prev) => applyUpdatesRecursive(prev));
  };

  const handleDownload = async () => {
    if (!analysis.valid || !decisionChkMiddleware.criticalPassed) return;
    setDownloading(true);
    try {
      await downloadDecisionTreeWorkbook({
        lang,
        builderMode,
        matrix,
        tree: activeTree,
        analysis,
        sensitivityPoints: chartSensitivityPoints,
        sensitivityTargetLabel: tableSensitivity.targetLabel,
        currency,
        studyCost,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleExportSheetJs = () => {
    if (builderMode === 'matrix' && (matrix.states.length === 0 || matrix.alternatives.length === 0)) {
      return;
    }
    try {
      downloadAuditedDecisionTreeSheetJs({
        lang,
        builderMode,
        matrix,
        tree: activeTree,
        analysis,
        chkMiddleware: decisionChkMiddleware,
        alternativeRiskMetrics: riskUtilitySummary.alternatives,
        sensitivityPoints: chartSensitivityPoints,
        studyCost,
        currency,
      });
      setIoNotice({
        type: 'ok',
        text: isAr
          ? `تم تصدير مصنف SheetJS المدقق بنجاح (${decisionChkMiddleware.passedCount}/${decisionChkMiddleware.totalCount} قواعد CHK).`
          : `Audited SheetJS workbook exported (${decisionChkMiddleware.passedCount}/${decisionChkMiddleware.totalCount} CHK rules verified).`,
      });
    } catch {
      setIoNotice({
        type: 'err',
        text: isAr
          ? 'تعذر إنشاء مصنف Excel المدقق (SheetJS).'
          : 'Failed to generate audited SheetJS Excel workbook.',
      });
    }
  };

  const handleExportAuditedPdf = async () => {
    try {
      const visualSnapshots: PdfVisualSnapshot[] = [];
      const treePng = await captureSvgElementToPngDataUrl('#muhkamware-dtree-svg').catch(
        () => null
      );
      if (treePng) {
        visualSnapshots.push({
          title: 'Decision Tree Diagram (Optimal Path Highlighted)',
          dataUrl: treePng,
        });
      }
      const built = downloadAuditedDecisionTreePdf({
        lang,
        builderMode,
        matrix,
        tree: activeTree,
        analysis,
        chkMiddleware: decisionChkMiddleware,
        alternativeRiskMetrics: riskUtilitySummary.alternatives,
        sensitivityPoints: chartSensitivityPoints,
        monteCarloBatchResult: mcBatchResult,
        studyCost,
        currency,
        visualSnapshots,
      });
      setIoNotice({
        type: 'ok',
        text: isAr
          ? `تم تصدير تقرير التحقق المدقق PDF عبر jsPDF (${built.pageCount} صفحات · ${decisionChkMiddleware.passedCount}/${decisionChkMiddleware.totalCount} قواعد CHK).`
          : `Audited verification PDF exported via jsPDF (${built.pageCount} pages · ${decisionChkMiddleware.passedCount}/${decisionChkMiddleware.totalCount} CHK rules).`,
      });
    } catch {
      setIoNotice({
        type: 'err',
        text: isAr
          ? 'تعذر إنشاء تقرير التحقق المدقق بصيغة PDF.'
          : 'Failed to generate audited verification PDF report.',
      });
    }
  };

  const maxSensEppi = Math.max(
    1,
    ...chartSensitivityPoints.map((pt) => Math.max(Math.abs(pt.eppi), Math.abs(pt.evpi)))
  );

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'بحوث العمليات' : 'Operations Research'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'شجرة القرارات وقيمة المعلومات التامة (EVPI)' : 'Decision Tree & EVPI'}
          </span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering/operations-research')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى بحوث العمليات' : 'Back to Operations Research'}</span>
        </Link>
      </div>

      {/* Product Header + Export */}
      <section className="py-10 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-[68ch]">
          <p className="text-xs font-medium text-[#9E7823] mb-2">
            {isAr
              ? 'المنتج 06 · تحليل القرارات الاستراتيجية وشجرة القرارات وقيمة المعلومات التامة (EVPI)'
              : 'Product 06 · Strategic Decision Trees, Rollback EMV & Expected Value of Perfect Information'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'شجرة القرارات وحاسبة EVPI: كم تستحق المعلومة التامة قبل اتخاذ القرار؟'
              : 'Decision Tree & EVPI Analyzer: Value Perfect Foresight Before Committing'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'أنشئ عقد القرار (□) وعقد الفرص (○) والاحتمالات والعوائد لحساب المسار الأمثل (EMV*)، والعائد مع المعلومات التامة (EPPI)، والحد الأقصى لميزانية الدراسات والاستشارات (EVPI).'
              : 'Build strategic decision nodes (□), chance nodes (○), probabilities, and payoffs to compute backward-induction EMV*, Expected Payoff with Perfect Information (EPPI), and EVPI.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <MethodologyTransparencyButton toolId="decision-tree" />
          <AuditReportExportButton
            toolName={
              isAr
                ? 'نظام دعم القرار الهندسي: شجرة القرارات وقيمة المعلومات التامة (EVPI)'
                : 'Engineering Decision Support: Decision Tree & EVPI Analyzer'
            }
            fileName="MuhkamWare-DecisionTree-EVPI-Audit"
            isValid={analysis.valid && decisionChkMiddleware.criticalPassed}
            getDiagramPngDataUrl={() => captureSvgElementToPngDataUrl('#muhkamware-dtree-svg')}
            diagramCaption={
              isAr
                ? 'شجرة القرارات المرسومة (المسار الأمثل بالأخضر الداكن، الفروع المستبعدة مشطوبة)'
                : 'Rendered Decision Tree Diagram (Optimal Path in Dark Green, Pruned Branches Struck)'
            }
            mandatoryValues={
              builderMode === 'matrix'
                ? [
                    ...matrix.states.map((s) => s.probability),
                    ...matrix.alternatives.map((a) => a.upfrontCost),
                    ...matrix.payoffs.flat(),
                  ]
                : [analysis.emvStar, analysis.eppi, analysis.evpi]
            }
            inputs={
              builderMode === 'matrix'
                ? [
                    {
                      label: isAr ? 'عنوان القرار' : 'Decision Problem',
                      value: matrix.decisionLabel,
                    },
                    ...matrix.states.map((st) => ({
                      label: isAr
                        ? `احتمال حالة: ${st.name}`
                        : `State Prob: ${st.name}`,
                      value: `${(st.probability * 100).toFixed(1)}% (${st.probability})`,
                    })),
                    ...matrix.alternatives.map((alt, aIdx) => ({
                      label: isAr
                        ? `البديل: ${alt.name}`
                        : `Alternative: ${alt.name}`,
                      value: `${(matrix.payoffs[aIdx] || [])
                        .map((p) => p.toLocaleString('en-US'))
                        .join(' / ')}${
                        alt.upfrontCost
                          ? isAr
                            ? ` | تكلفة أولية: ${alt.upfrontCost.toLocaleString('en-US')}`
                            : ` | Upfront: ${alt.upfrontCost.toLocaleString('en-US')}`
                          : ''
                      }`,
                    })),
                  ]
                : [
                    {
                      label: isAr ? 'العقدة الجذرية' : 'Root Node',
                      value: customTree.label,
                    },
                    {
                      label: isAr ? 'إجمالي العقد / النهايات' : 'Nodes / Terminals',
                      value: `${analysis.nodeCount} / ${analysis.terminalCount}`,
                    },
                    ...analysis.scenarios.map((sc) => ({
                      label: isAr
                        ? `سيناريو: ${sc.label}`
                        : `Scenario: ${sc.label}`,
                      value: `P=${sc.probability.toFixed(3)} | ${sc.bestAlternativeLabel}: ${sc.bestPayoff.toLocaleString('en-US')}`,
                    })),
                  ]
            }
            equations={[
              {
                name: isAr
                  ? 'القيمة النقدية المتوقعة (EMV)'
                  : 'Expected Monetary Value (EMV)',
                formula: 'EMV(A_i) = Σ [ P(S_j) × Payoff(A_i, S_j) ]',
              },
              {
                name: isAr
                  ? 'التباين والانحراف ومعامل الاختلاف (σ², σ, CV)'
                  : 'Statistical Risk Metrics (σ², σ, CV%)',
                formula: 'σ² = Σ[P_i(X_i − EMV)²] | σ = √σ² | CV = (σ / |EMV|) × 100%',
              },
              {
                name: isAr
                  ? 'العائد المتوقع مع المعلومات التامة (EPPI & EVPI)'
                  : 'Perfect Information Valuation (EPPI & EVPI)',
                formula: 'EPPI = Σ [ P(S_j) × Max_i(Payoff(A_i, S_j)) ] | EVPI = EPPI − EMV*',
              },
              {
                name: isAr
                  ? 'نموذج المنفعة المتوقعة (EUT Exponential Utility)'
                  : 'Exponential Risk-Averse Utility (EUT)',
                formula: 'U(x) = 1 − e^(−x / R) | CE = −R · ln(E[e^(−x / R)])',
              },
            ]}
            results={
              analysis.valid
                ? [
                    {
                      label: isAr ? 'التوصية الهندسية' : 'Engineering Recommendation',
                      value: activeRecommendedLabel,
                    },
                    {
                      label: isAr ? 'أعلى قيمة متوقعة (EMV*)' : 'Optimal EMV*',
                      value: analysis.emvStar.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      }),
                    },
                    {
                      label: isAr ? 'تكلفة الدراسة (C_study)' : 'Study Cost (C_study)',
                      value: `${studyCost.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      })} ${currency}`,
                    },
                    {
                      label: isAr ? 'صافي القيمة المتوقعة (Net EMV)' : 'Net EMV (EMV* - C_study)',
                      value: `${(Number.isFinite(netEmv) ? netEmv : analysis.emvStar).toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      })} ${currency}`,
                    },
                    ...riskUtilitySummary.alternatives.map((alt) => ({
                      label: `${alt.label} (EMV / σ / CV%)`,
                      value: `${alt.emv.toLocaleString('en-US', { maximumFractionDigits: 0 })} | σ=${alt.stdDev.toLocaleString('en-US', { maximumFractionDigits: 0 })} | CV=${alt.cvPercent.toFixed(1)}%${alt.highRiskCvOver30 ? ' [!]' : ''}`,
                    })),
                    {
                      label: isAr
                        ? 'العائد مع المعلومات التامة (EPPI)'
                        : 'EPPI',
                      value: analysis.eppi.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      }),
                    },
                    {
                      label: isAr
                        ? 'قيمة المعلومات التامة (EVPI)'
                        : 'EVPI',
                      value: `${analysis.evpi.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      })} (${analysis.evpiRatioPercent.toFixed(1)}%)`,
                    },
                    ...(riskAverseEnabled
                      ? [
                          {
                            label: isAr
                              ? `المكافئ المؤكد الأمثل (CE, R=${riskToleranceR.toLocaleString('en-US')})`
                              : `Optimal Certainty Equivalent (CE, R=${riskToleranceR.toLocaleString('en-US')})`,
                            value: `${riskUtilitySummary.bestCertaintyEquivalent.toLocaleString('en-US', { maximumFractionDigits: 0 })} | E(U)=${riskUtilitySummary.bestExpectedUtility.toFixed(4)}`,
                          },
                        ]
                      : []),
                  ]
                : [
                    {
                      label: isAr ? 'حالة النموذج' : 'Model Status',
                      value: analysis.errorCode ?? 'INVALID',
                    },
                  ]
            }
            interpretation={
              analysis.valid
                ? isAr
                  ? `التوصية الهندسية: اختر «${activeRecommendedLabel}». ${riskAverseEnabled ? `بتفعيل نفور المخاطرة (R=${riskToleranceR.toLocaleString('en-US')})، يحقق هذا البديل أعلى مكافئ مؤكد CE = ${riskUtilitySummary.bestCertaintyEquivalent.toLocaleString('en-US', { maximumFractionDigits: 0 })} ومنفعة متوقعة E(U) = ${riskUtilitySummary.bestExpectedUtility.toFixed(4)}. ` : ''}بافتراض الحياد للمخاطر تبلغ EMV* = ${analysis.emvStar.toLocaleString('en-US', { maximumFractionDigits: 2 })}. قيمة EVPI = ${analysis.evpi.toLocaleString('en-US', { maximumFractionDigits: 2 })} تمثل الحد الأقصى الذي ينبغي أن تدفعه مقابل دراسة جدوى دقيقة تزيل عدم اليقين تماماً.`
                  : `Engineering Recommendation: Choose "${activeRecommendedLabel}". ${riskAverseEnabled ? `Under Risk Aversion (R=${riskToleranceR.toLocaleString('en-US')}), this maximizes Certainty Equivalent CE = ${riskUtilitySummary.bestCertaintyEquivalent.toLocaleString('en-US', { maximumFractionDigits: 0 })} and Expected Utility E(U) = ${riskUtilitySummary.bestExpectedUtility.toFixed(4)}. ` : ''}Baseline EMV* = ${analysis.emvStar.toLocaleString('en-US', { maximumFractionDigits: 2 })}, and EVPI = ${analysis.evpi.toLocaleString('en-US', { maximumFractionDigits: 2 })} is the maximum feasible budget for a perfect feasibility study.`
                : isAr
                ? 'خطأ هندسي (CHK-01): مجموع الاحتمالات لسيناريوهات أي بديل يجب أن يساوي 1.00 (100%) تماماً.'
                : 'Engineering Error (CHK-01): Probability sums must equal exactly 1.00 (100%).'
            }
          />
          <a
            href={`${import.meta.env.BASE_URL}decision-tree-vanilla.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{isAr ? 'النسخة المستقلة (Vanilla JS)' : 'Standalone Vanilla JS'}</span>
          </a>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || !analysis.valid || !decisionChkMiddleware.criticalPassed}
            title={`${DECISION_TREE_EXCEL_FILENAME} (Inputs / Calculations / Sensitivity Analysis / CHK)`}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري تجهيز الملف...'
                  : 'Preparing Workbook...'
                : isAr
                ? 'تحميل نموذج Excel المدقق (.xlsx)'
                : 'Download Audited Model (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="decision-tree" className="mt-4" />

      {/* Unit 1: Operations Research Roadmap, Theory, Excel Hub, Pharma Case Study & Quiz */}
      <Unit1RoadmapAndTheorySection
        activeTool="decision-tree"
        defaultConceptsExpanded={false}
        liveMatrix={matrix}
        liveTree={activeTree}
        liveAnalysis={analysis}
        liveBuilderMode={builderMode}
        hurwiczAlpha={hurwiczAlpha}
        currency={currency}
        studyCost={studyCost}
        onLoadPharmaCaseStudy={() => {
          setActiveTab('workspace');
          loadPreset('pharma');
        }}
      />

      {/* Main Navigation Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'workspace',
              ar: 'بناء الشجرة وحساب EVPI',
              en: 'Tree Builder & EVPI Results',
            },
            {
              id: 'studio',
              ar: 'المصفوفة والرسوم البيانية (Studio)',
              en: 'Matrix & Charts Studio',
            },
            {
              id: 'formulas',
              ar: 'المعادلات الرياضية وصيغ Excel',
              en: 'Mathematical Model & Excel Formulas',
            },
            {
              id: 'methodology',
              ar: 'التفسير الاستراتيجي وحدود التحليل',
              en: 'Strategic Guide & Scope Limits',
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#122D4A] text-white border-[#122D4A] font-semibold'
                : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {/* TAB 1: Interactive Decision Tree & EVPI Workspace */}
      {activeTab === 'workspace' && (
        <div className="space-y-10 pt-8">
          {/* SECTION 1: INPUTS (Clean White Surface) */}
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="pb-4 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#0B5394]">
                  {isAr ? 'المرحلة 1 · منطقة إدخال البيانات' : 'Stage 1 · Input Zone'}
                </p>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr
                    ? '1. قسم المدخلات وبناء النموذج (Inputs)'
                    : '1. Model Inputs & Alternative Scenarios (Inputs)'}
                </h2>
              </div>
              <span className="text-xs text-[#5A6B7C]">
                {isAr
                  ? 'خلفية بيضاء مخصصة لتحرير البدائل والاحتمالات والعوائد قبل التشغيل الهندسي.'
                  : 'Dedicated white workspace for configuring alternatives, probabilities, and payoffs.'}
              </span>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBuilderMode('matrix')}
                  className={`px-4 py-2 text-xs font-semibold border transition-colors ${
                    builderMode === 'matrix'
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {isAr
                    ? 'الوضع 1: مصفوفة البدائل وحالات السوق (EVPI كلاسيكي)'
                    : 'Mode 1: Alternatives × States Matrix (Classic EVPI)'}
                </button>
                <button
                  type="button"
                  onClick={() => setBuilderMode('tree')}
                  className={`px-4 py-2 text-xs font-semibold border transition-colors ${
                    builderMode === 'tree'
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {isAr
                    ? 'الوضع 2: محرر الشجرة الحر متعدد المراحل (قرار ← فرصة ← قرار)'
                    : 'Mode 2: Custom Multi-Stage Tree Editor'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadPreset('capacity')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors ${
                    activePreset === 'capacity'
                      ? 'bg-[#EEF4FB] border-[#122D4A] text-[#122D4A] font-bold'
                      : 'bg-[#FAF9F6] border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'التوسع الصناعي (EVPI 120k)' : 'Capacity Expansion (120k)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('suppliers')}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    activePreset === 'suppliers'
                      ? 'bg-[#EEF4FB] border-[#122D4A] text-[#122D4A] font-bold'
                      : 'bg-[#FAF9F6] border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]'
                  }`}
                >
                  {isAr ? 'اختيار الموردين (توريد مزدوج)' : 'Supplier Sourcing (3×3)'}
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('launch3x3')}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    activePreset === 'launch3x3'
                      ? 'bg-[#EEF4FB] border-[#122D4A] text-[#122D4A] font-bold'
                      : 'bg-[#FAF9F6] border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]'
                  }`}
                >
                  {isAr ? 'دخول سوق (3×3)' : 'Market Entry (3×3)'}
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('pharma')}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    activePreset === 'pharma'
                      ? 'bg-[#FFFDF6] border-[#9E7823] text-[#7A5B11] font-bold'
                      : 'bg-[#FAF9F6] border-[#E3E0D8] hover:border-[#9E7823] text-[#122D4A]'
                  }`}
                >
                  {isAr ? 'مصنع أدوية (دراسة الحالة)' : 'Pharma Case Study'}
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('sequential')}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    activePreset === 'sequential'
                      ? 'bg-[#EEF4FB] border-[#122D4A] text-[#122D4A] font-bold'
                      : 'bg-[#FAF9F6] border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]'
                  }`}
                >
                  {isAr ? 'دراسة تجريبية (مرحلتين)' : '2-Stage Pilot Study'}
                </button>
              </div>
            </div>

            {/* Scenario Local Storage + JSON / CSV Portability Bar */}
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اسم السيناريو للحفظ المحلي...'
                        : 'Scenario name to save locally...'
                    }
                    className="w-56 sm:w-64 px-3 py-1.5 text-xs bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none text-[#122D4A]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveScenario}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isAr ? 'حفظ على الجهاز' : 'Save Locally'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportSheetJs}
                    disabled={
                      builderMode === 'matrix' &&
                      (matrix.states.length === 0 || matrix.alternatives.length === 0)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-40 cursor-pointer"
                    title={
                      isAr
                        ? 'تصدير مصنف Excel مدقق يتضمن مصفوفة العوائد وورقة CHK-01..07 عبر SheetJS'
                        : 'Export audited SheetJS workbook with Payoff Matrix & CHK-01..07 Audit'
                    }
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#CEEAD6]" />
                    <span>
                      {isAr
                        ? 'تصدير Excel مدقق (SheetJS)'
                        : 'Audited .xlsx (SheetJS)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportAuditedPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#9E7823] text-white hover:bg-[#7A5B11] cursor-pointer"
                    title={
                      isAr
                        ? 'تصدير تقرير التحقق والتدقيق الكامل بصيغة PDF احترافية عبر jsPDF'
                        : 'Export complete audited verification report as a formatted PDF using jsPDF'
                    }
                  >
                    <FileText className="w-3.5 h-3.5 text-white" />
                    <span>
                      {isAr
                        ? 'تقرير التحقق المدقق (jsPDF)'
                        : 'Audited Verification PDF (jsPDF)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={!analysis.valid || !decisionChkMiddleware.criticalPassed}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-40"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#137333]" />
                    <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#0B5394]" />
                    <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => jsonInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'استيراد JSON' : 'Import JSON'}</span>
                  </button>
                  <input
                    ref={jsonInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJsonFile}
                    className="hidden"
                  />
                </div>
              </div>

              {ioNotice && (
                <p
                  className={`text-xs font-medium px-3 py-1.5 border ${
                    ioNotice.type === 'ok'
                      ? 'bg-[#E6F4EA] border-[#CEEAD6] text-[#137333]'
                      : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
                  }`}
                >
                  {ioNotice.text}
                </p>
              )}

              {savedScenarios.length > 0 && (
                <div className="pt-2 border-t border-[#E3E0D8] flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#5A6B7C]">
                    {isAr ? 'السيناريوهات المحفوظة:' : 'Saved Scenarios:'}
                  </span>
                  {savedScenarios.map((scn) => (
                    <div
                      key={scn.id}
                      className="inline-flex items-center bg-white border border-[#E3E0D8] text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadScenario(scn)}
                        className="px-2.5 py-1 font-medium text-[#122D4A] hover:bg-[#EEF4FB] text-start"
                        title={scn.savedAt}
                      >
                        {scn.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteScenario(scn.id)}
                        className="px-1.5 py-1 text-[#5A6B7C] hover:text-[#C5221F] border-s border-[#E3E0D8]"
                        aria-label={isAr ? 'حذف السيناريو المحفوظ' : 'Delete saved scenario'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* MODE 1: Structured Matrix Input */}
            {builderMode === 'matrix' ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="w-full sm:w-72">
                      <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                        {isAr ? 'عنوان عقدة القرار الرئيسية' : 'Root Decision Node Label'}
                      </label>
                      <input
                        type="text"
                        placeholder={isAr ? 'عنوان عقدة القرار...' : 'Decision node title...'}
                        value={matrix.decisionLabel}
                        onChange={(e) =>
                          updateUserMatrix((p) => ({ ...p, decisionLabel: e.target.value }))
                        }
                        className="w-full px-3 py-1.5 text-sm font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                      />
                    </div>
                    <div className="w-36">
                      <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                        {isAr ? 'العملة الموحدة (وحدة)' : 'Currency Unit'}
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-sm font-bold font-mono-num text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                      >
                        {['SAR', 'USD', 'EUR', 'AED', 'EGP', 'KWD'].map((code) => (
                          <option key={code} value={code}>
                            {code}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-44">
                      <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                        {isAr ? `تكلفة الدراسة C_study (${currency})` : `Study Cost C_study (${currency})`}
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder={isAr ? 'مثال: 20000' : 'e.g. 20000'}
                        value={Number.isFinite(studyCost) ? studyCost : ''}
                        onChange={(e) =>
                          setStudyCost(e.target.value === '' ? 0 : Number(e.target.value))
                        }
                        className={`w-full px-2.5 py-1.5 text-sm font-bold font-mono-num border focus:outline-none ${
                          !Number.isFinite(studyCost) || studyCost < 0
                            ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                            : 'text-[#122D4A] bg-[#FAF9F6] border-[#E3E0D8] focus:border-[#122D4A]'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const firstFailed = decisionChkMiddleware.allFailures[0];
                        const allGood =
                          analysis.valid && decisionChkMiddleware.criticalPassed;
                        setIoNotice({
                          type: allGood ? 'ok' : 'err',
                          text: allGood
                            ? isAr
                              ? `تم التحقق بنجاح (${decisionChkMiddleware.passedCount}/${decisionChkMiddleware.totalCount}): مجموع الاحتمالات ${(matrixProbSum * 100).toFixed(2)}% (1.000 ± 0.001) وجميع الفحوصات الحرجة مجتازة.`
                              : `Validated (${decisionChkMiddleware.passedCount}/${decisionChkMiddleware.totalCount}): probability sum = ${matrixProbSum.toFixed(4)} (1.000 ± 0.001) and all critical checks passed.`
                            : firstFailed
                            ? isAr
                              ? `${firstFailed.message} — ${firstFailed.action}`
                              : `${firstFailed.messageEn} — ${firstFailed.actionEn}`
                            : isAr
                            ? 'يرجى ملء جميع الحقول المطلوبة بقيم رقمية صحيحة.'
                            : 'Please fill in all required fields with valid numeric values.',
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                        analysis.valid && decisionChkMiddleware.criticalPassed
                          ? 'bg-[#E6F4EA] border-[#137333] text-[#137333] hover:bg-[#D7EEDF]'
                          : 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F] hover:bg-[#FAD2CF]'
                      }`}
                    >
                      {analysis.valid && decisionChkMiddleware.criticalPassed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isAr ? 'تحقق من صحة البيانات (CHK)' : 'Validate Inputs (CHK)'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={addAlternative}
                      disabled={matrix.alternatives.length >= 8}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'بديل قرار' : 'Add Alternative'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={addState}
                      disabled={matrix.states.length >= 6}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حالة طبيعة' : 'Add Chance State'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleConvertMatrixToTree}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F4F2EC] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تحويل لمحرر الشجرة الحر' : 'Expand to Multi-Stage Tree'}</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
                    <thead>
                      <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                        <th className="py-2.5 px-3 text-start font-semibold w-52">
                          {isAr ? 'البديل الاستراتيجي (عقدة القرار)' : 'Decision Alternative'}
                        </th>
                        <th className="py-2.5 px-3 text-center font-semibold w-32">
                          {isAr ? 'التكلفة المبدئية' : 'Upfront Cost'}
                        </th>
                        {matrix.states.map((st, sIdx) => (
                          <th key={sIdx} className="p-1.5">
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                placeholder={isAr ? 'اسم الحالة' : 'State name'}
                                value={st.name}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  updateUserMatrix((prev) => ({
                                    ...prev,
                                    states: prev.states.map((item, j) =>
                                      j === sIdx ? { ...item, name: val } : item
                                    ),
                                  }));
                                }}
                                className="w-full py-1 px-2 text-center font-semibold text-[#122D4A] bg-white border border-[#E3E0D8]"
                              />
                              {matrix.states.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => removeState(sIdx)}
                                  className="p-1 text-[#5A6B7C] hover:text-[#C5221F]"
                                  aria-label={isAr ? 'حذف الحالة' : 'Remove state'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </th>
                        ))}
                        <th className="py-2.5 px-3 text-center font-semibold w-28">
                          EMV
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                      {/* Probability row */}
                      <tr className="bg-[#FFFDF6]">
                        <td className="py-2.5 px-3 font-semibold text-[#9E7823]">
                          {isAr ? 'احتمال الحالة P(State) %' : 'State Probability (%) '}
                        </td>
                        <td className="py-2.5 px-3 text-center text-xs text-[#94A3B8]">—</td>
                        {matrix.states.map((st, sIdx) => {
                          const badProb =
                            !Number.isFinite(st.probability) ||
                            st.probability < 0 ||
                            st.probability > 1 ||
                            Math.abs(matrixProbSum - 1) > 1e-6;
                          return (
                            <td key={sIdx} className="p-1.5">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={100}
                                step="any"
                                placeholder={isAr ? '0 - 100%' : '0 - 100%'}
                                value={
                                  Number.isFinite(st.probability)
                                    ? Number((st.probability * 100).toFixed(2))
                                    : ''
                                }
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const val = raw.trim() === '' ? Number.NaN : Number(raw) / 100;
                                  updateUserMatrix((prev) => ({
                                    ...prev,
                                    states: prev.states.map((item, j) =>
                                      j === sIdx ? { ...item, probability: val } : item
                                    ),
                                  }));
                                }}
                                className={`w-full py-1 px-2 text-center font-mono-num font-bold border focus:outline-none ${
                                  badProb
                                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                                }`}
                              />
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-center font-mono-num text-xs font-bold">
                          <span
                            className={
                              Number.isFinite(matrixProbSum) && Math.abs(matrixProbSum - 1) <= 1e-6
                                ? 'text-[#137333]'
                                : 'text-[#C5221F]'
                            }
                          >
                            {Number.isFinite(matrixProbSum)
                              ? `${(matrixProbSum * 100).toFixed(2)}%`
                              : '—'}
                          </span>
                          {(!Number.isFinite(matrixProbSum) || Math.abs(matrixProbSum - 1) > 1e-6) && (
                            <button
                              type="button"
                              onClick={normalizeMatrixProbs}
                              className="block mx-auto mt-1 px-2 py-0.5 text-[10px] bg-[#FCE8E6] text-[#C5221F] border border-[#F2B8B5]"
                            >
                              {isAr ? 'توحيد 100%' : 'Fix 100%'}
                            </button>
                          )}
                        </td>
                      </tr>

                      {/* Alternative rows */}
                      {matrix.alternatives.map((alt, aIdx) => {
                        const evalAlt = analysis.evaluatedRoot?.children[aIdx];
                        const isBest =
                          analysis.valid &&
                          analysis.evaluatedRoot?.optimalChildId === evalAlt?.id;
                        return (
                          <tr key={aIdx} className={isBest ? 'bg-[#FFF8E1]/50' : ''}>
                            <td className="p-1.5">
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  placeholder={isAr ? 'اسم البديل' : 'Alt Name'}
                                  value={alt.name}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    updateUserMatrix((prev) => ({
                                      ...prev,
                                      alternatives: prev.alternatives.map((item, i) =>
                                        i === aIdx ? { ...item, name: val } : item
                                      ),
                                    }));
                                  }}
                                  className="w-full py-1.5 px-2 font-semibold text-[#122D4A] bg-white border border-[#E3E0D8]"
                                />
                                {matrix.alternatives.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => removeAlternative(aIdx)}
                                    className="p-1 text-[#5A6B7C] hover:text-[#C5221F]"
                                    aria-label={isAr ? 'حذف البديل' : 'Remove alternative'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="p-1.5">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                step="any"
                                placeholder={isAr ? 'تكلفة (0)' : 'Cost (0)'}
                                value={Number.isFinite(alt.upfrontCost) ? alt.upfrontCost : ''}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const val = raw.trim() === '' ? Number.NaN : Number(raw);
                                  updateUserMatrix((prev) => ({
                                    ...prev,
                                    alternatives: prev.alternatives.map((item, i) =>
                                      i === aIdx ? { ...item, upfrontCost: val } : item
                                    ),
                                  }));
                                }}
                                className={`w-full py-1 px-2 text-center font-mono-num border focus:outline-none ${
                                  !Number.isFinite(alt.upfrontCost) || alt.upfrontCost < 0
                                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                    : 'text-[#122D4A] bg-[#FAF9F6] border-[#E3E0D8]'
                                }`}
                              />
                            </td>
                            {matrix.states.map((_, sIdx) => {
                              const cellVal = matrix.payoffs[aIdx]?.[sIdx];
                              const badPayoff = !Number.isFinite(cellVal);
                              return (
                                <td key={sIdx} className="p-1.5">
                                  <input
                                    type="number"
                                    inputMode="decimal"
                                    step="any"
                                    placeholder={isAr ? 'العائد رقمياً' : 'Numeric Payoff'}
                                    value={Number.isFinite(cellVal) ? cellVal : ''}
                                    onChange={(e) => {
                                      const raw = e.target.value;
                                      const val = raw.trim() === '' ? Number.NaN : Number(raw);
                                      updateUserMatrix((prev) => ({
                                        ...prev,
                                        payoffs: prev.payoffs.map((row, ri) =>
                                          ri === aIdx
                                            ? row.map((v, si) => (si === sIdx ? val : v))
                                            : row
                                        ),
                                      }));
                                    }}
                                    className={`w-full py-1 px-2 text-center font-mono-num border focus:outline-none ${
                                      badPayoff
                                        ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                                        : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                                    }`}
                                  />
                                </td>
                              );
                            })}
                            <td className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                              {analysis.valid && evalAlt
                                ? evalAlt.totalFromParent.toLocaleString('en-US', {
                                    maximumFractionDigits: 2,
                                  })
                                : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* MODE 2: Custom Recursive Tree Builder */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A6B7C]">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <NodeSymbol type="decision" />
                      <span>{isAr ? 'عقدة قرار (تختار الأعلى)' : 'Decision Node (MAX)'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <NodeSymbol type="chance" />
                      <span>{isAr ? 'عقدة فرصة (مجموع الاحتمالات 100%)' : 'Chance Node (ΣP = 100%)'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <NodeSymbol type="terminal" />
                      <span>{isAr ? 'عقدة نهاية (العائد النهائي)' : 'Terminal Node (Payoff)'}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 font-semibold text-[#122D4A]">
                      <span>{isAr ? 'العملة:' : 'Currency:'}</span>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="px-2 py-1 text-xs font-bold font-mono-num text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                      >
                        {['SAR', 'USD', 'EUR', 'AED', 'EGP', 'KWD'].map((code) => (
                          <option key={code} value={code}>
                            {code}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-[#122D4A]">
                      <span>{isAr ? `C_study (${currency}):` : `C_study (${currency}):`}</span>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={Number.isFinite(studyCost) ? studyCost : ''}
                        onChange={(e) =>
                          setStudyCost(e.target.value === '' ? 0 : Number(e.target.value))
                        }
                        className={`w-28 px-2 py-1 text-xs font-bold font-mono-num border focus:outline-none ${
                          !Number.isFinite(studyCost) || studyCost < 0
                            ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                            : 'text-[#122D4A] bg-[#FAF9F6] border-[#E3E0D8] focus:border-[#122D4A]'
                        }`}
                      />
                    </label>
                  </div>
                </div>

                <TreeEditorRow
                  node={customTree}
                  depth={0}
                  parentType={null}
                  isRoot={true}
                  isAr={isAr}
                  onUpdate={handleTreeUpdate}
                  onDelete={handleTreeDelete}
                />
              </div>
            )}
          </section>

          {/* SECTION 2: OUTPUTS (Distinct Light Gray Engineering Surface) */}
          <div className="bg-[#F4F5F7] border border-[#D5D0C5] p-6 sm:p-8 space-y-8">
            <div className="pb-4 border-b border-[#D5D0C5] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#137333]">
                  {isAr ? 'المرحلة 2 · نتائج المحرك الهندسي' : 'Stage 2 · Engine Output Surface'}
                </p>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr
                    ? '2. قسم المخرجات والتوصية الهندسية (Outputs)'
                    : '2. Engineering Outputs, Risk Metrics & Recommendation (Outputs)'}
                </h2>
              </div>
              <span className="text-xs text-[#5A6B7C]">
                {isAr
                  ? 'خلفية رمادية محايدة تعرض النتائج المدققة ومؤشرات المخاطرة وتحليل الحساسية.'
                  : 'Isolated output surface displaying verified metrics, risk variance, and sensitivity tools.'}
              </span>
            </div>

            {/* Documented Self-Check Sheet (CHK Sheet) */}
            <ChkSheetPanel report={decisionChkReport} compact />

            {/* Strict Validation Gate: Halt calculations & show exact CHK-01..07 Critical alerts on violation */}
            {!analysis.valid || !decisionChkMiddleware.criticalPassed ? (
              <div className="bg-[#FCE8E6] border border-[#C5221F] p-6 space-y-2.5 text-[#C5221F]">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm space-y-1.5">
                    <p className="font-bold">
                      {isAr
                        ? 'توقف المحرك الهندسي (Zero-Defect Halt): توجد مخالفات في قواعد التحقق الصارم يجب معالجتها أولاً'
                        : 'Engineering Engine Halted (Zero-Defect Gate): Resolve the validation violations below'}
                    </p>
                    <ul className="list-disc ps-5 space-y-1 text-xs font-medium">
                      {decisionChkReport.rules
                        .filter((r) => r.status === 'fail')
                        .map((r) => (
                          <li key={r.id}>{isAr ? r.detailAr : r.detailEn}</li>
                        ))}
                    </ul>
                    {analysis.invalidChanceNodeLabels.length > 0 && (
                      <p className="text-xs font-semibold">
                        {isAr ? 'العقد المتأثرة:' : 'Affected chance nodes:'}{' '}
                        {analysis.invalidChanceNodeLabels.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Risk Aversion (EUT) Toggle Control Strip */}
                <section className="bg-white border border-[#E3E0D8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <input
                      id="risk-aversion-toggle"
                      type="checkbox"
                      checked={riskAverseEnabled}
                      onChange={(e) => setRiskAverseEnabled(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[#122D4A] cursor-pointer"
                    />
                    <div>
                      <label
                        htmlFor="risk-aversion-toggle"
                        className="text-sm font-bold text-[#122D4A] cursor-pointer inline-flex items-center"
                      >
                        <span>
                          {isAr
                            ? 'تفعيل تحليل نفور المخاطرة (Risk Aversion — EUT)'
                            : 'Enable Risk Aversion Analysis (Expected Utility Theory — EUT)'}
                        </span>
                        <InfoTooltip
                          text={
                            isAr
                              ? 'تحوّل دالة المنفعة الأسية U(x) = 1 − e^(−x/R) العوائد المالية إلى وحدات منفعة لمراعاة تجنب المخاطر بدلاً من الاكتفاء بمتوسط EMV.'
                              : 'Exponential Utility U(x) = 1 − e^(−x/R) maps monetary payoffs into utility units to account for risk aversion instead of pure EMV.'
                          }
                        />
                      </label>
                      <p className="text-xs text-[#5A6B7C] mt-0.5">
                        {isAr
                          ? 'عند التفعيل يُرتَّب القرار الأمثل حسب أعلى منفعة متوقعة E(U) والمكافئ المؤكد (CE) وتتحدث الشجرة بالمسار الأمثل للمنفعة.'
                          : 'When enabled, optimal choice maximizes Expected Utility E(U) & Certainty Equivalent (CE), updating the optimal tree branch.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                    <label className="inline-flex items-center gap-2">
                      <span className="font-semibold text-[#122D4A]">
                        {isAr ? 'معامل تحمل المخاطرة (R):' : 'Risk Tolerance (R):'}
                      </span>
                      <input
                        type="number"
                        min={1000}
                        step={25000}
                        value={riskToleranceR}
                        disabled={!riskAverseEnabled}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (Number.isFinite(v) && v >= 100) setRiskToleranceR(v);
                        }}
                        className="w-32 py-1.5 px-2.5 text-center font-mono-num font-bold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] disabled:opacity-50"
                      />
                    </label>
                    {[100000, 300000, 600000, 1000000].map((presetR) => (
                      <button
                        key={presetR}
                        type="button"
                        disabled={!riskAverseEnabled}
                        onClick={() => setRiskToleranceR(presetR)}
                        className={`px-2 py-1 font-mono-num border transition-colors disabled:opacity-40 ${
                          riskToleranceR === presetR
                            ? 'bg-[#122D4A] text-white border-[#122D4A]'
                            : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                        }`}
                      >
                        {(presetR / 1000).toFixed(0)}k
                      </button>
                    ))}
                  </div>
                </section>

                {/* Unit 5 Final Recommendation Box & Axis 3 Plain EVPI Box */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-8 bg-[#E6F4EA] border border-[#9CD4AC] p-5 sm:p-6 space-y-2.5">
                    <p className="text-xs font-semibold text-[#137333]">
                      {isAr
                        ? 'التوصية الهندسية النهائية (Unit 5 Decision Engine)'
                        : 'Final Engineering Recommendation'}
                    </p>
                    <h3 className="text-lg sm:text-xl font-bold text-[#0F5C29]">
                      {isAr
                        ? `التوصية الهندسية: اختر [${
                            riskAverseEnabled
                              ? activeRecommendedLabel
                              : riskUtilitySummary.recommendation.recommendedAltLabel
                          }]`
                        : `Engineering Recommendation: Choose [${
                            riskAverseEnabled
                              ? activeRecommendedLabel
                              : riskUtilitySummary.recommendation.recommendedAltLabel
                          }]`}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#122D4A] leading-relaxed">
                      {isAr
                        ? riskUtilitySummary.recommendation.reasonAr
                        : riskUtilitySummary.recommendation.reasonEn}
                    </p>
                    {riskAverseEnabled && riskUtilitySummary.recommendation.eutDiffNoticeAr && (
                      <div className="bg-white/80 border border-[#9CD4AC] px-3.5 py-2 text-xs font-semibold text-[#122D4A]">
                        {isAr
                          ? riskUtilitySummary.recommendation.eutDiffNoticeAr
                          : riskUtilitySummary.recommendation.eutDiffNoticeEn}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-4 bg-[#FFFDF6] border border-[#E6C770] p-5 sm:p-6 space-y-2">
                    <p className="text-xs font-semibold text-[#7A5B11] flex items-center">
                      <span>
                        {isAr
                          ? 'قيمة المعلومات التامة (EVPI)'
                          : 'Value of Perfect Info (EVPI)'}
                      </span>
                      <InfoTooltip
                        text={
                          isAr
                            ? 'تُحسب بالفرق بين العائد المتوقع عند المعرفة التامة (EPPI) وأفضل عائد متوقع حالياً (EMV*).'
                            : 'Calculated as EPPI minus baseline EMV*; represents the exact ceiling for any market intelligence.'
                        }
                      />
                    </p>
                    <p dir="ltr" className="text-2xl font-bold font-mono-num text-[#122D4A]">
                      {analysis.evpi.toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
                      <span className="text-xs font-semibold text-[#7A5B11]">{currency}</span>
                    </p>
                    <p className="text-xs text-[#7A5B11] leading-relaxed">
                      {isAr
                        ? 'هذا هو الحد الأقصى الذي ينبغي أن تدفعه مقابل دراسة جدوى دقيقة تزيل عدم اليقين تماماً.'
                        : 'This is the maximum amount you should pay for an accurate feasibility study that eliminates uncertainty completely.'}
                    </p>
                  </div>
                </section>

                {/* Executive KPIs */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-[#E3E0D8] p-5">
                    <p className="text-xs text-[#5A6B7C] mb-1 flex items-center">
                      <span>
                        {riskAverseEnabled
                          ? isAr
                            ? 'الخيار الأمثل بالمنفعة (CE / E(U))'
                            : 'Optimal Risk-Averse Choice (CE)'
                          : isAr
                          ? 'القرار الاستراتيجي الأمثل (EMV*)'
                          : 'Optimal Strategy (EMV*)'}
                      </span>
                      <InfoTooltip
                        text={
                          isAr
                            ? 'EMV* هو أعلى عائد نقدي متوقع عبر البدائل، أو المكافئ المؤكد CE عند تفعيل نفور المخاطرة.'
                            : 'EMV* is the highest expected monetary value across alternatives, or Certainty Equivalent CE when risk-averse.'
                        }
                      />
                    </p>
                    <p className="text-base font-bold text-[#122D4A] mb-1">
                      {activeRecommendedLabel}
                    </p>
                    <p dir="ltr" className="text-xl font-bold font-mono-num text-[#137333]">
                      {riskAverseEnabled
                        ? `CE: ${riskUtilitySummary.bestCertaintyEquivalent.toLocaleString('en-US', {
                            maximumFractionDigits: 0,
                          })} ${currency}`
                        : `${analysis.emvStar.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`}
                    </p>
                    <p dir="ltr" className="text-[11px] font-mono-num text-[#122D4A] mt-1 font-semibold">
                      Net EMV (EMV* − C_study):{' '}
                      {(Number.isFinite(netEmv) ? netEmv : analysis.emvStar).toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      })}{' '}
                      {currency}
                    </p>
                    {riskAverseEnabled && (
                      <p className="text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
                        E(U) = {riskUtilitySummary.bestExpectedUtility.toFixed(4)}
                      </p>
                    )}
                  </div>

                  <div className="bg-white border border-[#E3E0D8] p-5">
                    <p className="text-xs text-[#5A6B7C] mb-1 flex items-center">
                      <span>
                        {isAr
                          ? 'العائد المتوقع مع المعلومات التامة (EPPI)'
                          : 'Expected Payoff w/ Perfect Info (EPPI)'}
                      </span>
                      <InfoTooltip
                        text={
                          isAr
                            ? 'متوسط العائد الذي ستحققه لو عرفت حالة الطبيعة المستقبلية يقيناً قبل اختيار البديل.'
                            : 'Expected payoff if you could know the exact future market state before committing to a decision.'
                        }
                      />
                    </p>
                    <p dir="ltr" className="text-2xl font-bold font-mono-num text-[#122D4A]">
                      {analysis.eppi.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-[11px] text-[#5A6B7C] mt-1">
                      {isAr ? 'عبر معرفة حالة السوق مسبقاً' : 'Choosing optimally per revealed state'}
                    </p>
                  </div>

                  <div className="bg-[#FFF8E1] border border-[#E6C770] p-5">
                    <p className="text-xs text-[#7A5B11] font-semibold mb-1 flex items-center">
                      <span>
                        {isAr
                          ? 'قيمة المعلومات التامة (EVPI)'
                          : 'Expected Value of Perfect Info (EVPI)'}
                      </span>
                      <InfoTooltip
                        text={
                          isAr
                            ? 'الحد الأعلى لأي ميزانية دراسات سوقية أو استشارات؛ أي تكلفة تفوق EVPI تهدر القيمة.'
                            : 'Upper limit for market research or consulting fees; spending above EVPI destroys expected value.'
                        }
                      />
                    </p>
                    <p dir="ltr" className="text-2xl font-bold font-mono-num text-[#122D4A]">
                      {analysis.evpi.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-[11px] text-[#7A5B11] mt-1 font-mono-num">
                      {analysis.evpiRatioPercent}% {isAr ? 'من EMV*' : 'of EMV*'}
                    </p>
                  </div>

                  <div className="bg-white border border-[#E3E0D8] p-5">
                    <p className="text-xs text-[#5A6B7C] mb-1 flex items-center">
                      <span>
                        {isAr ? 'نطاق العوائد (الأسوأ .. الأفضل)' : 'Payoff Span (Min .. Max)'}
                      </span>
                      <InfoTooltip
                        text={
                          isAr
                            ? 'يعرض أسوأ خسارة محتملة وأعلى عائد عبر جميع نهايات الشجرة لقياس التعرض للمخاطر.'
                            : 'Shows minimum and maximum terminal net payoffs across all tree branches to gauge downside exposure.'
                        }
                      />
                    </p>
                    <p className="text-base font-bold font-mono-num text-[#122D4A]" dir="ltr">
                      {analysis.minTerminalTotal.toLocaleString('en-US')} ..{' '}
                      {analysis.maxTerminalTotal.toLocaleString('en-US')}
                    </p>
                    <p className="text-[11px] text-[#137333] flex items-center gap-1 mt-1.5 font-medium">
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {isAr
                          ? `${analysis.nodeCount} عقدة · 100% مدققة`
                          : `${analysis.nodeCount} nodes · 100% verified`}
                      </span>
                    </p>
                  </div>
                </section>

                {/* Statistical Risk Metrics & Utility Outputs Table */}
                {riskUtilitySummary.alternatives.length > 0 && (
                  <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                    <div className="p-6 border-b border-[#E3E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-[#122D4A] flex items-center">
                          <span>
                            {isAr
                              ? 'مؤشرات قياس المخاطرة الإحصائية وتقييم البدائل'
                              : 'Statistical Risk Metrics & Alternative Evaluation'}
                          </span>
                          <InfoTooltip
                            text={
                              isAr
                                ? 'يُظهر التباين (σ²) والانحراف المعياري (σ) ومعامل الاختلاف (CV%) لكل بديل؛ عندما يتجاوز CV% نسبة 30% يصدر تنبيه مخاطرة مرتفعة تلقائياً.'
                                : 'Computes Variance (σ²), StdDev (σ), and Coefficient of Variation (CV%) per alternative; CV > 30% triggers an automatic high-variance alert.'
                            }
                          />
                        </h2>
                        <p className="text-xs text-[#5A6B7C] mt-1">
                          {isAr
                            ? 'تصنيف المخاطرة: منخفض (CV ≤ 15%) · متوسط (15% < CV ≤ 30%) · مرتفع (CV > 30%).'
                            : 'Risk tiers: Low (CV ≤ 15%) · Medium (15% < CV ≤ 30%) · High (CV > 30%).'}
                        </p>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm border-collapse min-w-[760px]">
                        <thead>
                          <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                            <th className="py-2.5 px-4 text-start font-semibold">
                              {isAr ? 'البديل الاستراتيجي' : 'Alternative'}
                            </th>
                            <th className="py-2.5 px-3 text-center font-semibold">EMV</th>
                            <th className="py-2.5 px-3 text-center font-semibold">
                              {isAr ? 'التباين (σ²)' : 'Variance (σ²)'}
                            </th>
                            <th className="py-2.5 px-3 text-center font-semibold">
                              {isAr ? 'الانحراف المعياري (σ)' : 'StdDev (σ)'}
                            </th>
                            <th className="py-2.5 px-3 text-center font-semibold">CV (%)</th>
                            <th className="py-2.5 px-3 text-center font-semibold">
                              {isAr ? 'مستوى المخاطرة' : 'Risk Tier'}
                            </th>
                            {riskAverseEnabled && (
                              <>
                                <th className="py-2.5 px-3 text-center font-semibold">E(U)</th>
                                <th className="py-2.5 px-3 text-center font-semibold">
                                  {isAr ? 'المكافئ المؤكد (CE)' : 'Certainty Eq. (CE)'}
                                </th>
                              </>
                            )}
                            <th className="py-2.5 px-4 text-start font-semibold">
                              {isAr ? 'التحذير الهندسي' : 'Engineering Alert'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE4]">
                          {riskUtilitySummary.alternatives.map((alt) => {
                            const isSelectedOpt = riskAverseEnabled
                              ? alt.isEutOptimal
                              : alt.id === riskUtilitySummary.recommendation.recommendedAltId;
                            return (
                              <tr
                                key={alt.id}
                                className={
                                  isSelectedOpt
                                    ? 'bg-[#E6F4EA]/50'
                                    : alt.highRiskCvOver30
                                    ? 'bg-[#FFFDF6]'
                                    : 'hover:bg-[#FAF9F6]'
                                }
                              >
                                <td className="py-3 px-4 font-semibold text-[#122D4A]">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span>{alt.label}</span>
                                    {alt.isEmvOptimal && (
                                      <span className="text-[10px] font-bold text-[#137333]">
                                        [{isAr ? 'أعلى EMV' : 'Max EMV'}]
                                      </span>
                                    )}
                                    {riskAverseEnabled && alt.isEutOptimal && (
                                      <span className="text-[10px] font-bold text-[#0B5394]">
                                        [{isAr ? 'أعلى منفعة EU' : 'Max EU'}]
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td
                                  dir="ltr"
                                  className="py-3 px-3 text-center font-mono-num font-bold text-[#122D4A]"
                                >
                                  {alt.emv.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                                </td>
                                <td
                                  dir="ltr"
                                  className="py-3 px-3 text-center font-mono-num text-[#3B4E62]"
                                >
                                  {alt.variance.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                                </td>
                                <td
                                  dir="ltr"
                                  className="py-3 px-3 text-center font-mono-num font-semibold text-[#122D4A]"
                                >
                                  {alt.stdDev.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                                </td>
                                <td
                                  dir="ltr"
                                  className={`py-3 px-3 text-center font-mono-num font-bold ${
                                    alt.riskLevel === 'high'
                                      ? 'text-[#C5221F]'
                                      : alt.riskLevel === 'medium'
                                      ? 'text-[#9E7823]'
                                      : 'text-[#137333]'
                                  }`}
                                >
                                  {alt.cvPercent.toFixed(1)}%
                                </td>
                                <td className="py-3 px-3 text-center font-semibold">
                                  <span
                                    className={
                                      alt.riskLevel === 'high'
                                        ? 'text-[#C5221F]'
                                        : alt.riskLevel === 'medium'
                                        ? 'text-[#9E7823]'
                                        : 'text-[#137333]'
                                    }
                                  >
                                    {isAr ? alt.riskLevelAr : alt.riskLevelEn}
                                  </span>
                                </td>
                                {riskAverseEnabled && (
                                  <>
                                    <td
                                      dir="ltr"
                                      className="py-3 px-3 text-center font-mono-num font-semibold text-[#0B5394]"
                                    >
                                      {alt.expectedUtility.toFixed(4)}
                                    </td>
                                    <td
                                      dir="ltr"
                                      className="py-3 px-3 text-center font-mono-num font-bold text-[#122D4A]"
                                    >
                                      {alt.certaintyEquivalent.toLocaleString('en-US', {
                                        maximumFractionDigits: 0,
                                      })}
                                    </td>
                                  </>
                                )}
                                <td className="py-3 px-4 text-xs leading-relaxed">
                                  {alt.highRiskCvOver30 ? (
                                    <span className="text-[#C5221F] font-semibold">
                                      {isAr
                                        ? 'تنبيه هندسي: هذا البديل يحمل تبايناً عالياً. يُوصى بمراجعة تحمل المخاطرة قبل الاعتماد عليه.'
                                        : 'Engineering Alert: High variance (CV > 30%). Review risk tolerance before committing.'}
                                    </span>
                                  ) : (
                                    <span className="text-[#137333]">
                                      {isAr ? 'استقرار تبايني مقبول (CV ≤ 30%)' : 'Acceptable dispersion (CV ≤ 30%)'}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Live D3 Graphical Decision Tree + Executive Decision Brief */}
                {analysis.evaluatedRoot && (
                  <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-9 bg-white border border-[#E3E0D8] p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-[#122D4A]">
                            {isAr
                              ? 'المخطط الرسومي لشجرة القرارات (D3)'
                              : 'Graphical Decision Tree Visualization (D3)'}
                          </h2>
                          <p className="text-xs text-[#5A6B7C] mt-0.5">
                            {isAr
                              ? 'المسار الأمثل مميز بالأخضر الداكن، والفروع المستبعدة بالرمادي المشطوب (//). انقر على أي عقدة لفحص تفاصيلها.'
                              : 'Optimal path highlighted in dark green; pruned branches in gray with slash hatches (//). Click any node to inspect.'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDiagramView('d3')}
                            className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                              diagramView === 'd3'
                                ? 'bg-[#122D4A] text-white border-[#122D4A]'
                                : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                            }`}
                          >
                            {isAr ? 'مخطط شجري (D3)' : 'D3 Tree Graph'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDiagramView('outline')}
                            className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                              diagramView === 'outline'
                                ? 'bg-[#122D4A] text-white border-[#122D4A]'
                                : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                            }`}
                          >
                            {isAr ? 'عرض هيكلي مفصل' : 'Rollback Outline'}
                          </button>
                        </div>
                      </div>

                      {diagramView === 'd3' ? (
                        <D3DecisionTreeDiagram
                          root={analysis.evaluatedRoot}
                          isAr={isAr}
                          isValid={analysis.valid && decisionChkReport.allPassed}
                          optimalRootChildOverrideId={activeOptimalRootChildId}
                        />
                      ) : (
                        <VisualTreeBranch
                          node={analysis.evaluatedRoot}
                          depth={0}
                          parentType={null}
                          isOptimalPath={analysis.valid && decisionChkReport.allPassed}
                          isAr={isAr}
                        />
                      )}
                    </div>

                    {/* Plain-Language Executive Summary Card */}
                    <aside className="lg:col-span-3 bg-white border border-[#E3E0D8] p-5 space-y-4">
                      <div className="pb-3 border-b border-[#EFECE4] flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-[#9E7823]">
                            {isAr ? 'ترجمة تنفيذية مبسطة' : 'Plain-Language Brief'}
                          </p>
                          <h3 className="text-base font-bold text-[#122D4A]">
                            {isAr ? 'الملخص التنفيذي للقرار' : 'Executive Summary'}
                          </h3>
                        </div>
                        <ShieldCheck className="w-5 h-5 text-[#137333] shrink-0" />
                      </div>

                      <div className="space-y-4 text-xs leading-relaxed text-[#3B4E62]">
                        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
                          <p className="font-semibold text-[#5A6B7C] mb-1">
                            {isAr ? '1. القرار الموصى به الآن' : '1. Recommended Choice Now'}
                          </p>
                          <p className="text-sm font-bold text-[#137333]">
                            {riskAverseEnabled
                              ? activeRecommendedLabel
                              : riskUtilitySummary.recommendation.recommendedAltLabel}
                          </p>
                          <p className="mt-1.5">
                            {isAr ? (
                              <>
                                يحقق البديل الأعلى عائداً متوقعاً قدره{' '}
                                <span dir="ltr" className="font-mono-num font-bold text-[#137333]">
                                  {analysis.emvStar.toLocaleString('en-US', {
                                    maximumFractionDigits: 0,
                                  })}
                                </span>
                                {riskAverseEnabled && (
                                  <>
                                    {' '}
                                    ومكافئاً مؤكداً{' '}
                                    <span dir="ltr" className="font-mono-num font-bold text-[#0B5394]">
                                      CE ={' '}
                                      {riskUtilitySummary.bestCertaintyEquivalent.toLocaleString('en-US', {
                                        maximumFractionDigits: 0,
                                      })}
                                    </span>
                                  </>
                                )}
                                .
                              </>
                            ) : (
                              <>
                                Top financial EMV* reaches{' '}
                                <span className="font-mono-num font-bold text-[#137333]">
                                  {analysis.emvStar.toLocaleString('en-US', {
                                    maximumFractionDigits: 0,
                                  })}
                                </span>
                                {riskAverseEnabled && (
                                  <>
                                    {' '}
                                    with Certainty Equivalent{' '}
                                    <span className="font-mono-num font-bold text-[#0B5394]">
                                      CE ={' '}
                                      {riskUtilitySummary.bestCertaintyEquivalent.toLocaleString('en-US', {
                                        maximumFractionDigits: 0,
                                      })}
                                    </span>
                                  </>
                                )}
                                .
                              </>
                            )}
                          </p>
                        </div>

                        <div className="bg-[#FFFDF6] border border-[#E6C770] p-3.5">
                          <p className="font-semibold text-[#7A5B11] mb-1">
                            {isAr ? '2. سقف ميزانية الدراسات (EVPI)' : '2. Max Research Budget (EVPI)'}
                          </p>
                          {analysis.evpi > 0 ? (
                            <p>
                              {isAr ? (
                                <>
                                  هذا هو الحد الأقصى الذي ينبغي أن تدفعه مقابل دراسة جدوى دقيقة تزيل عدم اليقين تماماً:{' '}
                                  <span dir="ltr" className="font-mono-num font-bold text-[#122D4A]">
                                    {analysis.evpi.toLocaleString('en-US', {
                                      maximumFractionDigits: 0,
                                    })}
                                  </span>
                                  .
                                </>
                              ) : (
                                <>
                                  Maximum budget for a perfect feasibility study removing all uncertainty:{' '}
                                  <span className="font-mono-num font-bold text-[#122D4A]">
                                    {analysis.evpi.toLocaleString('en-US', {
                                      maximumFractionDigits: 0,
                                    })}
                                  </span>
                                  .
                                </>
                              )}
                            </p>
                          ) : (
                            <p>
                              {isAr
                                ? 'قيمة المعلومات الإضافية تساوي صفراً: هذا القرار يبقى الأفضل في كل سيناريوهات السوق.'
                                : 'EVPI is zero: this option dominates across every market state.'}
                            </p>
                          )}
                        </div>

                        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
                          <p className="font-semibold text-[#5A6B7C] mb-1">
                            {isAr ? '3. متانة القرار أمام تقلب السوق' : '3. Sensitivity & Stability'}
                          </p>
                          {sensitivitySwitches.length === 0 ? (
                            <p className="text-[#137333] font-medium">
                              {isAr
                                ? 'قرار متين ومستقر عبر كامل نطاق المسح الاحتمالي المختار.'
                                : 'Robust strategy: no decision switch across the swept probability range.'}
                            </p>
                          ) : (
                            <p>
                              {isAr ? (
                                <>
                                  ينقلب القرار الأمثل عند نقطة التعادل{' '}
                                  <span dir="ltr" className="font-mono-num font-bold text-[#9E7823]">
                                    P = {(sensitivitySwitches[0].thresholdProb * 100).toFixed(1)}%
                                  </span>{' '}
                                  بين «{sensitivitySwitches[0].fromLabel}» و«{sensitivitySwitches[0].toLabel}».
                                </>
                              ) : (
                                <>
                                  Decision flips at indifference threshold{' '}
                                  <span className="font-mono-num font-bold text-[#9E7823]">
                                    P = {(sensitivitySwitches[0].thresholdProb * 100).toFixed(1)}%
                                  </span>{' '}
                                  between “{sensitivitySwitches[0].fromLabel}” and “
                                  {sensitivitySwitches[0].toLabel}”.
                                </>
                              )}
                            </p>
                          )}
                        </div>

                        <Link
                          to={localizedPath('/methodology')}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5394] hover:underline underline-offset-4"
                        >
                          <span>
                            {isAr ? 'اقرأ منهجية التدقيق والمعايير ←' : 'Read Audit Methodology →'}
                          </span>
                        </Link>
                      </div>
                    </aside>
                  </section>
                )}

              {/* Perfect Info Clairvoyance Breakdown */}
              <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                <div className="p-6 border-b border-[#E3E0D8]">
                  <h2 className="text-lg font-bold text-[#122D4A]">
                    {isAr
                      ? 'تفسير EVPI: القرار الأمثل تحت المعلومات التامة'
                      : 'Clairvoyance Breakdown (How EPPI Is Formed)'}
                  </h2>
                  <p className="text-xs text-[#5A6B7C] mt-1">
                    {isAr
                      ? 'الحد الأقصى الذي يستحق دفعه لأبحاث السوق هو EVPI. أي تكلفة دراسة تفوقه مرفوضة.'
                      : 'Maximum budget worth spending on market research = EVPI.'}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                        <th className="py-2.5 px-4 text-start font-semibold">
                          {isAr ? 'الحالة / السيناريو' : 'Scenario'}
                        </th>
                        <th className="py-2.5 px-4 text-center font-semibold">P</th>
                        <th className="py-2.5 px-4 text-start font-semibold">
                          {isAr ? 'أفضل قرار عند المعرفة المسبقة' : 'Best Choice Under Info'}
                        </th>
                        <th className="py-2.5 px-4 text-center font-semibold">
                          {isAr ? 'العائد المحقق' : 'Conditional Payoff'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      {analysis.scenarios.slice(0, 16).map((sc, idx) => (
                        <tr key={idx} className="hover:bg-[#FAF9F6]">
                          <td className="py-2.5 px-4 font-medium text-[#122D4A]">{sc.label}</td>
                          <td className="py-2.5 px-4 text-center font-mono-num">
                            {(sc.probability * 100).toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-4 text-[#3B4E62]">{sc.bestAlternativeLabel}</td>
                          <td
                            dir="ltr"
                            className="py-2.5 px-4 text-center font-mono-num font-bold text-[#137333]"
                          >
                            {sc.bestPayoff.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Unit 1 Regret / Opportunity Loss Matrix (EOL & Minimax Regret) */}
              {builderMode === 'matrix' && regretAnalysis.valid && (
                <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                  <div className="p-6 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#9E7823] mb-0.5">
                        {isAr
                          ? 'ندامة الفرصة الضائعة · معيار EOL و Minimax Regret'
                          : 'Opportunity Loss Matrix · Expected Opportunity Loss (EOL) & Minimax Regret'}
                      </p>
                      <h2 className="text-lg font-bold text-[#122D4A]">
                        {isAr
                          ? 'مصفوفة ندامة الفرصة الضائعة وإثبات تطابق Min(EOL) = EVPI'
                          : 'Opportunity Loss / Regret Matrix & Min(EOL) = EVPI Identity Proof'}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <div className="bg-[#E6F4EA] border border-[#9CD4AC] px-3 py-1.5 font-mono-num">
                        <span className="text-[#0F5C29] font-semibold">
                          {isAr ? 'أقل ندامة متوقعة (Min EOL):' : 'Min EOL:'}{' '}
                        </span>
                        <span dir="ltr" className="font-bold text-[#122D4A]">
                          {regretAnalysis.minEol.toLocaleString('en-US', {
                            maximumFractionDigits: 2,
                          })}{' '}
                          {currency}
                        </span>
                      </div>
                      <div className="bg-[#FFFDF6] border border-[#E6C770] px-3 py-1.5 font-mono-num">
                        <span className="text-[#7A5B11] font-semibold">
                          {isAr ? 'قيمة المعلومات التامة (EVPI):' : 'EVPI:'}{' '}
                        </span>
                        <span dir="ltr" className="font-bold text-[#122D4A]">
                          {regretAnalysis.evpi.toLocaleString('en-US', {
                            maximumFractionDigits: 2,
                          })}{' '}
                          {currency}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
                      <thead>
                        <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                          <th className="py-2.5 px-4 text-start font-semibold">
                            {isAr ? 'البديل الاستراتيجي' : 'Alternative'}
                          </th>
                          {regretAnalysis.stateLabels.map((stLbl, sIdx) => (
                            <th key={sIdx} className="py-2.5 px-3 text-center font-semibold">
                              <span className="block">{isAr ? `ندامة: ${stLbl}` : `Regret: ${stLbl}`}</span>
                              <span className="block text-[10px] font-mono-num text-[#5A6B7C] font-normal">
                                P = {(regretAnalysis.probabilities[sIdx] * 100).toFixed(1)}%
                              </span>
                            </th>
                          ))}
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'الندامة المتوقعة (EOL)' : 'Expected Opp. Loss (EOL)'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'أقصى ندامة (Minimax)' : 'Max Regret (Minimax)'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {regretAnalysis.rows.map((row) => (
                          <tr
                            key={row.altIndex}
                            className={row.isMinEol ? 'bg-[#E6F4EA]/45' : 'hover:bg-[#FAF9F6]'}
                          >
                            <td className="py-2.5 px-4 font-semibold text-[#122D4A]">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span>{row.altLabel}</span>
                                {row.isMinEol && (
                                  <span className="text-[10px] font-bold text-[#137333]">
                                    [{isAr ? 'أقل EOL' : 'Min EOL'}]
                                  </span>
                                )}
                                {row.isMinimaxRegret && (
                                  <span className="text-[10px] font-bold text-[#0B5394]">
                                    [Minimax]
                                  </span>
                                )}
                              </div>
                            </td>
                            {row.regrets.map((reg, sIdx) => (
                              <td
                                key={sIdx}
                                dir="ltr"
                                className={`py-2.5 px-3 text-center font-mono-num ${
                                  reg === 0
                                    ? 'font-bold text-[#137333]'
                                    : 'text-[#3B4E62]'
                                }`}
                              >
                                {reg.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                              </td>
                            ))}
                            <td
                              dir="ltr"
                              className={`py-2.5 px-3 text-center font-mono-num font-bold ${
                                row.isMinEol ? 'text-[#137333]' : 'text-[#122D4A]'
                              }`}
                            >
                              {row.eol.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </td>
                            <td
                              dir="ltr"
                              className={`py-2.5 px-3 text-center font-mono-num font-semibold ${
                                row.isMinimaxRegret ? 'text-[#0B5394] font-bold' : 'text-[#5A6B7C]'
                              }`}
                            >
                              {row.maxRegret.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Unit 1 Uncertainty Criteria (Maximax, Maximin, Laplace, Hurwicz α) */}
              {builderMode === 'matrix' && uncertaintyCriteria.valid && (
                <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                  <div className="p-6 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold text-[#9E7823] mb-0.5">
                        {isAr
                          ? 'تحليل القرار تحت عدم التأكد (دون الاعتماد على الاحتمالات)'
                          : 'Non-Probabilistic Decision Criteria Under Uncertainty'}
                      </p>
                      <h2 className="text-lg font-bold text-[#122D4A]">
                        {isAr
                          ? 'معايير Maximax و Maximin و Laplace و Hurwicz (α)'
                          : 'Maximax, Maximin, Laplace & Hurwicz (α) Criteria Matrix'}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-2.5">
                      <label className="text-xs font-semibold text-[#122D4A] flex items-center gap-2">
                        <span>
                          {isAr ? 'معامل التفاؤل (Hurwicz α):' : 'Hurwicz Optimism (α):'}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={hurwiczAlpha}
                          onChange={(e) => setHurwiczAlpha(Number(e.target.value))}
                          className="w-28 accent-[#122D4A]"
                        />
                        <span
                          dir="ltr"
                          className="font-mono-num font-bold text-[#0B5394] w-11 text-center"
                        >
                          {hurwiczAlpha.toFixed(2)}
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E3E0D8] border-b border-[#E3E0D8] text-xs">
                    <div className="bg-white p-3.5">
                      <p className="text-[11px] text-[#5A6B7C]">
                        {isAr ? 'Maximax (المتفائل)' : 'Maximax (Optimistic)'}
                      </p>
                      <p className="font-bold text-[#122D4A] mt-0.5 truncate">
                        {uncertaintyCriteria.maximax.altLabel}
                      </p>
                      <p dir="ltr" className="font-mono-num font-bold text-[#137333] mt-0.5">
                        {uncertaintyCriteria.maximax.value.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        {currency}
                      </p>
                    </div>
                    <div className="bg-white p-3.5">
                      <p className="text-[11px] text-[#5A6B7C]">
                        {isAr ? 'Maximin (المتحفظ)' : 'Maximin (Conservative)'}
                      </p>
                      <p className="font-bold text-[#122D4A] mt-0.5 truncate">
                        {uncertaintyCriteria.maximin.altLabel}
                      </p>
                      <p dir="ltr" className="font-mono-num font-bold text-[#0B5394] mt-0.5">
                        {uncertaintyCriteria.maximin.value.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        {currency}
                      </p>
                    </div>
                    <div className="bg-white p-3.5">
                      <p className="text-[11px] text-[#5A6B7C]">
                        {isAr ? 'Laplace (التساوي)' : 'Laplace (Equal Avg)'}
                      </p>
                      <p className="font-bold text-[#122D4A] mt-0.5 truncate">
                        {uncertaintyCriteria.laplace.altLabel}
                      </p>
                      <p dir="ltr" className="font-mono-num font-bold text-[#122D4A] mt-0.5">
                        {uncertaintyCriteria.laplace.value.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        {currency}
                      </p>
                    </div>
                    <div className="bg-[#FFFDF6] p-3.5">
                      <p className="text-[11px] text-[#7A5B11]">
                        {isAr
                          ? `Hurwicz (α=${hurwiczAlpha.toFixed(2)})`
                          : `Hurwicz (α=${hurwiczAlpha.toFixed(2)})`}
                      </p>
                      <p className="font-bold text-[#122D4A] mt-0.5 truncate">
                        {uncertaintyCriteria.hurwicz.altLabel}
                      </p>
                      <p dir="ltr" className="font-mono-num font-bold text-[#9E7823] mt-0.5">
                        {uncertaintyCriteria.hurwicz.value.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        {currency}
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm border-collapse min-w-[640px]">
                      <thead>
                        <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                          <th className="py-2.5 px-4 text-start font-semibold">
                            {isAr ? 'البديل الاستراتيجي' : 'Alternative'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            Maximax (Max)
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            Maximin (Min)
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            Laplace (Avg)
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            Hurwicz (α={hurwiczAlpha.toFixed(2)})
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {uncertaintyCriteria.rows.map((row) => (
                          <tr key={row.altIndex} className="hover:bg-[#FAF9F6]">
                            <td className="py-2.5 px-4 font-semibold text-[#122D4A]">
                              {row.altLabel}
                            </td>
                            <td
                              dir="ltr"
                              className={`py-2.5 px-3 text-center font-mono-num ${
                                row.isMaximax
                                  ? 'font-bold text-[#137333] bg-[#E6F4EA]/50'
                                  : 'text-[#3B4E62]'
                              }`}
                            >
                              {row.maxPayoff.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </td>
                            <td
                              dir="ltr"
                              className={`py-2.5 px-3 text-center font-mono-num ${
                                row.isMaximin
                                  ? 'font-bold text-[#0B5394] bg-[#EEF4FB]'
                                  : 'text-[#3B4E62]'
                              }`}
                            >
                              {row.minPayoff.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </td>
                            <td
                              dir="ltr"
                              className={`py-2.5 px-3 text-center font-mono-num ${
                                row.isLaplace
                                  ? 'font-bold text-[#122D4A] bg-[#F4F2EC]'
                                  : 'text-[#3B4E62]'
                              }`}
                            >
                              {row.laplaceAvg.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </td>
                            <td
                              dir="ltr"
                              className={`py-2.5 px-3 text-center font-mono-num ${
                                row.isHurwicz
                                  ? 'font-bold text-[#9E7823] bg-[#FFFDF6]'
                                  : 'text-[#3B4E62]'
                              }`}
                            >
                              {row.hurwiczValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Dynamic Live Probability Perturbation Table (±5% / ±10% / ±15% / ±20%) */}
              {dynamicPerturbationRows.length > 0 && (
                <section className="bg-white border border-[#E3E0D8] p-6 space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE4]">
                    <div>
                      <h2 className="text-lg font-bold text-[#122D4A]">
                        {isAr
                          ? 'جدول الحساسية التفاعلي: تبديل احتمالات عقد الفرص (±Δ%) لحظياً'
                          : 'Dynamic Sensitivity Table: Toggle Chance Node Probabilities (±Δ%) in Real Time'}
                      </h2>
                      <p className="text-xs text-[#5A6B7C] mt-1">
                        {isAr
                          ? 'بدّل احتمال أي عقدة فرصة بمقدار ±10% (أو اختر خطوة التغيير) لمراقبة تحوّل القرار الأمثل وإجمالي القيمة المتوقعة EMV* مباشرة.'
                          : 'Toggle probability shifts (e.g., ±10%) on key chance nodes to observe how the optimal decision and overall expected monetary value (EMV*) shift in real time.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#5A6B7C]">
                        {isAr ? 'مقدار التبديل:' : 'Toggle Step:'}
                      </span>
                      {[0.05, 0.1, 0.15, 0.2].map((stepVal) => {
                        const pct = Math.round(stepVal * 100);
                        const active = Math.abs(perturbStep - stepVal) < 1e-4;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setPerturbStep(stepVal)}
                            className={`px-2.5 py-1 text-xs font-mono-num font-semibold border transition-colors ${
                              active
                                ? 'bg-[#122D4A] text-white border-[#122D4A]'
                                : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                            }`}
                          >
                            ±{pct}%
                          </button>
                        );
                      })}

                      {hasActivePerturbations && (
                        <>
                          <button
                            type="button"
                            onClick={resetAllPerturbations}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#5A6B7C] hover:text-[#122D4A]"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={applyPerturbationsToModel}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-[#137333] text-white border border-[#137333] hover:bg-[#0F5C29]"
                          >
                            <Check className="w-3 h-3" />
                            <span>{isAr ? 'اعتماد القيم' : 'Apply to Model'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Live Real-Time Shift Comparison Bar */}
                  {(() => {
                    const deltaEmv = simulatedAnalysis.emvStar - analysis.emvStar;
                    const decisionFlipped =
                      hasActivePerturbations &&
                      simulatedAnalysis.bestRootDecisionLabel !== analysis.bestRootDecisionLabel;

                    return (
                      <div
                        className={`grid grid-cols-1 md:grid-cols-4 gap-3 p-4 border ${
                          decisionFlipped
                            ? 'bg-[#FFF8E1] border-[#E6C770]'
                            : hasActivePerturbations
                            ? 'bg-[#F4F7FA] border-[#D3E0EE]'
                            : 'bg-[#FAF9F6] border-[#E3E0D8]'
                        }`}
                      >
                        <div>
                          <span className="block text-[11px] text-[#5A6B7C]">
                            {isAr ? 'القرار الأساسي (EMV*)' : 'Baseline Decision & EMV*'}
                          </span>
                          <span className="block text-xs font-bold text-[#122D4A] mt-0.5">
                            {analysis.bestRootDecisionLabel}
                          </span>
                          <span dir="ltr" className="font-mono-num text-sm font-bold text-[#3B4E62]">
                            {analysis.emvStar.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div>
                          <span className="block text-[11px] text-[#5A6B7C]">
                            {isAr ? 'القرار المُحاكى لحظياً' : 'Live Simulated Decision'}
                          </span>
                          <span
                            className={`block text-xs font-bold mt-0.5 ${
                              decisionFlipped ? 'text-[#9E7823]' : 'text-[#122D4A]'
                            }`}
                          >
                            {simulatedAnalysis.bestRootDecisionLabel}
                          </span>
                          <span className="text-[11px] font-medium text-[#5A6B7C]">
                            {!hasActivePerturbations
                              ? isAr
                                ? 'اضغط ±10% أدناه للمحاكاة'
                                : 'Toggle ±Δ% below to test shifts'
                              : decisionFlipped
                              ? isAr
                                ? 'تحوّل القرار الأمثل'
                                : 'Optimal decision shifted'
                              : isAr
                              ? 'القرار الأمثل مستقر'
                              : 'Optimal decision unchanged'}
                          </span>
                        </div>

                        <div>
                          <span className="block text-[11px] text-[#5A6B7C]">
                            {isAr ? 'القيمة المتوقعة المُحاكاة (EMV*)' : 'Simulated Overall EMV*'}
                          </span>
                          <span dir="ltr" className="block font-mono-num text-base font-bold text-[#122D4A] mt-0.5">
                            {simulatedAnalysis.emvStar.toLocaleString('en-US', {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          <span
                            dir="ltr"
                            className={`font-mono-num text-[11px] font-semibold ${
                              Math.abs(deltaEmv) < 1e-6
                                ? 'text-[#5A6B7C]'
                                : deltaEmv > 0
                                ? 'text-[#137333]'
                                : 'text-[#C5221F]'
                            }`}
                          >
                            {deltaEmv >= 0 ? '+' : ''}
                            {deltaEmv.toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
                            {isAr ? 'عن الأساس' : 'vs base'}
                          </span>
                        </div>

                        <div>
                          <span className="block text-[11px] text-[#5A6B7C]">
                            {isAr ? 'قيمة المعلومات التامة المُحاكاة (EVPI)' : 'Simulated EVPI'}
                          </span>
                          <span dir="ltr" className="block font-mono-num text-base font-bold text-[#122D4A] mt-0.5">
                            {simulatedAnalysis.evpi.toLocaleString('en-US', {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          <span className="text-[11px] font-mono-num text-[#5A6B7C]">
                            EPPI:{' '}
                            {simulatedAnalysis.eppi.toLocaleString('en-US', {
                              maximumFractionDigits: 0,
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Interactive Key Chance Nodes Table */}
                  {(() => {
                    const stepPct = Math.round(perturbStep * 100);
                    return (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs sm:text-sm border-collapse min-w-[780px]">
                          <thead>
                            <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                              <th className="py-2.5 px-3 text-start font-semibold">
                                {isAr ? 'عقدة الفرصة / الحدث' : 'Key Chance Node / Outcome'}
                              </th>
                              <th className="py-2.5 px-3 text-center font-semibold">
                                {isAr ? 'الأساس' : 'Base P'}
                              </th>
                              <th className="py-2.5 px-3 text-center font-semibold">
                                {isAr ? `تبديل الاحتمال (±${stepPct}%)` : `Live Toggle (±${stepPct}%)`}
                              </th>
                              <th className="py-2.5 px-3 text-start font-semibold">
                                {isAr ? `عند −${stepPct}%` : `At −${stepPct}%`}
                              </th>
                              <th className="py-2.5 px-3 text-start font-semibold">
                                {isAr ? `عند +${stepPct}%` : `At +${stepPct}%`}
                              </th>
                              <th className="py-2.5 px-3 text-center font-semibold">
                                {isAr ? 'أثر EMV*' : 'Max |ΔEMV*|'}
                              </th>
                              <th className="py-2.5 px-3 text-center font-semibold">
                                {isAr ? 'نطاق 0–100%' : 'Sweep'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                            {dynamicPerturbationRows.map((row, idx) => {
                              const minusSwitched =
                                row.minusDecision !== analysis.bestRootDecisionLabel;
                              const plusSwitched =
                                row.plusDecision !== analysis.bestRootDecisionLabel;
                              const isPerturbed = Math.abs(row.delta) > 1e-6;
                              const canMinus = row.simProb > 1e-4;
                              const canPlus = row.simProb < 1 - 1e-4;

                              return (
                                <tr
                                  key={row.key}
                                  className={
                                    isPerturbed
                                      ? 'bg-[#FFFDF6]'
                                      : row.switchesDecision
                                      ? 'hover:bg-[#FAF9F6]'
                                      : 'hover:bg-[#FAF9F6]'
                                  }
                                >
                                  <td className="py-2.5 px-3">
                                    <div className="font-semibold text-[#122D4A]">
                                      {row.nodeLabel}
                                    </div>
                                    {row.branches && (
                                      <select
                                        value={row.activeBranchIdx}
                                        onChange={(e) => {
                                          const nextBr = Number(e.target.value);
                                          setTreePerturbBranches((prev) => ({
                                            ...prev,
                                            [row.nodeId]: nextBr,
                                          }));
                                          setTreeChanceDeltas((prev) => {
                                            if (!prev[row.nodeId]) return prev;
                                            const copy = { ...prev };
                                            delete copy[row.nodeId];
                                            return copy;
                                          });
                                        }}
                                        className="mt-1 py-0.5 px-2 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#3B4E62]"
                                      >
                                        {row.branches.map((br) => (
                                          <option key={br.id} value={br.index}>
                                            {br.label} ({(br.probability * 100).toFixed(1)}%)
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                  </td>

                                  <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                                    {(row.baseProb * 100).toFixed(1)}%
                                  </td>

                                  <td className="py-2.5 px-3">
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={!canMinus}
                                        onClick={() =>
                                          builderMode === 'matrix'
                                            ? toggleMatrixStateDelta(idx, -perturbStep, row.baseProb)
                                            : toggleTreeChanceDelta(
                                                row.nodeId,
                                                row.activeBranchIdx,
                                                -perturbStep,
                                                row.baseProb
                                              )
                                        }
                                        className="px-2 py-1 text-[11px] font-mono-num font-bold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-35"
                                        title={
                                          isAr
                                            ? `تقليل الاحتمال بمقدار ${stepPct}%`
                                            : `Decrease probability by ${stepPct}%`
                                        }
                                      >
                                        −{stepPct}%
                                      </button>

                                      <div className="min-w-[68px] text-center">
                                        <span
                                          className={`block font-mono-num font-bold ${
                                            isPerturbed ? 'text-[#0B5394]' : 'text-[#122D4A]'
                                          }`}
                                        >
                                          {(row.simProb * 100).toFixed(1)}%
                                        </span>
                                        {isPerturbed && (
                                          <span
                                            dir="ltr"
                                            className="block font-mono-num text-[10px] font-semibold text-[#9E7823]"
                                          >
                                            ({row.simProb - row.baseProb >= 0 ? '+' : ''}
                                            {((row.simProb - row.baseProb) * 100).toFixed(1)}%)
                                          </span>
                                        )}
                                      </div>

                                      <button
                                        type="button"
                                        disabled={!canPlus}
                                        onClick={() =>
                                          builderMode === 'matrix'
                                            ? toggleMatrixStateDelta(idx, perturbStep, row.baseProb)
                                            : toggleTreeChanceDelta(
                                                row.nodeId,
                                                row.activeBranchIdx,
                                                perturbStep,
                                                row.baseProb
                                              )
                                        }
                                        className="px-2 py-1 text-[11px] font-mono-num font-bold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-35"
                                        title={
                                          isAr
                                            ? `زيادة الاحتمال بمقدار ${stepPct}%`
                                            : `Increase probability by ${stepPct}%`
                                        }
                                      >
                                        +{stepPct}%
                                      </button>

                                      {isPerturbed && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (builderMode === 'matrix') {
                                              setMatrixStateDeltas((prev) => {
                                                const copy = { ...prev };
                                                delete copy[idx];
                                                return copy;
                                              });
                                            } else {
                                              setTreeChanceDeltas((prev) => {
                                                const copy = { ...prev };
                                                delete copy[row.nodeId];
                                                return copy;
                                              });
                                            }
                                          }}
                                          className="p-1 text-[#5A6B7C] hover:text-[#122D4A] border border-transparent hover:border-[#E3E0D8]"
                                          aria-label={isAr ? 'إعادة ضبط الصف' : 'Reset row'}
                                        >
                                          <RotateCcw className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                  </td>

                                  <td className="py-2.5 px-3">
                                    <span
                                      className={`block text-xs font-semibold ${
                                        minusSwitched ? 'text-[#9E7823]' : 'text-[#3B4E62]'
                                      }`}
                                    >
                                      {minusSwitched ? '→ ' : ''}
                                      {row.minusDecision}
                                    </span>
                                    <span dir="ltr" className="font-mono-num text-xs text-[#122D4A]">
                                      {row.minusEmv.toLocaleString('en-US', {
                                        maximumFractionDigits: 0,
                                      })}
                                    </span>
                                  </td>

                                  <td className="py-2.5 px-3">
                                    <span
                                      className={`block text-xs font-semibold ${
                                        plusSwitched ? 'text-[#9E7823]' : 'text-[#3B4E62]'
                                      }`}
                                    >
                                      {plusSwitched ? '→ ' : ''}
                                      {row.plusDecision}
                                    </span>
                                    <span dir="ltr" className="font-mono-num text-xs text-[#122D4A]">
                                      {row.plusEmv.toLocaleString('en-US', {
                                        maximumFractionDigits: 0,
                                      })}
                                    </span>
                                  </td>

                                  <td className="py-2.5 px-3 text-center">
                                    <span
                                      dir="ltr"
                                      className="block font-mono-num font-bold text-[#122D4A]"
                                    >
                                      {row.maxAbsShift.toLocaleString('en-US', {
                                        maximumFractionDigits: 0,
                                      })}
                                    </span>
                                    <span
                                      className={`block text-[10px] font-semibold ${
                                        row.switchesDecision ? 'text-[#9E7823]' : 'text-[#5A6B7C]'
                                      }`}
                                    >
                                      {row.switchesDecision
                                        ? isAr
                                          ? 'يُغيّر القرار'
                                          : 'Decision Shifts'
                                        : isAr
                                        ? 'قرار مستقر'
                                        : 'Stable'}
                                    </span>
                                  </td>

                                  <td className="py-2.5 px-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (builderMode === 'matrix') {
                                          setSelectedMatrixStateIdx(idx);
                                        } else {
                                          setSelectedTreeChanceId(row.nodeId);
                                          setSelectedTreeBranchIdx(row.activeBranchIdx);
                                        }
                                      }}
                                      className="px-2.5 py-1 text-[11px] font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap"
                                    >
                                      {isAr ? 'تحليل 0–100%' : '0–100% Sweep'}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </section>
              )}

              {/* Probability Distribution Sensitivity Analysis Matrix */}
              <DecisionSensitivityMatrix
                builderMode={builderMode}
                matrix={matrix}
                customTree={customTree}
                analysis={analysis}
                isAr={isAr}
                onApplyMatrixDistribution={handleApplyMatrixDistribution}
                onApplyTreeDistribution={handleApplyTreeDistribution}
                onSwitchToMultiDimPreset={(preset) => loadPreset(preset)}
              />

              {/* Probability Sensitivity Analysis Table & Chart (Both Matrix and Tree Modes) */}
              {tableSensitivity.points.length > 0 && (
                <section className="bg-white border border-[#E3E0D8] p-6 space-y-6">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
                    <div>
                      <h2 className="text-lg font-bold text-[#122D4A]">
                        {isAr
                          ? 'تحليل الحساسية: أثر تغيّر احتمال عقدة الفرصة على القرار الأمثل'
                          : 'Probability Sensitivity Analysis: How Chance Probabilities Shift the Optimal Decision'}
                      </h2>
                      <p className="text-xs text-[#5A6B7C] mt-1">
                        {isAr
                          ? 'فحص تغيّر القيمة النقدية المتوقعة (EMV) والقرار الأمثل وقيمة EVPI عند تدرّج الاحتمال المختار من 0% إلى 100%.'
                          : 'Sweeps the selected chance outcome probability from 0% to 100% (scaling sibling probabilities proportionally) to track EMV, decision switches, and EVPI.'}
                      </p>
                    </div>

                    {/* Chance Node / State Selector */}
                    <div className="flex flex-wrap items-end gap-3">
                      {builderMode === 'matrix' ? (
                        <label className="text-xs">
                          <span className="block font-semibold text-[#122D4A] mb-1">
                            {isAr ? 'حالة الطبيعة المختارة (عقدة الفرصة):' : 'Target Chance State:'}
                          </span>
                          <select
                            value={safeMatrixStateIdx}
                            onChange={(e) => setSelectedMatrixStateIdx(Number(e.target.value))}
                            className="py-1.5 px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none"
                          >
                            {matrix.states.map((st, idx) => (
                              <option key={idx} value={idx}>
                                {st.name} ({(st.probability * 100).toFixed(1)}%)
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : (
                        activeTreeChanceNode && (
                          <>
                            <label className="text-xs">
                              <span className="block font-semibold text-[#122D4A] mb-1">
                                {isAr ? 'عقدة الفرصة (○):' : 'Chance Node (○):'}
                              </span>
                              <select
                                value={activeTreeChanceNode.id}
                                onChange={(e) => {
                                  setSelectedTreeChanceId(e.target.value);
                                  setSelectedTreeBranchIdx(0);
                                }}
                                className="py-1.5 px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none max-w-[240px]"
                              >
                                {treeChanceNodes.map((cn) => (
                                  <option key={cn.id} value={cn.id}>
                                    {cn.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="text-xs">
                              <span className="block font-semibold text-[#122D4A] mb-1">
                                {isAr ? 'الفرع المُتغيّر (0% → 100%):' : 'Outcome Branch (0% → 100%):'}
                              </span>
                              <select
                                value={safeTreeBranchIdx}
                                onChange={(e) => setSelectedTreeBranchIdx(Number(e.target.value))}
                                className="py-1.5 px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none max-w-[220px]"
                              >
                                {activeTreeChanceNode.branches.map((br) => (
                                  <option key={br.id} value={br.index}>
                                    {br.label} ({(br.probability * 100).toFixed(1)}%)
                                  </option>
                                ))}
                              </select>
                            </label>
                          </>
                        )
                      )}
                    </div>
                  </div>

                  {/* Switching Threshold Takeaway */}
                  <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3 text-xs text-[#122D4A]">
                    {sensitivitySwitches.length === 0 ? (
                      <p>
                        <span className="font-bold">
                          {isAr ? 'قرار مستقر بالكامل: ' : 'Robust Optimal Decision: '}
                        </span>
                        {isAr
                          ? `يبقى القرار "${tableSensitivity.points[0]?.bestAltLabel}" هو الخيار الأمثل على طول نطاق الاحتمال من 0% إلى 100%.`
                          : `"${tableSensitivity.points[0]?.bestAltLabel}" remains the optimal strategy across the entire 0%–100% probability range.`}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        <p className="font-bold">
                          {isAr
                            ? `نقاط تحوّل القرار الأمثل لمتغير "${tableSensitivity.targetLabel}":`
                            : `Decision Switching Thresholds for "${tableSensitivity.targetLabel}":`}
                        </p>
                        <ul className="space-y-0.5 text-[#3B4E62]">
                          {sensitivitySwitches.map((sw, idx) => (
                            <li key={idx} className="font-mono-num">
                              {isAr
                                ? `عند احتمال P ≈ ${(sw.thresholdProb * 100).toFixed(1)}% يتحول القرار من "${sw.fromLabel}" إلى "${sw.toLabel}".`
                                : `At P ≈ ${(sw.thresholdProb * 100).toFixed(1)}%, optimal decision shifts from "${sw.fromLabel}" → "${sw.toLabel}".`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Sensitivity Table (0% to 100% in 10% increments) */}
                  {(() => {
                    const showAltCols =
                      tableSensitivity.rootAltLabels.length >= 2 &&
                      tableSensitivity.rootAltLabels.length <= 4 &&
                      tableSensitivity.points.every(
                        (pt) => pt.altEmvs && pt.altEmvs.length === tableSensitivity.rootAltLabels.length
                      );

                    const closestIdx = tableSensitivity.points.reduce(
                      (bestIdx, pt, idx, arr) =>
                        Math.abs(pt.p0 - tableSensitivity.baselineProb) <
                        Math.abs(arr[bestIdx].p0 - tableSensitivity.baselineProb)
                          ? idx
                          : bestIdx,
                      0
                    );

                    return (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs sm:text-sm border-collapse min-w-[640px]">
                          <thead>
                            <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                              <th className="py-2.5 px-3 text-center font-semibold">
                                {isAr
                                  ? `احتمال (${tableSensitivity.targetLabel})`
                                  : `P(${tableSensitivity.targetLabel})`}
                              </th>
                              {showAltCols &&
                                tableSensitivity.rootAltLabels.map((altLabel, aIdx) => (
                                  <th
                                    key={aIdx}
                                    className="py-2.5 px-3 text-center font-semibold text-[#3B4E62]"
                                  >
                                    {isAr ? `EMV: ${altLabel}` : `EMV: ${altLabel}`}
                                  </th>
                                ))}
                              <th className="py-2.5 px-3 text-start font-semibold">
                                {isAr ? 'القرار الأمثل' : 'Optimal Decision'}
                              </th>
                              <th className="py-2.5 px-3 text-center font-semibold">EMV*</th>
                              <th className="py-2.5 px-3 text-center font-semibold">EVPI</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                            {tableSensitivity.points.map((pt, idx) => {
                              const isBaselineRow = idx === closestIdx;
                              const prevPt = idx > 0 ? tableSensitivity.points[idx - 1] : null;
                              const didSwitch =
                                prevPt !== null &&
                                (prevPt.bestAltIndex !== pt.bestAltIndex ||
                                  prevPt.bestAltLabel !== pt.bestAltLabel);

                              return (
                                <tr
                                  key={idx}
                                  className={
                                    isBaselineRow
                                      ? 'bg-[#FFF8E1]'
                                      : didSwitch
                                      ? 'bg-[#FAF9F6]'
                                      : 'hover:bg-[#FAF9F6]'
                                  }
                                >
                                  <td className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A] whitespace-nowrap">
                                    {Math.round(pt.p0 * 100)}%
                                    {isBaselineRow && (
                                      <span className="ms-1.5 text-[10px] font-normal text-[#9E7823]">
                                        {isAr ? '(الحالي)' : '(Current)'}
                                      </span>
                                    )}
                                  </td>
                                  {showAltCols &&
                                    pt.altEmvs!.map((val, aIdx) => {
                                      const isWinner = aIdx === pt.bestAltIndex;
                                      return (
                                        <td
                                          key={aIdx}
                                          dir="ltr"
                                          className={`py-2 px-3 text-center font-mono-num ${
                                            isWinner
                                              ? 'font-bold text-[#122D4A]'
                                              : val < 0
                                              ? 'text-[#C5221F]/80'
                                              : 'text-[#5A6B7C]'
                                          }`}
                                        >
                                          {val.toLocaleString('en-US', {
                                            maximumFractionDigits: 0,
                                          })}
                                        </td>
                                      );
                                    })}
                                  <td className="py-2 px-3 text-start">
                                    <span
                                      className={`font-semibold ${
                                        didSwitch ? 'text-[#9E7823]' : 'text-[#122D4A]'
                                      }`}
                                    >
                                      {didSwitch && (
                                        <span aria-hidden="true" className="me-1 font-mono-num">
                                          →
                                        </span>
                                      )}
                                      {pt.bestAltLabel}
                                    </span>
                                  </td>
                                  <td
                                    dir="ltr"
                                    className="py-2 px-3 text-center font-mono-num font-bold text-[#137333]"
                                  >
                                    {pt.emvStar.toLocaleString('en-US', {
                                      maximumFractionDigits: 0,
                                    })}
                                  </td>
                                  <td
                                    dir="ltr"
                                    className="py-2 px-3 text-center font-mono-num font-semibold text-[#122D4A]"
                                  >
                                    {pt.evpi.toLocaleString('en-US', {
                                      maximumFractionDigits: 0,
                                    })}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}

                  {/* EVPI Curve Bars (0% -> 100% at 5% steps) */}
                  {chartSensitivityPoints.length > 0 && (
                    <div className="pt-4 border-t border-[#EFECE4]">
                      <p className="text-xs font-semibold text-[#122D4A] mb-1">
                        {isAr
                          ? `منحنى قيمة المعلومات التامة (EVPI) عبر تغيّر احتمال "${tableSensitivity.targetLabel}"`
                          : `EVPI Profile Across P(${tableSensitivity.targetLabel}) (0% → 100%)`}
                      </p>
                      <p className="text-[11px] text-[#5A6B7C] mb-3">
                        {isAr
                          ? 'العمود الذهبي يمثل الاحتمال الحالي؛ تبلغ EVPI ذروتها عند نقطة تحوّل القرار.'
                          : 'Gold bar marks the current probability; EVPI peaks right where alternatives tie.'}
                      </p>

                      <div className="overflow-x-auto">
                        <div className="grid grid-cols-[repeat(21,minmax(14px,1fr))] gap-1.5 items-end h-40 pt-3 min-w-[460px]">
                          {chartSensitivityPoints.map((pt, idx) => {
                            const evpiHeight = (pt.evpi / maxSensEppi) * 100;
                            const isCurrent =
                              Math.abs(pt.p0 - tableSensitivity.baselineProb) <= 0.025;
                            return (
                              <div
                                key={idx}
                                className="flex flex-col items-center h-full justify-end"
                                title={`P=${(pt.p0 * 100).toFixed(0)}% | ${pt.bestAltLabel} | EMV*=${pt.emvStar.toLocaleString('en-US')} | EVPI=${pt.evpi.toLocaleString('en-US')}`}
                              >
                                <div
                                  className={`w-full transition-all ${
                                    isCurrent ? 'bg-[#C89B3C]' : 'bg-[#122D4A]'
                                  }`}
                                  style={{ height: `${Math.max(pt.evpi > 0 ? 5 : 1, evpiHeight)}%` }}
                                />
                                <span className="text-[9px] font-mono-num text-[#5A6B7C] mt-1.5">
                                  {idx % 4 === 0 ? `${Math.round(pt.p0 * 100)}%` : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  {/* Interactive Break-Even Probability Calculator & EMV(p) Intersection Chart */}
                  {tableSensitivity.rootAltLabels.length >= 2 && (
                    <DecisionBreakEvenChart
                      builderMode={builderMode}
                      matrix={matrix}
                      targetStateIdx={safeMatrixStateIdx}
                      points={chartSensitivityPoints}
                      altLabels={tableSensitivity.rootAltLabels}
                      baselineProb={tableSensitivity.baselineProb}
                      targetLabel={tableSensitivity.targetLabel}
                      defaultTopTwo={topTwoAltIndices}
                      isAr={isAr}
                    />
                  )}
                </section>
              )}

              {/* Axis 4 V2.0: Bayesian Imperfect Information (EVII) */}
              {builderMode === 'matrix' && (
                <DecisionEviiBayesPanel
                  matrix={matrix}
                  isMatrixValid={analysis.valid && decisionChkMiddleware.criticalPassed}
                  isAr={isAr}
                />
              )}

              {/* Axis 4 V2.0: Integrated 10,000-Trial Normal Monte Carlo Simulator */}
              <DecisionMonteCarloPanel
                alternatives={riskUtilitySummary.alternatives}
                isAr={isAr}
              />

              {/* Stochastic Uncertainty Batch Sensitivity Runner */}
              <DecisionMonteCarloBatchPanel
                builderMode={builderMode}
                matrix={matrix}
                customTree={customTree}
                studyCost={studyCost}
                currency={currency}
                isTreeValid={analysis.valid && decisionChkMiddleware.criticalPassed}
                isAr={isAr}
                chkMiddleware={decisionChkMiddleware}
                onBatchResultChange={setMcBatchResult}
              />
            </>
          )}
          </div>
        </div>
      )}

      {/* TAB 1B: Structured Matrix & Charts Studio */}
      {activeTab === 'studio' && (
        <div className="pt-8">
          <DecisionTree />
        </div>
      )}

      {/* TAB 2: Mathematical Formulas & Excel Logic */}
      {activeTab === 'formulas' && (
        <div className="space-y-6 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'الصياغة الرياضية البايزية ومعادلات المخاطرة والمنفعة (LaTeX)'
                : 'Decision, Statistical Risk, Utility & Bayesian Formulations (LaTeX)'}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <LatexEquationBox
                title={isAr ? '1. القيمة النقدية المتوقعة (EMV*)' : '1. Expected Monetary Value (EMV*)'}
                latex={String.raw`\text{EMV}(A_i) = \sum_{j=1}^{m} P(S_j)\cdot V_{ij} \quad \Big| \quad \text{EMV}^* = \max_{i}\,\text{EMV}(A_i)`}
                isAr={isAr}
              />
              <LatexEquationBox
                title={isAr ? '2. قيمة المعلومات التامة (EPPI & EVPI)' : '2. Perfect Information Valuation (EPPI & EVPI)'}
                latex={String.raw`\text{EPPI} = \sum_{j=1}^{m} P(S_j)\,\max_{i}\!\big(V_{ij}\big) \quad \Big| \quad \text{EVPI} = \text{EPPI} - \text{EMV}^*`}
                isAr={isAr}
              />
              <LatexEquationBox
                title={
                  isAr
                    ? '3. التباين والانحراف المعياري ومعامل الاختلاف (σ², σ, CV%)'
                    : '3. Statistical Risk Metrics (Variance, StdDev, CV%)'
                }
                latex={String.raw`\sigma^2 = \sum_{i=1}^{n} P_i (X_i - \text{EMV})^2 \quad \Big| \quad \sigma = \sqrt{\sigma^2} \quad \Big| \quad \text{CV} = \frac{\sigma}{|\text{EMV}|} \times 100\%`}
                isAr={isAr}
              />
              <LatexEquationBox
                title={
                  isAr
                    ? '4. نقطة التعادل الاحتمالية بين بديلين (p*)'
                    : '4. Break-Even Indifference Probability (p*)'
                }
                latex={String.raw`p(X_1) + (1-p)(Y_1) = p(X_2) + (1-p)(Y_2) \implies p^* = \frac{Y_2 - Y_1}{(X_1 - Y_1) - (X_2 - Y_2)}`}
                isAr={isAr}
              />
              <LatexEquationBox
                title={
                  isAr
                    ? '5. نظرية المنفعة المتوقعة والمكافئ المؤكد (EUT)'
                    : '5. Exponential Expected Utility & Certainty Equivalent (EUT)'
                }
                latex={String.raw`U(X) = 1 - e^{-X/R}, \quad E(U) = \sum_{i=1}^{n} P_i U(X_i) \quad \Big| \quad \text{CE} = -R \ln\!\Big(\sum_{i=1}^{n} P_i e^{-X_i/R}\Big)`}
                isAr={isAr}
              />
              <LatexEquationBox
                title={
                  isAr
                    ? '6. المعلومات غير المثالية ونظرية بايز (EVII)'
                    : '6. Bayesian Posterior Updating & Imperfect Info (EVII)'
                }
                latex={String.raw`P(S_j \mid I_k) = \frac{P(I_k \mid S_j)\,P(S_j)}{\sum_{r} P(I_k \mid S_r)\,P(S_r)} \quad \Big| \quad \text{EVII} = \text{EMV}_{\text{with info}} - \text{EMV}^*`}
                isAr={isAr}
              />
            </div>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'معادلات Excel الديناميكية المحمية وقاعدة CHK-01'
                : 'Audited Native Excel Formulas & CHK-01 Gate'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-semibold text-[#122D4A] mb-1">
                  {isAr ? '1) القيمة النقدية المتوقعة لكل بديل (EMV):' : '1) Expected Monetary Value per Alternative (EMV):'}
                </p>
                <code
                  dir="ltr"
                  className="block font-mono-num bg-[#F4F2EC] border border-[#E3E0D8] p-3 overflow-x-auto"
                >
                  =SUMPRODUCT(C6:D6, $C$5:$D$5) - B6
                </code>
              </div>
              <div>
                <p className="font-semibold text-[#122D4A] mb-1">
                  {isAr ? '2) التباين (σ²) والانحراف المعياري (σ) ومعامل الاختلاف (CV%):' : '2) Variance (σ²), StdDev (σ), and CV (%):'}
                </p>
                <code
                  dir="ltr"
                  className="block font-mono-num bg-[#F4F2EC] border border-[#E3E0D8] p-3 overflow-x-auto"
                >
                  σ² = MAX(0, SUMPRODUCT(C6:D6, C6:D6, $C$5:$D$5) - (E6+B6)^2) &nbsp;|&nbsp; σ = SQRT(F6) &nbsp;|&nbsp; CV = IF(ABS(E6)&lt;0.000001, 0, G6/ABS(E6))
                </code>
              </div>
              <div>
                <p className="font-semibold text-[#122D4A] mb-1">
                  {isAr ? '3) العائد المتوقع مع المعلومات التامة (EPPI) وقيمة EVPI:' : '3) Expected Payoff with Perfect Info (EPPI) & EVPI:'}
                </p>
                <code
                  dir="ltr"
                  className="block font-mono-num bg-[#F4F2EC] border border-[#E3E0D8] p-3 overflow-x-auto"
                >
                  EMV* = MAX(E6:E8) &nbsp;|&nbsp; EPPI = SUMPRODUCT(C9:D9, $C$5:$D$5) &nbsp;|&nbsp; EVPI = EPPI - EMV*
                </code>
              </div>
              <div>
                <p className="font-semibold text-[#122D4A] mb-1">
                  {isAr ? '4) خلية التحقق الآلي أسفل عمود الاحتمالات (CHK-01):' : '4) Probability Sum Gate Row (CHK-01):'}
                </p>
                <code
                  dir="ltr"
                  className="block font-mono-num bg-[#F4F2EC] border border-[#E3E0D8] p-3 overflow-x-auto"
                >
                  =IF(ABS(SUM(C5:D5)-1)&gt;0.000001, &quot;خطأ CHK-01: مجموع الاحتمالات يجب أن يساوي 100%&quot;, &quot;CHK-01 مطابق (100%)&quot;)
                </code>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Strategic Methodology & Scope Limits */}
      {activeTab === 'methodology' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'قاعدة القرار العملي لقيمة EVPI' : 'How Executives Use EVPI in Practice'}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'تمثل EVPI السقف الأعلى المطلق لتكلفة أي دراسة سوق أو استشارة أو نموذج تنبؤ؛ لأن المعلومات الواقعية غير تامة (EVSI <= EVPI). إذا كانت EVPI = 120,000 وطلب مستشار 140,000 لتوقع الطلب، فالرفض هو القرار السليم فوراً.'
                : 'EVPI establishes the absolute ceiling for intelligence, audits, or market studies because real-world sample information is imperfect (EVSI <= EVPI). Never pay more than EVPI for a forecast.'}
            </p>
          </section>
          <section className="bg-white border border-[#E3E0D8] p-7 space-y-3">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'حدود افتراض الحياد تجاه المخاطر' : 'Risk-Neutrality Scope & Caution'}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'تقيس طريقة EMV متوسط الربح المتوقع بفرض أن متخذ القرار محايد للمخاطر. إذا كان أسوأ عائد (-200,000 مثلاً) يهدد استمرارية الشركة، فيجب مقارنة حد الخسارة الأقصى مع EVPI قبل الاعتماد.'
                : 'Rollback EMV assumes risk-neutral utility. If the worst terminal payoff threatens business solvency, evaluate downside exposure alongside expected value.'}
            </p>
          </section>
        </div>
      )}

      {/* Step 4: Professional Guidelines (Always visible at bottom of Unit 1 Tool) */}
      <Unit1ProfessionalGuidelinesSection />
    </div>
  );
};

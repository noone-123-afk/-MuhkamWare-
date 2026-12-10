import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Download, Grid3X3, RotateCcw } from 'lucide-react';
import {
  collectChanceNodes,
  computeCrossDistributionSensitivityMatrix,
  computeTwoWayProbabilitySensitivityMatrix,
  type DecisionTreeAnalysis,
  type DecisionTreeNode,
  type PayoffMatrixInput,
  type SensitivityMatrixAxisMode,
  type TwoWayMatrixCell,
} from '../utils/decisionTreeSolver';

type MatrixViewMode = 'two-way' | 'cross-dist';
type CellMetricLens = 'emv' | 'delta' | 'evpi';

interface DecisionSensitivityMatrixProps {
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  customTree: DecisionTreeNode;
  analysis: DecisionTreeAnalysis;
  isAr: boolean;
  onApplyMatrixDistribution?: (nextProbs: number[]) => void;
  onApplyTreeDistribution?: (
    updates: { chanceNodeId: string; branchIndex: number; targetProb: number }[]
  ) => void;
  onSwitchToMultiDimPreset?: (preset: 'launch3x3' | 'sequential') => void;
}

function compactName(label: string, max = 14): string {
  const clean = label.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1)}…`;
}

function formatCompactMoney(val: number): string {
  const abs = Math.abs(val);
  if (abs >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 10_000) {
    return `${(val / 1_000).toFixed(1)}k`;
  }
  return val.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function csvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export const DecisionSensitivityMatrix: React.FC<DecisionSensitivityMatrixProps> = ({
  builderMode,
  matrix,
  customTree,
  analysis,
  isAr,
  onApplyMatrixDistribution,
  onApplyTreeDistribution,
  onSwitchToMultiDimPreset,
}) => {
  const chanceNodes = useMemo(() => collectChanceNodes(customTree), [customTree]);

  const supportsTwoWay = useMemo(() => {
    if (!analysis.valid) return false;
    if (builderMode === 'matrix') return matrix.states.length >= 3;
    return (
      chanceNodes.length >= 2 ||
      chanceNodes.some((cn) => cn.branches.length >= 3)
    );
  }, [analysis.valid, builderMode, matrix.states.length, chanceNodes]);

  const [viewMode, setViewMode] = useState<MatrixViewMode>(() =>
    supportsTwoWay ? 'two-way' : 'cross-dist'
  );
  const [axisMode, setAxisMode] = useState<SensitivityMatrixAxisMode>('shift');
  const [cellLens, setCellLens] = useState<CellMetricLens>('emv');

  // Matrix axes selectors
  const [rowStateIdx, setRowStateIdx] = useState(0);
  const [colStateIdx, setColStateIdx] = useState(1);

  // Tree axes selectors
  const [rowChanceId, setRowChanceId] = useState('');
  const [rowBranchIdx, setRowBranchIdx] = useState(0);
  const [colChanceId, setColChanceId] = useState('');
  const [colBranchIdx, setColBranchIdx] = useState(0);

  // Cross-distribution target selectors
  const [crossStateIdx, setCrossStateIdx] = useState(0);
  const [crossChanceId, setCrossChanceId] = useState('');
  const [crossBranchIdx, setCrossBranchIdx] = useState(0);

  const [selectedCellCoords, setSelectedCellCoords] = useState<{
    rowIndex: number;
    colIndex: number;
  } | null>(null);
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  // Automatically default to Two-Way when model gains 2D probability degrees of freedom,
  // or fall back to Cross-Distribution on 2-state models.
  useEffect(() => {
    setViewMode(supportsTwoWay ? 'two-way' : 'cross-dist');
    setSelectedCellCoords(null);
    setAppliedNotice(null);
  }, [supportsTwoWay, builderMode]);

  // Keep selected indices valid when states/nodes change
  const safeRowStateIdx = Math.min(rowStateIdx, Math.max(0, matrix.states.length - 1));
  const safeColStateIdx = useMemo(() => {
    if (matrix.states.length < 2) return 0;
    const bounded = Math.min(colStateIdx, matrix.states.length - 1);
    return bounded === safeRowStateIdx
      ? (safeRowStateIdx + 1) % matrix.states.length
      : bounded;
  }, [colStateIdx, matrix.states.length, safeRowStateIdx]);

  const safeRowChance = useMemo(
    () => chanceNodes.find((cn) => cn.id === rowChanceId) ?? chanceNodes[0] ?? null,
    [chanceNodes, rowChanceId]
  );
  const safeColChance = useMemo(() => {
    if (chanceNodes.length >= 2) {
      const candidate =
        chanceNodes.find((cn) => cn.id === colChanceId) ??
        chanceNodes.find((cn) => cn.id !== safeRowChance?.id) ??
        chanceNodes[1];
      return candidate ?? null;
    }
    return chanceNodes[0] ?? null;
  }, [chanceNodes, colChanceId, safeRowChance]);

  const safeRowBranchIdx = safeRowChance
    ? Math.min(rowBranchIdx, Math.max(0, safeRowChance.branches.length - 1))
    : 0;
  const safeColBranchIdx = useMemo(() => {
    if (!safeColChance) return 0;
    const bounded = Math.min(colBranchIdx, Math.max(0, safeColChance.branches.length - 1));
    if (safeRowChance && safeColChance.id === safeRowChance.id && bounded === safeRowBranchIdx) {
      return (safeRowBranchIdx + 1) % safeColChance.branches.length;
    }
    return bounded;
  }, [safeColChance, colBranchIdx, safeRowChance, safeRowBranchIdx]);

  const safeCrossStateIdx = Math.min(crossStateIdx, Math.max(0, matrix.states.length - 1));
  const safeCrossChance = useMemo(
    () => chanceNodes.find((cn) => cn.id === crossChanceId) ?? chanceNodes[0] ?? null,
    [chanceNodes, crossChanceId]
  );
  const safeCrossBranchIdx = safeCrossChance
    ? Math.min(crossBranchIdx, Math.max(0, safeCrossChance.branches.length - 1))
    : 0;

  const twoWayResult = useMemo(() => {
    if (builderMode === 'matrix') {
      return computeTwoWayProbabilitySensitivityMatrix({
        mode: 'matrix',
        matrix,
        rowStateIndex: safeRowStateIdx,
        colStateIndex: safeColStateIdx,
        axisMode,
      });
    }
    return computeTwoWayProbabilitySensitivityMatrix({
      mode: 'tree',
      tree: customTree,
      rowChanceNodeId: safeRowChance?.id ?? '',
      rowBranchIndex: safeRowBranchIdx,
      colChanceNodeId: safeColChance?.id ?? '',
      colBranchIndex: safeColBranchIdx,
      axisMode,
    });
  }, [
    builderMode,
    matrix,
    safeRowStateIdx,
    safeColStateIdx,
    axisMode,
    customTree,
    safeRowChance,
    safeRowBranchIdx,
    safeColChance,
    safeColBranchIdx,
  ]);

  const crossDistResult = useMemo(() => {
    if (builderMode === 'matrix') {
      return computeCrossDistributionSensitivityMatrix({
        mode: 'matrix',
        matrix,
        targetStateIndex: safeCrossStateIdx,
      });
    }
    return computeCrossDistributionSensitivityMatrix({
      mode: 'tree',
      tree: customTree,
      targetChanceNodeId: safeCrossChance?.id ?? '',
      targetBranchIndex: safeCrossBranchIdx,
    });
  }, [
    builderMode,
    matrix,
    safeCrossStateIdx,
    customTree,
    safeCrossChance,
    safeCrossBranchIdx,
  ]);

  const activeSelectedCell: TwoWayMatrixCell | null = useMemo(() => {
    if (!twoWayResult.supported || twoWayResult.cells.length === 0) return null;
    if (selectedCellCoords) {
      const c =
        twoWayResult.cells[selectedCellCoords.rowIndex]?.[selectedCellCoords.colIndex];
      if (c && c.feasible) return c;
    }
    // Default to baseline cell or first feasible cell
    for (const row of twoWayResult.cells) {
      const base = row.find((c) => c.feasible && c.isBaseline);
      if (base) return base;
    }
    for (const row of twoWayResult.cells) {
      const first = row.find((c) => c.feasible);
      if (first) return first;
    }
    return null;
  }, [twoWayResult, selectedCellCoords]);

  // Distinct deterministic palette accents for different alternatives in the 2D grid
  const getAltCellStyle = (cell: TwoWayMatrixCell) => {
    if (!cell.feasible) {
      return 'bg-[#F4F2EC]/60 border-[#E3E0D8] text-[#94A3B8] cursor-not-allowed';
    }
    if (cell.isBaseline) {
      return 'bg-[#FFF8E1] border-2 border-[#C89B3C] text-[#122D4A]';
    }
    const regimeColors = [
      'bg-[#F4F7FA] border-[#D3E0EE] text-[#122D4A] hover:border-[#122D4A]',
      'bg-[#EEF8F1] border-[#CEEAD6] text-[#122D4A] hover:border-[#137333]',
      'bg-[#FAF6EE] border-[#E8DEC3] text-[#122D4A] hover:border-[#9E7823]',
      'bg-[#F7F4FA] border-[#DED3EE] text-[#122D4A] hover:border-[#5E35B1]',
    ];
    return regimeColors[cell.bestAltIndex % regimeColors.length];
  };

  const handleApplyTwoWayCell = (cell: TwoWayMatrixCell) => {
    if (!cell.feasible) return;
    if (builderMode === 'matrix' && onApplyMatrixDistribution) {
      onApplyMatrixDistribution(cell.distributionSummary.map((d) => d.probability));
      setAppliedNotice(
        isAr
          ? `تم تحديث احتمالات حالات السوق في النموذج (${cell.distributionSummary
              .map((d) => `${compactName(d.label, 10)}: ${(d.probability * 100).toFixed(1)}%`)
              .join(' · ')}).`
          : `Applied matrix probability distribution (${cell.distributionSummary
              .map((d) => `${compactName(d.label, 10)}: ${(d.probability * 100).toFixed(1)}%`)
              .join(' · ')}).`
      );
    } else if (builderMode === 'tree' && onApplyTreeDistribution && safeRowChance && safeColChance) {
      onApplyTreeDistribution([
        {
          chanceNodeId: safeRowChance.id,
          branchIndex: safeRowBranchIdx,
          targetProb: cell.rowProb,
        },
        {
          chanceNodeId: safeColChance.id,
          branchIndex: safeColBranchIdx,
          targetProb: cell.colProb,
        },
      ]);
      setAppliedNotice(
        isAr
          ? `تم تحديث احتمالات الشجرة (${(cell.rowProb * 100).toFixed(1)}% و ${(cell.colProb * 100).toFixed(1)}%).`
          : `Applied tree chance probabilities (${(cell.rowProb * 100).toFixed(1)}% & ${(cell.colProb * 100).toFixed(1)}%).`
      );
    }
  };

  const handleApplyCrossRow = (row: (typeof crossDistResult.rows)[number]) => {
    if (builderMode === 'matrix' && onApplyMatrixDistribution) {
      onApplyMatrixDistribution(row.distribution.map((d) => d.probability));
      setAppliedNotice(
        isAr
          ? `تم تطبيق توزيع الاحتمالات المختار (${row.distribution
              .map((d) => `${(d.probability * 100).toFixed(0)}%`)
              .join(' / ')}) على النموذج الأساسي.`
          : `Applied distribution (${row.distribution
              .map((d) => `${(d.probability * 100).toFixed(0)}%`)
              .join(' / ')}) to the primary model.`
      );
    } else if (builderMode === 'tree' && onApplyTreeDistribution && safeCrossChance) {
      onApplyTreeDistribution([
        {
          chanceNodeId: safeCrossChance.id,
          branchIndex: safeCrossBranchIdx,
          targetProb: row.targetProb,
        },
      ]);
      setAppliedNotice(
        isAr
          ? `تم تحديث احتمال "${safeCrossChance.label}" إلى ${(row.targetProb * 100).toFixed(1)}%.`
          : `Updated "${safeCrossChance.label}" probability to ${(row.targetProb * 100).toFixed(1)}%.`
      );
    }
  };

  const handleExportMatrixCsv = () => {
    const lines: string[] = [];
    if (viewMode === 'two-way' && twoWayResult.supported) {
      lines.push(
        [
          csvCell(
            `${twoWayResult.rowAxisLabel} \\ ${twoWayResult.colAxisLabel} (${
              cellLens === 'emv' ? 'EMV*' : cellLens === 'delta' ? 'ΔEMV*' : 'EVPI'
            })`
          ),
          ...twoWayResult.colTicks.map((ct, ci) => {
            const pCol =
              axisMode === 'shift'
                ? Math.max(0, Math.min(1, twoWayResult.colBaselineProb + ct))
                : ct;
            const prefix =
              axisMode === 'shift' ? `${ct >= 0 ? '+' : ''}${Math.round(ct * 100)}% (` : '';
            const suffix = axisMode === 'shift' ? ')' : '';
            return csvCell(`${prefix}${Math.round(pCol * 100)}%${suffix}${ci === -1 ? '' : ''}`);
          }),
        ].join(',')
      );

      twoWayResult.cells.forEach((row, rIdx) => {
        const rt = twoWayResult.rowTicks[rIdx];
        const pRow =
          axisMode === 'shift'
            ? Math.max(0, Math.min(1, twoWayResult.rowBaselineProb + rt))
            : rt;
        const rowHeader =
          axisMode === 'shift'
            ? `${rt >= 0 ? '+' : ''}${Math.round(rt * 100)}% (${Math.round(pRow * 100)}%)`
            : `${Math.round(pRow * 100)}%`;

        lines.push(
          [
            csvCell(rowHeader),
            ...row.map((cell) => {
              if (!cell.feasible) return csvCell('N/A (P1+P2>100%)');
              const metric =
                cellLens === 'emv'
                  ? cell.emvStar
                  : cellLens === 'delta'
                  ? cell.deltaEmvStar
                  : cell.evpi;
              return csvCell(`${metric} [${cell.bestAltLabel}]`);
            }),
          ].join(',')
        );
      });
    } else {
      lines.push(
        [
          csvCell(isAr ? 'مقدار التغيّر ΔP' : 'Shift ΔP'),
          csvCell(isAr ? 'توزيع الاحتمالات' : 'Probability Distribution'),
          ...crossDistResult.alternativeLabels.map((lbl) => csvCell(`EMV: ${lbl}`)),
          csvCell(isAr ? 'القرار الأمثل' : 'Optimal Choice'),
          csvCell('EMV*'),
          csvCell('ΔEMV*'),
          csvCell('EVPI'),
        ].join(',')
      );
      crossDistResult.rows.forEach((r) => {
        lines.push(
          [
            csvCell(`${r.delta >= 0 ? '+' : ''}${(r.delta * 100).toFixed(1)}%`),
            csvCell(
              r.distribution
                .map((d) => `${d.label}: ${(d.probability * 100).toFixed(1)}%`)
                .join(' | ')
            ),
            ...r.altEmvs.map((v) => csvCell(v)),
            csvCell(r.bestAltLabel),
            csvCell(r.emvStar),
            csvCell(r.deltaEmvStar),
            csvCell(r.evpi),
          ].join(',')
        );
      });
    }

    const csvContent = `\uFEFF${lines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-sensitivity-matrix-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!analysis.valid) return null;

  return (
    <section
      aria-labelledby="sensitivity-matrix-heading"
      className="bg-white border border-[#E3E0D8] p-6 space-y-6"
    >
      {/* Header + Top Controls */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="max-w-[66ch]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#9E7823] mb-1">
            <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isAr
                ? 'مصفوفة اختبار المتانة الاحتمالية'
                : 'Multi-Scenario Probability Stress Matrix'}
            </span>
          </div>
          <h2 id="sensitivity-matrix-heading" className="text-lg font-bold text-[#122D4A]">
            {isAr
              ? 'مصفوفة تحليل الحساسية: أثر إزاحة توزيعات الاحتمال على EMV* و EVPI'
              : 'Sensitivity Analysis Matrix: Evaluating Probability Distribution Shifts on Expected Monetary Value'}
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1 leading-relaxed">
            {isAr
              ? 'اختبر التغيرات المتزامنة في توزيعات الاحتمالات لرصد تغيّر القيمة النقدية المتوقعة (EMV*)، حدود تحوّل القرار الاستراتيجي، وسقف قيمة المعلومات التامة (EVPI).'
              : 'Evaluate how single-factor and joint shifts in chance probability distributions reshape expected monetary values (EMV*), optimal strategy boundaries, and EVPI ceilings.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Matrix Mode Switch */}
          <div className="inline-flex items-center border border-[#E3E0D8] bg-[#FAF9F6] p-0.5">
            <button
              type="button"
              onClick={() => {
                setViewMode('two-way');
                setAppliedNotice(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'two-way'
                  ? 'bg-[#122D4A] text-white'
                  : 'text-[#4A5E73] hover:text-[#122D4A]'
              }`}
            >
              {isAr ? 'مصفوفة ثنائية (P₁ × P₂)' : 'Two-Way Matrix (P₁ × P₂)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('cross-dist');
                setAppliedNotice(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'cross-dist'
                  ? 'bg-[#122D4A] text-white'
                  : 'text-[#4A5E73] hover:text-[#122D4A]'
              }`}
            >
              {isAr ? 'مصفوفة التوزيع × البدائل' : 'Distribution × Alternatives'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportMatrixCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E3E0D8] bg-white hover:border-[#122D4A] text-[#122D4A] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#137333]" />
            <span>{isAr ? 'تصدير المصفوفة CSV' : 'Export Matrix CSV'}</span>
          </button>
        </div>
      </div>

      {appliedNotice && (
        <div className="bg-[#E6F4EA] border border-[#CEEAD6] px-4 py-2.5 text-xs font-medium text-[#137333] flex flex-wrap items-center justify-between gap-2">
          <span>{appliedNotice}</span>
          <button
            type="button"
            onClick={() => setAppliedNotice(null)}
            className="text-[11px] font-semibold underline underline-offset-2"
          >
            {isAr ? 'إغلاق' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* VIEW 1: TWO-WAY JOINT PROBABILITY SENSITIVITY MATRIX */}
      {viewMode === 'two-way' && (
        <>
          {!twoWayResult.supported ? (
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-[65ch]">
                <p className="text-sm font-bold text-[#122D4A]">
                  {isAr
                    ? 'المصفوفة الثنائية تتطلب محورَين احتماليَّين مستقلَّين على الأقل (3 حالات سوق أو عقدتي فرص)'
                    : 'Two-Way Probability Matrix Requires At Least 3 States or 2 Chance Nodes'}
                </p>
                <p className="text-xs text-[#4A5E73] leading-relaxed">
                  {isAr
                    ? 'في نموذج الحالتين فقط، يتحدد الاحتمال الثاني تلقائياً (P₂ = 1 − P₁). يمكنك عرض مصفوفة التوزيع × البدائل الكاملة الآن، أو الانتقال إلى نموذج 3×3 أو شجرة المرحلتين لاختبار التفاعل الثنائي.'
                    : 'With only two market states, the second probability is strictly fixed (P₂ = 1 − P₁). Switch to the Distribution × Alternatives matrix below, or test a 3×3 or 2-stage model to explore joint probability interactions.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('cross-dist')}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] whitespace-nowrap shrink-0"
                >
                  {isAr ? 'فتح مصفوفة التوزيع × البدائل' : 'Open Distribution × Alternatives'}
                </button>
                {onSwitchToMultiDimPreset && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSwitchToMultiDimPreset('launch3x3')}
                      className="px-3 py-2 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
                    >
                      {isAr ? 'نموذج 3×3' : 'Load 3×3 Market Entry'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchToMultiDimPreset('sequential')}
                      className="px-3 py-2 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
                    >
                      {isAr ? 'شجرة مرحلتين' : 'Load 2-Stage Tree'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Axis & Metric Controls */}
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {builderMode === 'matrix' ? (
                  <>
                    <label className="text-xs block">
                      <span className="block font-semibold text-[#122D4A] mb-1">
                        {isAr ? 'محور الصفوف (الحالة Y):' : 'Row Axis State (Y):'}
                      </span>
                      <select
                        value={safeRowStateIdx}
                        onChange={(e) => {
                          setRowStateIdx(Number(e.target.value));
                          setSelectedCellCoords(null);
                        }}
                        className="w-full py-1.5 px-2.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none"
                      >
                        {matrix.states.map((st, idx) => (
                          <option key={idx} value={idx}>
                            {st.name} ({(st.probability * 100).toFixed(1)}%)
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs block">
                      <span className="block font-semibold text-[#122D4A] mb-1">
                        {isAr ? 'محور الأعمدة (الحالة X):' : 'Column Axis State (X):'}
                      </span>
                      <select
                        value={safeColStateIdx}
                        onChange={(e) => {
                          setColStateIdx(Number(e.target.value));
                          setSelectedCellCoords(null);
                        }}
                        className="w-full py-1.5 px-2.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none"
                      >
                        {matrix.states.map((st, idx) => (
                          <option
                            key={idx}
                            value={idx}
                            disabled={idx === safeRowStateIdx}
                          >
                            {st.name} ({(st.probability * 100).toFixed(1)}%)
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : (
                  <>
                    <div className="text-xs space-y-1.5">
                      <span className="block font-semibold text-[#122D4A]">
                        {isAr ? 'محور الصفوف (عقدة / فرع Y):' : 'Row Chance Branch (Y):'}
                      </span>
                      <div className="flex gap-1.5">
                        <select
                          value={safeRowChance?.id ?? ''}
                          onChange={(e) => {
                            setRowChanceId(e.target.value);
                            setRowBranchIdx(0);
                            setSelectedCellCoords(null);
                          }}
                          className="w-1/2 py-1.5 px-2 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] truncate"
                        >
                          {chanceNodes.map((cn) => (
                            <option key={cn.id} value={cn.id}>
                              {cn.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={safeRowBranchIdx}
                          onChange={(e) => {
                            setRowBranchIdx(Number(e.target.value));
                            setSelectedCellCoords(null);
                          }}
                          className="w-1/2 py-1.5 px-2 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] truncate"
                        >
                          {safeRowChance?.branches.map((br) => (
                            <option key={br.id} value={br.index}>
                              {br.label} ({(br.probability * 100).toFixed(0)}%)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="text-xs space-y-1.5">
                      <span className="block font-semibold text-[#122D4A]">
                        {isAr ? 'محور الأعمدة (عقدة / فرع X):' : 'Column Chance Branch (X):'}
                      </span>
                      <div className="flex gap-1.5">
                        <select
                          value={safeColChance?.id ?? ''}
                          onChange={(e) => {
                            setColChanceId(e.target.value);
                            setColBranchIdx(0);
                            setSelectedCellCoords(null);
                          }}
                          className="w-1/2 py-1.5 px-2 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] truncate"
                        >
                          {chanceNodes.map((cn) => (
                            <option key={cn.id} value={cn.id}>
                              {cn.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={safeColBranchIdx}
                          onChange={(e) => {
                            setColBranchIdx(Number(e.target.value));
                            setSelectedCellCoords(null);
                          }}
                          className="w-1/2 py-1.5 px-2 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] truncate"
                        >
                          {safeColChance?.branches.map((br) => (
                            <option
                              key={br.id}
                              value={br.index}
                              disabled={
                                safeRowChance?.id === safeColChance?.id &&
                                br.index === safeRowBranchIdx
                              }
                            >
                              {br.label} ({(br.probability * 100).toFixed(0)}%)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {/* Axis Scale Mode */}
                <div className="text-xs">
                  <span className="block font-semibold text-[#122D4A] mb-1">
                    {isAr ? 'نطاق التغيّر:' : 'Perturbation Scale:'}
                  </span>
                  <div className="grid grid-cols-2 border border-[#E3E0D8] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAxisMode('shift');
                        setSelectedCellCoords(null);
                      }}
                      className={`py-1.5 px-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        axisMode === 'shift'
                          ? 'bg-[#122D4A] text-white'
                          : 'text-[#4A5E73] hover:text-[#122D4A]'
                      }`}
                    >
                      {isAr ? 'إزاحة ±20%' : 'Shift (±20%)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAxisMode('absolute');
                        setSelectedCellCoords(null);
                      }}
                      className={`py-1.5 px-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        axisMode === 'absolute'
                          ? 'bg-[#122D4A] text-white'
                          : 'text-[#4A5E73] hover:text-[#122D4A]'
                      }`}
                    >
                      {isAr ? 'مسح 0–100%' : 'Sweep (0–100%)'}
                    </button>
                  </div>
                </div>

                {/* Cell Metric Overlay */}
                <div className="text-xs">
                  <span className="block font-semibold text-[#122D4A] mb-1">
                    {isAr ? 'مقياس الخلية:' : 'Cell Metric Overlay:'}
                  </span>
                  <div className="grid grid-cols-3 border border-[#E3E0D8] bg-white p-0.5">
                    {(
                      [
                        { id: 'emv', label: 'EMV*' },
                        { id: 'delta', label: 'ΔEMV*' },
                        { id: 'evpi', label: 'EVPI' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCellLens(m.id)}
                        className={`py-1.5 px-1.5 text-[11px] font-mono-num font-semibold transition-colors whitespace-nowrap ${
                          cellLens === m.id
                            ? 'bg-[#122D4A] text-white'
                            : 'text-[#4A5E73] hover:text-[#122D4A]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Matrix Executive Takeaways Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'استقرار القرار الأمثل عبر المصفوفة' : 'Decision Regime Stability'}
                  </p>
                  <p className="text-sm font-bold font-mono-num text-[#122D4A] mt-0.5 tabular-nums">
                    {twoWayResult.summary.stabilityPercent}%{' '}
                    <span className="text-xs font-normal text-[#4A5E73]">
                      ({twoWayResult.summary.stableCount}/{twoWayResult.summary.feasibleCount}{' '}
                      {isAr ? 'سيناريو ممكن' : 'feasible cells'})
                    </span>
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'نطاق EMV* عبر الإزاحات الممكنة' : 'EMV* Span Across Matrix'}
                  </p>
                  <p dir="ltr" className="text-sm font-bold font-mono-num text-[#122D4A] mt-0.5 tabular-nums">
                    {twoWayResult.summary.minEmvStar.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}{' '}
                    ..{' '}
                    {twoWayResult.summary.maxEmvStar.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}
                  </p>
                </div>

                <div className="bg-[#FFFDF6] border border-[#E6C770] px-4 py-3">
                  <p className="text-[11px] text-[#7A5B11] font-medium">
                    {isAr ? 'ذروة قيمة المعلومات التامة (Peak EVPI)' : 'Peak EVPI Across Matrix'}
                  </p>
                  <p dir="ltr" className="text-sm font-bold font-mono-num text-[#122D4A] mt-0.5 tabular-nums">
                    {twoWayResult.summary.maxEvpi.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}{' '}
                    <span className="text-[11px] font-normal text-[#7A5B11]">
                      @ ({Math.round(twoWayResult.summary.peakEvpiRowProb * 100)}%,{' '}
                      {Math.round(twoWayResult.summary.peakEvpiColProb * 100)}%)
                    </span>
                  </p>
                </div>
              </div>

              {/* 2D Matrix Grid */}
              <div className="overflow-x-auto border border-[#E3E0D8]">
                <table className="w-full border-collapse text-xs min-w-[740px]">
                  <thead>
                    <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8]">
                      <th className="p-2.5 text-start font-semibold text-[#122D4A] border-e border-[#E3E0D8] min-w-[140px]">
                        <div className="text-[10px] text-[#5A6B7C] font-normal">
                          {isAr ? 'صفوف (Y) \\ أعمدة (X)' : 'Row (Y) \\ Col (X)'}
                        </div>
                        <div className="truncate max-w-[170px]" title={twoWayResult.colAxisLabel}>
                          → {compactName(twoWayResult.colAxisLabel, 18)}
                        </div>
                        <div className="truncate max-w-[170px]" title={twoWayResult.rowAxisLabel}>
                          ↓ {compactName(twoWayResult.rowAxisLabel, 18)}
                        </div>
                      </th>
                      {twoWayResult.colTicks.map((ct, cIdx) => {
                        const targetP =
                          axisMode === 'shift'
                            ? twoWayResult.colBaselineProb + ct
                            : ct;
                        const isBaseCol =
                          axisMode === 'shift'
                            ? Math.abs(ct) < 1e-6
                            : Math.abs(targetP - twoWayResult.colBaselineProb) <= 0.05;
                        const outOfRange = targetP < -1e-6 || targetP > 1 + 1e-6;
                        return (
                          <th
                            key={cIdx}
                            className={`p-2 text-center font-mono-num border-e last:border-e-0 border-[#E3E0D8] ${
                              isBaseCol
                                ? 'bg-[#FFF8E1] text-[#7A5B11]'
                                : 'text-[#122D4A]'
                            }`}
                          >
                            {axisMode === 'shift' ? (
                              <>
                                <span className="block font-bold">
                                  {ct === 0
                                    ? isAr
                                      ? 'الأساس'
                                      : 'Base'
                                    : `${ct > 0 ? '+' : ''}${Math.round(ct * 100)}%`}
                                </span>
                                <span className="block text-[10px] font-normal text-[#5A6B7C]">
                                  {outOfRange
                                    ? isAr
                                      ? 'خارج [0–100%]'
                                      : 'Out of range'
                                    : `P = ${(targetP * 100).toFixed(0)}%`}
                                </span>
                              </>
                            ) : (
                              <span className="block font-bold">
                                {Math.round(ct * 100)}%
                                {isBaseCol && (
                                  <span className="block text-[10px] font-normal text-[#9E7823]">
                                    {isAr ? '(قريب للأساس)' : '(Near Base)'}
                                  </span>
                                )}
                              </span>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E0D8]">
                    {twoWayResult.cells.map((row, rIdx) => {
                      const rt = twoWayResult.rowTicks[rIdx];
                      const targetRowP =
                        axisMode === 'shift'
                          ? twoWayResult.rowBaselineProb + rt
                          : rt;
                      const isBaseRow =
                        axisMode === 'shift'
                          ? Math.abs(rt) < 1e-6
                          : Math.abs(targetRowP - twoWayResult.rowBaselineProb) <= 0.05;
                      const rowOutOfRange = targetRowP < -1e-6 || targetRowP > 1 + 1e-6;

                      return (
                        <tr key={rIdx}>
                          <th
                            className={`p-2.5 text-start font-mono-num border-e border-[#E3E0D8] ${
                              isBaseRow ? 'bg-[#FFF8E1] text-[#7A5B11]' : 'bg-[#FAF9F6] text-[#122D4A]'
                            }`}
                          >
                            {axisMode === 'shift' ? (
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold">
                                  {rt === 0
                                    ? isAr
                                      ? 'الأساس'
                                      : 'Base'
                                    : `${rt > 0 ? '+' : ''}${Math.round(rt * 100)}%`}
                                </span>
                                <span className="text-[11px] font-normal text-[#5A6B7C]">
                                  {rowOutOfRange ? '—' : `P=${(targetRowP * 100).toFixed(0)}%`}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold">{Math.round(rt * 100)}%</span>
                                {isBaseRow && (
                                  <span className="text-[10px] font-normal text-[#9E7823]">
                                    {isAr ? 'الأساس' : 'Base'}
                                  </span>
                                )}
                              </div>
                            )}
                          </th>

                          {row.map((cell, cIdx) => {
                            const isSelected =
                              activeSelectedCell?.rowIndex === rIdx &&
                              activeSelectedCell?.colIndex === cIdx;

                            const primaryDisplay = !cell.feasible
                              ? '—'
                              : cellLens === 'emv'
                              ? formatCompactMoney(cell.emvStar)
                              : cellLens === 'delta'
                              ? `${cell.deltaEmvStar >= 0 ? '+' : ''}${formatCompactMoney(
                                  cell.deltaEmvStar
                                )}`
                              : formatCompactMoney(cell.evpi);

                            return (
                              <td key={cIdx} className="p-1 border-e last:border-e-0 border-[#E3E0D8]">
                                <button
                                  type="button"
                                  disabled={!cell.feasible}
                                  onClick={() =>
                                    cell.feasible &&
                                    setSelectedCellCoords({ rowIndex: rIdx, colIndex: cIdx })
                                  }
                                  className={`w-full min-h-[54px] px-1.5 py-1.5 text-center border transition-colors flex flex-col items-center justify-center gap-0.5 focus-visible:outline-2 focus-visible:outline-[#122D4A] ${getAltCellStyle(
                                    cell
                                  )} ${isSelected ? 'ring-2 ring-[#122D4A]' : ''}`}
                                  title={
                                    cell.feasible
                                      ? `${cell.bestAltLabel} | EMV*=${cell.emvStar.toLocaleString('en-US')} | EVPI=${cell.evpi.toLocaleString('en-US')}`
                                      : isAr
                                      ? 'غير ممكن رياضياً (مجموع الاحتمالات يتجاوز 100% أو خارج النطاق)'
                                      : 'Infeasible probability simplex (sum > 100% or out of [0, 100%])'
                                  }
                                >
                                  <span
                                    dir="ltr"
                                    className={`font-mono-num tabular-nums text-xs font-bold ${
                                      !cell.feasible
                                        ? 'text-[#94A3B8]'
                                        : cellLens === 'delta' && cell.deltaEmvStar < 0
                                        ? 'text-[#C5221F]'
                                        : cellLens === 'delta' && cell.deltaEmvStar > 0
                                        ? 'text-[#137333]'
                                        : 'text-[#122D4A]'
                                    }`}
                                  >
                                    {primaryDisplay}
                                  </span>

                                  {cell.feasible ? (
                                    <span
                                      className={`text-[10px] leading-tight truncate max-w-[92px] ${
                                        cell.decisionSwitched
                                          ? 'font-bold text-[#9E7823]'
                                          : cell.isBaseline
                                          ? 'font-bold text-[#7A5B11]'
                                          : 'text-[#4A5E73]'
                                      }`}
                                    >
                                      {cell.isBaseline
                                        ? isAr
                                          ? '★ الأساس'
                                          : '★ Base'
                                        : cell.decisionSwitched
                                        ? `⇄ ${compactName(cell.bestAltLabel, 11)}`
                                        : compactName(cell.bestAltLabel, 12)}
                                    </span>
                                  ) : (
                                    <span className="text-[9px] text-[#94A3B8]">
                                      {isAr ? 'خارج النطاق' : 'Out of bounds'}
                                    </span>
                                  )}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Legend + Selected Cell Inspector */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#5A6B7C]">
                <div className="flex flex-wrap items-center gap-4">
                  <span>
                    <strong className="text-[#7A5B11]">★</strong>{' '}
                    {isAr ? 'السيناريو الأساسي الحالي' : 'Baseline distribution'}
                  </span>
                  <span>
                    <strong className="text-[#9E7823]">⇄</strong>{' '}
                    {isAr
                      ? 'نقطة تحوّل القرار الأمثل عن الأساس'
                      : 'Optimal decision switches vs baseline'}
                  </span>
                  <span>
                    — {isAr ? 'خارج حدود الاحتمال [0–100%]' : 'Infeasible simplex (P₁+P₂ > 100%)'}
                  </span>
                </div>
              </div>

              {activeSelectedCell && (
                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
                    <div>
                      <p className="text-[11px] font-semibold text-[#9E7823]">
                        {isAr ? 'فحص السيناريو المحدد داخل المصفوفة' : 'Selected Matrix Cell Inspection'}
                      </p>
                      <p className="text-sm font-bold text-[#122D4A] mt-0.5">
                        {activeSelectedCell.bestAltLabel}{' '}
                        {activeSelectedCell.decisionSwitched && (
                          <span className="text-xs font-semibold text-[#9E7823]">
                            ({isAr ? 'تحوّل عن القرار الأساسي' : 'Shifted from baseline'})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#4A5E73] font-mono-num mt-0.5">
                        {activeSelectedCell.distributionSummary
                          .map((d) => `${d.label}: ${(d.probability * 100).toFixed(1)}%`)
                          .join(' · ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!activeSelectedCell.isBaseline &&
                        (onApplyMatrixDistribution || onApplyTreeDistribution) && (
                          <button
                            type="button"
                            onClick={() => handleApplyTwoWayCell(activeSelectedCell)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5C29] transition-colors whitespace-nowrap shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {isAr ? 'اعتماد هذا التوزيع في النموذج' : 'Apply Distribution to Model'}
                            </span>
                          </button>
                        )}
                      {selectedCellCoords && (
                        <button
                          type="button"
                          onClick={() => setSelectedCellCoords(null)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#4A5E73] whitespace-nowrap shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isAr ? 'إرجاع للأساس' : 'Focus Baseline'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="block text-[11px] text-[#5A6B7C]">EMV*</span>
                      <span dir="ltr" className="font-mono-num tabular-nums font-bold text-sm text-[#137333]">
                        {activeSelectedCell.emvStar.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#5A6B7C]">
                        {isAr ? 'الفرق عن الأساس (ΔEMV*)' : 'Shift vs Base (ΔEMV*)'}
                      </span>
                      <span
                        dir="ltr"
                        className={`font-mono-num tabular-nums font-bold text-sm ${
                          activeSelectedCell.deltaEmvStar > 0
                            ? 'text-[#137333]'
                            : activeSelectedCell.deltaEmvStar < 0
                            ? 'text-[#C5221F]'
                            : 'text-[#122D4A]'
                        }`}
                      >
                        {activeSelectedCell.deltaEmvStar >= 0 ? '+' : ''}
                        {activeSelectedCell.deltaEmvStar.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#5A6B7C]">EPPI</span>
                      <span dir="ltr" className="font-mono-num tabular-nums font-bold text-sm text-[#122D4A]">
                        {activeSelectedCell.eppi.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#5A6B7C]">EVPI</span>
                      <span dir="ltr" className="font-mono-num tabular-nums font-bold text-sm text-[#9E7823]">
                        {activeSelectedCell.evpi.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>

                  {activeSelectedCell.altEmvs.length > 0 && (
                    <div className="pt-2 border-t border-[#E3E0D8] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                      <span className="font-semibold text-[#5A6B7C]">
                        {isAr ? 'مقارنة EMV للبدائل:' : 'Per-Alternative EMVs:'}
                      </span>
                      {twoWayResult.alternativeLabels.map((altLabel, aIdx) => {
                        const val = activeSelectedCell.altEmvs[aIdx];
                        if (val === undefined) return null;
                        const isWin = aIdx === activeSelectedCell.bestAltIndex;
                        return (
                          <span
                            key={aIdx}
                            className={`font-mono-num tabular-nums ${
                              isWin ? 'font-bold text-[#122D4A]' : 'text-[#4A5E73]'
                            }`}
                          >
                            {isWin ? '★ ' : ''}
                            {altLabel}:{' '}
                            <span dir="ltr">
                              {val.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* VIEW 2: CROSS-DISTRIBUTION × ALTERNATIVE EMV MATRIX */}
      {viewMode === 'cross-dist' && (
        <div className="space-y-5">
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 flex flex-wrap items-end justify-between gap-4">
            {builderMode === 'matrix' ? (
              <label className="text-xs">
                <span className="block font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? 'حالة السوق المُختبرة لإزاحة التوزيع:'
                    : 'Target Market State to Shift Distribution:'}
                </span>
                <select
                  value={safeCrossStateIdx}
                  onChange={(e) => setCrossStateIdx(Number(e.target.value))}
                  className="py-1.5 px-3 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none"
                >
                  {matrix.states.map((st, idx) => (
                    <option key={idx} value={idx}>
                      {st.name} ({(st.probability * 100).toFixed(1)}%)
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              safeCrossChance && (
                <div className="flex flex-wrap items-end gap-3">
                  <label className="text-xs">
                    <span className="block font-semibold text-[#122D4A] mb-1">
                      {isAr ? 'عقدة الفرصة (○):' : 'Chance Node (○):'}
                    </span>
                    <select
                      value={safeCrossChance.id}
                      onChange={(e) => {
                        setCrossChanceId(e.target.value);
                        setCrossBranchIdx(0);
                      }}
                      className="py-1.5 px-3 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A]"
                    >
                      {chanceNodes.map((cn) => (
                        <option key={cn.id} value={cn.id}>
                          {cn.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs">
                    <span className="block font-semibold text-[#122D4A] mb-1">
                      {isAr ? 'الفرع المُزاح (ΔP):' : 'Target Branch (ΔP):'}
                    </span>
                    <select
                      value={safeCrossBranchIdx}
                      onChange={(e) => setCrossBranchIdx(Number(e.target.value))}
                      className="py-1.5 px-3 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A]"
                    >
                      {safeCrossChance.branches.map((br) => (
                        <option key={br.id} value={br.index}>
                          {br.label} ({(br.probability * 100).toFixed(1)}%)
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )
            )}

            <div className="text-xs text-[#4A5E73] font-mono-num tabular-nums">
              {isAr ? 'الأساس:' : 'Baseline:'}{' '}
              <strong className="text-[#122D4A]">
                {crossDistResult.baselineDecisionLabel}
              </strong>{' '}
              (EMV* ={' '}
              <span dir="ltr">
                {crossDistResult.baselineEmvStar.toLocaleString('en-US', {
                  maximumFractionDigits: 0,
                })}
              </span>
              )
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E3E0D8]">
            <table className="w-full text-xs border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'إزاحة ΔP' : 'Shift ΔP'}
                  </th>
                  <th className="py-2.5 px-3 text-start font-semibold">
                    {isAr ? 'توزيع الاحتمالات الناتج' : 'Resulting Distribution'}
                  </th>
                  {crossDistResult.alternativeLabels.map((altLabel, aIdx) => (
                    <th key={aIdx} className="py-2.5 px-3 text-center font-semibold">
                      EMV: {compactName(altLabel, 18)}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 text-center font-semibold">EMV*</th>
                  <th className="py-2.5 px-3 text-center font-semibold">ΔEMV*</th>
                  <th className="py-2.5 px-3 text-center font-semibold">EVPI</th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'تطبيق' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E0D8]">
                {crossDistResult.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      row.isBaseline
                        ? 'bg-[#FFF8E1]'
                        : row.decisionSwitched
                        ? 'bg-[#FAF9F6]'
                        : 'hover:bg-[#FAF9F6]'
                    }
                  >
                    <td
                      dir="ltr"
                      className="py-2.5 px-3 text-center font-mono-num tabular-nums font-bold text-[#122D4A] whitespace-nowrap"
                    >
                      {row.isBaseline
                        ? '0% (Base)'
                        : `${row.delta >= 0 ? '+' : ''}${(row.delta * 100).toFixed(0)}%`}
                    </td>

                    <td className="py-2.5 px-3 font-mono-num tabular-nums text-[11px] text-[#3B4E62]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {row.distribution.map((d, dIdx) => (
                          <span key={dIdx} className="whitespace-nowrap">
                            {compactName(d.label, 12)}:{' '}
                            <strong className="text-[#122D4A]">
                              {(d.probability * 100).toFixed(0)}%
                            </strong>
                            {dIdx < row.distribution.length - 1 ? ' ·' : ''}
                          </span>
                        ))}
                      </div>
                    </td>

                    {row.altEmvs.map((val, aIdx) => {
                      const isWinner = aIdx === row.bestAltIndex;
                      return (
                        <td
                          key={aIdx}
                          dir="ltr"
                          className={`py-2.5 px-3 text-center font-mono-num tabular-nums ${
                            isWinner
                              ? 'bg-[#EEF8F1] font-bold text-[#122D4A]'
                              : val < 0
                              ? 'text-[#C5221F]'
                              : 'text-[#4A5E73]'
                          }`}
                        >
                          {isWinner ? (
                            <span className="inline-flex items-center gap-1">
                              <span aria-hidden="true">
                                {row.decisionSwitched ? '⇄' : '★'}
                              </span>
                              <span>
                                {val.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                              </span>
                            </span>
                          ) : (
                            val.toLocaleString('en-US', { maximumFractionDigits: 0 })
                          )}
                        </td>
                      );
                    })}

                    <td
                      dir="ltr"
                      className="py-2.5 px-3 text-center font-mono-num tabular-nums font-bold text-[#137333]"
                    >
                      {row.emvStar.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>

                    <td
                      dir="ltr"
                      className={`py-2.5 px-3 text-center font-mono-num tabular-nums font-semibold ${
                        row.deltaEmvStar > 0
                          ? 'text-[#137333]'
                          : row.deltaEmvStar < 0
                          ? 'text-[#C5221F]'
                          : 'text-[#5A6B7C]'
                      }`}
                    >
                      {row.deltaEmvStar >= 0 ? '+' : ''}
                      {row.deltaEmvStar.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>

                    <td
                      dir="ltr"
                      className="py-2.5 px-3 text-center font-mono-num tabular-nums font-semibold text-[#9E7823]"
                    >
                      {row.evpi.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      {row.isBaseline ? (
                        <span className="text-[11px] font-semibold text-[#7A5B11]">
                          {isAr ? 'الحالي' : 'Current'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplyCrossRow(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>{isAr ? 'تطبيق' : 'Apply'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

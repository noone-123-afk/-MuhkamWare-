import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Download,
  FileSpreadsheet,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  type DecisionTreeNode,
  type PayoffMatrixInput,
} from '../utils/decisionTreeSolver';
import {
  buildMonteCarloBatchCsv,
  DEFAULT_MONTE_CARLO_BATCHES,
  type MonteCarloBatchConfig,
  type MonteCarloBatchScenarioSummary,
  runDecisionTreeMonteCarloBatchRunner,
  type StochasticDistributionType,
} from '../utils/decisionTreeMonteCarlo';
import { ChkSheetPanel } from './ChkSheetPanel';
import { InfoTooltip } from './InfoTooltip';

interface DecisionMonteCarloBatchPanelProps {
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  customTree: DecisionTreeNode;
  studyCost: number;
  currency: string;
  isTreeValid: boolean;
  isAr: boolean;
}

const DIST_LABELS: Record<
  StochasticDistributionType,
  { ar: string; en: string }
> = {
  pert: { ar: 'Beta-PERT', en: 'Beta-PERT' },
  triangular: { ar: 'مثلثي (Triangular)', en: 'Triangular' },
  normal: { ar: 'طبيعي (Normal)', en: 'Normal (Gaussian)' },
  uniform: { ar: 'منتظم (Uniform)', en: 'Uniform' },
};

const ALT_PALETTE = ['#122D4A', '#137333', '#0B5394', '#9E7823', '#7A3E9D', '#C5221F'];

export const DecisionMonteCarloBatchPanel: React.FC<
  DecisionMonteCarloBatchPanelProps
> = ({
  builderMode,
  matrix,
  customTree,
  studyCost,
  currency,
  isTreeValid,
  isAr,
}) => {
  const [batches, setBatches] = useState<MonteCarloBatchConfig[]>(
    DEFAULT_MONTE_CARLO_BATCHES
  );
  const [targetThreshold, setTargetThreshold] = useState<number>(0);
  const [runVersion, setRunVersion] = useState<number>(1);
  const [inspectedBatchIdx, setInspectedBatchIdx] = useState<number>(0);

  const batchResult = useMemo(() => {
    void runVersion;
    if (!isTreeValid) return null;
    return runDecisionTreeMonteCarloBatchRunner({
      builderMode,
      matrix,
      customTree,
      studyCost,
      targetThreshold,
      batches,
    });
  }, [
    runVersion,
    isTreeValid,
    builderMode,
    matrix,
    customTree,
    studyCost,
    targetThreshold,
    batches,
  ]);

  if (!isTreeValid || !batchResult) return null;

  const safeInspectedIdx = Math.min(
    inspectedBatchIdx,
    Math.max(0, batchResult.batches.length - 1)
  );
  const inspectedBatch: MonteCarloBatchScenarioSummary | undefined =
    batchResult.batches[safeInspectedIdx];

  const updateBatch = (
    idx: number,
    patch: Partial<MonteCarloBatchConfig>
  ) => {
    setBatches((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const addBatch = () => {
    if (batches.length >= 6) return;
    const nextIdx = batches.length + 1;
    setBatches((prev) => [
      ...prev,
      {
        id: `batch-custom-${Date.now()}`,
        nameAr: `دفعة ${nextIdx}: سيناريو مخصص`,
        nameEn: `Batch ${nextIdx}: Custom Sensitivity`,
        trials: 1000,
        seed: 400000 + nextIdx * 7919,
        distribution: 'pert',
        payoffVolatilityPct: 25,
        probabilityConcentrationK: 12,
        studyCostVolatilityPct: 10,
        perturbZeroPayoffs: false,
      },
    ]);
  };

  const removeBatch = (idx: number) => {
    if (batches.length <= 1) return;
    setBatches((prev) => prev.filter((_, i) => i !== idx));
    setInspectedBatchIdx(0);
  };

  const handleExportBatchCsv = () => {
    if (!batchResult.valid) return;
    const csv = buildMonteCarloBatchCsv(batchResult, currency, isAr);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-mc-batch-sensitivity-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportBatchJson = () => {
    if (!batchResult.valid) return;
    const payload = {
      platform: 'MuhkamWare',
      module: 'decision-tree-monte-carlo-batch-runner',
      generatedAt: new Date().toISOString(),
      currency,
      builderMode,
      studyCost,
      targetThreshold,
      baseline: {
        winner: batchResult.baselineAnalysis.bestRootDecisionLabel,
        emvStar: batchResult.baselineAnalysis.emvStar,
        eppi: batchResult.baselineAnalysis.eppi,
        evpi: batchResult.baselineAnalysis.evpi,
      },
      batches: batchResult.batches.map((b) => ({
        ...b,
        emvStarSamples: undefined,
        evpiSamples: undefined,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-mc-batch-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Compute global range for EMV* & EVPI percentile box-whisker SVG
  const allEmvBounds = batchResult.batches.flatMap((b) => [
    b.emvStarP5,
    b.emvStarP95,
    b.deterministicEmvStar,
  ]);
  const emvMin =
    allEmvBounds.length > 0 ? Math.min(...allEmvBounds) : 0;
  const emvMax =
    allEmvBounds.length > 0 ? Math.max(...allEmvBounds) : 1;
  const emvSpan = Math.max(1, emvMax - emvMin);

  return (
    <section className="bg-white border border-[#E3E0D8] p-6 space-y-6">
      {/* Header & Global Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0B5394] mb-1">
            <Layers className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? 'منفّذ دفعات محاكاة مونت كارلو لاختبار حساسية الشجرة الكاملة'
                : 'Stochastic Batch Runner · Full Decision-Tree Sensitivity Suite'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#122D4A] flex items-center">
            <span>
              {isAr
                ? 'مختبر الدفعات المتعددة لعدم اليقين العشوائي (Dirichlet + PERT / Triangular / Normal)'
                : 'Multi-Batch Stochastic Sensitivity Runner (Dirichlet Probabilities + Payoff Distributions)'}
            </span>
            <InfoTooltip
              text={
                isAr
                  ? 'يعيد حل شجرة القرارات بالكامل في كل محاكاة عبر سحب احتمالات من سمبلكس ديريكليه (ΣP=1.0) وعوائد عشوائية، لقياس معدل انقلاب القرار وتشتت EMV* و EVPI.'
                  : 'Re-solves backward induction on every trial using Dirichlet simplex probability draws (ΣP=1.0) and stochastic payoff distributions to measure policy flip rate, EMV* VaR, and EVPI shifts.'
              }
            />
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'صمّم دفعات اختبار متدرجة التقلب لمقارنة استقرار القرار الأمثل وتأثير عدم اليقين على EVPI وتحديد المتغيرات الأكثر تأثيراً (Spearman).'
              : 'Configure multi-regime uncertainty batches to stress-test optimal decision stability, EVPI sensitivity, and rank-order risk drivers.'}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2 text-xs shrink-0">
          <label>
            <span className="block font-semibold text-[#122D4A] mb-1">
              {isAr ? `عتبة صافي EMV (${currency})` : `Net EMV Threshold (${currency})`}
            </span>
            <input
              type="number"
              step="any"
              value={targetThreshold}
              onChange={(e) => setTargetThreshold(Number(e.target.value || 0))}
              className="w-32 py-1.5 px-2.5 text-center font-mono-num font-bold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] focus:border-[#122D4A] focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setRunVersion((v) => v + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isAr ? 'تشغيل الدفعات' : 'Run Batch Suite'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportBatchCsv}
            disabled={!batchResult.valid}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-40"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#137333]" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportBatchJson}
            disabled={!batchResult.valid}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-[#0B5394]" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Layer 1: Batch Configuration Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#122D4A]">
            {isAr
              ? '1. جدول إعداد دفعات المحاكاة (وحدات الإدخال الإلزامية)'
              : '1. Batch Experiment Matrix (Mandatory Units)'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addBatch}
              disabled={batches.length >= 6}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة دفعة' : 'Add Batch'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBatches(DEFAULT_MONTE_CARLO_BATCHES);
                setInspectedBatchIdx(0);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-[#E3E0D8] bg-white hover:border-[#122D4A] text-[#5A6B7C]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? 'إعادة الافتراضي' : 'Reset Presets'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                <th className="py-2 px-2.5 text-start font-semibold">
                  {isAr ? 'اسم الدفعة' : 'Batch Label'}
                </th>
                <th className="py-2 px-2 text-center font-semibold">
                  {isAr ? 'التوزيع العشوائي' : 'Distribution'}
                </th>
                <th className="py-2 px-2 text-center font-semibold">
                  {isAr ? 'التجارب (N)' : 'Trials (N)'}
                </th>
                <th className="py-2 px-2 text-center font-semibold">
                  {isAr ? 'تقلب العوائد (±%)' : 'Payoff Spread (±%)'}
                </th>
                <th className="py-2 px-2 text-center font-semibold">
                  {isAr ? 'تركيز الاحتمال (κ)' : 'Dirichlet κ'}
                </th>
                <th className="py-2 px-2 text-center font-semibold">
                  {isAr ? 'تقلب الدراسة (±%)' : 'Study σ (±%)'}
                </th>
                <th className="py-2 px-2 text-center font-semibold">
                  {isAr ? 'البذرة (Seed)' : 'Seed'}
                </th>
                <th className="py-2 px-2 text-center font-semibold w-10">
                  {isAr ? 'حذف' : 'Del'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
              {batches.map((b, idx) => (
                <tr key={b.id} className="hover:bg-[#FAF9F6]">
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={isAr ? b.nameAr : b.nameEn}
                      onChange={(e) =>
                        updateBatch(
                          idx,
                          isAr ? { nameAr: e.target.value } : { nameEn: e.target.value }
                        )
                      }
                      className="w-full min-w-[170px] px-2 py-1 text-xs font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <select
                      value={b.distribution}
                      onChange={(e) =>
                        updateBatch(idx, {
                          distribution: e.target.value as StochasticDistributionType,
                        })
                      }
                      className="px-2 py-1 text-xs font-medium text-[#122D4A] bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                    >
                      {(Object.keys(DIST_LABELS) as StochasticDistributionType[]).map(
                        (dist) => (
                          <option key={dist} value={dist}>
                            {isAr ? DIST_LABELS[dist].ar : DIST_LABELS[dist].en}
                          </option>
                        )
                      )}
                    </select>
                  </td>
                  <td className="p-1.5 text-center">
                    <input
                      type="number"
                      min={100}
                      max={10000}
                      step={100}
                      value={b.trials}
                      onChange={(e) =>
                        updateBatch(idx, { trials: Number(e.target.value) })
                      }
                      className={`w-20 py-1 px-1.5 text-center font-mono-num border focus:outline-none ${
                        !Number.isInteger(b.trials) || b.trials < 100 || b.trials > 10000
                          ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                          : 'bg-[#EEF4FB] border-[#D3E0EE] text-[#0B5394]'
                      }`}
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <input
                      type="number"
                      min={0}
                      max={200}
                      step={1}
                      value={b.payoffVolatilityPct}
                      onChange={(e) =>
                        updateBatch(idx, {
                          payoffVolatilityPct: Number(e.target.value),
                        })
                      }
                      className={`w-20 py-1 px-1.5 text-center font-mono-num border focus:outline-none ${
                        !Number.isFinite(b.payoffVolatilityPct) ||
                        b.payoffVolatilityPct < 0 ||
                        b.payoffVolatilityPct > 200
                          ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                          : 'bg-white border-[#E3E0D8] text-[#122D4A]'
                      }`}
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <input
                      type="number"
                      min={0.5}
                      step={1}
                      value={b.probabilityConcentrationK}
                      onChange={(e) =>
                        updateBatch(idx, {
                          probabilityConcentrationK: Number(e.target.value),
                        })
                      }
                      className={`w-20 py-1 px-1.5 text-center font-mono-num border focus:outline-none ${
                        !Number.isFinite(b.probabilityConcentrationK) ||
                        b.probabilityConcentrationK <= 0
                          ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                          : 'bg-white border-[#E3E0D8] text-[#122D4A]'
                      }`}
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <input
                      type="number"
                      min={0}
                      max={200}
                      step={1}
                      value={b.studyCostVolatilityPct}
                      onChange={(e) =>
                        updateBatch(idx, {
                          studyCostVolatilityPct: Number(e.target.value),
                        })
                      }
                      className={`w-20 py-1 px-1.5 text-center font-mono-num border focus:outline-none ${
                        !Number.isFinite(b.studyCostVolatilityPct) ||
                        b.studyCostVolatilityPct < 0
                          ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                          : 'bg-white border-[#E3E0D8] text-[#122D4A]'
                      }`}
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <input
                      type="number"
                      step={1}
                      value={b.seed}
                      onChange={(e) =>
                        updateBatch(idx, { seed: Number(e.target.value || 1) })
                      }
                      className="w-24 py-1 px-1.5 text-center font-mono-num bg-white border border-[#E3E0D8] text-[#5A6B7C] focus:border-[#122D4A] focus:outline-none"
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => removeBatch(idx)}
                      disabled={batches.length <= 1}
                      className="p-1 text-[#5A6B7C] hover:text-[#C5221F] disabled:opacity-30"
                      aria-label={isAr ? 'حذف الدفعة' : 'Remove batch'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Layer 4: Self-Check Sheet */}
      <ChkSheetPanel report={batchResult.chkReport} compact />

      {/* Layer 3: Outputs & Charts */}
      {batchResult.valid && batchResult.batches.length > 0 && (
        <div className="space-y-6">
          {/* Batch Summary Table */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? '2. مقارنة مخرجات الدفعات واستقرار القرار الاستراتيجي (انقر صفاً للتفصيل)'
                  : '2. Cross-Batch Sensitivity Summary (Click a batch row to inspect drivers)'}
              </p>
              <span className="text-[11px] font-mono-num text-[#5A6B7C]">
                {isAr
                  ? `زمن التشغيل: ${batchResult.executionMs} ms`
                  : `Batch runtime: ${batchResult.executionMs} ms`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2 px-3 text-start font-semibold">
                      {isAr ? 'الدفعة' : 'Batch'}
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      {isAr ? `متوسط EMV* (${currency})` : `Mean EMV* (${currency})`}
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      P5 .. P95 (EMV*)
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      {isAr ? `متوسط Net EMV` : `Mean Net EMV`}
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      {isAr ? `متوسط EVPI (P95)` : `Mean EVPI (P95)`}
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      {isAr ? 'احتمال انقلاب القرار' : 'Policy Flip Rate'}
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      {isAr ? 'مخاطرة أقل من العتبة' : 'P(Net < Thr)'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                  {batchResult.batches.map((b, idx) => {
                    const selected = idx === safeInspectedIdx;
                    return (
                      <tr
                        key={b.batchId}
                        onClick={() => setInspectedBatchIdx(idx)}
                        className={`cursor-pointer transition-colors ${
                          selected ? 'bg-[#EEF4FB]' : 'hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="inspected-mc-batch"
                              checked={selected}
                              onChange={() => setInspectedBatchIdx(idx)}
                            />
                            <div>
                              <p>{isAr ? b.nameAr : b.nameEn}</p>
                              <p className="text-[10px] font-mono-num text-[#5A6B7C]">
                                {b.trials.toLocaleString('en-US')} trials ·{' '}
                                {b.distribution.toUpperCase()} · ±{b.payoffVolatilityPct}% · κ=
                                {b.probabilityConcentrationK}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          dir="ltr"
                          className="py-2.5 px-2.5 text-center font-mono-num font-bold text-[#122D4A]"
                        >
                          {b.emvStarMean.toLocaleString('en-US', {
                            maximumFractionDigits: 0,
                          })}
                        </td>
                        <td
                          dir="ltr"
                          className="py-2.5 px-2.5 text-center font-mono-num text-[#3B4E62]"
                        >
                          {b.emvStarP5.toLocaleString('en-US', {
                            maximumFractionDigits: 0,
                          })}{' '}
                          ..{' '}
                          {b.emvStarP95.toLocaleString('en-US', {
                            maximumFractionDigits: 0,
                          })}
                        </td>
                        <td
                          dir="ltr"
                          className="py-2.5 px-2.5 text-center font-mono-num font-semibold text-[#137333]"
                        >
                          {b.netEmvMean.toLocaleString('en-US', {
                            maximumFractionDigits: 0,
                          })}
                        </td>
                        <td
                          dir="ltr"
                          className="py-2.5 px-2.5 text-center font-mono-num text-[#7A5B11]"
                        >
                          {b.evpiMean.toLocaleString('en-US', {
                            maximumFractionDigits: 0,
                          })}{' '}
                          <span className="text-[10px] text-[#5A6B7C]">
                            ({b.evpiP95.toLocaleString('en-US', { maximumFractionDigits: 0 })})
                          </span>
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-center font-mono-num font-bold ${
                            b.policySwitchRatePct >= 25
                              ? 'text-[#C5221F]'
                              : b.policySwitchRatePct >= 10
                              ? 'text-[#9E7823]'
                              : 'text-[#137333]'
                          }`}
                        >
                          {b.policySwitchRatePct}%
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-center font-mono-num font-semibold ${
                            b.probNetEmvBelowThresholdPct > 25
                              ? 'text-[#C5221F]'
                              : 'text-[#3B4E62]'
                          }`}
                        >
                          {b.probNetEmvBelowThresholdPct}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive SVG Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Chart A: EMV* P5-P50-P95 Percentile Dispersion vs Deterministic Baseline */}
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#0B5394]" />
                  <span>
                    {isAr
                      ? 'نطاق تشتت EMV* عبر الدفعات (P5 – P50 – P95)'
                      : 'EMV* Percentile Fan (P5 – P50 – P95) vs Baseline'}
                  </span>
                </h3>
                <span className="text-[10px] font-mono-num text-[#5A6B7C]">
                  Base: {batchResult.baselineAnalysis.emvStar.toLocaleString('en-US')} {currency}
                </span>
              </div>

              <svg
                viewBox="0 0 540 220"
                className="w-full h-auto bg-white border border-[#E3E0D8]"
                role="img"
                aria-label={isAr ? 'مخطط نطاق تشتت EMV*' : 'EMV* Percentile Range Chart'}
              >
                {/* Baseline vertical reference */}
                {(() => {
                  const baseX =
                    145 +
                    ((batchResult.baselineAnalysis.emvStar - emvMin) / emvSpan) * 360;
                  return (
                    <g>
                      <line
                        x1={baseX}
                        y1={16}
                        x2={baseX}
                        y2={186}
                        stroke="#9E7823"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                      />
                      <text
                        x={baseX}
                        y={12}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#7A5B11"
                        fontWeight="600"
                      >
                        EMV* Base
                      </text>
                    </g>
                  );
                })()}

                {batchResult.batches.map((b, i) => {
                  const rowH = Math.min(34, 155 / Math.max(1, batchResult.batches.length));
                  const cy = 32 + i * rowH + rowH / 2;
                  const xP5 = 145 + ((b.emvStarP5 - emvMin) / emvSpan) * 360;
                  const xP50 = 145 + ((b.emvStarP50 - emvMin) / emvSpan) * 360;
                  const xP95 = 145 + ((b.emvStarP95 - emvMin) / emvSpan) * 360;
                  const active = i === safeInspectedIdx;
                  return (
                    <g
                      key={b.batchId}
                      onClick={() => setInspectedBatchIdx(i)}
                      style={{ cursor: 'pointer' }}
                    >
                      <text
                        x={10}
                        y={cy + 3}
                        fontSize="10"
                        fill={active ? '#0B5394' : '#122D4A'}
                        fontWeight={active ? '700' : '500'}
                      >
                        {(isAr ? b.nameAr : b.nameEn).slice(0, 22)}
                      </text>
                      <line
                        x1={xP5}
                        y1={cy}
                        x2={xP95}
                        y2={cy}
                        stroke={active ? '#0B5394' : '#7C93AA'}
                        strokeWidth={active ? 5 : 3.5}
                        strokeLinecap="round"
                      />
                      <circle cx={xP5} cy={cy} r={4} fill="#C5221F" />
                      <circle cx={xP50} cy={cy} r={5} fill="#122D4A" />
                      <circle cx={xP95} cy={cy} r={4} fill="#137333" />
                    </g>
                  );
                })}

                <text x={145} y={208} fontSize="9" fill="#5A6B7C" textAnchor="start">
                  Min: {Math.round(emvMin).toLocaleString('en-US')}
                </text>
                <text x={505} y={208} fontSize="9" fill="#5A6B7C" textAnchor="end">
                  Max: {Math.round(emvMax).toLocaleString('en-US')}
                </text>
              </svg>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#5A6B7C]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C5221F] inline-block" />
                  <span>P5 (VaR 95%)</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#122D4A] inline-block" />
                  <span>P50 ({isAr ? 'الوسيط' : 'Median'})</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#137333] inline-block" />
                  <span>P95</span>
                </span>
              </div>
            </div>

            {/* Chart B: Stochastic Sensitivity Drivers (Spearman Rank Correlation) */}
            {inspectedBatch && (
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-[#137333]" />
                    <span>
                      {isAr
                        ? 'محركات الحساسية العشوائية (ارتباط سبيرمان بـ EMV*)'
                        : 'Stochastic Sensitivity Drivers (Spearman ρ vs EMV*)'}
                    </span>
                  </h3>
                  <span className="text-[10px] font-semibold text-[#0B5394]">
                    {isAr ? inspectedBatch.nameAr : inspectedBatch.nameEn}
                  </span>
                </div>

                <div className="space-y-2 bg-white border border-[#E3E0D8] p-3">
                  {inspectedBatch.topDrivers.slice(0, 6).map((drv) => {
                    const absCorr = Math.min(1, Math.abs(drv.spearmanWithEmvStar));
                    const isPositive = drv.spearmanWithEmvStar >= 0;
                    return (
                      <div key={drv.id} className="space-y-0.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[#122D4A] truncate max-w-[68%]">
                            {drv.label}
                          </span>
                          <span
                            dir="ltr"
                            className={`font-mono-num font-bold ${
                              isPositive ? 'text-[#137333]' : 'text-[#C5221F]'
                            }`}
                          >
                            ρ(EMV*)={drv.spearmanWithEmvStar > 0 ? '+' : ''}
                            {drv.spearmanWithEmvStar.toFixed(2)} · ρ(EVPI)=
                            {drv.spearmanWithEvpi > 0 ? '+' : ''}
                            {drv.spearmanWithEvpi.toFixed(2)}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#EFECE4] overflow-hidden">
                          <div
                            className="h-full transition-all duration-300"
                            style={{
                              width: `${Math.max(4, absCorr * 100)}%`,
                              backgroundColor: isPositive ? '#137333' : '#C5221F',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {inspectedBatch.topDrivers.length === 0 && (
                    <p className="text-xs text-[#5A6B7C]">
                      {isAr
                        ? 'لا توجد متغيرات متذبذبة كافية لحساب ارتباط سبيرمان.'
                        : 'Insufficient parameter variance to compute Spearman rank drivers.'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Alternative Win-Rate & Stability Strip for Inspected Batch */}
          {inspectedBatch && (
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#122D4A]">
                  {isAr
                    ? `3. تفوق البدائل تحت عدم اليقين — ${inspectedBatch.nameAr}`
                    : `3. Alternative Win-Rate & EMV Stability — ${inspectedBatch.nameEn}`}
                </h3>
                <span className="text-[11px] font-mono-num text-[#5A6B7C]">
                  {isAr ? 'البديل الأساسي:' : 'Deterministic Winner:'}{' '}
                  <strong className="text-[#122D4A]">
                    {inspectedBatch.deterministicWinner}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {inspectedBatch.alternativeStats.map((alt, idx) => (
                  <div
                    key={alt.label}
                    className="bg-white border border-[#E3E0D8] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#122D4A] truncate">
                        {alt.label}
                      </span>
                      <span
                        className="text-xs font-mono-num font-bold"
                        style={{ color: ALT_PALETTE[idx % ALT_PALETTE.length] }}
                      >
                        {alt.winRatePct}% {isAr ? 'فوز' : 'Win'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#EFECE4]">
                      <div
                        className="h-full"
                        style={{
                          width: `${Math.min(100, alt.winRatePct)}%`,
                          backgroundColor: ALT_PALETTE[idx % ALT_PALETTE.length],
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#5A6B7C]">
                      <span>
                        Mean: {alt.meanEmv.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </span>
                      <span>
                        P5..P95: {alt.p5.toLocaleString('en-US', { maximumFractionDigits: 0 })}..
                        {alt.p95.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default DecisionMonteCarloBatchPanel;

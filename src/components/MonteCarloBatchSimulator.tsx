import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Dice5,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_MC_BATCH_INPUT,
  getSpecMoments,
  runMonteCarloBatchSimulation,
  type BatchDistributionType,
  type MonteCarloBatchInput,
  type StochasticVarSpec,
} from '../utils/monteCarloBatchSolver';
import {
  buildChkSuite,
  evaluateChk04UnitConsistency,
  evaluateChk05NonNegativity,
  type ChkRuleResult,
} from '../utils/chkEngine';
import { ChkSheetPanel } from './ChkSheetPanel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';
import {
  MonteCarloDistributionChart,
  type DistributionChartBin,
} from './MonteCarloDistributionChart';
import { LatexEquationBox } from './LatexMath';

type BatchPresetId = 'balanced' | 'lead-time-risk' | 'demand-surge';

const BATCH_PRESETS: Record<
  BatchPresetId,
  { labelAr: string; labelEn: string; input: Omit<MonteCarloBatchInput, 'runNonce'> }
> = {
  balanced: {
    labelAr: 'مصنع متوازن (افتراضي)',
    labelEn: 'Balanced Plant (Default)',
    input: { ...DEFAULT_MC_BATCH_INPUT },
  },
  'lead-time-risk': {
    labelAr: 'تذبذب شديد في زمن المورد',
    labelEn: 'Volatile Supplier Lead Time',
    input: {
      demand: {
        distribution: 'normal',
        mean: 110,
        stdDev: 14,
        min: 80,
        mode: 110,
        max: 145,
      },
      leadTime: {
        distribution: 'triangular',
        mean: 9,
        stdDev: 3,
        min: 4,
        mode: 7,
        max: 18,
      },
      batchQty: 2000,
      reorderPoint: 1150,
      holdingCostAnnual: 16,
      stockoutCostPerUnit: 45,
      batches: 5000,
      seedMode: 'fixed',
    },
  },
  'demand-surge': {
    labelAr: 'ذروة طلب عشوائي واسع',
    labelEn: 'Wide Demand Surge',
    input: {
      demand: {
        distribution: 'triangular',
        mean: 165,
        stdDev: 40,
        min: 85,
        mode: 145,
        max: 290,
      },
      leadTime: {
        distribution: 'uniform',
        mean: 5,
        stdDev: 1.15,
        min: 3,
        mode: 5,
        max: 7,
      },
      batchQty: 2400,
      reorderPoint: 1200,
      holdingCostAnnual: 12,
      stockoutCostPerUnit: 50,
      batches: 5000,
      seedMode: 'fixed',
    },
  },
};

function DistributionBadgeLabel(dist: BatchDistributionType, isAr: boolean): string {
  if (dist === 'normal') return isAr ? 'طبيعي (Normal)' : 'Normal';
  if (dist === 'triangular') return isAr ? 'مثلثي (Triangular)' : 'Triangular';
  return isAr ? 'منتظم (Uniform)' : 'Uniform';
}

export const MonteCarloBatchSimulator: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [input, setInput] = useState<MonteCarloBatchInput>(DEFAULT_MC_BATCH_INPUT);
  const [showAllSampleRows, setShowAllSampleRows] = useState(false);

  const result = useMemo(() => runMonteCarloBatchSimulation(input), [input]);

  const demandMoments = useMemo(() => getSpecMoments(input.demand), [input.demand]);
  const leadMoments = useMemo(() => getSpecMoments(input.leadTime), [input.leadTime]);

  const updateDemand = (patch: Partial<StochasticVarSpec>) => {
    setInput((prev) => ({
      ...prev,
      demand: { ...prev.demand, ...patch },
    }));
  };

  const updateLeadTime = (patch: Partial<StochasticVarSpec>) => {
    setInput((prev) => ({
      ...prev,
      leadTime: { ...prev.leadTime, ...patch },
    }));
  };

  const applyPreset = (presetId: BatchPresetId) => {
    setInput({
      ...BATCH_PRESETS[presetId].input,
      runNonce: input.runNonce || 0,
    });
  };

  const handleRerun = () => {
    setInput((prev) => ({
      ...prev,
      seedMode: 'live',
      runNonce: (prev.runNonce || 0) + 1,
    }));
  };

  const handleReset = () => {
    setInput(DEFAULT_MC_BATCH_INPUT);
  };

  const handleApplyP95Rop = () => {
    if (!result.validation.valid) return;
    setInput((prev) => ({
      ...prev,
      reorderPoint: Math.ceil(result.recommendedRop95),
    }));
  };

  const chkSuite = useMemo(() => {
    const paramChecks: Array<{
      labelAr: string;
      labelEn: string;
      value: number;
      strictlyPositive?: boolean;
    }> = [
      {
        labelAr: 'متوسط الطلب اليومي',
        labelEn: 'Daily Demand Mean',
        value: demandMoments.mean,
        strictlyPositive: false,
      },
      {
        labelAr: 'متوسط زمن التوريد (أيام)',
        labelEn: 'Lead Time Mean (d)',
        value: leadMoments.mean,
        strictlyPositive: true,
      },
      {
        labelAr: 'حجم دفعة الطلب (Q)',
        labelEn: 'Batch Qty (Q)',
        value: input.batchQty,
        strictlyPositive: true,
      },
      {
        labelAr: 'نقطة إعادة الطلب (ROP)',
        labelEn: 'Reorder Point (ROP)',
        value: input.reorderPoint,
        strictlyPositive: false,
      },
      {
        labelAr: 'تكلفة الاحتفاظ (H)',
        labelEn: 'Holding Cost (H)',
        value: input.holdingCostAnnual,
        strictlyPositive: false,
      },
      {
        labelAr: 'عقوبة العجز (B)',
        labelEn: 'Stockout Penalty (B)',
        value: input.stockoutCostPerUnit,
        strictlyPositive: false,
      },
    ];

    const chk05 = evaluateChk05NonNegativity(paramChecks);
    const chk04 = evaluateChk04UnitConsistency({
      inputUnitLabelAr: 'وحدة/يوم × يوم توريد',
      inputUnitLabelEn: 'Units/day × Lead-Time Days',
      normalizedUnitLabelAr: 'طلب مركب D_L لكل دورة توريد',
      normalizedUnitLabelEn: 'Compound D_L Units/Cycle',
      isNormalized: result.validation.valid,
    });

    const meanDeltaPct =
      result.theoreticalMeanDL > 0
        ? (Math.abs(result.simMeanDL - result.theoreticalMeanDL) / result.theoreticalMeanDL) * 100
        : 0;
    const convergenceOk = result.validation.valid && meanDeltaPct <= 5.0;

    const chk03Convergence: ChkRuleResult = {
      id: 'CHK-03',
      titleAr: 'تقارب المتوسط الإحصائي (Monte Carlo Convergence)',
      titleEn: 'Monte Carlo Mean Convergence (≤ 5%)',
      detailAr: !result.validation.valid
        ? 'تعذر فحص التقارب بسبب مدخلات توزيع غير صالحة.'
        : convergenceOk
        ? `الفرق بين متوسط المحاكاة (${result.simMeanDL}) والمتوسط النظري (${result.theoreticalMeanDL}) هو ${meanDeltaPct.toFixed(2)}% (ضمن هامش 5%).`
        : `انحراف المحاكاة عن النظرية بلغ ${meanDeltaPct.toFixed(2)}%؛ يُنصح بزيادة عدد الدفعات إلى 10,000.`,
      detailEn: !result.validation.valid
        ? 'Convergence check skipped due to invalid distribution bounds.'
        : convergenceOk
        ? `Simulated mean (${result.simMeanDL}) matches theoretical μ_d·μ_L (${result.theoreticalMeanDL}) within ${meanDeltaPct.toFixed(2)}% (≤ 5%).`
        : `Simulation drift reached ${meanDeltaPct.toFixed(2)}%; increase batch runs to 10,000.`,
      measuredLabelAr: result.validation.valid ? `Δ = ${meanDeltaPct.toFixed(2)}%` : 'غير صالح',
      measuredLabelEn: result.validation.valid ? `Δ = ${meanDeltaPct.toFixed(2)}%` : 'Invalid',
      status: convergenceOk ? 'pass' : 'fail',
    };

    const serviceTargetOk = result.validation.valid && result.cycleServiceLevelPct >= 90;
    const chk02Service: ChkRuleResult = {
      id: 'CHK-02',
      titleAr: 'ملاءمة نقطة إعادة الطلب ومستوى الخدمة (CSL ≥ 90%)',
      titleEn: 'ROP Adequacy & Service Level Target (CSL ≥ 90%)',
      detailAr: !result.validation.valid
        ? 'أصلح قيود التوزيعات لفحص مستوى الخدمة.'
        : serviceTargetOk
        ? `مستوى الخدمة للدورة ${result.cycleServiceLevelPct}% يحقق حد الأمان المطلوب (≥ 90%) عند ROP = ${input.reorderPoint}.`
        : `تحذير نفاد مخزون مرتفع: CSL = ${result.cycleServiceLevelPct}% (< 90%). يُنصح برفع ROP إلى ≥ ${Math.ceil(result.recommendedRop95)} وحدة.`,
      detailEn: !result.validation.valid
        ? 'Fix distribution constraints to evaluate cycle service adequacy.'
        : serviceTargetOk
        ? `Cycle service level (${result.cycleServiceLevelPct}%) satisfies target buffer (≥ 90%) at ROP = ${input.reorderPoint}.`
        : `Elevated stockout risk: CSL = ${result.cycleServiceLevelPct}% (< 90%). Consider raising ROP to ≥ ${Math.ceil(result.recommendedRop95)} units.`,
      measuredLabelAr: result.validation.valid ? `CSL = ${result.cycleServiceLevelPct}%` : 'غير صالح',
      measuredLabelEn: result.validation.valid ? `CSL = ${result.cycleServiceLevelPct}%` : 'Invalid',
      status: serviceTargetOk ? 'pass' : 'fail',
    };

    return buildChkSuite([chk05, chk04, chk03Convergence, chk02Service]);
  }, [demandMoments.mean, input, leadMoments.mean, result]);

  const chartBins = useMemo<DistributionChartBin[]>(() => {
    let cumCount = 0;
    const total = Math.max(1, result.batches);
    return result.histogram.map((b) => {
      cumCount += b.count;
      return {
        index: b.index,
        min: b.min,
        max: b.max,
        label: b.label,
        count: b.count,
        pct: b.pct,
        cumulativePct: Math.round((cumCount / total) * 1000) / 10,
        isRiskZone: b.isStockoutZone,
        isThresholdBin: b.containsRop,
      };
    });
  }, [result.histogram, result.batches]);

  const cslToneClass =
    result.cycleServiceLevelPct >= 95
      ? 'text-[#137333]'
      : result.cycleServiceLevelPct >= 85
      ? 'text-[#9E7823]'
      : 'text-[#C5221F]';

  const displayedTrials = showAllSampleRows
    ? result.sampleTrials
    : result.sampleTrials.slice(0, 10);

  return (
    <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E3E0D8]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
            <Dice5 className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? '1.2 / 3.1 محاكاة مونت كارلو للدفعات — تقلبات الطلب وزمن التوريد'
                : '1.2 / 3.1 Monte Carlo Batch Simulation — Stochastic Demand & Lead Time'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#122D4A] mt-0.5">
            {isAr
              ? 'مختبر اختبار توزيعات الطلب العشوائي وتذبذب زمن التوريد (N = 1,000 – 10,000 دورة)'
              : 'Stochastic Demand Distribution & Lead-Time Variability Batch Testbed'}
          </h3>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'نموذج مركب لمحاكاة الطلب الكلي خلال فترة التوريد D_L وقياس احتمالية نفاد المخزون، معدل التغطية، ومخزون الأمان المطلوب.'
              : 'Compound lead-time demand simulation (D_L) evaluating Cycle Service Level, Type-2 Fill Rate, variance attribution, and P95 safety stock.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="monte-carlo" variant="compact" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'محاكاة مونت كارلو للدفعات (الطلب العشوائي وزمن التوريد)'
                : 'Monte Carlo Batch Simulation (Stochastic Demand & Lead Time)'
            }
            fileName="muhkamware-monte-carlo-batch-audit"
            isValid={result.validation.valid}
            mandatoryValues={[
              input.batchQty,
              input.reorderPoint,
              demandMoments.mean,
              leadMoments.mean,
            ]}
            inputs={[
              {
                label: isAr ? 'توزيع الطلب اليومي' : 'Demand Distribution',
                value: `${DistributionBadgeLabel(input.demand.distribution, isAr)} (μ=${result.demandTheoMean}, σ=${result.demandTheoStd})`,
              },
              {
                label: isAr ? 'توزيع زمن التوريد' : 'Lead Time Distribution',
                value: `${DistributionBadgeLabel(input.leadTime.distribution, isAr)} (μ=${result.leadTimeTheoMean} d, σ=${result.leadTimeTheoStd} d)`,
              },
              {
                label: isAr ? 'كمية الدفعة (Q)' : 'Order Batch Qty (Q)',
                value: input.batchQty,
              },
              {
                label: isAr ? 'نقطة إعادة الطلب (ROP)' : 'Reorder Point (ROP)',
                value: input.reorderPoint,
              },
              {
                label: isAr ? 'عدد دورات المحاكاة (N)' : 'Simulated Batch Cycles (N)',
                value: input.batches.toLocaleString('en-US'),
              },
            ]}
            equations={[
              {
                name: 'Compound Lead-Time Demand',
                formula: 'D_L = Σ_{j=1..⌊L⌋} d_j + frac(L) · d_frac',
              },
              {
                name: 'Exact Compound Moments',
                formula: 'E[D_L] = μ_d · μ_L  |  σ_{DL} = √(μ_L · σ_d² + μ_d² · σ_L²)',
              },
              {
                name: 'Cycle Service Level & Fill Rate',
                formula: 'CSL = P(D_L ≤ ROP)  |  β = 1 − E[(D_L − ROP)^+] / Q',
              },
            ]}
            results={[
              {
                label: isAr ? 'متوسط الطلب خلال التوريد (محاكاة / نظري)' : 'Mean Lead-Time Demand (Sim / Theo)',
                value: `${result.simMeanDL} / ${result.theoreticalMeanDL}`,
              },
              {
                label: isAr ? 'مستوى الخدمة للدورة (CSL)' : 'Cycle Service Level (CSL)',
                value: `${result.cycleServiceLevelPct}%`,
              },
              {
                label: isAr ? 'معدل التغطية الكمي (Fill Rate β)' : 'Type-2 Fill Rate (β)',
                value: `${result.fillRatePct}%`,
              },
              {
                label: isAr ? 'النسبة المئوية P95 ومخزون الأمان المقترح' : 'P95 Demand & Recommended SS95',
                value: `${result.p95DL} (SS = ${result.recommendedSafetyStock95})`,
              },
              {
                label: isAr ? 'مساهمة تباين الطلب مقابل تباين التوريد' : 'Variance Share (Demand vs Lead Time)',
                value: `${result.demandVarianceSharePct}% / ${result.leadTimeVarianceSharePct}%`,
              },
            ]}
            interpretation={
              result.cycleServiceLevelPct >= 95
                ? isAr
                  ? `سياسة المخزون آمنة بمستوى خدمة ${result.cycleServiceLevelPct}% ومعدل تغطية ${result.fillRatePct}%.`
                  : `Inventory policy meets 95%+ reliability (${result.cycleServiceLevelPct}% CSL, ${result.fillRatePct}% fill rate).`
                : isAr
                ? `مستوى الخدمة ${result.cycleServiceLevelPct}% يعرض الدفعات لاحتمال عجز ${result.stockoutProbPct}%؛ يُوصى برفع نقطة إعادة الطلب إلى ${Math.ceil(result.recommendedRop95)} وحدة.`
                : `Cycle service level (${result.cycleServiceLevelPct}%) carries ${result.stockoutProbPct}% stockout risk; raising ROP to ${Math.ceil(result.recommendedRop95)} units achieves 95% service.`
            }
          />
          <button
            type="button"
            onClick={handleRerun}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isAr ? 'تشغيل عينة حية جديدة' : 'Re-run Live Batch'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#4A5E73] hover:text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعادة الافتراضي' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold text-[#5A6B7C]">
          {isAr ? 'سيناريوهات اختبار جاهزة:' : 'Stress Scenarios:'}
        </span>
        {(Object.keys(BATCH_PRESETS) as BatchPresetId[]).map((presetId) => (
          <button
            key={presetId}
            type="button"
            onClick={() => applyPreset(presetId)}
            className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors"
          >
            {isAr ? BATCH_PRESETS[presetId].labelAr : BATCH_PRESETS[presetId].labelEn}
          </button>
        ))}
      </div>

      {/* 3-Column Parameter Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Daily Demand Distribution */}
        <div className="bg-white border border-[#E3E0D8] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFECE4]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#122D4A]">
              <TrendingUp className="w-3.5 h-3.5 text-[#0B5394]" />
              <span>{isAr ? '1. توزيع الطلب اليومي (d)' : '1. Daily Demand Distribution (d)'}</span>
            </div>
            <span className="font-mono-num text-[11px] font-semibold text-[#5A6B7C]">
              μ={result.demandTheoMean} · σ={result.demandTheoStd}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['normal', 'triangular', 'uniform'] as BatchDistributionType[]).map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => updateDemand({ distribution: dist })}
                className={`py-1.5 px-2 text-[11px] font-semibold border transition-colors ${
                  input.demand.distribution === dist
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {dist === 'normal'
                  ? isAr
                    ? 'طبيعي'
                    : 'Normal'
                  : dist === 'triangular'
                  ? isAr
                    ? 'مثلثي'
                    : 'Triangular'
                  : isAr
                  ? 'منتظم'
                  : 'Uniform'}
              </button>
            ))}
          </div>

          {input.demand.distribution === 'normal' ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'المتوسط μ_d (وحدة/يوم)' : 'Mean μ_d (u/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.mean) ? input.demand.mean : ''}
                  onChange={(e) =>
                    updateDemand({
                      mean: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الانحراف σ_d' : 'Std Dev σ_d'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.stdDev) ? input.demand.stdDev : ''}
                  onChange={(e) =>
                    updateDemand({
                      stdDev: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
            </div>
          ) : input.demand.distribution === 'triangular' ? (
            <div className="grid grid-cols-3 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأدنى Min' : 'Min'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.min) ? input.demand.min : ''}
                  onChange={(e) =>
                    updateDemand({
                      min: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'المنوال Mode' : 'Mode'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.mode) ? input.demand.mode : ''}
                  onChange={(e) =>
                    updateDemand({
                      mode: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأقصى Max' : 'Max'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.max) ? input.demand.max : ''}
                  onChange={(e) =>
                    updateDemand({
                      max: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الحد الأدنى Min' : 'Min (u/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.min) ? input.demand.min : ''}
                  onChange={(e) =>
                    updateDemand({
                      min: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الحد الأقصى Max' : 'Max (u/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.demand.max) ? input.demand.max : ''}
                  onChange={(e) =>
                    updateDemand({
                      max: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
            </div>
          )}
        </div>

        {/* Card 2: Lead Time Variability Distribution */}
        <div className="bg-white border border-[#E3E0D8] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFECE4]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#122D4A]">
              <Activity className="w-3.5 h-3.5 text-[#9E7823]" />
              <span>{isAr ? '2. تقلب زمن التوريد (L أيام)' : '2. Lead Time Variability (L days)'}</span>
            </div>
            <span className="font-mono-num text-[11px] font-semibold text-[#5A6B7C]">
              μ={result.leadTimeTheoMean}d · σ={result.leadTimeTheoStd}d
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['normal', 'triangular', 'uniform'] as BatchDistributionType[]).map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => updateLeadTime({ distribution: dist })}
                className={`py-1.5 px-2 text-[11px] font-semibold border transition-colors ${
                  input.leadTime.distribution === dist
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {dist === 'normal'
                  ? isAr
                    ? 'طبيعي'
                    : 'Normal'
                  : dist === 'triangular'
                  ? isAr
                    ? 'مثلثي'
                    : 'Triangular'
                  : isAr
                  ? 'منتظم'
                  : 'Uniform'}
              </button>
            ))}
          </div>

          {input.leadTime.distribution === 'normal' ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'المتوسط μ_L (أيام)' : 'Mean μ_L (days)'}
                </span>
                <input
                  type="number"
                  min={0.25}
                  step="any"
                  value={Number.isFinite(input.leadTime.mean) ? input.leadTime.mean : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      mean: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الانحراف σ_L (أيام)' : 'Std Dev σ_L (days)'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(input.leadTime.stdDev) ? input.leadTime.stdDev : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      stdDev: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
            </div>
          ) : input.leadTime.distribution === 'triangular' ? (
            <div className="grid grid-cols-3 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأدنى Min' : 'Min (d)'}
                </span>
                <input
                  type="number"
                  min={0.25}
                  step="any"
                  value={Number.isFinite(input.leadTime.min) ? input.leadTime.min : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      min: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأرجح Mode' : 'Mode (d)'}
                </span>
                <input
                  type="number"
                  min={0.25}
                  step="any"
                  value={Number.isFinite(input.leadTime.mode) ? input.leadTime.mode : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      mode: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأقصى Max' : 'Max (d)'}
                </span>
                <input
                  type="number"
                  min={0.25}
                  step="any"
                  value={Number.isFinite(input.leadTime.max) ? input.leadTime.max : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      max: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأدنى Min (أيام)' : 'Min (days)'}
                </span>
                <input
                  type="number"
                  min={0.25}
                  step="any"
                  value={Number.isFinite(input.leadTime.min) ? input.leadTime.min : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      min: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'الأقصى Max (أيام)' : 'Max (days)'}
                </span>
                <input
                  type="number"
                  min={0.25}
                  step="any"
                  value={Number.isFinite(input.leadTime.max) ? input.leadTime.max : ''}
                  onChange={(e) =>
                    updateLeadTime({
                      max: e.target.value === '' ? Number.NaN : Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
                />
              </label>
            </div>
          )}
        </div>

        {/* Card 3: Batch Policy & Simulation Horizon */}
        <div className="bg-white border border-[#E3E0D8] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFECE4]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#122D4A]">
              <Layers className="w-3.5 h-3.5 text-[#137333]" />
              <span>{isAr ? '3. سياسة الدفعة وإعدادات المحاكاة' : '3. Batch Policy & Simulation'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4A5E73]">
                {isAr ? 'كمية الدفعة Q' : 'Batch Qty (Q)'}
              </span>
              <input
                type="number"
                min={1}
                step="any"
                value={Number.isFinite(input.batchQty) ? input.batchQty : ''}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    batchQty: e.target.value === '' ? Number.NaN : Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
              />
            </label>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold text-[#4A5E73]">
                  {isAr ? 'نقطة الطلب ROP' : 'Reorder Pt (ROP)'}
                </span>
                {result.validation.valid && (
                  <button
                    type="button"
                    onClick={handleApplyP95Rop}
                    className="text-[10px] font-semibold text-[#0B5394] hover:underline"
                  >
                    {isAr ? 'ضبط 95%' : 'Set 95%'}
                  </button>
                )}
              </div>
              <input
                type="number"
                min={0}
                step="any"
                value={Number.isFinite(input.reorderPoint) ? input.reorderPoint : ''}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    reorderPoint: e.target.value === '' ? Number.NaN : Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
              />
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4A5E73]">
                {isAr ? 'تكلفة الاحتفاظ H' : 'Holding H (/u·yr)'}
              </span>
              <input
                type="number"
                min={0}
                step="any"
                value={Number.isFinite(input.holdingCostAnnual) ? input.holdingCostAnnual : ''}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    holdingCostAnnual: e.target.value === '' ? Number.NaN : Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4A5E73]">
                {isAr ? 'عقوبة العجز B' : 'Stockout B (/u)'}
              </span>
              <input
                type="number"
                min={0}
                step="any"
                value={Number.isFinite(input.stockoutCostPerUnit) ? input.stockoutCostPerUnit : ''}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    stockoutCostPerUnit: e.target.value === '' ? Number.NaN : Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-[#FAF9F6] border border-[#D5D0C5] text-[#122D4A]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#EFECE4]">
            <div className="flex items-center gap-1">
              {([1000, 5000, 10000] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, batches: cnt }))}
                  className={`px-2 py-1 text-[11px] font-mono-num font-semibold border ${
                    input.batches === cnt
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8]'
                  }`}
                >
                  {cnt.toLocaleString('en-US')}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setInput((p) => ({
                  ...p,
                  seedMode: p.seedMode === 'fixed' ? 'live' : 'fixed',
                }))
              }
              className="text-[11px] font-semibold text-[#0B5394] hover:underline"
            >
              {input.seedMode === 'fixed'
                ? isAr
                  ? 'بذرة ثابتة (قابل للتكرار)'
                  : 'Seed: Fixed'
                : isAr
                ? 'بذرة عشوائية حية'
                : 'Seed: Live'}
            </button>
          </div>
        </div>
      </div>

      {/* Validation Alert if invalid */}
      {!result.validation.valid && (
        <div
          role="alert"
          className="bg-[#FCE8E6] border border-[#F2B8B5] p-4 flex items-start gap-2.5 text-xs text-[#C5221F]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">
              {isAr
                ? 'تنبيه: بيانات المدخلة غير متسقة رياضياً — يرجى تصحيح القيم التالية:'
                : 'Validation Alert: Mathematically inconsistent simulation parameters:'}
            </div>
            <ul className="list-disc ps-5 space-y-0.5">
              {(isAr ? result.validation.issuesAr : result.validation.issuesEn).map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Results Dashboard */}
      {result.validation.valid && (
        <>
          {/* 4 Primary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'متوسط الطلب خلال التوريد (D_L)' : 'Mean Lead-Time Demand (D_L)'}
              </div>
              <div className="text-2xl font-bold font-mono-num text-[#122D4A]">
                {result.simMeanDL.toLocaleString('en-US')}
              </div>
              <div className="text-[11px] font-mono-num text-[#4A5E73]">
                {isAr ? 'النظري μ_d·μ_L:' : 'Theoretical:'}{' '}
                <strong className="text-[#0B5394]">{result.theoreticalMeanDL.toLocaleString('en-US')}</strong>{' '}
                · σ={result.simStdDL}
              </div>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'مستوى الخدمة للدورة (CSL)' : 'Cycle Service Level (CSL)'}
              </div>
              <div className={`text-2xl font-bold font-mono-num ${cslToneClass}`}>
                {result.cycleServiceLevelPct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono-num text-[#4A5E73]">
                {isAr ? 'احتمال نفاد المخزون:' : 'Stockout Risk:'}{' '}
                <strong className={result.stockoutProbPct > 5 ? 'text-[#C5221F]' : 'text-[#137333]'}>
                  {result.stockoutProbPct.toFixed(2)}%
                </strong>{' '}
                ({result.stockoutCount}/{result.batches})
              </div>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'معدل التغطية الكمي (Fill Rate β)' : 'Type-2 Fill Rate (β)'}
              </div>
              <div className="text-2xl font-bold font-mono-num text-[#0B5394]">
                {result.fillRatePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono-num text-[#4A5E73]">
                {isAr ? 'متوسط العجز/دورة:' : 'E[Shortage]/cycle:'}{' '}
                <strong>{result.expectedShortageUnits}</strong> {isAr ? 'وحدة' : 'u'}
              </div>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'الحد المئوي P95 ومخزون الأمان' : 'P95 Demand & Safety Stock'}
              </div>
              <div className="text-2xl font-bold font-mono-num text-[#122D4A]">
                {result.p95DL.toLocaleString('en-US')}
              </div>
              <div className="text-[11px] font-mono-num text-[#4A5E73]">
                SS95: <strong className="text-[#137333]">{result.recommendedSafetyStock95}</strong> ·{' '}
                P99: <strong>{result.p99DL}</strong>
              </div>
            </div>
          </div>

          {/* Histogram + Variance Decomposition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Histogram & Density Curve (7 cols) */}
            <div className="lg:col-span-7 bg-white border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFECE4]">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#122D4A]">
                  <BarChart3 className="w-3.5 h-3.5 text-[#0B5394]" />
                  <span>
                    {isAr
                      ? 'منحنى توزيع الطلب خلال زمن التوريد مقابل نقطة إعادة الطلب (ROP)'
                      : 'Lead-Time Demand Distribution Curve vs. Reorder Point (ROP)'}
                  </span>
                </div>
              </div>

              <MonteCarloDistributionChart
                bins={chartBins}
                animationKey={`${result.seedUsed}-${result.batches}-${input.demand.distribution}-${input.leadTime.distribution}-${result.simMeanDL}`}
                totalTrials={result.batches}
                thresholdValue={input.reorderPoint}
                thresholdLabel={`ROP = ${input.reorderPoint}`}
                meanValue={result.simMeanDL}
                meanLabel={`μ = ${result.simMeanDL}`}
                safeLegendLabel={isAr ? 'آمن ≤ ROP' : 'Safe ≤ ROP'}
                riskLegendLabel={isAr ? 'نفاد مخزون > ROP' : 'Stockout > ROP'}
                curveLegendLabel={isAr ? 'منحنى الكثافة' : 'Density Curve'}
                minAxisLabel={`Min: ${result.simMinDL}`}
                maxAxisLabel={`Max: ${result.simMaxDL}`}
                centerSummaryLabel={`ROP = ${input.reorderPoint} | P50 = ${result.p50DL} | P95 = ${result.p95DL}`}
                unitLabel={isAr ? 'وحدة' : 'u'}
                isAr={isAr}
                safeZoneTextAr="مُغطى ≤ ROP"
                safeZoneTextEn="Covered ≤ ROP"
                riskZoneTextAr="عجز > ROP"
                riskZoneTextEn="Stockout > ROP"
              />
            </div>

            {/* Variance Attribution & Analytical Parity (5 cols) */}
            <div className="lg:col-span-5 bg-white border border-[#E3E0D8] p-4 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFECE4]">
                <span className="text-xs font-bold text-[#122D4A]">
                  {isAr ? 'تفكيك مصادر التباين والمطابقة النظرية' : 'Variance Attribution & Theoretical Parity'}
                </span>
              </div>

              {/* Stacked Variance Attribution Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#0B5394]">
                    {isAr ? 'تقلب الطلب (μ_L·σ_d²):' : 'Demand Volatility:'}{' '}
                    <span className="font-mono-num">{result.demandVarianceSharePct}%</span>
                  </span>
                  <span className="text-[#9E7823]">
                    {isAr ? 'تذبذب التوريد (μ_d²·σ_L²):' : 'Lead Time Var:'}{' '}
                    <span className="font-mono-num">{result.leadTimeVarianceSharePct}%</span>
                  </span>
                </div>
                <div className="w-full h-3 bg-[#EFECE4] flex overflow-hidden border border-[#D5D0C5]">
                  <div
                    style={{ width: `${result.demandVarianceSharePct}%` }}
                    className="h-full bg-[#0B5394]"
                  />
                  <div
                    style={{ width: `${result.leadTimeVarianceSharePct}%` }}
                    className="h-full bg-[#9E7823]"
                  />
                </div>
              </div>

              {/* Parity Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-[#E3E0D8] text-[11px] text-[#5A6B7C]">
                      <th className="py-1.5 px-2 text-start font-semibold">
                        {isAr ? 'المقياس' : 'Metric'}
                      </th>
                      <th className="py-1.5 px-2 text-end font-semibold">
                        {isAr ? 'نظري' : 'Analytical'}
                      </th>
                      <th className="py-1.5 px-2 text-end font-semibold">
                        {isAr ? 'محاكاة' : 'Monte Carlo'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4] font-mono-num">
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-[#122D4A]">
                        {isAr ? 'متوسط الطلب D_L' : 'Mean D_L'}
                      </td>
                      <td className="py-1.5 px-2 text-end">{result.theoreticalMeanDL}</td>
                      <td className="py-1.5 px-2 text-end font-bold text-[#122D4A]">
                        {result.simMeanDL}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-[#122D4A]">
                        {isAr ? 'الانحراف المعياري σ_DL' : 'Std Dev σ_DL'}
                      </td>
                      <td className="py-1.5 px-2 text-end">{result.theoreticalStdDL}</td>
                      <td className="py-1.5 px-2 text-end font-bold text-[#122D4A]">
                        {result.simStdDL}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-[#122D4A]">
                        {isAr ? 'مخزون الأمان 95%' : 'Safety Stock (95%)'}
                      </td>
                      <td className="py-1.5 px-2 text-end">{result.analyticalSafetyStock95}</td>
                      <td className="py-1.5 px-2 text-end font-bold text-[#137333]">
                        {result.recommendedSafetyStock95}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-[#122D4A]">
                        {isAr ? 'نقطة الطلب 95%' : 'ROP (95% Service)'}
                      </td>
                      <td className="py-1.5 px-2 text-end">{result.analyticalRop95}</td>
                      <td className="py-1.5 px-2 text-end font-bold text-[#0B5394]">
                        {result.recommendedRop95}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-[#4A5E73]">
                  {isAr ? 'التكلفة السنوية التقديرية (احتفاظ + عجز):' : 'Est. Annual Policy Cost:'}
                </span>
                <span className="font-mono-num font-bold text-[#122D4A]">
                  {result.annualizedTotalRiskCost.toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>

          {/* Sample Replenishment Batch Ledger */}
          <div className="bg-white border border-[#E3E0D8] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? `سجل عينة من الدفعات المحاكاة (أول ${displayedTrials.length} من ${result.batches.toLocaleString('en-US')} دورة)`
                  : `Sample Simulated Replenishment Cycles (First ${displayedTrials.length} of ${result.batches.toLocaleString('en-US')})`}
              </h4>
              <button
                type="button"
                onClick={() => setShowAllSampleRows((v) => !v)}
                className="text-[11px] font-semibold text-[#0B5394] hover:underline"
              >
                {showAllSampleRows
                  ? isAr
                    ? 'عرض أقل (10)'
                    : 'Show 10'
                  : isAr
                  ? 'عرض 25 دورة'
                  : 'Show 25 Cycles'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#FAF9F6] border-y border-[#E3E0D8] text-[11px] text-[#5A6B7C]">
                    <th className="py-2 px-2.5 text-start font-semibold">
                      {isAr ? 'الدورة' : 'Cycle #'}
                    </th>
                    <th className="py-2 px-2.5 text-end font-semibold">
                      {isAr ? 'زمن التوريد (يوم)' : 'Lead Time (d)'}
                    </th>
                    <th className="py-2 px-2.5 text-end font-semibold">
                      {isAr ? 'متوسط الطلب اليومي' : 'Avg Daily d'}
                    </th>
                    <th className="py-2 px-2.5 text-end font-semibold">
                      {isAr ? 'الطلب المركب D_L' : 'Lead-Time D_L'}
                    </th>
                    <th className="py-2 px-2.5 text-end font-semibold">
                      {isAr ? 'العجز (وحدة)' : 'Shortage (u)'}
                    </th>
                    <th className="py-2 px-2.5 text-center font-semibold">
                      {isAr ? 'الحالة' : 'Status'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4] font-mono-num">
                  {displayedTrials.map((row) => (
                    <tr
                      key={row.cycle}
                      className={row.stockout ? 'bg-[#FEF4F3]' : 'hover:bg-[#FAF9F6]'}
                    >
                      <td className="py-1.5 px-2.5 font-semibold text-[#122D4A]">
                        #{row.cycle}
                      </td>
                      <td className="py-1.5 px-2.5 text-end">{row.leadTimeDays.toFixed(2)}</td>
                      <td className="py-1.5 px-2.5 text-end">{row.avgDailyDemand.toFixed(1)}</td>
                      <td className="py-1.5 px-2.5 text-end font-bold text-[#122D4A]">
                        {row.leadTimeDemand.toFixed(1)}
                      </td>
                      <td
                        className={`py-1.5 px-2.5 text-end font-semibold ${
                          row.shortageUnits > 0 ? 'text-[#C5221F]' : 'text-[#5A6B7C]'
                        }`}
                      >
                        {row.shortageUnits > 0 ? row.shortageUnits.toFixed(1) : '0.0'}
                      </td>
                      <td className="py-1.5 px-2.5 text-center font-sans">
                        {row.stockout ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C5221F]">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>{isAr ? 'نفاد' : 'Stockout'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#137333]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isAr ? 'مُغطى' : 'Covered'}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* LaTeX Mathematical Formulation Reference */}
      <div className="bg-white border border-[#E3E0D8] p-4 space-y-3">
        <h4 className="text-xs font-bold text-[#122D4A]">
          {isAr
            ? 'الصياغة الرياضية المعتمدة (LaTeX Notation)'
            : 'Mathematical Formulation (LaTeX Notation)'}
        </h4>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <LatexEquationBox
            title={
              isAr
                ? '1. الطلب المركب والتباين خلال التوريد'
                : '1. Compound Lead-Time Demand & Variance'
            }
            latex={String.raw`D_L = \sum_{j=1}^{\lfloor L \rfloor} d_j + \text{frac}(L)\,d_{\text{frac}} \quad \Big| \quad \sigma_{D_L} = \sqrt{\mu_L\,\sigma_d^2 + \mu_d^2\,\sigma_L^2}`}
            plainFormula="D_L = Σd_j + frac(L)·d_frac | σ_DL = √(μ_L·σ_d² + μ_d²·σ_L²)"
            isAr={isAr}
          />
          <LatexEquationBox
            title={
              isAr
                ? '2. مستوى الخدمة للدورة ومعدل التغطية (Fill Rate β)'
                : '2. Cycle Service Level & Type-2 Fill Rate (β)'
            }
            latex={String.raw`\text{CSL} = \mathbb{P}(D_L \le \text{ROP}) \quad \Big| \quad \beta = 1 - \frac{\mathbb{E}\!\left[(D_L - \text{ROP})^+\right]}{Q}`}
            plainFormula="CSL = P(D_L <= ROP) | β = 1 - E[(D_L - ROP)+] / Q"
            isAr={isAr}
          />
        </div>
      </div>

      {/* Standardized CHK Sheet + V&V Certificate */}
      <ChkSheetPanel report={chkSuite} compact />
      <VVCertificateStrip toolId="monte-carlo" />
    </div>
  );
};

export default MonteCarloBatchSimulator;

import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import {
  type AlternativeRiskMetrics,
  runDecisionMonteCarloSimulation,
} from '../utils/decisionTreeSolver';
import { MonteCarloDistributionChart } from './MonteCarloDistributionChart';
import { InfoTooltip } from './InfoTooltip';

interface DecisionMonteCarloPanelProps {
  alternatives: AlternativeRiskMetrics[];
  isAr: boolean;
}

export const DecisionMonteCarloPanel: React.FC<DecisionMonteCarloPanelProps> = ({
  alternatives,
  isAr,
}) => {
  const [selectedAltIdx, setSelectedAltIdx] = useState(0);
  const [targetThreshold, setTargetThreshold] = useState(0);
  const [seed, setSeed] = useState(42019);
  const [customSigmas, setCustomSigmas] = useState<Record<number, number>>({});
  const [customMeans, setCustomMeans] = useState<Record<number, number>>({});

  useEffect(() => {
    setCustomSigmas({});
    setCustomMeans({});
    setSelectedAltIdx(0);
  }, [alternatives.length]);

  const distInputs = useMemo(
    () =>
      alternatives.map((alt, idx) => ({
        label: alt.label,
        mean: customMeans[idx] ?? alt.emv,
        stdDev:
          customSigmas[idx] ??
          (alt.stdDev > 0 ? alt.stdDev : Math.max(10000, Math.abs(alt.emv) * 0.15)),
      })),
    [alternatives, customMeans, customSigmas]
  );

  const mcResult = useMemo(() => {
    if (distInputs.length === 0) return null;
    return runDecisionMonteCarloSimulation({
      alternatives: distInputs,
      selectedAltIndex: selectedAltIdx,
      targetThreshold,
      trials: 10000,
      seed,
    });
  }, [distInputs, selectedAltIdx, targetThreshold, seed]);

  if (!mcResult || alternatives.length === 0) return null;

  const activeAltSummary = mcResult.altSummaries[mcResult.selectedAltIndex];

  return (
    <section className="bg-white border border-[#E3E0D8] p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0B5394] mb-1">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? 'التطوير المتقدم · محاكاة مونت كارلو (10,000 تجربة)'
                : 'Advanced Module · 10,000-Trial Stochastic Simulation'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#122D4A] flex items-center">
            <span>
              {isAr
                ? 'محاكاة مونت كارلو المدمجة لتوزيع العوائد (Normal Distribution)'
                : 'Integrated Monte Carlo Payoff Simulation (10,000 Trials)'}
            </span>
            <InfoTooltip
              text={
                isAr
                  ? 'توليد 10,000 سيناريو عشوائي وفق التوزيع الطبيعي (المتوسط μ والانحراف σ) لقياس احتمال الخسارة وتفوق كل بديل إحصائياً.'
                  : 'Generates 10,000 stochastic trials per alternative using Normal(μ, σ) to compute Value-at-Risk percentiles, loss odds, and head-to-head win rates.'
              }
            />
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'بدلاً من الاكتفاء بسيناريوهات منفصلة ثابتة، يمكنك تعديل المتوسط (μ) والانحراف المعياري (σ) لأي بديل ومحاكاة 10,000 دورة فورية.'
              : 'Go beyond discrete scenarios: tune Normal mean (μ) and standard deviation (σ) per alternative and inspect 10,000 simulated outcomes.'}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2.5 text-xs">
          <label>
            <span className="block font-semibold text-[#122D4A] mb-1">
              {isAr ? 'عتبة الخطر / التعادل:' : 'Risk Threshold:'}
            </span>
            <input
              type="number"
              step="any"
              value={targetThreshold}
              onChange={(e) => setTargetThreshold(Number(e.target.value || 0))}
              className="w-28 py-1.5 px-2.5 text-center font-mono-num font-bold bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394]"
            />
          </label>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 137)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة توليد 10,000 عينة' : 'Re-Run 10,000 Trials'}</span>
          </button>
        </div>
      </div>

      {/* Stochastic Parameters Table & Win-Rate Comparison */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
              <th className="py-2 px-3 text-start font-semibold">
                {isAr ? 'البديل (انقر للعرض في المدرج)' : 'Alternative (Click to Plot)'}
              </th>
              <th className="py-2 px-3 text-center font-semibold">μ ({isAr ? 'المتوسط' : 'Mean'})</th>
              <th className="py-2 px-3 text-center font-semibold">σ ({isAr ? 'الانحراف' : 'StdDev'})</th>
              <th className="py-2 px-3 text-center font-semibold">P5 (VaR 95%)</th>
              <th className="py-2 px-3 text-center font-semibold">P50 ({isAr ? 'الوسيط' : 'Median'})</th>
              <th className="py-2 px-3 text-center font-semibold">P95</th>
              <th className="py-2 px-3 text-center font-semibold">
                {isAr ? 'احتمال أقل من العتبة' : 'P(< Threshold)'}
              </th>
              <th className="py-2 px-3 text-center font-semibold">
                {isAr ? 'معدل الفوز %' : 'Win Rate %'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
            {mcResult.altSummaries.map((sum, idx) => {
              const isSelected = idx === mcResult.selectedAltIndex;
              return (
                <tr
                  key={idx}
                  onClick={() => setSelectedAltIdx(idx)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#EEF4FB]' : 'hover:bg-[#FAF9F6]'
                  }`}
                >
                  <td className="py-2 px-3 font-semibold text-[#122D4A]">
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="mc-alt-select"
                        checked={isSelected}
                        onChange={() => setSelectedAltIdx(idx)}
                      />
                      <span>{sum.label}</span>
                    </span>
                  </td>
                  <td className="p-1.5 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="number"
                      step="any"
                      value={Math.round(distInputs[idx].mean)}
                      onChange={(e) =>
                        setCustomMeans((prev) => ({
                          ...prev,
                          [idx]: Number(e.target.value || 0),
                        }))
                      }
                      className="w-24 py-1 px-1.5 text-center font-mono-num bg-white border border-[#D3E0EE] text-[#122D4A]"
                    />
                  </td>
                  <td className="p-1.5 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={Math.round(distInputs[idx].stdDev)}
                      onChange={(e) =>
                        setCustomSigmas((prev) => ({
                          ...prev,
                          [idx]: Math.max(0, Number(e.target.value || 0)),
                        }))
                      }
                      className="w-24 py-1 px-1.5 text-center font-mono-num bg-white border border-[#D3E0EE] text-[#0B5394]"
                    />
                  </td>
                  <td dir="ltr" className="py-2 px-3 text-center font-mono-num text-[#C5221F]">
                    {sum.p5.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </td>
                  <td dir="ltr" className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                    {sum.p50.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </td>
                  <td dir="ltr" className="py-2 px-3 text-center font-mono-num text-[#137333]">
                    {sum.p95.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </td>
                  <td
                    className={`py-2 px-3 text-center font-mono-num font-bold ${
                      sum.probLossPct > 25 ? 'text-[#C5221F]' : 'text-[#3B4E62]'
                    }`}
                  >
                    {sum.probLossPct}%
                  </td>
                  <td className="py-2 px-3 text-center font-mono-num font-bold text-[#137333]">
                    {sum.winRatePct}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Interactive Histogram Curve */}
      {activeAltSummary && (
        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
          <MonteCarloDistributionChart
            bins={mcResult.bins}
            animationKey={`${seed}-${mcResult.selectedAltIndex}-${Math.round(distInputs[mcResult.selectedAltIndex]?.stdDev ?? 0)}`}
            totalTrials={mcResult.trials}
            thresholdValue={targetThreshold}
            thresholdLabel={`${isAr ? 'العتبة' : 'Threshold'} (${targetThreshold.toLocaleString('en-US')})`}
            meanValue={activeAltSummary.simulatedMean}
            meanLabel={`μ = ${activeAltSummary.simulatedMean.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
            safeLegendLabel={isAr ? 'نطاق العائد الآمن (≥ العتبة)' : 'Safe Payoff Zone (≥ Threshold)'}
            riskLegendLabel={isAr ? 'نطاق الخسارة / الخطر (< العتبة)' : 'Downside Risk Zone (< Threshold)'}
            curveLegendLabel={isAr ? 'كثافة الاحتمال (10,000 محاكاة)' : 'Simulated Density (10,000 Trials)'}
            minAxisLabel={`${isAr ? 'الأدنى:' : 'Min:'} ${mcResult.minSample.toLocaleString('en-US')}`}
            maxAxisLabel={`${isAr ? 'الأقصى:' : 'Max:'} ${mcResult.maxSample.toLocaleString('en-US')}`}
            centerSummaryLabel={`${activeAltSummary.label} · ${isAr ? 'احتمال النجاح ≥ العتبة:' : 'P(≥ Threshold):'} ${mcResult.probAboveThresholdPct}%`}
            isAr={isAr}
            safeZoneTextAr="عائد موجب"
            safeZoneTextEn="Above Threshold"
            riskZoneTextAr="منطقة خطر"
            riskZoneTextEn="Risk Zone"
          />
        </div>
      )}
    </section>
  );
};

export default DecisionMonteCarloPanel;

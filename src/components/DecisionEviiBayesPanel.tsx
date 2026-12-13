import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass } from 'lucide-react';
import {
  buildDefaultLikelihoodMatrix,
  computeBayesianEvii,
  type PayoffMatrixInput,
} from '../utils/decisionTreeSolver';
import { InfoTooltip } from './InfoTooltip';

interface DecisionEviiBayesPanelProps {
  matrix: PayoffMatrixInput;
  isMatrixValid: boolean;
  isAr: boolean;
}

export const DecisionEviiBayesPanel: React.FC<DecisionEviiBayesPanelProps> = ({
  matrix,
  isMatrixValid,
  isAr,
}) => {
  const numStates = matrix.states.length;
  const [accuracyPreset, setAccuracyPreset] = useState(0.8);
  const [consultingFee, setConsultingFee] = useState(35000);
  const [likelihoodMatrix, setLikelihoodMatrix] = useState<number[][]>(() =>
    buildDefaultLikelihoodMatrix(numStates, 0.8)
  );

  useEffect(() => {
    setLikelihoodMatrix(buildDefaultLikelihoodMatrix(numStates, accuracyPreset));
  }, [numStates, accuracyPreset]);

  const signalLabels = useMemo(
    () =>
      matrix.states.map((st, idx) =>
        isAr ? `تقرير يتنبأ بـ (${st.name || idx + 1})` : `Report Predicts: ${st.name || idx + 1}`
      ),
    [matrix.states, isAr]
  );

  const result = useMemo(() => {
    if (!isMatrixValid) return null;
    return computeBayesianEvii({
      matrix,
      likelihoodMatrix,
      signalLabels,
      consultingFee,
    });
  }, [isMatrixValid, matrix, likelihoodMatrix, signalLabels, consultingFee]);

  if (!isMatrixValid) {
    return null;
  }

  return (
    <section className="bg-white border border-[#E3E0D8] p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <Compass className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? 'التطوير المتقدم · نظرية بايز (Bayes’ Theorem)'
                : 'Advanced Module · Bayesian Inference'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#122D4A] flex items-center">
            <span>
              {isAr
                ? 'قيمة المعلومات غير المثالية (EVII) لتقييم التقارير الاستشارية'
                : 'Expected Value of Imperfect Information (EVII) — Bayesian Updating'}
            </span>
            <InfoTooltip
              text={
                isAr
                  ? 'EVII هي القيمة الاقتصادية الصافية لتقرير أو دراسة لا تصل دقتها إلى 100% بل تحمل هامش خطأ معلوم (مثل 80%) بعد تحديث الاحتمالات بنظرية بايز.'
                  : 'EVII measures the expected value gained from a noisy consulting report or test (e.g., 80% accuracy) using Bayesian posterior probabilities.'
              }
            />
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'أدخل دقة التقرير الاستشاري (الاحتمالات الشرطية P(تقرير | حالة حقيقية)) وتكلفة الدراسة لحساب الاحتمالات البعدية وEVII.'
              : 'Configure conditional forecast accuracy P(Report | True State) and study cost to compute Bayesian posterior probabilities and EVII.'}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3 text-xs">
          <label>
            <span className="block font-semibold text-[#122D4A] mb-1">
              {isAr ? 'دقة التنبؤ التناظرية:' : 'Quick Accuracy Preset:'}
            </span>
            <select
              value={accuracyPreset}
              onChange={(e) => setAccuracyPreset(Number(e.target.value))}
              className="py-1.5 px-3 bg-[#FAF9F6] border border-[#E3E0D8] font-mono-num font-bold text-[#122D4A]"
            >
              {[0.65, 0.75, 0.8, 0.85, 0.9, 0.95].map((acc) => (
                <option key={acc} value={acc}>
                  {Math.round(acc * 100)}%
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="block font-semibold text-[#122D4A] mb-1">
              {isAr ? 'تكلفة التقرير الاستشاري:' : 'Consulting Fee:'}
            </span>
            <input
              type="number"
              min={0}
              step="any"
              value={Number.isFinite(consultingFee) ? consultingFee : ''}
              onChange={(e) => setConsultingFee(Number(e.target.value || 0))}
              className="w-32 py-1.5 px-2.5 text-center font-mono-num font-bold bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394]"
            />
          </label>
        </div>
      </div>

      {/* Likelihood Matrix P(Signal | State) */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#122D4A]">
          {isAr
            ? 'مصفوفة الاحتمالات الشرطية P(إشارة التقرير | الحالة الحقيقية للسوق) — يجب أن يساوي مجموع كل صف 1.00:'
            : 'Conditional Likelihood Matrix P(Signal | True State) — each row must sum to 1.00:'}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                <th className="py-2 px-3 text-start font-semibold">
                  {isAr ? 'الحالة الحقيقية (S)' : 'True State (S)'}
                </th>
                {signalLabels.map((lbl, k) => (
                  <th key={k} className="py-2 px-3 text-center font-semibold">
                    {lbl}
                  </th>
                ))}
                <th className="py-2 px-3 text-center font-semibold">ΣP(Row)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
              {matrix.states.map((st, j) => {
                const row = likelihoodMatrix[j] ?? [];
                const rowSum = row.reduce((s, p) => s + (Number.isFinite(p) ? p : 0), 0);
                const rowOk = Math.abs(rowSum - 1) <= 0.001;
                return (
                  <tr key={j}>
                    <td className="py-2 px-3 font-semibold text-[#122D4A]">
                      {st.name}{' '}
                      <span className="font-mono-num text-[10px] text-[#5A6B7C]">
                        ({(st.probability * 100).toFixed(0)}%)
                      </span>
                    </td>
                    {signalLabels.map((_, k) => {
                      const val = likelihoodMatrix[j]?.[k] ?? 0;
                      const bad = !Number.isFinite(val) || val < 0 || val > 1 || !rowOk;
                      return (
                        <td key={k} className="p-1.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={1}
                            step="0.05"
                            value={Number.isFinite(val) ? val : ''}
                            onChange={(e) => {
                              const raw = Number(e.target.value);
                              setLikelihoodMatrix((prev) =>
                                prev.map((r, ri) =>
                                  ri === j
                                    ? r.map((c, ci) => (ci === k ? raw : c))
                                    : r
                                )
                              );
                            }}
                            className={`w-20 py-1 px-2 text-center font-mono-num font-bold border ${
                              bad
                                ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                                : 'bg-[#EEF4FB] border-[#D3E0EE] text-[#0B5394]'
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td
                      className={`py-2 px-3 text-center font-mono-num font-bold ${
                        rowOk ? 'text-[#137333]' : 'text-[#C5221F]'
                      }`}
                    >
                      {rowSum.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {result && !result.valid && (
        <div className="p-3 bg-[#FCE8E6] border border-[#F2B8B5] text-xs font-bold text-[#C5221F] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{result.errorMsg}</span>
        </div>
      )}

      {result && result.valid && (
        <>
          {/* EVII KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F8FAFC] border border-[#E3E0D8] p-4">
            <div className="bg-white border border-[#E3E0D8] p-3">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'العائد مع المعلومة الناقصة (EMV_II)' : 'EMV w/ Imperfect Info'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#122D4A]">
                {result.emvWithImperfectInfo.toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-3">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'قيمة المعلومات غير المثالية (EVII)' : 'Imperfect Info Value (EVII)'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#0B5394]">
                {result.evii.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </span>
              <span className="block text-[10px] font-mono-num text-[#5A6B7C]">
                {isAr
                  ? `كفاءة التقرير = ${result.eviiEfficiencyPct}% من EVPI`
                  : `Efficiency = ${result.eviiEfficiencyPct}% of EVPI`}
              </span>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-3">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'صافي الجدوى بعد خصم التكلفة' : 'Net Study Value (EVII − Fee)'}
              </span>
              <span
                dir="ltr"
                className={`font-mono-num text-lg font-bold ${
                  result.netGainAfterFee >= 0 ? 'text-[#137333]' : 'text-[#C5221F]'
                }`}
              >
                {result.netGainAfterFee >= 0 ? '+' : ''}
                {result.netGainAfterFee.toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>

            <div
              className={`border p-3 flex items-start gap-2 ${
                result.shouldPurchaseStudy
                  ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#137333]'
                  : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
              }`}
            >
              {result.shouldPurchaseStudy ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="text-xs font-bold leading-snug">
                {result.shouldPurchaseStudy
                  ? isAr
                    ? 'توصية بايز: اشترِ التقرير الاستشاري (EVII > التكلفة)'
                    : 'Bayes Verdict: Commission Study (EVII > Fee)'
                  : isAr
                  ? 'توصية بايز: ارفض التقرير (التكلفة تتجاوز EVII)'
                  : 'Bayes Verdict: Reject Study (Fee ≥ EVII)'}
              </div>
            </div>
          </div>

          {/* Bayesian Posterior Signals Breakdown Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                  <th className="py-2 px-3 text-start font-semibold">
                    {isAr ? 'إشارة التقرير (Signal)' : 'Forecast Signal'}
                  </th>
                  <th className="py-2 px-3 text-center font-semibold">
                    P(Signal)
                  </th>
                  {matrix.states.map((st, j) => (
                    <th key={j} className="py-2 px-3 text-center font-semibold">
                      P({st.name} | Signal)
                    </th>
                  ))}
                  <th className="py-2 px-3 text-start font-semibold">
                    {isAr ? 'القرار الأمثل البعدي' : 'Posterior Best Choice'}
                  </th>
                  <th className="py-2 px-3 text-center font-semibold">
                    {isAr ? 'العائد الشرطي' : 'Conditional EMV'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                {result.signals.map((sig) => (
                  <tr key={sig.signalIndex} className="hover:bg-[#FAF9F6]">
                    <td className="py-2 px-3 font-semibold text-[#122D4A]">
                      {sig.signalLabel}
                    </td>
                    <td className="py-2 px-3 text-center font-mono-num">
                      {(sig.marginalProb * 100).toFixed(1)}%
                    </td>
                    {sig.posteriors.map((post, j) => (
                      <td
                        key={j}
                        className="py-2 px-3 text-center font-mono-num text-[#0B5394] font-semibold"
                      >
                        {(post * 100).toFixed(1)}%
                      </td>
                    ))}
                    <td className="py-2 px-3 font-bold text-[#137333]">
                      {sig.bestAltLabel}
                    </td>
                    <td
                      dir="ltr"
                      className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A]"
                    >
                      {sig.bestConditionalEmv.toLocaleString('en-US', {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};

export default DecisionEviiBayesPanel;

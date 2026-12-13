import React, { useMemo, useState } from 'react';
import {
  computeMatrixBreakEvenProbability,
  type PayoffMatrixInput,
  type ProbabilitySensitivityPoint,
} from '../utils/decisionTreeSolver';
import { InfoTooltip } from './InfoTooltip';

interface DecisionBreakEvenChartProps {
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  targetStateIdx: number;
  points: ProbabilitySensitivityPoint[];
  altLabels: string[];
  baselineProb: number;
  targetLabel: string;
  defaultTopTwo?: [number, number];
  isAr: boolean;
}

const LINE_PALETTE = ['#137333', '#0B5394', '#9E7823', '#6B21A8', '#C5221F', '#0F766E'];

export const DecisionBreakEvenChart: React.FC<DecisionBreakEvenChartProps> = ({
  builderMode,
  matrix,
  targetStateIdx,
  points,
  altLabels,
  baselineProb,
  targetLabel,
  defaultTopTwo,
  isAr,
}) => {
  const [altAIdx, setAltAIdx] = useState(defaultTopTwo?.[0] ?? 0);
  const [altBIdx, setAltBIdx] = useState(defaultTopTwo?.[1] ?? 1);
  const [userPickedPair, setUserPickedPair] = useState(false);

  React.useEffect(() => {
    if (!userPickedPair && defaultTopTwo) {
      setAltAIdx(defaultTopTwo[0]);
      setAltBIdx(defaultTopTwo[1]);
    }
  }, [defaultTopTwo, userPickedPair]);

  React.useEffect(() => {
    setUserPickedPair(false);
  }, [altLabels.length, builderMode]);

  const safeAIdx = Math.min(altAIdx, Math.max(0, altLabels.length - 1));
  const safeBIdx =
    altBIdx === safeAIdx && altLabels.length > 1
      ? (safeAIdx + 1) % altLabels.length
      : Math.min(altBIdx, Math.max(0, altLabels.length - 1));

  const matrixBreakEven = useMemo(() => {
    if (builderMode !== 'matrix' || matrix.alternatives.length < 2) return null;
    return computeMatrixBreakEvenProbability(matrix, targetStateIdx, safeAIdx, safeBIdx);
  }, [builderMode, matrix, targetStateIdx, safeAIdx, safeBIdx]);

  // Fallback linear indifference solver for Tree mode (from swept points endpoints)
  const breakEvenInfo = useMemo(() => {
    if (matrixBreakEven) return matrixBreakEven;
    if (points.length < 2 || altLabels.length < 2) return null;
    const pStart = points[0];
    const pEnd = points[points.length - 1];
    if (!pStart.altEmvs || !pEnd.altEmvs) return null;

    const a0 = pStart.altEmvs[safeAIdx] ?? 0;
    const a1 = pEnd.altEmvs[safeAIdx] ?? 0;
    const b0 = pStart.altEmvs[safeBIdx] ?? 0;
    const b1 = pEnd.altEmvs[safeBIdx] ?? 0;
    const slopeA = a1 - a0;
    const slopeB = b1 - b0;
    const denom = slopeA - slopeB;
    const parallel = Math.abs(denom) < 1e-9;
    const rawP = parallel ? Number.NaN : (b0 - a0) / denom;
    const feasible = !parallel && Number.isFinite(rawP) && rawP >= -1e-6 && rawP <= 1 + 1e-6;
    const pBreakEven = feasible ? Number(Math.max(0, Math.min(1, rawP)).toFixed(4)) : null;

    const winnerAboveLabel =
      slopeA > slopeB || (Math.abs(slopeA - slopeB) < 1e-9 && a0 >= b0)
        ? altLabels[safeAIdx]
        : altLabels[safeBIdx];
    const winnerBelowLabel =
      winnerAboveLabel === altLabels[safeAIdx] ? altLabels[safeBIdx] : altLabels[safeAIdx];

    return {
      altAIndex: safeAIdx,
      altBIndex: safeBIdx,
      altALabel: altLabels[safeAIdx],
      altBLabel: altLabels[safeBIdx],
      targetStateLabel: targetLabel,
      currentProb: baselineProb,
      feasible,
      parallel,
      pBreakEven,
      emvAtBreakEven: pBreakEven !== null ? Number((a0 + slopeA * pBreakEven).toFixed(2)) : null,
      winnerAboveLabel,
      winnerBelowLabel,
      lineA: { p0Emv: a0, p1Emv: a1 },
      lineB: { p0Emv: b0, p1Emv: b1 },
    };
  }, [matrixBreakEven, points, altLabels, safeAIdx, safeBIdx, targetLabel, baselineProb]);

  // Build SVG coordinate space across all alternatives present in points
  const chartGeom = useMemo(() => {
    const validPts = points.filter((pt) => pt.altEmvs && pt.altEmvs.length >= 2);
    if (validPts.length < 2) return null;

    const allVals: number[] = [];
    for (const pt of validPts) {
      for (const v of pt.altEmvs ?? []) {
        if (Number.isFinite(v)) allVals.push(v);
      }
    }
    if (allVals.length === 0) return null;

    const rawMin = Math.min(...allVals, 0);
    const rawMax = Math.max(...allVals, 0);
    const span = Math.max(1, rawMax - rawMin);
    const yMin = rawMin - span * 0.08;
    const yMax = rawMax + span * 0.1;
    const ySpan = Math.max(1, yMax - yMin);

    const width = 660;
    const height = 250;
    const padL = 68;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const mapX = (p: number) => padL + Math.max(0, Math.min(1, p)) * plotW;
    const mapY = (val: number) => padT + plotH - ((val - yMin) / ySpan) * plotH;

    return { width, height, padL, padR, padT, padB, plotW, plotH, yMin, yMax, mapX, mapY, validPts };
  }, [points]);

  if (!chartGeom || altLabels.length < 2) return null;

  const zeroY = chartGeom.mapY(0);
  const showZeroLine = 0 >= chartGeom.yMin && 0 <= chartGeom.yMax;
  const baselineX = chartGeom.mapX(baselineProb);

  return (
    <div className="pt-5 border-t border-[#EFECE4] space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#122D4A] flex items-center">
            <span>
              {isAr
                ? 'حاسبة نقطة التعادل الاحتمالية ومخطط تقاطع خطوط EMV(p)'
                : 'Break-Even Probability Calculator & EMV(p) Line Intersection Chart'}
            </span>
            <InfoTooltip
              text={
                isAr
                  ? 'نقطة التعادل الاحتمالية (p*) هي الاحتمال الدقيق الذي يتساوى عنده العائد المتوقع للبديلين ويبدأ بعده التفوّق لأحدهما.'
                  : 'Break-even probability (p*) is the exact threshold probability where two alternatives have equal EMV and decision optimality switches.'
              }
            />
          </h3>
          <p className="text-xs text-[#5A6B7C] mt-1 font-mono-num" dir="ltr">
            p·(X₁) + (1 − p)·(Y₁) = p·(X₂) + (1 − p)·(Y₂)
          </p>
        </div>

        {/* Pair Selector */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="inline-flex items-center gap-1.5">
            <span className="font-semibold text-[#5A6B7C]">
              {isAr ? 'البديل الأول:' : 'Alt 1:'}
            </span>
            <select
              value={safeAIdx}
              onChange={(e) => {
                setUserPickedPair(true);
                setAltAIdx(Number(e.target.value));
              }}
              className="py-1 px-2.5 bg-[#FAF9F6] border border-[#E3E0D8] font-semibold text-[#122D4A]"
            >
              {altLabels.map((lbl, idx) => (
                <option key={idx} value={idx}>
                  {lbl}
                </option>
              ))}
            </select>
          </label>
          <span className="text-[#5A6B7C] font-bold">vs</span>
          <label className="inline-flex items-center gap-1.5">
            <span className="font-semibold text-[#5A6B7C]">
              {isAr ? 'البديل الثاني:' : 'Alt 2:'}
            </span>
            <select
              value={safeBIdx}
              onChange={(e) => {
                setUserPickedPair(true);
                setAltBIdx(Number(e.target.value));
              }}
              className="py-1 px-2.5 bg-[#FAF9F6] border border-[#E3E0D8] font-semibold text-[#122D4A]"
            >
              {altLabels.map((lbl, idx) => (
                <option key={idx} value={idx}>
                  {lbl}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Dynamic Break-Even Engineering Conclusion */}
      {breakEvenInfo && (
        <div
          className={`p-4 border text-xs sm:text-sm ${
            breakEvenInfo.feasible
              ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#0F5C29]'
              : 'bg-[#FAF9F6] border-[#E3E0D8] text-[#122D4A]'
          }`}
        >
          {breakEvenInfo.parallel ? (
            <p className="font-semibold">
              {isAr
                ? 'لا توجد نقطة تعادل: خطوط العائد المتوقع متوازية رياضياً.'
                : 'No break-even point: expected payoff lines are mathematically parallel.'}
            </p>
          ) : breakEvenInfo.feasible && breakEvenInfo.pBreakEven !== null ? (
            <div className="space-y-1">
              <p className="font-bold">
                {isAr
                  ? `نقطة التعادل الاحتمالية: p* = ${(breakEvenInfo.pBreakEven * 100).toFixed(1)}% (P = ${breakEvenInfo.pBreakEven.toFixed(4)})`
                  : `Exact Break-Even Probability: p* = ${(breakEvenInfo.pBreakEven * 100).toFixed(1)}% (P = ${breakEvenInfo.pBreakEven.toFixed(4)})`}
                {breakEvenInfo.emvAtBreakEven !== null && (
                  <span className="ms-2 font-mono-num text-[#122D4A]" dir="ltr">
                    @ EMV = {breakEvenInfo.emvAtBreakEven.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                )}
              </p>
              <p className="leading-relaxed">
                {isAr
                  ? `يظل البديل (${breakEvenInfo.winnerAboveLabel}) هو الأمثل رياضياً طالما أن احتمال «${breakEvenInfo.targetStateLabel}» الفعلي أكبر من ${(breakEvenInfo.pBreakEven * 100).toFixed(1)}%؛ وإذا انخفض عن ذلك يصبح (${breakEvenInfo.winnerBelowLabel}) هو الخيار الأفضل.`
                  : `"${breakEvenInfo.winnerAboveLabel}" remains mathematically optimal as long as P(${breakEvenInfo.targetStateLabel}) > ${(breakEvenInfo.pBreakEven * 100).toFixed(1)}%; below that threshold, "${breakEvenInfo.winnerBelowLabel}" dominates.`}
              </p>
            </div>
          ) : (
            <p className="font-semibold">
              {isAr
                ? `نقطة التعادل خارج النطاق المنطقي. أحد البديلين («${breakEvenInfo.winnerAboveLabel}») هو الأمثل دائماً بغض النظر عن الاحتمالات.`
                : `Break-even falls outside [0, 1]. "${breakEvenInfo.winnerAboveLabel}" dominates across all valid probabilities.`}
            </p>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px]">
        {altLabels.map((lbl, idx) => (
          <span key={idx} className="inline-flex items-center gap-1.5 font-semibold text-[#122D4A]">
            <span
              className="w-4 h-0.5 inline-block"
              style={{ backgroundColor: LINE_PALETTE[idx % LINE_PALETTE.length] }}
            />
            <span>{lbl}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 text-[#7A5B11] font-semibold">
          <span className="w-4 border-t-2 border-dashed border-[#C89B3C] inline-block" />
          <span>{isAr ? 'الاحتمال الحالي' : 'Current P'}</span>
        </span>
      </div>

      {/* SVG EMV(p) Line Chart */}
      <div dir="ltr" className="bg-[#FAF9F6]/60 border border-[#E3E0D8] p-2 overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
          className="w-full min-w-[520px] h-56 select-none"
          role="img"
          aria-label={
            isAr
              ? 'مخطط تقاطع خطوط القيمة النقدية المتوقعة مع تغير الاحتمال'
              : 'EMV Sensitivity Line Intersection Chart'
          }
        >
          {/* Horizontal gridlines + Y-axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = chartGeom.yMin + t * (chartGeom.yMax - chartGeom.yMin);
            const gy = chartGeom.mapY(val);
            return (
              <g key={t}>
                <line
                  x1={chartGeom.padL}
                  y1={gy}
                  x2={chartGeom.width - chartGeom.padR}
                  y2={gy}
                  stroke="#E3E0D8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={chartGeom.padL - 8}
                  y={gy + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fill="#5A6B7C"
                >
                  {Math.abs(val) >= 1000
                    ? `${(val / 1000).toFixed(0)}k`
                    : val.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Zero Reference Line */}
          {showZeroLine && (
            <line
              x1={chartGeom.padL}
              y1={zeroY}
              x2={chartGeom.width - chartGeom.padR}
              y2={zeroY}
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
          )}

          {/* Vertical X-axis ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((p) => {
            const gx = chartGeom.mapX(p);
            return (
              <g key={p}>
                <line
                  x1={gx}
                  y1={chartGeom.padT}
                  x2={gx}
                  y2={chartGeom.height - chartGeom.padB}
                  stroke="#EFECE4"
                  strokeWidth="1"
                />
                <text
                  x={gx}
                  y={chartGeom.height - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fill="#5A6B7C"
                >
                  {Math.round(p * 100)}%
                </text>
              </g>
            );
          })}

          {/* Current Baseline Marker */}
          <line
            x1={baselineX}
            y1={chartGeom.padT}
            x2={baselineX}
            y2={chartGeom.height - chartGeom.padB}
            stroke="#C89B3C"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />

          {/* Alternative EMV(p) Lines */}
          {altLabels.map((lbl, aIdx) => {
            const pathD = chartGeom.validPts
              .map((pt, idx) => {
                const x = chartGeom.mapX(pt.p0);
                const y = chartGeom.mapY(pt.altEmvs?.[aIdx] ?? 0);
                return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
              })
              .join(' ');
            const isCompared = aIdx === safeAIdx || aIdx === safeBIdx;
            return (
              <path
                key={lbl}
                d={pathD}
                fill="none"
                stroke={LINE_PALETTE[aIdx % LINE_PALETTE.length]}
                strokeWidth={isCompared ? 2.6 : 1.5}
                strokeOpacity={isCompared ? 1 : 0.45}
              />
            );
          })}

          {/* Exact Break-Even Intersection Marker */}
          {breakEvenInfo?.feasible &&
            breakEvenInfo.pBreakEven !== null &&
            breakEvenInfo.emvAtBreakEven !== null && (
              <g>
                <line
                  x1={chartGeom.mapX(breakEvenInfo.pBreakEven)}
                  y1={chartGeom.mapY(breakEvenInfo.emvAtBreakEven)}
                  x2={chartGeom.mapX(breakEvenInfo.pBreakEven)}
                  y2={chartGeom.height - chartGeom.padB}
                  stroke="#C5221F"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={chartGeom.mapX(breakEvenInfo.pBreakEven)}
                  cy={chartGeom.mapY(breakEvenInfo.emvAtBreakEven)}
                  r="5.5"
                  fill="#FFFFFF"
                  stroke="#C5221F"
                  strokeWidth="2.5"
                />
                <text
                  x={Math.min(
                    chartGeom.width - chartGeom.padR - 34,
                    Math.max(chartGeom.padL + 34, chartGeom.mapX(breakEvenInfo.pBreakEven))
                  )}
                  y={Math.max(chartGeom.padT + 10, chartGeom.mapY(breakEvenInfo.emvAtBreakEven) - 10)}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontWeight="700"
                  fill="#C5221F"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#FFFFFF',
                    strokeWidth: 3.5,
                  }}
                >
                  p*={(breakEvenInfo.pBreakEven * 100).toFixed(1)}%
                </text>
              </g>
            )}
        </svg>
      </div>
    </div>
  );
};

export default DecisionBreakEvenChart;

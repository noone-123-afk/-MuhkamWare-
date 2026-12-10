import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

export interface DistributionChartBin {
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

export interface MonteCarloDistributionChartProps {
  bins: DistributionChartBin[];
  animationKey: string | number;
  totalTrials: number;
  thresholdValue: number;
  thresholdLabel: string;
  meanValue?: number;
  meanLabel?: string;
  safeLegendLabel: string;
  riskLegendLabel: string;
  curveLegendLabel: string;
  minAxisLabel: string;
  maxAxisLabel: string;
  centerSummaryLabel: string;
  unitLabel?: string;
  isAr: boolean;
  safeZoneTextAr?: string;
  safeZoneTextEn?: string;
  riskZoneTextAr?: string;
  riskZoneTextEn?: string;
}

interface Point {
  x: number;
  y: number;
}

/**
 * Generates a smooth cubic Bezier SVG path through control points using
 * Catmull-Rom to Bezier conversion, clamped to chart baseline.
 */
function buildSmoothSplinePath(points: Point[], baselineY: number, minY: number): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  const clampY = (val: number) => Math.max(minY, Math.min(baselineY, val));
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const tension = 6;
    const cp1x = p1.x + (p2.x - p0.x) / tension;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / tension);
    const cp2x = p2.x - (p3.x - p1.x) / tension;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / tension);

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return d;
}

export const MonteCarloDistributionChart: React.FC<MonteCarloDistributionChartProps> = ({
  bins,
  animationKey,
  totalTrials,
  thresholdValue,
  thresholdLabel,
  meanValue,
  meanLabel,
  safeLegendLabel,
  riskLegendLabel,
  curveLegendLabel,
  minAxisLabel,
  maxAxisLabel,
  centerSummaryLabel,
  unitLabel = '',
  isAr,
  safeZoneTextAr = 'نطاق آمن',
  safeZoneTextEn = 'Safe Zone',
  riskZoneTextAr = 'نطاق مخاطرة',
  riskZoneTextEn = 'Risk Zone',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);

  // Trigger compositor-driven entrance animation whenever simulation data / key updates
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setEntered(true);
      return;
    }

    setEntered(false);
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [animationKey, bins.length]);

  const width = 640;
  const height = 220;
  const padLeft = 14;
  const padRight = 14;
  const padTop = 26;
  const padBottom = 14;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baselineY = padTop + plotH;

  const maxCount = useMemo(
    () => Math.max(1, ...bins.map((b) => b.count)),
    [bins]
  );

  const globalMin = bins.length > 0 ? bins[0].min : 0;
  const globalMax = bins.length > 0 ? bins[bins.length - 1].max : 1;
  const span = Math.max(1e-6, globalMax - globalMin);

  const binGeometry = useMemo(() => {
    const n = Math.max(1, bins.length);
    const step = plotW / n;
    const gap = Math.min(6, step * 0.16);
    const barW = Math.max(4, step - gap);

    return bins.map((bin, i) => {
      const ratio = bin.count / maxCount;
      const barH = bin.count > 0 ? Math.max(4, ratio * plotH) : 0;
      const x = padLeft + i * step + gap / 2;
      const y = baselineY - barH;
      const cx = x + barW / 2;
      return {
        bin,
        x,
        y,
        cx,
        barW,
        barH,
        step,
        slotX: padLeft + i * step,
      };
    });
  }, [bins, maxCount, plotW, plotH, baselineY]);

  const curvePoints = useMemo<Point[]>(() => {
    if (binGeometry.length === 0) return [];
    const pts = binGeometry.map((g) => ({ x: g.cx, y: g.y }));
    const first = binGeometry[0];
    const last = binGeometry[binGeometry.length - 1];
    return [
      { x: first.x, y: baselineY },
      ...pts,
      { x: last.x + last.barW, y: baselineY },
    ];
  }, [binGeometry, baselineY]);

  const strokePath = useMemo(
    () => buildSmoothSplinePath(curvePoints, baselineY, padTop),
    [curvePoints, baselineY]
  );

  const areaPath = useMemo(() => {
    if (!strokePath || curvePoints.length === 0) return '';
    const lastPt = curvePoints[curvePoints.length - 1];
    const firstPt = curvePoints[0];
    return `${strokePath} L ${lastPt.x.toFixed(2)} ${baselineY.toFixed(2)} L ${firstPt.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
  }, [strokePath, curvePoints, baselineY]);

  const thresholdX = useMemo(() => {
    if (bins.length === 0) return null;
    const rel = (thresholdValue - globalMin) / span;
    if (rel < -0.05 || rel > 1.05) return null;
    const clamped = Math.max(0, Math.min(1, rel));
    return padLeft + clamped * plotW;
  }, [bins.length, thresholdValue, globalMin, span, plotW]);

  const meanX = useMemo(() => {
    if (bins.length === 0 || meanValue === undefined || !Number.isFinite(meanValue)) {
      return null;
    }
    const rel = (meanValue - globalMin) / span;
    if (rel < 0 || rel > 1) return null;
    return padLeft + rel * plotW;
  }, [bins.length, meanValue, globalMin, span, plotW]);

  const activeGeom = hoveredIdx !== null ? binGeometry[hoveredIdx] ?? null : null;
  const activePercentX = activeGeom ? (activeGeom.cx / width) * 100 : 50;
  const tooltipAlignClass =
    activePercentX < 25
      ? 'left-2 translate-x-0'
      : activePercentX > 75
      ? 'right-2 translate-x-0'
      : '-translate-x-1/2';

  const gradId = `mc-curve-grad-${String(animationKey).replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className="space-y-3">
      {/* Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 text-[#137333] font-semibold">
            <span className="w-2.5 h-2.5 bg-[#122D4A] inline-block" />
            {safeLegendLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#C5221F] font-semibold">
            <span className="w-2.5 h-2.5 bg-[#C5221F] inline-block" />
            {riskLegendLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0B5394] font-semibold">
            <span className="w-4 h-0.5 bg-[#0B5394] inline-block" />
            {curveLegendLabel}
          </span>
        </div>
        <span className="text-[11px] text-[#5A6B7C]">
          {isAr
            ? 'مرر المؤشر أو اضغط على أي شريط للتفاصيل'
            : 'Hover or tap any bar for exact density details'}
        </span>
      </div>

      {/* Interactive Chart Container */}
      <div
        className="relative bg-[#FAF9F6]/60 border border-[#EFECE4] pt-2 pb-1 px-1 select-none"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Interactive Floating Tooltip */}
        {activeGeom && (
          <div
            role="status"
            aria-live="polite"
            style={
              activePercentX >= 25 && activePercentX <= 75
                ? { left: `${activePercentX}%` }
                : undefined
            }
            className={`pointer-events-none absolute top-2 z-20 min-w-[205px] max-w-[260px] bg-white border border-[#122D4A]/30 shadow-lg px-3 py-2 text-[11px] transition-all duration-150 ${tooltipAlignClass}`}
          >
            <div className="flex items-center justify-between gap-2 pb-1 mb-1 border-b border-[#EFECE4]">
              <span className="font-mono-num font-bold text-[#122D4A]" dir="ltr">
                {Math.round(activeGeom.bin.min).toLocaleString('en-US')} –{' '}
                {Math.round(activeGeom.bin.max).toLocaleString('en-US')}
                {unitLabel ? ` ${unitLabel}` : ''}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  activeGeom.bin.isRiskZone ? 'text-[#C5221F]' : 'text-[#137333]'
                }`}
              >
                {activeGeom.bin.isRiskZone ? (
                  <ShieldAlert className="w-3 h-3 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                )}
                <span>
                  {activeGeom.bin.isRiskZone
                    ? isAr
                      ? riskZoneTextAr
                      : riskZoneTextEn
                    : isAr
                    ? safeZoneTextAr
                    : safeZoneTextEn}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono-num text-[11px]">
              <span className="font-sans text-[#5A6B7C]">
                {isAr ? 'التكرار:' : 'Frequency:'}
              </span>
              <span className="text-end font-bold text-[#122D4A]">
                {activeGeom.bin.count.toLocaleString('en-US')} /{' '}
                {totalTrials.toLocaleString('en-US')}
              </span>
              <span className="font-sans text-[#5A6B7C]">
                {isAr ? 'الاحتمال:' : 'Bin Share:'}
              </span>
              <span className="text-end font-bold text-[#0B5394]">
                {activeGeom.bin.pct.toFixed(1)}%
              </span>
              <span className="font-sans text-[#5A6B7C]">
                {isAr ? 'التراكمي (CDF):' : 'Cumulative:'}
              </span>
              <span className="text-end font-semibold text-[#122D4A]">
                {activeGeom.bin.cumulativePct.toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 sm:h-56 overflow-visible"
          role="img"
          aria-label={
            isAr
              ? 'منحنى توزيع احتمالات محاكاة مونت كارلو التفاعلي'
              : 'Interactive Monte Carlo simulation probability distribution curve'
          }
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0B5394" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0B5394" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Hairline Gridlines */}
          {[0.25, 0.5, 0.75, 1].map((tick) => {
            const gy = baselineY - tick * plotH;
            return (
              <line
                key={tick}
                x1={padLeft}
                y1={gy}
                x2={width - padRight}
                y2={gy}
                stroke="#E3E0D8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Baseline */}
          <line
            x1={padLeft}
            y1={baselineY}
            x2={width - padRight}
            y2={baselineY}
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />

          {/* Smooth Density Area Fill */}
          {areaPath && (
            <path
              d={areaPath}
              fill={`url(#${gradId})`}
              style={{
                opacity: entered ? 1 : 0,
                transition: 'opacity 520ms cubic-bezier(0.16, 1, 0.3, 1) 120ms',
              }}
            />
          )}

          {/* Animated Compositor Bars */}
          {binGeometry.map(({ bin, x, y, barW, barH }, idx) => {
            const isHovered = hoveredIdx === idx;
            const fill = bin.isRiskZone
              ? isHovered
                ? '#A61B18'
                : '#C5221F'
              : bin.isThresholdBin
              ? isHovered
                ? '#7D5E18'
                : '#9E7823'
              : isHovered
              ? '#0B5394'
              : '#122D4A';

            return (
              <rect
                key={bin.index}
                x={x}
                y={y}
                width={barW}
                height={barH}
                fill={fill}
                fillOpacity={hoveredIdx === null || isHovered ? 0.86 : 0.45}
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'bottom',
                  transform: entered ? 'scaleY(1)' : 'scaleY(0)',
                  opacity: entered ? 1 : 0,
                  transition: `transform 460ms cubic-bezier(0.16, 1, 0.3, 1) ${
                    idx * 22
                  }ms, opacity 320ms ease ${idx * 18}ms, fill-opacity 150ms ease, fill 150ms ease`,
                }}
              />
            );
          })}

          {/* Smooth Distribution Curve Trace */}
          {strokePath && (
            <path
              d={strokePath}
              fill="none"
              stroke="#0B5394"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={entered ? 0 : 1}
              style={{
                transition:
                  'stroke-dashoffset 680ms cubic-bezier(0.16, 1, 0.3, 1) 90ms',
              }}
            />
          )}

          {/* Mean Reference Marker (optional) */}
          {meanX !== null && (
            <g
              style={{
                opacity: entered ? 0.85 : 0,
                transition: 'opacity 420ms ease 260ms',
              }}
            >
              <line
                x1={meanX}
                y1={padTop + 12}
                x2={meanX}
                y2={baselineY}
                stroke="#137333"
                strokeWidth="1.2"
                strokeDasharray="2 3"
              />
              {meanLabel && (
                <text
                  x={Math.min(width - padRight - 28, Math.max(padLeft + 28, meanX))}
                  y={padTop + 8}
                  textAnchor="middle"
                  className="fill-[#137333] text-[9px] font-bold font-mono-num"
                >
                  {meanLabel}
                </text>
              )}
            </g>
          )}

          {/* Threshold Reference Line (ROP or Break-Even) */}
          {thresholdX !== null && (
            <g
              style={{
                opacity: entered ? 1 : 0,
                transition: 'opacity 420ms ease 220ms',
              }}
            >
              <line
                x1={thresholdX}
                y1={padTop}
                x2={thresholdX}
                y2={baselineY}
                stroke="#9E7823"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
              <text
                x={Math.min(width - padRight - 36, Math.max(padLeft + 36, thresholdX))}
                y={13}
                textAnchor="middle"
                className="fill-[#9E7823] text-[10px] font-bold font-mono-num"
              >
                {thresholdLabel}
              </text>
            </g>
          )}

          {/* Active Crosshair & Curve Point Indicator */}
          {activeGeom && (
            <g className="pointer-events-none">
              <line
                x1={activeGeom.cx}
                y1={padTop}
                x2={activeGeom.cx}
                y2={baselineY}
                stroke="#122D4A"
                strokeWidth="1"
                strokeOpacity="0.45"
                strokeDasharray="3 2"
              />
              <circle
                cx={activeGeom.cx}
                cy={activeGeom.y}
                r="5"
                fill={activeGeom.bin.isRiskZone ? '#C5221F' : '#0B5394'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Interactive Hit Targets per Bin (Pointer & Keyboard Accessible) */}
          {binGeometry.map(({ bin, slotX, step }, idx) => (
            <rect
              key={`hit-${bin.index}`}
              x={slotX}
              y={padTop - 8}
              width={step}
              height={plotH + 14}
              fill="transparent"
              tabIndex={0}
              role="button"
              aria-label={`${bin.label}: ${bin.count} (${bin.pct}%)`}
              className="cursor-pointer focus:outline-none"
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
              onClick={() => setHoveredIdx((curr) => (curr === idx ? null : idx))}
            />
          ))}
        </svg>
      </div>

      {/* Bottom Axis Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-num text-[#5A6B7C]">
        <span>{minAxisLabel}</span>
        <span className="font-bold text-[#9E7823] text-center">{centerSummaryLabel}</span>
        <span>{maxAxisLabel}</span>
      </div>
    </div>
  );
};

export default MonteCarloDistributionChart;

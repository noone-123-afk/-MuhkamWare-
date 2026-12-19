import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Minus,
  Plus,
  ShieldAlert,
  Sliders,
  Trash2,
} from 'lucide-react';
import arQueuing from '../i18n/locales/ar/queuing.json';
import enQueuing from '../i18n/locales/en/queuing.json';
import type { RiskEventInput } from '../utils/queuingEngine';
import type { QueuingServiceResponse } from '../utils/queuingService';

export interface QueuingScenarioPreset {
  id: string;
  labelAr: string;
  labelEn: string;
  arrivalRate: number;
  arrivalUnit: 'hour' | 'min';
  serviceMode: 'rate' | 'time';
  serviceValue: number;
  serviceUnit: 'hour' | 'min';
  baseUnit: 'hour' | 'min';
  serverCount: number;
  targetTimeSec: number;
  targetSL: number;
}

export const QUEUING_MULTI_CHANNEL_PRESETS: QueuingScenarioPreset[] = [
  {
    id: 'case2',
    labelAr: 'مرجع M/M/2 (λ=4, μ=6)',
    labelEn: 'M/M/2 Proof (λ=4, μ=6)',
    arrivalRate: 4,
    arrivalUnit: 'hour',
    serviceMode: 'rate',
    serviceValue: 6,
    serviceUnit: 'hour',
    baseUnit: 'hour',
    serverCount: 2,
    targetTimeSec: 120,
    targetSL: 0.85,
  },
  {
    id: 'callcenter',
    labelAr: 'مركز خدمة قياسي (10 قنوات)',
    labelEn: 'Call Center (c=10)',
    arrivalRate: 2,
    arrivalUnit: 'min',
    serviceMode: 'time',
    serviceValue: 4,
    serviceUnit: 'min',
    baseUnit: 'hour',
    serverCount: 10,
    targetTimeSec: 20,
    targetSL: 0.8,
  },
  {
    id: 'overload',
    labelAr: 'اختبار تشبع ρ=1.0 (c=3)',
    labelEn: 'Overload Guard ρ=1.0 (c=3)',
    arrivalRate: 45,
    arrivalUnit: 'hour',
    serviceMode: 'rate',
    serviceValue: 15,
    serviceUnit: 'hour',
    baseUnit: 'hour',
    serverCount: 3,
    targetTimeSec: 60,
    targetSL: 0.8,
  },
];

export interface QueuingMultiServerStudioProps {
  isAr: boolean;
  serverCountC: number;
  channelSpan: number;
  targetTimeSec: number;
  response: QueuingServiceResponse;
  riskEvents: RiskEventInput[];
  riskProbabilityMode: 'exhaustive' | 'independent';
  onChangeServerCountC: (nextC: number) => void;
  onChangeChannelSpan: (nextSpan: number) => void;
  onChangeRiskEvents: (nextEvents: RiskEventInput[]) => void;
  onChangeRiskMode: (mode: 'exhaustive' | 'independent') => void;
  onLoadPreset: (preset: QueuingScenarioPreset) => void;
}

export const QueuingMultiServerStudio: React.FC<QueuingMultiServerStudioProps> = ({
  isAr,
  serverCountC,
  channelSpan,
  targetTimeSec,
  response,
  riskEvents,
  riskProbabilityMode,
  onChangeServerCountC,
  onChangeChannelSpan,
  onChangeRiskEvents,
  onChangeRiskMode,
  onLoadPreset,
}) => {
  const copy = isAr ? arQueuing : enQueuing;
  const [tableFilter, setTableFilter] = useState<'all' | 'sla'>('all');

  const waitChartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const probChartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waitChartInstanceRef = useRef<Chart | null>(null);
  const probChartInstanceRef = useRef<Chart | null>(null);

  const targetWaitMin = Math.max(0, targetTimeSec) / 60;
  const sweep = response.results?.parallelChannels ?? null;
  const minStable = response.minStableServers ?? sweep?.minStableServers ?? 1;
  const sliderMin = Math.max(1, minStable - 1);
  const sliderMax = Math.max(sliderMin + 2, minStable + channelSpan, serverCountC);

  const filteredRows = useMemo(() => {
    if (!sweep) return [];
    if (tableFilter === 'sla') {
      return sweep.rows.filter((r) => r.meetsTargetSla === true);
    }
    return sweep.rows;
  }, [sweep, tableFilter]);

  // Render Chart.js Wait Time Comparison Across Parallel Channels
  useEffect(() => {
    const canvas = waitChartCanvasRef.current;
    if (!canvas || !sweep || sweep.rows.length === 0) {
      if (waitChartInstanceRef.current) {
        waitChartInstanceRef.current.destroy();
        waitChartInstanceRef.current = null;
      }
      return;
    }

    if (waitChartInstanceRef.current) {
      waitChartInstanceRef.current.destroy();
    }

    const labels = sweep.rows.map((r) => `c=${r.serverCount}`);
    const wqData = sweep.rows.map((r) => Number(r.wqMinutes.toFixed(3)));
    const wData = sweep.rows.map((r) => Number(r.wMinutes.toFixed(3)));
    const slaTargetData = sweep.rows.map(() => Number(targetWaitMin.toFixed(3)));

    waitChartInstanceRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: copy.charts.wqLabel,
            data: wqData,
            borderColor: '#0B5394',
            backgroundColor: 'rgba(11, 83, 148, 0.12)',
            borderWidth: 2.5,
            tension: 0.25,
            fill: true,
            pointRadius: sweep.rows.map((r) => (r.isCurrent ? 6 : 3.5)),
            pointBackgroundColor: sweep.rows.map((r) =>
              r.isCurrent ? '#9E7823' : '#0B5394'
            ),
          },
          {
            label: copy.charts.wLabel,
            data: wData,
            borderColor: '#122D4A',
            borderWidth: 2,
            tension: 0.25,
            fill: false,
            pointRadius: 3,
          },
          {
            label: copy.charts.slaLineLabel,
            data: slaTargetData,
            borderColor: '#C5221F',
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointRadius: 0,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 11 } },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: isAr ? 'الدقائق (min)' : 'Minutes (min)',
              font: { size: 11 },
            },
          },
        },
      },
    });

    return () => {
      if (waitChartInstanceRef.current) {
        waitChartInstanceRef.current.destroy();
        waitChartInstanceRef.current = null;
      }
    };
  }, [sweep, targetWaitMin, isAr, copy.charts.wqLabel, copy.charts.wLabel, copy.charts.slaLineLabel]);

  // Render Chart.js Erlang-C Delay Probability & Utilization % Across Channels
  useEffect(() => {
    const canvas = probChartCanvasRef.current;
    if (!canvas || !sweep || sweep.rows.length === 0) {
      if (probChartInstanceRef.current) {
        probChartInstanceRef.current.destroy();
        probChartInstanceRef.current = null;
      }
      return;
    }

    if (probChartInstanceRef.current) {
      probChartInstanceRef.current.destroy();
    }

    const labels = sweep.rows.map((r) => `c=${r.serverCount}`);
    const utilData = sweep.rows.map((r) => Number(r.utilizationPercent.toFixed(2)));
    const erlangCData = sweep.rows.map((r) =>
      Number((r.erlangCDelayProb * 100).toFixed(2))
    );

    probChartInstanceRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: copy.charts.utilLabel,
            data: utilData,
            backgroundColor: sweep.rows.map((r) =>
              r.isCurrent
                ? '#9E7823'
                : r.utilizationRatio >= 0.85
                ? '#C5221F'
                : '#122D4A'
            ),
            borderWidth: 0,
          },
          {
            label: copy.charts.erlangCLabel,
            data: erlangCData,
            backgroundColor: 'rgba(19, 115, 51, 0.45)',
            borderColor: '#137333',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 11 } },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            title: {
              display: true,
              text: '%',
              font: { size: 11 },
            },
          },
        },
      },
    });

    return () => {
      if (probChartInstanceRef.current) {
        probChartInstanceRef.current.destroy();
        probChartInstanceRef.current = null;
      }
    };
  }, [sweep, copy.charts.utilLabel, copy.charts.erlangCLabel]);

  const handleUpdateRisk = (
    idx: number,
    patch: Partial<RiskEventInput>
  ) => {
    const next = riskEvents.map((ev, i) => (i === idx ? { ...ev, ...patch } : ev));
    onChangeRiskEvents(next);
  };

  const handleAddRisk = () => {
    onChangeRiskEvents([
      ...riskEvents,
      {
        id: `R${riskEvents.length + 1}`,
        label: isAr
          ? `خطر تشغيلي #${riskEvents.length + 1}`
          : `Operational Risk #${riskEvents.length + 1}`,
        probability: 0.05,
        impact: 2000,
      },
    ]);
  };

  const handleRemoveRisk = (idx: number) => {
    onChangeRiskEvents(riskEvents.filter((_, i) => i !== idx));
  };

  const probSum = response.results?.riskSummary.probabilitySum ?? 0;

  return (
    <section
      aria-label={copy.tool.title}
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6"
    >
      {/* Header + Benchmark Scenario Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0B5394] shrink-0" />
            <h3 className="text-lg font-bold text-[#122D4A]">{copy.tool.title}</h3>
            <span
              dir="ltr"
              className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]"
            >
              Decimal.js · Erlang-C
            </span>
          </div>
          <p className="text-xs text-[#5A6B7C]">{copy.tool.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {QUEUING_MULTI_CHANNEL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadPreset(preset)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? preset.labelAr : preset.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Server Interactive Channel Evaluator Controls */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Active Parallel Channel Slider & Stepper */}
          <div className="lg:col-span-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="mmc-parallel-channel-slider"
                className="text-xs font-bold text-[#122D4A]"
              >
                {copy.controls.selectedChannels}:{' '}
                <span className="font-mono-num tabular-nums text-[#0B5394] text-sm">
                  {Number.isFinite(serverCountC) ? serverCountC : '—'}
                </span>
              </label>
              <span className="text-[11px] font-mono-num tabular-nums text-[#5A6B7C]">
                {isAr
                  ? `حد الاستقرار الأدنى: c ≥ ${minStable}`
                  : `Stability floor: c ≥ ${minStable}`}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={isAr ? 'إنقاص قناة' : 'Decrease channel count'}
                onClick={() =>
                  onChangeServerCountC(
                    Math.max(1, (Number.isFinite(serverCountC) ? Math.round(serverCountC) : 1) - 1)
                  )
                }
                className="p-2 bg-white border border-[#D3E0EE] text-[#122D4A] hover:border-[#122D4A] shrink-0"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <input
                id="mmc-parallel-channel-slider"
                type="range"
                min={sliderMin}
                max={sliderMax}
                step={1}
                value={
                  Number.isFinite(serverCountC)
                    ? Math.min(sliderMax, Math.max(sliderMin, Math.round(serverCountC)))
                    : minStable
                }
                onChange={(e) => onChangeServerCountC(Number(e.target.value))}
                className="w-full accent-[#122D4A] cursor-pointer"
              />

              <button
                type="button"
                aria-label={isAr ? 'إضافة قناة' : 'Increase channel count'}
                onClick={() =>
                  onChangeServerCountC(
                    (Number.isFinite(serverCountC) ? Math.round(serverCountC) : 1) + 1
                  )
                }
                className="p-2 bg-white border border-[#D3E0EE] text-[#122D4A] hover:border-[#122D4A] shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Sweep Span Controls & Quick Snap Actions */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#122D4A]">
                {copy.controls.channelRange}
              </p>
              <div className="inline-flex border border-[#D3E0EE] bg-white">
                {[4, 8, 12, 16].map((spanOpt) => (
                  <button
                    key={spanOpt}
                    type="button"
                    onClick={() => onChangeChannelSpan(spanOpt)}
                    className={`px-3 py-1.5 text-xs font-mono-num font-bold transition-colors whitespace-nowrap shrink-0 ${
                      channelSpan === spanOpt
                        ? 'bg-[#122D4A] text-white'
                        : 'text-[#4A5E73] hover:text-[#122D4A]'
                    }`}
                  >
                    +{spanOpt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(!response.success || serverCountC < minStable) && (
                <button
                  type="button"
                  onClick={() => onChangeServerCountC(minStable)}
                  className="px-3.5 py-2 text-xs font-bold bg-[#C5221F] text-white hover:bg-[#A31B18] whitespace-nowrap shrink-0"
                >
                  {copy.controls.autoFixStability} (c={minStable})
                </button>
              )}
              {sweep?.recommendedSlaServers !== null &&
                sweep?.recommendedSlaServers !== undefined &&
                sweep.recommendedSlaServers !== serverCountC && (
                  <button
                    type="button"
                    onClick={() => onChangeServerCountC(sweep.recommendedSlaServers!)}
                    className="px-3 py-2 text-xs font-semibold bg-[#E6F4EA] border border-[#B7DFC3] text-[#137333] hover:border-[#137333] whitespace-nowrap shrink-0"
                  >
                    {isAr
                      ? `اختيار c لهدف SLA (${sweep.recommendedSlaServers})`
                      : `Snap SLA c = ${sweep.recommendedSlaServers}`}
                  </button>
                )}
              {sweep?.optimalCostServers !== null &&
                sweep?.optimalCostServers !== undefined &&
                sweep.optimalCostServers !== serverCountC && (
                  <button
                    type="button"
                    onClick={() => onChangeServerCountC(sweep.optimalCostServers!)}
                    className="px-3 py-2 text-xs font-semibold bg-[#EEF4FB] border border-[#BFD6EE] text-[#0B5394] hover:border-[#0B5394] whitespace-nowrap shrink-0"
                  >
                    {isAr
                      ? `اختيار الأمثل اقتصادياً c* (${sweep.optimalCostServers})`
                      : `Snap Optimal c* = ${sweep.optimalCostServers}`}
                  </button>
                )}
            </div>
          </div>
        </div>

        {/* Live Recommendation Strip */}
        {response.recommendation && (
          <div className="bg-white border border-[#E3E0D8] px-4 py-3 flex items-start gap-2.5 text-xs text-[#122D4A]">
            <CheckCircle2 className="w-4 h-4 text-[#137333] shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{response.recommendation}</p>
          </div>
        )}
      </div>

      {/* Multi-Channel Wait-Time & Erlang-C Charts (When Model Valid & Swept) */}
      {response.success && sweep ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-[#122D4A] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#0B5394] shrink-0" />
                  <span>{copy.charts.waitComparisonTitle}</span>
                </h4>
                <p className="text-[11px] text-[#5A6B7C] mt-0.5">
                  {copy.charts.waitComparisonSubtitle}
                </p>
              </div>
              <div className="h-64 w-full" dir="ltr">
                <canvas ref={waitChartCanvasRef} />
              </div>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-[#122D4A] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#137333] shrink-0" />
                  <span>{copy.charts.erlangAndUtilTitle}</span>
                </h4>
                <p className="text-[11px] text-[#5A6B7C] mt-0.5">
                  {isAr
                    ? `نطاق القنوات: c = ${sweep.minStableServers} .. ${sweep.rows[sweep.rows.length - 1]?.serverCount ?? sweep.minStableServers}`
                    : `Evaluated range: c = ${sweep.minStableServers} .. ${sweep.rows[sweep.rows.length - 1]?.serverCount ?? sweep.minStableServers}`}
                </p>
              </div>
              <div className="h-64 w-full" dir="ltr">
                <canvas ref={probChartCanvasRef} />
              </div>
            </div>
          </div>

          {/* Interactive Multi-Server Channel Wait-Time Evaluation Table */}
          <div className="border border-[#E3E0D8] overflow-hidden">
            <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-[#E3E0D8] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#4A5E73]">
                {copy.controls.selectChannelHint}
              </p>
              <div className="inline-flex border border-[#D3E0EE] bg-white">
                <button
                  type="button"
                  onClick={() => setTableFilter('all')}
                  className={`px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    tableFilter === 'all'
                      ? 'bg-[#122D4A] text-white'
                      : 'text-[#4A5E73]'
                  }`}
                >
                  {isAr ? `كل القنوات (${sweep.rows.length})` : `All Channels (${sweep.rows.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setTableFilter('sla')}
                  className={`px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    tableFilter === 'sla'
                      ? 'bg-[#122D4A] text-white'
                      : 'text-[#4A5E73]'
                  }`}
                >
                  {isAr ? 'المحققة لـ SLA فقط' : 'SLA Compliant Only'}
                </button>
              </div>
            </div>

            {filteredRows.length === 0 ? (
              <div className="p-8 text-center space-y-3 bg-white">
                <p className="text-sm font-semibold text-[#4A5E73]">
                  {isAr
                    ? 'لا توجد قناة ضمن النطاق الحالي تحقق هدف SLA المحدد.'
                    : 'No parallel channel configuration within the current span meets the SLA target.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTableFilter('all');
                    onChangeChannelSpan(16);
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white whitespace-nowrap shrink-0"
                >
                  {isAr ? 'توسيع النطاق إلى +16 قناة' : 'Expand Span to +16 Channels'}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                      <th className="py-2.5 px-3 text-center font-bold">{copy.table.channels}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.utilization}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.p0}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.erlangC}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.lq}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.l}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.wqMin}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.wMin}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.waitDelta}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.slaPct}</th>
                      <th className="py-2.5 px-3 text-end font-bold">{copy.table.totalCost}</th>
                      <th className="py-2.5 px-3 text-center font-bold">{copy.table.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {filteredRows.map((row) => (
                      <tr
                        key={row.serverCount}
                        onClick={() => onChangeServerCountC(row.serverCount)}
                        className={`cursor-pointer transition-colors ${
                          row.isCurrent
                            ? 'bg-[#EEF4FB] font-semibold'
                            : row.isOptimalCost
                            ? 'bg-[#F6FBF7]'
                            : 'hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <td className="py-2.5 px-3 text-center font-mono-num tabular-nums font-bold text-[#122D4A]">
                          {row.serverCount}
                          {row.isCurrent ? (isAr ? ' (نشط)' : ' *') : ''}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-end font-mono-num tabular-nums ${
                            row.utilizationRatio >= 0.85
                              ? 'text-[#C5221F] font-bold'
                              : 'text-[#122D4A]'
                          }`}
                        >
                          {row.utilizationPercent.toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#4A5E73]">
                          {(row.emptyProbP0 * 100).toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#4A5E73]">
                          {(row.erlangCDelayProb * 100).toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#0B5394]">
                          {row.lq.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#122D4A]">
                          {row.l.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums font-bold text-[#0B5394]">
                          {row.wqMinutes.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#122D4A]">
                          {row.wMinutes.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#137333]">
                          {row.waitReductionVsMinPct > 0
                            ? `-${row.waitReductionVsMinPct.toFixed(1)}%`
                            : '0.0%'}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums font-bold text-[#122D4A]">
                          {row.serviceLevelAchieved !== null
                            ? `${(row.serviceLevelAchieved * 100).toFixed(2)}%`
                            : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#122D4A]">
                          {row.totalCost.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          {row.isOptimalCost ? (
                            <span className="text-[11px] font-bold text-[#137333] border border-[#B7DFC3] bg-[#E6F4EA] px-2 py-0.5">
                              {isAr ? 'أمثل c*' : 'Optimal c*'}
                            </span>
                          ) : row.meetsTargetSla ? (
                            <span className="text-[11px] font-semibold text-[#0B5394] border border-[#BFD6EE] bg-[#EEF4FB] px-2 py-0.5">
                              {isAr ? 'يحقق SLA' : 'SLA OK'}
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium text-[#7A5B11] border border-[#E6C770] bg-[#FFF8E1] px-2 py-0.5">
                              {isAr ? 'دون SLA' : 'Below SLA'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-5 flex flex-wrap items-center justify-between gap-4 text-[#C5221F]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-bold">{response.error}</p>
              <p className="text-xs text-[#7F1D1D]">
                {isAr
                  ? `لبدء تحليل القنوات المتوازية، يجب أن يكون عدد القنوات c ≥ ${minStable}.`
                  : `Set parallel server count c ≥ ${minStable} to unlock Erlang-C wait-time comparisons.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChangeServerCountC(minStable)}
            className="px-4 py-2 text-xs font-bold bg-[#C5221F] text-white hover:bg-[#A31B18] whitespace-nowrap shrink-0"
          >
            {copy.controls.autoFixStability} (c={minStable})
          </button>
        </div>
      )}

      {/* Operational Risk EMV Matrix (ISO 31000 / CHK-QUE-05) */}
      <div className="pt-4 border-t border-[#EFECE4] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-[#122D4A] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#9E7823] shrink-0" />
              <span>{copy.risk.title}</span>
            </h4>
            <p className="text-[11px] text-[#5A6B7C] mt-0.5">{copy.risk.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#D3E0EE] bg-[#FAF9F6]">
              <button
                type="button"
                onClick={() => onChangeRiskMode('exhaustive')}
                className={`px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                  riskProbabilityMode === 'exhaustive'
                    ? 'bg-[#122D4A] text-white'
                    : 'text-[#4A5E73]'
                }`}
              >
                {isAr ? 'شامل (ΣP = 1.0)' : 'Exhaustive (ΣP = 1)'}
              </button>
              <button
                type="button"
                onClick={() => onChangeRiskMode('independent')}
                className={`px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                  riskProbabilityMode === 'independent'
                    ? 'bg-[#122D4A] text-white'
                    : 'text-[#4A5E73]'
                }`}
              >
                {isAr ? 'مستقل (ΣP ≤ 1.0)' : 'Independent (ΣP ≤ 1)'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddRisk}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{copy.risk.addEvent}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E3E0D8]">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                <th className="py-2 px-3 text-start font-bold">#</th>
                <th className="py-2 px-3 text-start font-bold">{copy.risk.eventLabel}</th>
                <th className="py-2 px-3 text-end font-bold">{copy.risk.probability}</th>
                <th className="py-2 px-3 text-end font-bold">{copy.risk.impact}</th>
                <th className="py-2 px-3 text-end font-bold">{copy.risk.emv}</th>
                <th className="py-2 px-3 text-center font-bold">{isAr ? 'حذف' : 'Del'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {riskEvents.map((ev, idx) => {
                const emvVal =
                  Number.isFinite(ev.probability) && Number.isFinite(ev.impact)
                    ? ev.probability * ev.impact
                    : 0;
                return (
                  <tr key={ev.id ?? idx} className="hover:bg-[#FAF9F6]">
                    <td className="py-2 px-3 font-mono-num font-bold text-[#122D4A]">
                      {ev.id ?? `R${idx + 1}`}
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={ev.label ?? ''}
                        onChange={(e) => handleUpdateRisk(idx, { label: e.target.value })}
                        className="w-full min-w-[160px] px-2 py-1 text-xs border border-[#D3E0EE] bg-white text-[#122D4A]"
                      />
                    </td>
                    <td className="py-2 px-3 text-end">
                      <input
                        type="number"
                        min={0}
                        max={1}
                        step={0.01}
                        value={Number.isFinite(ev.probability) ? ev.probability : ''}
                        onChange={(e) =>
                          handleUpdateRisk(idx, {
                            probability:
                              e.target.value.trim() === ''
                                ? Number.NaN
                                : Number(e.target.value),
                          })
                        }
                        className="w-24 px-2 py-1 text-xs font-mono-num tabular-nums text-end border border-[#D3E0EE] bg-[#EEF4FB] text-[#0B5394] font-bold"
                      />
                    </td>
                    <td className="py-2 px-3 text-end">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={Number.isFinite(ev.impact) ? ev.impact : ''}
                        onChange={(e) =>
                          handleUpdateRisk(idx, {
                            impact:
                              e.target.value.trim() === ''
                                ? Number.NaN
                                : Number(e.target.value),
                          })
                        }
                        className="w-28 px-2 py-1 text-xs font-mono-num tabular-nums text-end border border-[#D3E0EE] bg-[#EEF4FB] text-[#0B5394] font-bold"
                      />
                    </td>
                    <td className="py-2 px-3 text-end font-mono-num tabular-nums font-bold text-[#122D4A]">
                      ${emvVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        type="button"
                        aria-label={isAr ? 'حذف الخطر' : 'Remove risk event'}
                        onClick={() => handleRemoveRisk(idx)}
                        className="p-1 text-[#5A6B7C] hover:text-[#C5221F]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#FAF9F6] border-t border-[#E3E0D8] font-bold text-[#122D4A]">
                <td colSpan={2} className="py-2.5 px-3 text-start">
                  {copy.risk.totalEmv}
                </td>
                <td className="py-2.5 px-3 text-end font-mono-num tabular-nums">
                  ΣP = {probSum.toFixed(3)}
                </td>
                <td className="py-2.5 px-3 text-end text-[#5A6B7C]">—</td>
                <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-[#9E7823]">
                  ${response.results?.riskSummary.totalEmvFixed2 ?? '0.00'}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {(() => {
          const riskRule = response.chkPreReport.criticalErrors.find(
            (e) => e.code === 'CHK-QUE-05'
          );
          if (!riskRule) return null;
          return (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#C5221F] font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{isAr ? riskRule.message : riskRule.messageEn}</span>
            </div>
          );
        })()}
      </div>
    </section>
  );
};

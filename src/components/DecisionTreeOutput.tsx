import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import {
  AlertTriangle,
  ArrowUpDown,
  Award,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  PieChart,
  Printer,
  Search,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import arLocale from '../i18n/locales/ar/translation.json';
import enLocale from '../i18n/locales/en/translation.json';
import type { DecisionTreeServiceResponse } from '../utils/decisionTreeService';
import {
  buildTreeFromMatrix,
  computeAlternativeRiskAndUtilityMetrics,
  computeMatrixProbabilitySensitivity,
  evaluateDecisionTree,
  type PayoffMatrixInput,
} from '../utils/decisionTreeSolver';
import {
  downloadAuditedDecisionTreePdf,
  type PdfVisualSnapshot,
} from '../utils/decisionTreePdfAuditExport';
import {
  calculateStatistics,
  downloadJSON,
  formatCurrency,
  formatPercentage,
} from '../utils/decisionTreeUtils';
import type { DecisionTreeStudioState } from './DecisionTreeInput';

Chart.register(
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

export type OutputSortField =
  | 'rank'
  | 'emv'
  | 'percentageOfOptimal'
  | 'worstCase'
  | 'bestCase'
  | 'range';

export interface DecisionTreeOutputProps {
  state: DecisionTreeStudioState;
  response: DecisionTreeServiceResponse;
  lang: 'ar' | 'en';
  loading?: boolean;
  onExportExcel: () => void;
  onExportPdf?: (visualSnapshots: PdfVisualSnapshot[]) => void;
}

export const DecisionTreeOutput: React.FC<DecisionTreeOutputProps> = ({
  state,
  response,
  lang,
  loading = false,
  onExportExcel,
  onExportPdf,
}) => {
  const isAr = lang === 'ar';
  const labels = isAr ? arLocale.decisionTree : enLocale.decisionTree;

  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<OutputSortField>('rank');
  const [sortAsc, setSortAsc] = useState(true);

  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const doughnutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const riskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const emvStats = useMemo(() => {
    if (!response.success || !response.calculations) return null;
    const vals = response.calculations.emvList.map((e) => e.emv);
    return vals.length > 0 ? calculateStatistics(vals) : null;
  }, [response]);

  const enrichedRows = useMemo(() => {
    if (!response.success || !response.calculations || !response.results) return [];
    const { emvList } = response.calculations;
    const { rankings, efficiencyMetrics } = response.results;

    return rankings.map((rankItem, rankIdx) => {
      const origIdx = emvList.findIndex((item) => item.name === rankItem.name);
      const eff =
        efficiencyMetrics.find((m) => m.alternativeIndex === origIdx) ??
        efficiencyMetrics[rankIdx];
      return {
        rank: rankIdx + 1,
        name: rankItem.name,
        emv: Number(rankItem.emv),
        percentageOfOptimal: eff ? Number(eff.percentageOfOptimal) : 0,
        worstCase: eff ? Number(eff.worstCase) : 0,
        bestCase: eff ? Number(eff.bestCase) : 0,
        range: eff ? Number(eff.range) : 0,
        isOptimal: rankIdx === 0,
      };
    });
  }, [response]);

  const filteredAndSortedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? enrichedRows.filter((row) => row.name.toLowerCase().includes(q))
      : enrichedRows;

    return [...filtered].sort((a, b) => {
      const diff = a[sortField] - b[sortField];
      return sortAsc ? diff : -diff;
    });
  }, [enrichedRows, searchQuery, sortField, sortAsc]);

  // Mount & update Chart.js charts cleanly
  useEffect(() => {
    if (!response.success || !response.calculations || !response.results) return;

    const { emvList, optimal, eppi, evpi } = response.calculations;
    const { efficiencyMetrics } = response.results;
    const currency = state.currency;

    const chartInstances: Chart[] = [];

    // 1. EMV Comparison Bar Chart
    if (barCanvasRef.current) {
      const ctx = barCanvasRef.current.getContext('2d');
      if (ctx) {
        const barChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: emvList.map((item) => item.name),
            datasets: [
              {
                label: labels.emv,
                data: emvList.map((item) => item.emv),
                backgroundColor: emvList.map((item) =>
                  item.isOptimal ? '#10b981' : '#667eea'
                ),
                borderColor: emvList.map((item) =>
                  item.isOptimal ? '#059669' : '#5568d6'
                ),
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                rtl: isAr,
                callbacks: {
                  label: (context) => {
                    const val = Number(context.parsed.y ?? 0);
                    return `${formatCurrency(val, currency, 0)}`;
                  },
                },
              },
            },
            scales: {
              x: {
                reverse: isAr,
                ticks: { color: '#64748b', font: { size: 11 } },
                grid: { display: false },
              },
              y: {
                position: isAr ? 'right' : 'left',
                ticks: {
                  color: '#64748b',
                  font: { size: 11 },
                  callback: (val) =>
                    Number(val).toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    }),
                },
                grid: { color: 'rgba(148, 163, 184, 0.2)' },
              },
            },
          },
        });
        chartInstances.push(barChart);
      }
    }

    // 2. Doughnut Chart: EMV*, EPPI, EVPI Value Breakdown
    if (doughnutCanvasRef.current) {
      const ctx = doughnutCanvasRef.current.getContext('2d');
      if (ctx) {
        const sliceValues = [
          Math.max(0, Math.abs(optimal.emvStar)),
          Math.max(0, Math.abs(eppi.eppi)),
          Math.max(0, Math.abs(evpi.evpi)),
        ];
        const totalSlice = sliceValues.reduce((s, v) => s + v, 0) || 1;
        const doughnutChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['EMV*', 'EPPI', 'EVPI'],
            datasets: [
              {
                data: sliceValues,
                backgroundColor: ['#10b981', '#667eea', '#f59e0b'],
                borderColor: '#ffffff',
                borderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
              legend: {
                position: 'bottom',
                rtl: isAr,
                labels: {
                  color: '#64748b',
                  boxWidth: 12,
                  font: { size: 11 },
                },
              },
              tooltip: {
                rtl: isAr,
                callbacks: {
                  label: (context) => {
                    const idx = context.dataIndex;
                    const rawVals = [optimal.emvStar, eppi.eppi, evpi.evpi];
                    const raw = rawVals[idx] ?? 0;
                    const pct = ((sliceValues[idx] / totalSlice) * 100).toFixed(1);
                    return `${context.label}: ${formatCurrency(raw, currency, 0)} (${pct}%)`;
                  },
                },
              },
            },
          },
        });
        chartInstances.push(doughnutChart);
      }
    }

    // 3. Risk Range Chart (Worst to Best Case Floating Bars per Alternative)
    if (riskCanvasRef.current) {
      const ctx = riskCanvasRef.current.getContext('2d');
      if (ctx) {
        const riskChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: emvList.map((item) => item.name),
            datasets: [
              {
                label: isAr ? 'نطاق العائد (أسوأ → أفضل)' : 'Payoff Range (Worst → Best)',
                data: emvList.map((_, idx) => {
                  const eff = efficiencyMetrics[idx];
                  return eff ? [Number(eff.worstCase), Number(eff.bestCase)] : [0, 0];
                }) as unknown as number[],
                backgroundColor: emvList.map((item) =>
                  item.isOptimal ? 'rgba(16, 185, 129, 0.75)' : 'rgba(118, 75, 162, 0.65)'
                ),
                borderColor: emvList.map((item) =>
                  item.isOptimal ? '#059669' : '#764ba2'
                ),
                borderWidth: 1.5,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                rtl: isAr,
                callbacks: {
                  label: (context) => {
                    const idx = context.dataIndex;
                    const eff = efficiencyMetrics[idx];
                    if (!eff) return '';
                    return `[${formatCurrency(Number(eff.worstCase), currency, 0)} .. ${formatCurrency(Number(eff.bestCase), currency, 0)}]`;
                  },
                },
              },
            },
            scales: {
              x: {
                ticks: {
                  color: '#64748b',
                  font: { size: 11 },
                  callback: (val) =>
                    Number(val).toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    }),
                },
                grid: { color: 'rgba(148, 163, 184, 0.2)' },
              },
              y: {
                position: isAr ? 'right' : 'left',
                ticks: { color: '#64748b', font: { size: 11 } },
                grid: { display: false },
              },
            },
          },
        });
        chartInstances.push(riskChart);
      }
    }

    return () => {
      chartInstances.forEach((inst) => inst.destroy());
    };
  }, [response, state.currency, isAr, labels.emv]);

  const handleSortClick = (field: OutputSortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'rank');
    }
  };

  const handleExportPdf = () => {
    if (!response.success || !response.calculations) return;

    const visualSnapshots: PdfVisualSnapshot[] = [];
    if (barCanvasRef.current) {
      try {
        visualSnapshots.push({
          title: 'Chart 1: EMV Comparison Across Alternatives',
          dataUrl: barCanvasRef.current.toDataURL('image/png'),
        });
      } catch {
        // Ignore headless canvas read errors safely
      }
    }
    if (doughnutCanvasRef.current) {
      try {
        visualSnapshots.push({
          title: 'Chart 2: Value Breakdown (EMV* / EPPI / EVPI)',
          dataUrl: doughnutCanvasRef.current.toDataURL('image/png'),
        });
      } catch {
        // Ignore headless canvas read errors safely
      }
    }
    if (riskCanvasRef.current) {
      try {
        visualSnapshots.push({
          title: 'Chart 3: Payoff Risk Range (Worst to Best Case)',
          dataUrl: riskCanvasRef.current.toDataURL('image/png'),
        });
      } catch {
        // Ignore headless canvas read errors safely
      }
    }

    if (onExportPdf) {
      onExportPdf(visualSnapshots);
      return;
    }

    const matrix: PayoffMatrixInput = {
      decisionLabel: state.decisionLabel,
      alternatives: state.alternativeNames.map((name) => ({ name, upfrontCost: 0 })),
      states: state.stateNames.map((name, idx) => ({
        name,
        probability: Number.isFinite(state.probabilities[idx]) ? state.probabilities[idx] : 0,
      })),
      payoffs: state.payoffMatrix.map((r) => r.map((v) => (Number.isFinite(v) ? v : 0))),
    };
    const tree = buildTreeFromMatrix(matrix);
    const analysis = evaluateDecisionTree(tree);
    const riskMetrics = computeAlternativeRiskAndUtilityMetrics(analysis, 100000);
    const sensitivityPoints = computeMatrixProbabilitySensitivity(matrix, 10, 0);

    downloadAuditedDecisionTreePdf({
      lang,
      builderMode: 'matrix',
      matrix,
      tree,
      analysis,
      chkMiddleware: response.validationReport ?? response.preValidation,
      alternativeRiskMetrics: riskMetrics.alternatives,
      efficiencyRows: enrichedRows.map((row) => ({
        alternativeName: row.name,
        rank: row.rank,
        emv: row.emv,
        percentageOfOptimal: row.percentageOfOptimal,
        worstCase: row.worstCase,
        bestCase: row.bestCase,
        range: row.range,
      })),
      sensitivityPoints,
      studyCost: Number.isFinite(state.studyCost) ? state.studyCost : 0,
      currency: state.currency,
      visualSnapshots,
    });
  };

  if (loading) {
    return (
      <section className="bg-[var(--dt-surface)] border border-[var(--dt-border)] p-6 space-y-4">
        <div className="h-6 w-56 bg-[var(--dt-surface-alt)] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)] animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!response.success || !response.calculations || !response.results) {
    return (
      <section className="dt-animate-in bg-[var(--dt-surface)] border border-[var(--dt-error)] p-6 space-y-3 text-[var(--dt-text)]">
        <div className="flex items-center gap-2 text-[var(--dt-error)] font-bold text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {isAr
              ? 'توقف حساب المخرجات بسبب فشل قواعد التحقق الحرجة (CHK)'
              : 'Output Calculation Halted by Critical CHK Validation Gate'}
          </span>
        </div>
        <p className="text-xs text-[var(--dt-muted)] leading-relaxed">
          {response.error ||
            (isAr
              ? 'يرجى تصحيح أخطاء المدخلات أعلاه (مثل اتزان مجموع الاحتمالات إلى 100%) لعرض النتائج والرسوم البيانية.'
              : 'Resolve the input errors above (e.g., ensure state probabilities sum to 100%) to unlock EMV, EPPI, EVPI, and charts.')}
        </p>
      </section>
    );
  }

  const { optimal, eppi, evpi, netEmv } = response.calculations;
  const recommendation = response.recommendation;
  const currency = state.currency;

  return (
    <section
      aria-label={labels.outputSection}
      className="dt-animate-in dt-print-area space-y-6 text-[var(--dt-text)]"
    >
      {/* Export & Report Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--dt-surface)] border border-[var(--dt-border)] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[var(--dt-primary)]" />
          <h2 className="text-sm sm:text-base font-bold">{labels.outputSection}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 dt-no-print">
          <button
            type="button"
            onClick={onExportExcel}
            aria-label={labels.exportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--dt-primary)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{labels.exportExcel}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            aria-label={labels.exportPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--dt-error)]" />
            <span>{labels.exportPDF}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label={labels.print}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{labels.print}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadJSON(
                {
                  input: state,
                  results: response.results,
                  recommendation: response.recommendation,
                  chk: response.chkReport,
                },
                `MuhkamWare_DecisionTree_${new Date().toISOString().slice(0, 10)}.json`
              )
            }
            aria-label={labels.exportJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{labels.exportJSON}</span>
          </button>
        </div>
      </div>

      {/* 4 Executive Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--dt-surface)] border border-[var(--dt-success)] p-4 flex flex-col justify-between gap-1.5">
          <span className="text-xs font-semibold text-[var(--dt-muted)]">
            {labels.emvStar}
          </span>
          <span className="text-xl font-bold font-mono-num tabular-nums text-[var(--dt-success)]">
            {formatCurrency(optimal.emvStar, currency, 0)}
          </span>
          <span className="text-[11px] font-semibold text-[var(--dt-text)] truncate">
            {labels.optimalDecision}: {optimal.optimalName}
          </span>
        </div>

        <div className="bg-[var(--dt-surface)] border border-[var(--dt-border)] p-4 flex flex-col justify-between gap-1.5">
          <span className="text-xs font-semibold text-[var(--dt-muted)]">
            {labels.eppi}
          </span>
          <span className="text-xl font-bold font-mono-num tabular-nums text-[var(--dt-primary)]">
            {formatCurrency(eppi.eppi, currency, 0)}
          </span>
          <span className="text-[11px] text-[var(--dt-muted)] font-mono-num">
            EPPI = Σ(P_i × max_j V_ij)
          </span>
        </div>

        <div className="bg-[var(--dt-surface)] border border-[var(--dt-border)] p-4 flex flex-col justify-between gap-1.5">
          <span className="text-xs font-semibold text-[var(--dt-muted)]">
            {labels.evpi}
          </span>
          <span className="text-xl font-bold font-mono-num tabular-nums text-[var(--dt-warning)]">
            {formatCurrency(evpi.evpi, currency, 0)}
          </span>
          <span className="text-[11px] text-[var(--dt-muted)] font-mono-num tabular-nums">
            EVPI / EMV*: {formatPercentage(evpi.evpiRatioPercent, false, 1)}
          </span>
        </div>

        <div className="bg-[var(--dt-surface)] border border-[var(--dt-border)] p-4 flex flex-col justify-between gap-1.5">
          <span className="text-xs font-semibold text-[var(--dt-muted)]">
            {labels.netEMV}
          </span>
          <span className="text-xl font-bold font-mono-num tabular-nums text-[var(--dt-secondary)]">
            {formatCurrency(netEmv.netEmv, currency, 0)}
          </span>
          <span className="text-[11px] text-[var(--dt-muted)] font-mono-num tabular-nums">
            EMV* − C_study ({formatCurrency(netEmv.studyCost, currency, 0)})
          </span>
        </div>
      </div>

      {/* Interactive Chart.js Charts: Bar + Doughnut + Risk Range */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 bg-[var(--dt-surface)] border border-[var(--dt-border)] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[var(--dt-primary)]" />
            <h3 className="text-xs sm:text-sm font-bold">{labels.barChartTitle}</h3>
          </div>
          <div className="h-56 w-full overflow-x-auto">
            <canvas ref={barCanvasRef} aria-label={labels.barChartTitle} />
          </div>
        </div>

        <div className="lg:col-span-3 bg-[var(--dt-surface)] border border-[var(--dt-border)] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[var(--dt-secondary)]" />
            <h3 className="text-xs sm:text-sm font-bold">{labels.doughnutChartTitle}</h3>
          </div>
          <div className="h-56 w-full">
            <canvas ref={doughnutCanvasRef} aria-label={labels.doughnutChartTitle} />
          </div>
        </div>

        <div className="lg:col-span-4 bg-[var(--dt-surface)] border border-[var(--dt-border)] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[var(--dt-warning)]" />
            <h3 className="text-xs sm:text-sm font-bold">{labels.riskChartTitle}</h3>
          </div>
          <div className="h-56 w-full overflow-x-auto">
            <canvas ref={riskCanvasRef} aria-label={labels.riskChartTitle} />
          </div>
        </div>
      </div>

      {/* Sortable & Filterable Rankings & Efficiency Table */}
      <div className="bg-[var(--dt-surface)] border border-[var(--dt-border)] overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-[var(--dt-border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xs sm:text-sm font-bold">
              {isAr
                ? 'الجدول التفصيلي للترتيب ومؤشرات الكفاءة والمخاطرة'
                : 'Detailed Rankings, Efficiency & Risk Bounds Table'}
            </h3>
            {emvStats && (
              <span className="text-[11px] font-mono-num tabular-nums text-[var(--dt-muted)]">
                {isAr ? 'المتوسط:' : 'Mean:'}{' '}
                {emvStats.mean.toLocaleString('en-US', { maximumFractionDigits: 0 })} ·{' '}
                σ:{' '}
                {emvStats.stdDev.toLocaleString('en-US', {
                  maximumFractionDigits: 0,
                })}
              </span>
            )}
          </div>

          <div className="relative dt-no-print">
            <Search className="w-3.5 h-3.5 text-[var(--dt-muted)] absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="ps-8 pe-3 py-1.5 text-xs bg-[var(--dt-surface-alt)] border border-[var(--dt-border)] focus:border-[var(--dt-primary)] focus:outline-none text-[var(--dt-text)]"
            />
          </div>
        </div>

        <table className="w-full text-xs border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-[var(--dt-surface-alt)] border-b border-[var(--dt-border)] text-[var(--dt-muted)]">
              <th className="p-3 text-start font-bold">
                <button
                  type="button"
                  onClick={() => handleSortClick('rank')}
                  className="inline-flex items-center gap-1 hover:text-[var(--dt-text)] cursor-pointer"
                >
                  <span>{isAr ? 'الترتيب' : 'Rank'}</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="p-3 text-start font-bold">
                {isAr ? 'البديل الاستراتيجي' : 'Alternative'}
              </th>
              <th className="p-3 text-end font-bold">
                <button
                  type="button"
                  onClick={() => handleSortClick('emv')}
                  className="inline-flex items-center gap-1 hover:text-[var(--dt-text)] cursor-pointer"
                >
                  <span>{isAr ? `EMV (${currency})` : `EMV (${currency})`}</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="p-3 text-end font-bold">
                <button
                  type="button"
                  onClick={() => handleSortClick('percentageOfOptimal')}
                  className="inline-flex items-center gap-1 hover:text-[var(--dt-text)] cursor-pointer"
                >
                  <span>{isAr ? 'النسبة من الأمثل' : '% of Optimal'}</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="p-3 text-end font-bold">
                <button
                  type="button"
                  onClick={() => handleSortClick('worstCase')}
                  className="inline-flex items-center gap-1 hover:text-[var(--dt-text)] cursor-pointer"
                >
                  <span>{isAr ? 'أسوأ حالة' : 'Worst Case'}</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="p-3 text-end font-bold">
                <button
                  type="button"
                  onClick={() => handleSortClick('bestCase')}
                  className="inline-flex items-center gap-1 hover:text-[var(--dt-text)] cursor-pointer"
                >
                  <span>{isAr ? 'أفضل حالة' : 'Best Case'}</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="p-3 text-end font-bold">
                <button
                  type="button"
                  onClick={() => handleSortClick('range')}
                  className="inline-flex items-center gap-1 hover:text-[var(--dt-text)] cursor-pointer"
                >
                  <span>{isAr ? 'المدى (المخاطرة)' : 'Range (Spread)'}</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedRows.map((row) => (
              <tr
                key={`rank-${row.rank}-${row.name}`}
                className={`border-b last:border-b-0 border-[var(--dt-border)] ${
                  row.isOptimal ? 'bg-[#10b981]/5' : ''
                }`}
              >
                <td className="p-3 font-mono-num tabular-nums font-bold">
                  #{row.rank}
                </td>
                <td className="p-3 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    {row.isOptimal && (
                      <Award className="w-3.5 h-3.5 text-[var(--dt-success)] shrink-0" />
                    )}
                    <span>{row.name}</span>
                  </span>
                </td>
                <td className="p-3 text-end font-mono-num tabular-nums font-bold">
                  {formatCurrency(row.emv, currency, 0)}
                </td>
                <td className="p-3 text-end font-mono-num tabular-nums">
                  {row.percentageOfOptimal}%
                </td>
                <td className="p-3 text-end font-mono-num tabular-nums text-[var(--dt-error)]">
                  {formatCurrency(row.worstCase, currency, 0)}
                </td>
                <td className="p-3 text-end font-mono-num tabular-nums text-[var(--dt-success)]">
                  {formatCurrency(row.bestCase, currency, 0)}
                </td>
                <td className="p-3 text-end font-mono-num tabular-nums">
                  {formatCurrency(row.range, currency, 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Analytical Recommendation & Risk Verdict */}
      {recommendation && (
        <div className="bg-[var(--dt-surface)] border border-[var(--dt-border)] p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--dt-success)]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {isAr ? recommendation.summaryAr : recommendation.summaryEn}
            </span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--dt-muted)]">
            {isAr
              ? recommendation.justificationAr
              : recommendation.justificationEn}
          </p>
        </div>
      )}
    </section>
  );
};

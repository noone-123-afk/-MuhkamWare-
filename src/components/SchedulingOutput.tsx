import React, { useEffect, useMemo, useRef } from 'react';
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
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  Gauge,
  PackageCheck,
  TrendingUp,
  Truck,
  XCircle,
} from 'lucide-react';
import arScheduling from '../i18n/locales/ar/scheduling.json';
import enScheduling from '../i18n/locales/en/scheduling.json';
import type { SchedulingServiceResponse } from '../utils/schedulingService';
import {
  formatSchedulingCurrency,
  formatSchedulingNumber,
} from '../utils/schedulingUtils';
import type { SchedulingStudioState } from './SchedulingInput';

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

export interface SchedulingOutputProps {
  state: SchedulingStudioState;
  response: SchedulingServiceResponse | null;
  lang: 'ar' | 'en';
  loading?: boolean;
  onExportNotice?: (text: string) => void;
}

type RecommendationSeverity = 'optimal' | 'warning' | 'failure';

/**
 * مكون المخرجات المرئية لأداة تخطيط وجدولة الورديات والنقل الداخلي.
 * Renders KPI summary cards, interactive RTL-aware Chart.js OEE Gauge & Capacity Bar charts,
 * severity-coded Engineering Recommendation, and Excel/PDF report exports.
 */
export const SchedulingOutput: React.FC<SchedulingOutputProps> = ({
  state,
  response,
  lang,
  loading = false,
  onExportNotice,
}) => {
  const isAr = lang === 'ar';
  const t = isAr ? arScheduling : enScheduling;

  const gaugeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const severity: RecommendationSeverity = useMemo(() => {
    if (!response || !response.success || !response.results) return 'failure';
    const { shiftCapacity, utilization, oee } = response.results;
    if (!shiftCapacity.isFeasible || utilization.utilizationPercent > 100) {
      return 'failure';
    }
    const setupRatioPct =
      (shiftCapacity.setupTimeMin / shiftCapacity.shiftDurationMin) * 100;
    if (
      utilization.utilizationPercent >= 85 ||
      setupRatioPct > 25 ||
      (oee && oee.oeePercent < 65) ||
      (response.chkPostReport?.warnings.length ?? 0) > 0
    ) {
      return 'warning';
    }
    return 'optimal';
  }, [response]);

  // Mount & update interactive Chart.js charts (OEE Gauge + Capacity vs Demand Bar)
  useEffect(() => {
    if (!response || !response.success || !response.results) return;

    const { shiftCapacity, oee } = response.results;
    const instances: Chart[] = [];

    // 1. OEE Semi-Circle Gauge Doughnut Chart
    if (gaugeCanvasRef.current) {
      const ctx = gaugeCanvasRef.current.getContext('2d');
      if (ctx) {
        const oeeVal = oee ? Math.max(0, Math.min(100, oee.oeePercent)) : 0;
        const lossVal = Math.max(0, 100 - oeeVal);
        const gaugeColor =
          oeeVal >= 85 ? '#137333' : oeeVal >= 65 ? '#0b5394' : '#b45309';

        const gaugeChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: [t.outputs.charts.oeeAchieved, t.outputs.charts.oeeLoss],
            datasets: [
              {
                data: [oeeVal, lossVal],
                backgroundColor: [oee ? gaugeColor : '#cbd5e1', '#e2e8f0'],
                borderColor: '#ffffff',
                borderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            rotation: -90,
            circumference: 180,
            cutout: '70%',
            plugins: {
              legend: {
                position: 'bottom',
                rtl: isAr,
                labels: {
                  color: '#5a6b7c',
                  boxWidth: 12,
                  font: { size: 11 },
                },
              },
              tooltip: {
                rtl: isAr,
                callbacks: {
                  label: (context) => {
                    const val = Number(context.parsed ?? 0);
                    return `${context.label}: ${val.toFixed(2)}${t.outputs.charts.percentLabel}`;
                  },
                },
              },
            },
          },
        });
        instances.push(gaugeChart);
      }
    }

    // 2. Effective Capacity vs Required Demand Bar Chart
    if (barCanvasRef.current) {
      const ctx = barCanvasRef.current.getContext('2d');
      if (ctx) {
        const hasProduced =
          Number.isFinite(state.totalProduced) && state.totalProduced > 0;
        const goodUnits = hasProduced
          ? Math.max(0, state.totalProduced - (state.defectiveUnits || 0))
          : null;

        const chartLabels = [
          t.outputs.charts.effectiveCapacity,
          t.outputs.charts.wholeCapacity,
          t.outputs.charts.requiredDemand,
          ...(goodUnits !== null ? [t.outputs.charts.goodOutput] : []),
        ];

        const chartData = [
          shiftCapacity.effectiveCapacityUnits,
          shiftCapacity.wholeUnitsCapacity,
          shiftCapacity.demand,
          ...(goodUnits !== null ? [goodUnits] : []),
        ];

        const barColors = [
          '#0b5394',
          '#122d4a',
          shiftCapacity.isFeasible ? '#9e7823' : '#c5221f',
          ...(goodUnits !== null
            ? [goodUnits >= shiftCapacity.demand ? '#137333' : '#b45309']
            : []),
        ];

        const barChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: chartLabels,
            datasets: [
              {
                label: t.outputs.charts.unitsLabel,
                data: chartData,
                backgroundColor: barColors,
                borderRadius: 2,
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
                    return `${val.toLocaleString('en-US', {
                      maximumFractionDigits: 2,
                    })} ${t.outputs.charts.unitsLabel}`;
                  },
                },
              },
            },
            scales: {
              x: {
                reverse: isAr,
                ticks: { color: '#5a6b7c', font: { size: 11 } },
                grid: { display: false },
              },
              y: {
                position: isAr ? 'right' : 'left',
                beginAtZero: true,
                ticks: {
                  color: '#5a6b7c',
                  font: { size: 11 },
                  callback: (val) =>
                    `${Number(val).toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}`,
                },
                grid: { color: 'rgba(148, 163, 184, 0.2)' },
              },
            },
          },
        });
        instances.push(barChart);
      }
    }

    return () => {
      instances.forEach((chart) => chart.destroy());
    };
  }, [response, isAr, state.totalProduced, state.defectiveUnits, t]);

  const handleExportExcel = () => {
    if (!response || !response.success || !response.results) return;
    const { results } = response;
    const wb = XLSX.utils.book_new();

    const kpiRows = [
      ['Metric / Parameter', 'Value', 'Unit'],
      ['Takt Time', results.cycleTime.cycleTimeFixed4, 'min/unit'],
      ['Net Available Time', results.shiftCapacity.netAvailableTimeMin, 'min'],
      ['Effective Shift Capacity', results.shiftCapacity.effectiveCapacityFixed4, 'units'],
      ['Whole Units Capacity', results.shiftCapacity.wholeUnitsCapacity, 'units'],
      ['Required Demand', results.shiftCapacity.demand, 'units'],
      ['Capacity Utilization Rate', results.utilization.utilizationFixed4, '%'],
      ['Shift Time Occupancy', results.shiftCapacity.shiftTimeUtilizationPercent, '%'],
      ['OEE', results.oee ? results.oee.oeePercentFixed4 : 'N/A', '%'],
      ['Availability (A)', results.oee ? results.oee.availabilityPercent : 'N/A', '%'],
      ['Performance (P)', results.oee ? results.oee.performancePercent : 'N/A', '%'],
      ['Quality (Q)', results.oee ? results.oee.qualityPercent : 'N/A', '%'],
      [
        'Transport Cost',
        results.transport ? results.transport.totalCostFixed4 : 'N/A',
        state.currency,
      ],
    ];
    const kpiSheet = XLSX.utils.aoa_to_sheet(kpiRows);
    XLSX.utils.book_append_sheet(wb, kpiSheet, 'Summary_KPIs');

    const chkRows = [
      ['Rule Code', 'Priority', 'Status', 'Measured', 'Detail'],
      ...(response.chkPostReport ?? response.chkPreReport).results.map((r) => [
        r.code,
        r.priority,
        r.isValid ? 'PASS' : 'FAIL',
        isAr ? r.measuredAr : r.measuredEn,
        isAr ? r.message : r.messageEn,
      ]),
    ];
    const chkSheet = XLSX.utils.aoa_to_sheet(chkRows);
    XLSX.utils.book_append_sheet(wb, chkSheet, 'CHK_Audit');

    const stamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `MuhkamWare_ShiftScheduling_${stamp}.xlsx`);
    onExportNotice?.(t.notices.excelExported);
  };

  const handleExportPdf = () => {
    if (!response || !response.success || !response.results) return;
    const { results } = response;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    doc.setFillColor(18, 45, 74);
    doc.rect(0, 0, 210, 26, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('MuhkamWare - Production & Shift Scheduling Audit', 14, 12);
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toISOString().slice(0, 19)} UTC`, 14, 19);

    doc.setTextColor(18, 45, 74);
    doc.setFontSize(11);
    doc.text('1. Executive KPI Summary', 14, 36);

    autoTable(doc, {
      startY: 40,
      head: [['Metric', 'Value', 'Unit']],
      body: [
        ['Required Takt Time', results.cycleTime.cycleTimeFixed4, 'min/unit'],
        ['Net Available Time', `${results.shiftCapacity.netAvailableTimeMin}`, 'min'],
        ['Effective Shift Capacity', results.shiftCapacity.effectiveCapacityFixed4, 'units'],
        ['Whole Deliverable Units', `${results.shiftCapacity.wholeUnitsCapacity}`, 'units'],
        ['Capacity Utilization Rate', `${results.utilization.utilizationFixed4}%`, '%'],
        [
          'OEE (A x P x Q)',
          results.oee ? `${results.oee.oeePercentFixed4}%` : 'N/A',
          '%',
        ],
        [
          'Internal Transport Cost',
          results.transport
            ? `${results.transport.totalCostFixed4} ${state.currency}`
            : 'N/A',
          state.currency,
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [18, 45, 74] },
      styles: { fontSize: 9 },
    });

    const tableEndY =
      (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
        ?.finalY ?? 110;

    doc.setFontSize(11);
    doc.text('2. Engineering Recommendation', 14, tableEndY + 10);
    doc.setFontSize(9);
    const recText = response.recommendationEn ?? '';
    const wrappedRec = doc.splitTextToSize(recText, 180);
    doc.text(wrappedRec, 14, tableEndY + 16);

    let chartY = tableEndY + 16 + wrappedRec.length * 5 + 6;
    if (barCanvasRef.current && chartY < 210) {
      try {
        const barImg = barCanvasRef.current.toDataURL('image/png');
        doc.addImage(barImg, 'PNG', 14, chartY, 110, 55);
      } catch {
        // Skip canvas image if unavailable in headless mode
      }
    }
    if (gaugeCanvasRef.current && chartY < 210) {
      try {
        const gaugeImg = gaugeCanvasRef.current.toDataURL('image/png');
        doc.addImage(gaugeImg, 'PNG', 132, chartY, 64, 50);
      } catch {
        // Skip canvas image if unavailable in headless mode
      }
    }

    doc.addPage();
    doc.setFontSize(11);
    doc.text('3. CHK Verification Gate Log', 14, 18);
    const activeChk = response.chkPostReport ?? response.chkPreReport;
    autoTable(doc, {
      startY: 22,
      head: [['Code', 'Priority', 'Status', 'Measured', 'Summary']],
      body: activeChk.results.map((r) => [
        r.code,
        r.priority,
        r.isValid ? 'PASS' : 'FAIL',
        r.measuredEn,
        r.messageEn,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [18, 45, 74] },
      styles: { fontSize: 8 },
    });

    const stamp = new Date().toISOString().slice(0, 10);
    doc.save(`MuhkamWare_Scheduling_Audit_${stamp}.pdf`);
    onExportNotice?.(t.notices.pdfExported);
  };

  if (loading) {
    return (
      <section
        aria-label={t.outputs.sectionTitle}
        className="sch-surface p-6 space-y-4"
      >
        <div className="h-5 w-52 bg-[var(--sch-surface-alt)] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-[var(--sch-surface-alt)] border border-[var(--sch-border)] animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!response) {
    return (
      <section
        aria-label={t.outputs.sectionTitle}
        className="sch-surface p-6 space-y-2"
      >
        <h3 className="text-sm font-bold text-[var(--sch-text)]">
          {t.outputs.emptyTitle}
        </h3>
        <p className="text-xs text-[var(--sch-muted)] leading-relaxed">
          {t.outputs.emptyBody}
        </p>
      </section>
    );
  }

  if (!response.success || !response.results) {
    return (
      <section
        aria-label={t.outputs.sectionTitle}
        className="sch-surface border border-[var(--sch-error-border)] bg-[var(--sch-error-bg)] p-6 space-y-2"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--sch-error)]">
          <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.outputs.blockedTitle}</span>
        </div>
        <p className="text-xs text-[var(--sch-text)] leading-relaxed">
          {response.error ?? t.outputs.blockedBody}
        </p>
      </section>
    );
  }

  const { cycleTime, shiftCapacity, utilization, oee, transport } = response.results;
  const recommendationText = isAr
    ? response.recommendationAr
    : response.recommendationEn;

  const recStyle =
    severity === 'optimal'
      ? {
          box: 'border-[var(--sch-success-border)] bg-[var(--sch-success-bg)]',
          title: 'text-[var(--sch-success)]',
          badge: t.outputs.recommendation.statusOptimal,
          Icon: CheckCircle2,
        }
      : severity === 'warning'
      ? {
          box: 'border-[var(--sch-warning-border)] bg-[var(--sch-warning-bg)]',
          title: 'text-[var(--sch-warning)]',
          badge: t.outputs.recommendation.statusWarning,
          Icon: AlertTriangle,
        }
      : {
          box: 'border-[var(--sch-error-border)] bg-[var(--sch-error-bg)]',
          title: 'text-[var(--sch-error)]',
          badge: t.outputs.recommendation.statusFailure,
          Icon: XCircle,
        };

  const RecIcon = recStyle.Icon;

  return (
    <section
      aria-label={t.outputs.sectionTitle}
      className="sch-print-area space-y-6"
    >
      {/* Output Header + Export Actions */}
      <div className="sch-surface px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[var(--sch-accent)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold text-[var(--sch-text)]">
            {t.outputs.sectionTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 sch-no-print">
          <button
            type="button"
            onClick={handleExportExcel}
            aria-label={t.outputs.exportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--sch-primary)] hover:bg-[var(--sch-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.outputs.exportExcel}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            aria-label={t.outputs.exportPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface-alt)] hover:border-[var(--sch-primary)] text-[var(--sch-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--sch-error)]" aria-hidden="true" />
            <span>{t.outputs.exportPDF}</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sch-surface p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--sch-muted)]">
              {t.outputs.cards.taktTime}
            </span>
            <Clock className="w-4 h-4 text-[var(--sch-accent)] shrink-0" aria-hidden="true" />
          </div>
          <p className="text-xl font-bold font-mono-num tabular-nums text-[var(--sch-text)]">
            {formatSchedulingNumber(cycleTime.cycleTimeMinPerUnit, 4)}{' '}
            <span className="text-xs font-normal text-[var(--sch-muted)]">
              {t.outputs.cards.taktUnit}
            </span>
          </p>
          <p className="text-[11px] font-mono-num tabular-nums text-[var(--sch-muted)]">
            {t.outputs.cards.netAvailable}:{' '}
            {formatSchedulingNumber(shiftCapacity.netAvailableTimeMin, 1)}{' '}
            {t.outputs.units.min}
          </p>
        </div>

        <div
          className={`sch-surface p-4 flex flex-col justify-between gap-1.5 ${
            utilization.utilizationPercent > 100
              ? 'border-[var(--sch-error-border)]'
              : utilization.utilizationPercent >= 85
              ? 'border-[var(--sch-warning-border)]'
              : 'border-[var(--sch-success-border)]'
          }`}
        >
          <span className="text-xs font-semibold text-[var(--sch-muted)]">
            {t.outputs.cards.utilization}
          </span>
          <p
            className={`text-xl font-bold font-mono-num tabular-nums ${
              utilization.utilizationPercent > 100
                ? 'text-[var(--sch-error)]'
                : utilization.utilizationPercent >= 85
                ? 'text-[var(--sch-warning)]'
                : 'text-[var(--sch-success)]'
            }`}
          >
            {formatSchedulingNumber(utilization.utilizationPercent, 2)}%
          </p>
          <p className="text-[11px] font-mono-num tabular-nums text-[var(--sch-muted)]">
            {t.outputs.cards.shiftOccupancy}:{' '}
            {formatSchedulingNumber(shiftCapacity.shiftTimeUtilizationPercent, 2)}%
          </p>
        </div>

        <div className="sch-surface p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--sch-muted)]">
              {t.outputs.cards.oee}
            </span>
            <Gauge className="w-4 h-4 text-[var(--sch-gold)] shrink-0" aria-hidden="true" />
          </div>
          <p className="text-xl font-bold font-mono-num tabular-nums text-[var(--sch-text)]">
            {oee ? `${formatSchedulingNumber(oee.oeePercent, 2)}%` : '—'}
          </p>
          <p className="text-[11px] font-mono-num tabular-nums text-[var(--sch-muted)] truncate">
            {oee
              ? `A ${oee.availabilityPercent.toFixed(1)}% · P ${oee.performancePercent.toFixed(1)}% · Q ${oee.qualityPercent.toFixed(1)}%`
              : t.outputs.cards.oeeNotProvided}
          </p>
        </div>

        <div className="sch-surface p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--sch-muted)]">
              {t.outputs.cards.shiftCapacity}
            </span>
            <PackageCheck
              className="w-4 h-4 text-[var(--sch-success)] shrink-0"
              aria-hidden="true"
            />
          </div>
          <p className="text-xl font-bold font-mono-num tabular-nums text-[var(--sch-text)]">
            {formatSchedulingNumber(shiftCapacity.effectiveCapacityUnits, 2)}{' '}
            <span className="text-xs font-normal text-[var(--sch-muted)]">
              {t.outputs.cards.capacityUnit}
            </span>
          </p>
          <p className="text-[11px] font-mono-num tabular-nums text-[var(--sch-muted)]">
            {t.outputs.cards.wholeUnitsLabel}: {shiftCapacity.wholeUnitsCapacity}{' '}
            · {t.outputs.cards.vsDemandLabel}: {shiftCapacity.demand}
          </p>
        </div>
      </div>

      {/* Optional Internal Transport KPI Strip */}
      {transport && (
        <div className="sch-surface p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--sch-text)]">
            <Truck className="w-4 h-4 text-[var(--sch-accent)]" aria-hidden="true" />
            <span>{t.outputs.transportSummary.title}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
            <div className="sch-surface-alt p-3">
              <span className="block text-[11px] text-[var(--sch-muted)]">
                {t.outputs.transportSummary.trips}
              </span>
              <span className="font-mono-num tabular-nums font-bold text-sm text-[var(--sch-text)]">
                {transport.tripsCount} {t.outputs.units.trips}
              </span>
            </div>
            <div className="sch-surface-alt p-3">
              <span className="block text-[11px] text-[var(--sch-muted)]">
                {t.outputs.transportSummary.totalDistance}
              </span>
              <span className="font-mono-num tabular-nums font-bold text-sm text-[var(--sch-text)]">
                {formatSchedulingNumber(transport.totalDistance, 0)}{' '}
                {t.outputs.units.meters}
              </span>
            </div>
            <div className="sch-surface-alt p-3">
              <span className="block text-[11px] text-[var(--sch-muted)]">
                {t.outputs.transportSummary.totalTime}
              </span>
              <span className="font-mono-num tabular-nums font-bold text-sm text-[var(--sch-text)]">
                {formatSchedulingNumber(transport.totalTransportTimeMin, 1)}{' '}
                {t.outputs.units.min}
              </span>
            </div>
            <div className="sch-surface-alt p-3">
              <span className="block text-[11px] text-[var(--sch-muted)]">
                {t.outputs.transportSummary.totalCost}
              </span>
              <span className="font-mono-num tabular-nums font-bold text-sm text-[var(--sch-accent)]">
                {formatSchedulingCurrency(
                  transport.totalTransportCost,
                  state.currency,
                  2
                )}
              </span>
            </div>
            <div className="sch-surface-alt p-3">
              <span className="block text-[11px] text-[var(--sch-muted)]">
                {t.outputs.transportSummary.costPerUnit}
              </span>
              <span className="font-mono-num tabular-nums font-bold text-sm text-[var(--sch-text)]">
                {formatSchedulingCurrency(transport.costPerUnit, state.currency, 3)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Chart.js Analytics: OEE Gauge + Capacity vs Demand Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 sch-surface p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-[var(--sch-gold)]" aria-hidden="true" />
              <h3 className="text-xs sm:text-sm font-bold text-[var(--sch-text)]">
                {t.outputs.charts.oeeGaugeTitle}
              </h3>
            </div>
            {oee && (
              <span className="font-mono-num tabular-nums text-sm font-bold text-[var(--sch-text)]">
                {oee.oeePercent.toFixed(2)}%
              </span>
            )}
          </div>

          <div className="h-48 w-full relative">
            <canvas
              ref={gaugeCanvasRef}
              aria-label={t.outputs.charts.oeeGaugeTitle}
            />
          </div>

          {oee && (
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--sch-border)] text-center text-[11px]">
              <div>
                <span className="block text-[var(--sch-muted)]">
                  {t.outputs.charts.availability}
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[var(--sch-text)]">
                  {oee.availabilityPercent.toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="block text-[var(--sch-muted)]">
                  {t.outputs.charts.performance}
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[var(--sch-text)]">
                  {oee.performancePercent.toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="block text-[var(--sch-muted)]">
                  {t.outputs.charts.quality}
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[var(--sch-text)]">
                  {oee.qualityPercent.toFixed(2)}%
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 sch-surface p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2">
            <BarChart3
              className="w-4 h-4 text-[var(--sch-accent)]"
              aria-hidden="true"
            />
            <h3 className="text-xs sm:text-sm font-bold text-[var(--sch-text)]">
              {t.outputs.charts.capacityBarTitle}
            </h3>
          </div>
          <div className="h-60 w-full">
            <canvas
              ref={barCanvasRef}
              aria-label={t.outputs.charts.capacityBarTitle}
            />
          </div>
        </div>
      </div>

      {/* Engineering Recommendation with Severity Highlight */}
      {recommendationText && (
        <div
          role="status"
          aria-label={t.outputs.recommendation.title}
          className={`border p-5 space-y-2 ${recStyle.box}`}
        >
          <div className={`flex flex-wrap items-center gap-2 text-sm font-bold ${recStyle.title}`}>
            <RecIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.outputs.recommendation.title}</span>
            <span aria-hidden="true">·</span>
            <span>{recStyle.badge}</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--sch-text)]">
            {recommendationText}
          </p>
        </div>
      )}
    </section>
  );
};

export default SchedulingOutput;

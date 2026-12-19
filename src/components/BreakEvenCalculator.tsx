import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { evaluateBreakEvenAnalysis } from '../utils/breakEvenEngine';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import {
  BREAK_EVEN_EXCEL_FILENAME,
  downloadBreakEvenWorkbook,
} from '../utils/unit1ExcelHub';
import { AuditReportExportButton } from './AuditReportExportButton';
import { ChkSheetPanel } from './ChkSheetPanel';

export const BreakEvenCalculator: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [fixedCosts, setFixedCosts] = useState<number>(24000);
  const [variableCost, setVariableCost] = useState<number>(18);
  const [sellingPrice, setSellingPrice] = useState<number>(30);
  const [expectedUnits, setExpectedUnits] = useState<number>(2800);
  const [targetProfit, setTargetProfit] = useState<number>(12000);
  const [currency, setCurrency] = useState<'USD' | 'JOD' | 'SAR'>('JOD');
  const [downloading, setDownloading] = useState(false);
  const [downloadingModel, setDownloadingModel] = useState(false);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const response = useMemo(
    () =>
      evaluateBreakEvenAnalysis({
        fixedCosts,
        variableCostPerUnit: variableCost,
        sellingPricePerUnit: sellingPrice,
        expectedUnits,
        targetProfit,
      }),
    [fixedCosts, variableCost, sellingPrice, expectedUnits, targetProfit]
  );

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    const curve = response.results?.chartCurve;
    if (!canvas || !curve || curve.length === 0) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      return;
    }

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    chartInstanceRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels: curve.map((p) => p.units.toLocaleString('en-US')),
        datasets: [
          {
            label: isAr ? 'الإيرادات الكلية (TR)' : 'Total Revenue (TR)',
            data: curve.map((p) => p.totalRevenue),
            borderColor: '#137333',
            backgroundColor: 'rgba(19, 115, 51, 0.08)',
            borderWidth: 2.5,
            tension: 0.1,
            fill: false,
          },
          {
            label: isAr ? 'التكاليف الكلية (TC)' : 'Total Cost (TC)',
            data: curve.map((p) => p.totalCost),
            borderColor: '#0B5394',
            borderWidth: 2.5,
            tension: 0.1,
            fill: false,
          },
          {
            label: isAr ? 'التكاليف الثابتة (FC)' : 'Fixed Cost (FC)',
            data: curve.map((p) => p.fixedCost),
            borderColor: '#9E7823',
            borderWidth: 1.75,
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
          x: {
            title: {
              display: true,
              text: isAr ? 'حجم الإنتاج والمبيعات (وحدة)' : 'Sales Volume (Units)',
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: currency,
              font: { size: 11 },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [response.results, currency, isAr]);

  const handleReset = () => {
    setFixedCosts(24000);
    setVariableCost(18);
    setSellingPrice(30);
    setExpectedUnits(2800);
    setTargetProfit(12000);
  };

  const handleDownloadProtectedExcel = async () => {
    const spec = IE_EXCEL_TEMPLATES.find((t) => t.id === 'breakeven-cvp');
    if (!spec) return;
    setDownloading(true);
    try {
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadBreakEvenModel = async () => {
    setDownloadingModel(true);
    try {
      await downloadBreakEvenWorkbook({
        lang,
        input: {
          fixedCosts,
          variableCostPerUnit: variableCost,
          sellingPricePerUnit: sellingPrice,
          expectedUnits,
          targetProfit,
        },
        currency,
      });
    } finally {
      setDownloadingModel(false);
    }
  };

  const res = response.results;

  return (
    <section
      aria-label={isAr ? 'حاسبة نقطة التعادل وتحليل CVP' : 'Break-Even & CVP Calculator'}
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#137333] shrink-0" />
            <h3 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? 'حاسبة تحليل نقطة التعادل والتكلفة-الحجم-الربح (Break-Even & CVP)'
                : 'Break-Even Point & Cost-Volume-Profit (CVP) Analyzer'}
            </h3>
            <span
              dir="ltr"
              className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]"
            >
              Decimal.js · Protected .xlsx
            </span>
          </div>
          <p className="text-xs text-[#5A6B7C]">
            {isAr
              ? 'حساب دقيق لنقطة التعادل بالوحدات والمبيعات، هامش المساهمة، هامش الأمان، وكمية الربح المستهدف.'
              : 'Precision calculation of break-even units & revenue, contribution margin, Margin of Safety, and target profit volume.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {res && (
            <AuditReportExportButton
              variant="compact"
              toolName={isAr ? 'تحليل نقطة التعادل (Break-Even CVP)' : 'Break-Even CVP Analysis'}
              fileName="break-even-audit"
              isValid={response.success}
              mandatoryValues={[fixedCosts, variableCost, sellingPrice]}
              inputs={[
                { label: isAr ? 'التكاليف الثابتة (FC)' : 'Fixed Costs (FC)', value: `${fixedCosts} ${currency}` },
                { label: isAr ? 'التكلفة المتغيرة للوحدة (VC)' : 'Variable Cost (VC)', value: `${variableCost} ${currency}` },
                { label: isAr ? 'سعر البيع للوحدة (P)' : 'Selling Price (P)', value: `${sellingPrice} ${currency}` },
                { label: isAr ? 'حجم المبيعات المتوقع (Q)' : 'Expected Units (Q)', value: expectedUnits },
              ]}
              equations={[
                { name: 'Break-Even Units', formula: 'BEP = FC / (P - VC)' },
                { name: 'Margin of Safety', formula: 'MOS% = (Q - BEP) / Q' },
              ]}
              results={[
                { label: isAr ? 'نقطة التعادل (وحدة)' : 'BEP Units', value: res.breakEvenUnitsCeil },
                { label: isAr ? 'نقطة التعادل (مبيعات)' : 'BEP Revenue', value: `${res.formatted.bepRevenue} ${currency}` },
                { label: isAr ? 'هامش الأمان' : 'Margin of Safety', value: res.formatted.mosPct },
                { label: isAr ? 'صافي الربح' : 'Operating Profit', value: `${res.formatted.profit} ${currency}` },
              ]}
              interpretation={
                (isAr ? response.recommendationAr : response.recommendationEn) ?? ''
              }
            />
          )}

          <button
            type="button"
            onClick={handleDownloadBreakEvenModel}
            disabled={downloadingModel}
            title={`${BREAK_EVEN_EXCEL_FILENAME} (Break-Even Analysis / Chart Data / CHK)`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5C29] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {downloadingModel
                ? isAr
                  ? 'جاري تجهيز النموذج...'
                  : 'Exporting...'
                : isAr
                ? 'نموذج Break-Even مع Chart Data (.xlsx)'
                : 'Break-Even & Chart Model (.xlsx)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadProtectedExcel}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري التصدير...'
                  : 'Preparing...'
                : isAr
                ? 'نموذج Excel محمي (.xlsx)'
                : 'Protected Excel (.xlsx)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعادة المثال' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'التكاليف الثابتة (FC)' : 'Fixed Costs (FC)'}
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={isAr ? 'مثال: 50000' : 'e.g. 50000'}
            value={Number.isFinite(fixedCosts) ? fixedCosts : ''}
            onChange={(e) =>
              setFixedCosts(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'التكلفة المتغيرة/وحدة (VC)' : 'Variable Cost / Unit (VC)'}
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={isAr ? 'مثال: 90' : 'e.g. 90'}
            value={Number.isFinite(variableCost) ? variableCost : ''}
            onChange={(e) =>
              setVariableCost(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'سعر بيع الوحدة (P)' : 'Selling Price (P)'}
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={0.01}
            step="any"
            placeholder={isAr ? 'مثال: 150' : 'e.g. 150'}
            value={Number.isFinite(sellingPrice) ? sellingPrice : ''}
            onChange={(e) =>
              setSellingPrice(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'المبيعات المتوقعة (Q وحدة)' : 'Expected Volume (Q)'}
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step="1"
            placeholder={isAr ? 'مثال: 2800' : 'e.g. 2800'}
            value={Number.isFinite(expectedUnits) ? expectedUnits : ''}
            onChange={(e) =>
              setExpectedUnits(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'الربح المستهدف' : 'Target Profit'}
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={isAr ? 'مثال: 12000' : 'e.g. 12000'}
            value={Number.isFinite(targetProfit) ? targetProfit : ''}
            onChange={(e) =>
              setTargetProfit(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'العملة' : 'Currency'}
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as 'USD' | 'JOD' | 'SAR')}
            className="w-full px-3 py-2 text-sm font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#D3E0EE]"
          >
            <option value="JOD">JOD (د.أ)</option>
            <option value="USD">USD ($)</option>
            <option value="SAR">SAR (ر.س)</option>
          </select>
        </div>
      </div>

      {/* CHK Validation Panel */}
      <ChkSheetPanel report={response.chkReport} compact />

      {!response.success || !res ? (
        <div className="bg-[#FCE8E6] border border-[#C5221F] p-5 flex items-start gap-3 text-sm text-[#C5221F] font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{response.error}</span>
        </div>
      ) : (
        <div className="bg-[#F4F5F7] border border-[#E3E0D8] p-5 sm:p-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
              <p className="text-[11px] text-[#7A5B11] mb-1">
                {isAr ? 'نقطة التعادل (وحدات)' : 'Break-Even Units'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {res.breakEvenUnitsCeil.toLocaleString('en-US')}
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'مبيعات التعادل' : 'BEP Revenue'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {res.breakEvenRevenue.toLocaleString('en-US')} {currency}
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'هامش المساهمة/وحدة' : 'Unit Margin (CM)'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#0B5394]">
                {res.formatted.cm} ({res.formatted.cmrPct})
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'صافي الربح عند Q' : 'Operating Profit'}
              </p>
              <p
                className={`text-xl font-bold font-mono-num tabular-nums ${
                  res.operatingProfitAtExpected >= 0 ? 'text-[#137333]' : 'text-[#C5221F]'
                }`}
              >
                {res.operatingProfitAtExpected.toLocaleString('en-US')} {currency}
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'هامش الأمان (MOS)' : 'Margin of Safety'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {res.formatted.mosPct}
              </p>
            </div>
            <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-4">
              <p className="text-[11px] text-[#137333] mb-1">
                {isAr ? 'وحدات الربح المستهدف' : 'Target Profit Units'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#137333]">
                {res.unitsForTargetProfit?.toLocaleString('en-US') ?? '—'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E3E0D8] px-4 py-3 flex items-start gap-2.5 text-xs text-[#122D4A]">
            <CheckCircle2 className="w-4 h-4 text-[#137333] shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">
              {isAr ? response.recommendationAr : response.recommendationEn}
            </p>
          </div>

          {/* Chart.js Break-Even Diagram */}
          <div className="bg-white border border-[#E3E0D8] p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#122D4A] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0B5394]" />
              <span>
                {isAr
                  ? 'مخطط تقاطع الإيرادات والتكاليف (Break-Even Chart)'
                  : 'Revenue vs. Total Cost Break-Even Curve'}
              </span>
            </h4>
            <div className="h-64 w-full" dir="ltr">
              <canvas ref={chartCanvasRef} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

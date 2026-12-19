import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import {
  type AllowanceMethod,
  evaluateTimeStudy,
} from '../utils/timeStudyEngine';
import { AuditReportExportButton } from './AuditReportExportButton';
import { ChkSheetPanel } from './ChkSheetPanel';

export const TimeStudyCalculator: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [taskName, setTaskName] = useState<string>(
    isAr ? 'تجميع وتغليف الوحدة على خط B' : 'Line B Sub-Assembly & Packaging'
  );
  const [cycles, setCycles] = useState<number[]>([42.5, 44.0, 41.8, 43.2, 43.5]);
  const [performanceRating, setPerformanceRating] = useState<number>(105);
  const [personalAllow, setPersonalAllow] = useState<number>(5);
  const [fatigueAllow, setFatigueAllow] = useState<number>(6);
  const [delayAllow, setDelayAllow] = useState<number>(4);
  const [allowanceMethod, setAllowanceMethod] = useState<AllowanceMethod>('additive');
  const [shiftMin, setShiftMin] = useState<number>(480);
  const [downloading, setDownloading] = useState(false);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const response = useMemo(
    () =>
      evaluateTimeStudy({
        observedCyclesSec: cycles,
        performanceRatingPct: performanceRating,
        personalAllowancePct: personalAllow,
        fatigueAllowancePct: fatigueAllow,
        delayAllowancePct: delayAllow,
        allowanceMethod,
        shiftDurationMin: shiftMin,
      }),
    [
      cycles,
      performanceRating,
      personalAllow,
      fatigueAllow,
      delayAllow,
      allowanceMethod,
      shiftMin,
    ]
  );

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    const res = response.results;
    if (!canvas || !res) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      return;
    }

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = cycles.map((_, idx) => `${isAr ? 'دورة' : 'C'}${idx + 1}`);
    chartInstanceRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: isAr ? 'الزمن المرصود (ث)' : 'Observed Time (s)',
            data: cycles,
            backgroundColor: cycles.map((_, idx) =>
              res.outlierCycleIndices.includes(idx + 1) ? '#C5221F' : '#122D4A'
            ),
          },
          {
            type: 'line',
            label: isAr ? 'المتوسط المرصود' : 'Mean Observed',
            data: cycles.map(() => res.meanObservedSec),
            borderColor: '#0B5394',
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: 0,
            fill: false,
          },
          {
            type: 'line',
            label: isAr ? 'الزمن القياسي (ST)' : 'Standard Time (ST)',
            data: cycles.map(() => res.standardTimeSec),
            borderColor: '#137333',
            borderWidth: 2.5,
            pointRadius: 0,
            fill: false,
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
            title: {
              display: true,
              text: isAr ? 'الثواني (sec)' : 'Seconds (sec)',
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
  }, [cycles, response.results, isAr]);

  const handleReset = () => {
    setCycles([42.5, 44.0, 41.8, 43.2, 43.5]);
    setPerformanceRating(105);
    setPersonalAllow(5);
    setFatigueAllow(6);
    setDelayAllow(4);
    setAllowanceMethod('additive');
    setShiftMin(480);
  };

  const handleDownloadProtectedExcel = async () => {
    const spec = IE_EXCEL_TEMPLATES.find((t) => t.id === 'work-study-standard-time');
    if (!spec) return;
    setDownloading(true);
    try {
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloading(false);
    }
  };

  const res = response.results;

  return (
    <section
      aria-label={isAr ? 'حاسبة دراسة الحركة والزمن' : 'Time & Motion Study Calculator'}
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Clock className="w-4 h-4 text-[#0B5394] shrink-0" />
            <h3 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? 'حاسبة دراسة الزمن وتحديد الزمن القياسي (Time & Motion Study)'
                : 'Time Study, Performance Rating & Standard Time Calculator'}
            </h3>
            <span
              dir="ltr"
              className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]"
            >
              ILO / Maytag 95% · Protected .xlsx
            </span>
          </div>
          <p className="text-xs text-[#5A6B7C]">
            {isAr
              ? 'حساب الزمن الطبيعي والقياسي عبر قراءات ساعة الإيقاف المتعددة، معامل الأداء، السماحات، وكفاية العينة.'
              : 'Computes Normal Time, Standard Time, standard output/hour, and 95% confidence sample adequacy across stopwatch cycles.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {res && (
            <AuditReportExportButton
              variant="compact"
              toolName={isAr ? `دراسة الزمن: ${taskName}` : `Time Study: ${taskName}`}
              fileName="time-study-audit"
              isValid={response.success}
              mandatoryValues={[res.meanObservedSec, performanceRating, shiftMin]}
              inputs={[
                { label: isAr ? 'العملية' : 'Operation', value: taskName },
                { label: isAr ? 'عدد الدورات' : 'Observed Cycles', value: res.cycleCount },
                { label: isAr ? 'معامل الأداء' : 'Rating Factor', value: `${performanceRating}%` },
                { label: isAr ? 'إجمالي السماحات' : 'Total Allowances', value: `${res.totalAllowancePct}%` },
              ]}
              equations={[
                { name: 'Normal Time', formula: 'NT = MeanObserved × (Rating / 100)' },
                { name: 'Standard Time', formula: 'ST = NT × (1 + Allowance)' },
              ]}
              results={[
                { label: isAr ? 'الزمن الطبيعي (ث)' : 'Normal Time (s)', value: res.formatted.normalTimeSec },
                { label: isAr ? 'الزمن القياسي (ث)' : 'Standard Time (s)', value: res.formatted.standardTimeSec },
                { label: isAr ? 'الإنتاجية/ساعة' : 'Units / Hour', value: res.formatted.unitsPerHour },
                { label: isAr ? 'هدف الوردية' : 'Shift Target', value: res.formatted.unitsPerShift },
              ]}
              interpretation={
                (isAr ? response.recommendationAr : response.recommendationEn) ?? ''
              }
            />
          )}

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

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stopwatch Cycles Editor */}
        <div className="lg:col-span-6 bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-[#122D4A]">
              {isAr ? 'قراءات الدورات الزمنية بالثانية (Stopwatch)' : 'Observed Stopwatch Cycles (sec)'}
            </h4>
            <button
              type="button"
              onClick={() => setCycles((prev) => [...prev, 43.0])}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-[#D3E0EE] text-[#0B5394] hover:border-[#0B5394] whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة دورة' : 'Add Cycle'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {cycles.map((val, idx) => (
              <div key={idx} className="flex items-center bg-white border border-[#D3E0EE]">
                <span className="px-2 py-1.5 text-[11px] font-mono-num text-[#5A6B7C] bg-[#F4F2EC] border-e border-[#D3E0EE]">
                  #{idx + 1}
                </span>
                <input
                  type="number"
                  min={0.1}
                  step="any"
                  value={Number.isFinite(val) ? val : ''}
                  onChange={(e) => {
                    const num = e.target.value.trim() === '' ? Number.NaN : Number(e.target.value);
                    setCycles((prev) => prev.map((v, i) => (i === idx ? num : v)));
                  }}
                  className="w-full px-2 py-1.5 text-xs font-mono-num tabular-nums font-bold text-[#0B5394]"
                />
                {cycles.length > 1 && (
                  <button
                    type="button"
                    aria-label={isAr ? 'حذف القراءة' : 'Remove cycle'}
                    onClick={() => setCycles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-[#5A6B7C] hover:text-[#C5221F]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Rating & Allowances */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#122D4A] mb-1">
              {isAr ? 'اسم العملية / المحطة' : 'Operation / Station Name'}
            </label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D3E0EE] bg-[#FAF9F6] text-[#122D4A]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                {isAr ? 'معامل الأداء (RF %)' : 'Rating Factor (%)'}
              </label>
              <input
                type="number"
                min={10}
                max={200}
                step="1"
                value={Number.isFinite(performanceRating) ? performanceRating : ''}
                onChange={(e) =>
                  setPerformanceRating(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                {isAr ? 'سماح شخصي %' : 'Personal %'}
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={Number.isFinite(personalAllow) ? personalAllow : ''}
                onChange={(e) =>
                  setPersonalAllow(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                {isAr ? 'سماح الإجهاد %' : 'Fatigue %'}
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={Number.isFinite(fatigueAllow) ? fatigueAllow : ''}
                onChange={(e) =>
                  setFatigueAllow(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                {isAr ? 'تأخير غير متجنب %' : 'Delay %'}
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={Number.isFinite(delayAllow) ? delayAllow : ''}
                onChange={(e) =>
                  setDelayAllow(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                {isAr ? 'الوردية (دقيقة)' : 'Shift (min)'}
              </label>
              <input
                type="number"
                min={1}
                step="10"
                value={Number.isFinite(shiftMin) ? shiftMin : ''}
                onChange={(e) =>
                  setShiftMin(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                {isAr ? 'صيغة السماحات' : 'Allowance Formula'}
              </label>
              <select
                value={allowanceMethod}
                onChange={(e) => setAllowanceMethod(e.target.value as AllowanceMethod)}
                className="w-full px-2.5 py-2 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#D3E0EE]"
              >
                <option value="additive">NT × (1 + A)</option>
                <option value="ilo">NT / (1 - A) (ILO)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* CHK Validation */}
      <ChkSheetPanel report={response.chkReport} compact />

      {!response.success || !res ? (
        <div className="bg-[#FCE8E6] border border-[#C5221F] p-5 flex items-start gap-3 text-sm text-[#C5221F] font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{response.error}</span>
        </div>
      ) : (
        <div className="bg-[#F4F5F7] border border-[#E3E0D8] p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'المتوسط المرصود' : 'Mean Observed'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {res.formatted.meanObservedSec} s
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'الزمن الطبيعي (NT)' : 'Normal Time (NT)'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#0B5394]">
                {res.formatted.normalTimeSec} s
              </p>
            </div>
            <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
              <p className="text-[11px] text-[#7A5B11] mb-1">
                {isAr ? 'الزمن القياسي (ST)' : 'Standard Time (ST)'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {res.formatted.standardTimeSec} s
              </p>
              <p className="text-[10.5px] font-mono-num text-[#7A5B11]">
                {res.formatted.standardTimeMin} min
              </p>
            </div>
            <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-4">
              <p className="text-[11px] text-[#137333] mb-1">
                {isAr ? 'الإنتاجية/ساعة' : 'Standard Output/hr'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#137333]">
                {res.formatted.unitsPerHour}
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'هدف الوردية' : 'Shift Target'}
              </p>
              <p className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {res.formatted.unitsPerShift}
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'العينة المطلوبة 95%' : "Required N' (95%)"}
              </p>
              <p
                className={`text-xl font-bold font-mono-num tabular-nums ${
                  res.sampleAdequate ? 'text-[#137333]' : 'text-[#9E7823]'
                }`}
              >
                {res.cycleCount} / {res.requiredSampleSize95_5}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E3E0D8] px-4 py-3 flex items-start gap-2.5 text-xs text-[#122D4A]">
            <CheckCircle2 className="w-4 h-4 text-[#137333] shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">
              {isAr ? response.recommendationAr : response.recommendationEn}
            </p>
          </div>

          <div className="bg-white border border-[#E3E0D8] p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#122D4A] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0B5394]" />
              <span>
                {isAr
                  ? 'توزيع القراءات الزمنية مقارنة بالمتوسط والزمن القياسي'
                  : 'Observed Stopwatch Cycles vs. Mean & Standard Time'}
              </span>
            </h4>
            <div className="h-60 w-full" dir="ltr">
              <canvas ref={chartCanvasRef} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

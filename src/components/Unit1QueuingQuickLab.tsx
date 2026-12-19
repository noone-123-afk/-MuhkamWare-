import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_MMC,
  solveCoreQueueSystem,
  solveMM1,
  solveMMc,
} from '../utils/queueingSolver';
import { downloadQueueingWorkbook } from '../utils/queueingExcel';
import {
  downloadQueuingMM1Workbook,
  QUEUING_MM1_EXCEL_FILENAME,
} from '../utils/unit1ExcelHub';
import { AuditReportExportButton } from './AuditReportExportButton';

const DEFAULT_LAMBDA = 10;
const DEFAULT_MU = 12;
const DEFAULT_CHANNELS = 1;

export const Unit1QueuingQuickLab: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [lambda, setLambda] = useState<number>(DEFAULT_LAMBDA);
  const [mu, setMu] = useState<number>(DEFAULT_MU);
  const [channels, setChannels] = useState<number>(DEFAULT_CHANNELS);
  const [downloadingExcel, setDownloadingExcel] = useState(false);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const safeChannels = Number.isInteger(channels) && channels >= 1 ? channels : 1;

  const queueResult = useMemo(() => {
    if (!Number.isFinite(lambda) || !Number.isFinite(mu) || lambda < 0 || mu <= 0) {
      return {
        valid: false,
        stable: false,
        rho: 0,
        Ls: 0,
        Lq: 0,
        WsHours: 0,
        WsMin: 0,
        WqHours: 0,
        WqMin: 0,
        minStableC: 1,
        stateProbs: [] as { n: number; pn: number }[],
      };
    }

    if (safeChannels === 1) {
      const mm1 = solveMM1({ lambda, mu });
      const core =
        mm1.valid && mm1.stable && lambda > 0
          ? solveCoreQueueSystem({ lambda, mu, c: 1, baseUnit: 'hour' })
          : null;
      return {
        valid: mm1.valid,
        stable: mm1.stable,
        rho: mm1.rho,
        Ls: mm1.L,
        Lq: mm1.Lq,
        WsHours: mm1.W_hours,
        WsMin: mm1.W_minutes,
        WqHours: mm1.Wq_hours,
        WqMin: mm1.Wq_minutes,
        minStableC: Math.floor(lambda / mu) + 1,
        stateProbs: core?.stateProbabilities ?? [],
      };
    }

    const core = solveCoreQueueSystem({
      lambda,
      mu,
      c: safeChannels,
      baseUnit: 'hour',
    });

    if (!core.valid) {
      return {
        valid: false,
        stable: false,
        rho: 0,
        Ls: 0,
        Lq: 0,
        WsHours: 0,
        WsMin: 0,
        WqHours: 0,
        WqMin: 0,
        minStableC: Math.floor(lambda / mu) + 1,
        stateProbs: [] as { n: number; pn: number }[],
      };
    }

    return {
      valid: true,
      stable: core.stable,
      rho: core.rho,
      Ls: core.Ls,
      Lq: core.Lq,
      WsHours: core.Ws,
      WsMin: core.WsMinutes,
      WqHours: core.Wq,
      WqMin: core.WqMinutes,
      minStableC: Math.floor(lambda / mu) + 1,
      stateProbs: core.stateProbabilities,
    };
  }, [lambda, mu, safeChannels]);

  // Sensitivity curve across utilization ρ = 10%..95% for Wq (minutes)
  const waitCurvePoints = useMemo(() => {
    if (!Number.isFinite(mu) || mu <= 0) return [];
    const rhos = [0.2, 0.4, 0.55, 0.7, 0.8, 0.88, 0.94];
    return rhos.map((r) => {
      const testLambda = r * safeChannels * mu;
      const solved = solveCoreQueueSystem({
        lambda: testLambda,
        mu,
        c: safeChannels,
        baseUnit: 'hour',
      });
      return {
        rhoPct: Math.round(r * 100),
        wqMin: solved.stable ? Number(solved.WqMinutes.toFixed(2)) : 0,
      };
    });
  }, [mu, safeChannels]);

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas || waitCurvePoints.length === 0) {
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
        labels: waitCurvePoints.map((p) => `${p.rhoPct}%`),
        datasets: [
          {
            label: isAr
              ? `متوسط الانتظار في الطابور Wq (دقيقة) عند c=${safeChannels}`
              : `Avg Queue Wait Wq (min) at c=${safeChannels}`,
            data: waitCurvePoints.map((p) => p.wqMin),
            borderColor: '#0B5394',
            backgroundColor: 'rgba(11, 83, 148, 0.12)',
            borderWidth: 2.5,
            tension: 0.3,
            fill: true,
            pointBackgroundColor: waitCurvePoints.map((p) =>
              p.rhoPct >= 85 ? '#C5221F' : '#0B5394'
            ),
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 11, font: { size: 11 } },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: isAr ? 'نسبة إشغال الخوادم (ρ%)' : 'Server Utilization (ρ%)',
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: isAr ? 'دقائق الانتظار (Wq)' : 'Queue Wait (Minutes)',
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
  }, [waitCurvePoints, safeChannels, isAr]);

  const handleReset = () => {
    setLambda(DEFAULT_LAMBDA);
    setMu(DEFAULT_MU);
    setChannels(DEFAULT_CHANNELS);
  };

  const handleDownloadMM1Excel = async () => {
    if (!queueResult.valid) return;
    setDownloadingExcel(true);
    try {
      await downloadQueuingMM1Workbook({
        lang,
        input: { lambda, mu },
      });
    } finally {
      setDownloadingExcel(false);
    }
  };

  const handleDownloadErlangExcel = async () => {
    if (!queueResult.valid) return;
    setDownloadingExcel(true);
    try {
      const mm1Res = solveMM1({ lambda, mu });
      const mmcRes = solveMMc({
        ...DEFAULT_MMC,
        lambdaPerMin: Math.max(0.01, lambda / 60),
        serviceTimeMin: 60 / mu,
      });
      await downloadQueueingWorkbook({
        lang,
        mm1Input: { lambda, mu },
        mm1Result: mm1Res,
        mmcInput: {
          ...DEFAULT_MMC,
          lambdaPerMin: Math.max(0.01, lambda / 60),
          serviceTimeMin: 60 / mu,
        },
        mmcResult: mmcRes,
      });
    } finally {
      setDownloadingExcel(false);
    }
  };

  const rhoPct = queueResult.rho * 100;
  const isOverloaded = queueResult.valid && !queueResult.stable;
  const isHeavyWarning = queueResult.stable && rhoPct >= 85;

  return (
    <section
      id="unit1-queueing-lab"
      aria-label={
        isAr
          ? 'حاسبة نظرية الطوابير وأنظمة الانتظار'
          : 'Queuing Theory Calculator (M/M/1 & M/M/c)'
      }
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Clock className="w-4 h-4 text-[#9E7823] shrink-0" />
            <h3 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? `حاسبة نظرية الطوابير وأنظمة الانتظار (${safeChannels === 1 ? 'M/M/1' : `M/M/${safeChannels}`})`
                : `Queuing Theory & Waiting Line Analyzer (${safeChannels === 1 ? 'M/M/1' : `M/M/${safeChannels}`})`}
            </h3>
            <span
              dir="ltr"
              className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]"
            >
              Erlang-C · Stability Guard · .xlsx
            </span>
          </div>
          <p className="text-xs text-[#5A6B7C]">
            {isAr
              ? 'قياس نسبة إشغال الخادم وأطوال طوابير الانتظار وأزمنتها لتحديد الموارد اللازمة دون انهيار النظام.'
              : 'Measure server utilization, queue length, and expected waiting time to right-size service channels and prevent system collapse.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {queueResult.valid && queueResult.stable && (
            <AuditReportExportButton
              variant="compact"
              toolName={
                isAr
                  ? `نظرية الطوابير (${safeChannels === 1 ? 'M/M/1' : `M/M/${safeChannels}`})`
                  : `Queuing Theory (${safeChannels === 1 ? 'M/M/1' : `M/M/${safeChannels}`})`
              }
              fileName="queuing-theory-audit"
              isValid={queueResult.stable}
              mandatoryValues={[lambda, mu, safeChannels]}
              inputs={[
                { label: isAr ? 'معدل الوصول (λ / ساعة)' : 'Arrival Rate (λ/hr)', value: lambda },
                { label: isAr ? 'معدل الخدمة للخادم (μ / ساعة)' : 'Service Rate (μ/hr)', value: mu },
                { label: isAr ? 'عدد القنوات (c)' : 'Service Channels (c)', value: safeChannels },
              ]}
              equations={[
                { name: 'Utilization', formula: 'rho = lambda / (c * mu)' },
                { name: 'Little Law', formula: 'L = lambda * W ; Lq = lambda * Wq' },
              ]}
              results={[
                { label: isAr ? 'نسبة الإشغال (ρ)' : 'Utilization (ρ)', value: `${rhoPct.toFixed(1)}%` },
                { label: isAr ? 'في النظام (L)' : 'In System (L)', value: queueResult.Ls.toFixed(2) },
                { label: isAr ? 'الانتظار بالنظام (W)' : 'Time in System (W)', value: `${queueResult.WsMin.toFixed(1)} min` },
                { label: isAr ? 'طول الطابور (Lq)' : 'Queue Length (Lq)', value: queueResult.Lq.toFixed(2) },
                { label: isAr ? 'انتظار الطابور (Wq)' : 'Queue Wait (Wq)', value: `${queueResult.WqMin.toFixed(1)} min` },
              ]}
              interpretation={
                isHeavyWarning
                  ? isAr
                    ? `نسبة الإشغال (${rhoPct.toFixed(1)}%) مرتفعة جداً وتقترب من الانهيار؛ يُنصح بإضافة قناة خدمة.`
                    : `Server utilization (${rhoPct.toFixed(1)}%) is above 85%; consider adding an extra channel.`
                  : isAr
                  ? `النظام مستقر عند إشغال ${rhoPct.toFixed(1)}% بمتوسط انتظار ${queueResult.WqMin.toFixed(1)} دقيقة في الطابور.`
                  : `System is stable at ${rhoPct.toFixed(1)}% utilization with ${queueResult.WqMin.toFixed(1)} min average queue wait.`
              }
            />
          )}

          <button
            type="button"
            onClick={handleDownloadMM1Excel}
            disabled={downloadingExcel || !queueResult.valid}
            title={QUEUING_MM1_EXCEL_FILENAME}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5C29] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {downloadingExcel
                ? isAr
                  ? 'جاري التصدير...'
                  : 'Exporting...'
                : isAr
                ? 'تحميل نموذج M/M/1 (.xlsx)'
                : 'Download M/M/1 (.xlsx)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadErlangExcel}
            disabled={downloadingExcel || !queueResult.valid}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? 'نموذج Erlang-C الكامل (.xlsx)' : 'Full Erlang-C (.xlsx)'}</span>
          </button>

          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research/queueing')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] whitespace-nowrap shrink-0"
          >
            <span>{isAr ? 'حاسبة التوظيف والتكلفة (DES)' : 'Full Staffing & DES Lab'}</span>
            <ForwardArrow className="w-3.5 h-3.5" />
          </Link>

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

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'معدل الوصول (λ — عميل/ساعة)' : 'Arrival Rate (λ — customers/hr)'}
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={isAr ? 'مثال: 10' : 'e.g. 10'}
            value={Number.isFinite(lambda) ? lambda : ''}
            onChange={(e) =>
              setLambda(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'معدل الخدمة لكل خادم (μ — عميل/ساعة)' : 'Service Rate per Channel (μ — cust/hr)'}
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={0.01}
            step="any"
            placeholder={isAr ? 'مثال: 12' : 'e.g. 12'}
            value={Number.isFinite(mu) ? mu : ''}
            onChange={(e) =>
              setMu(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className="w-full px-3 py-2 text-sm font-mono-num tabular-nums font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'عدد قنوات / نوافذ الخدمة (c)' : 'Parallel Service Channels (c)'}
          </label>
          <select
            value={safeChannels}
            onChange={(e) => setChannels(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#122D4A] bg-[#FAF9F6] border border-[#D3E0EE]"
          >
            {[1, 2, 3, 4, 5, 6, 8, 10].map((cOpt) => (
              <option key={cOpt} value={cOpt}>
                {cOpt === 1
                  ? isAr
                    ? '1 قناة (M/M/1)'
                    : '1 Channel (M/M/1)'
                  : isAr
                  ? `${cOpt} قنوات (M/M/${cOpt})`
                  : `${cOpt} Channels (M/M/${cOpt})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inline Validation / Critical Collapse Alert */}
      {!queueResult.valid ? (
        <div className="bg-[#FCE8E6] border border-[#C5221F] p-5 flex items-start gap-3 text-sm text-[#C5221F] font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>
            {isAr
              ? 'يرجى إدخال معدل وصول غير سالب (λ ≥ 0) ومعدل خدمة موجب أكبر من الصفر (μ > 0).'
              : 'Please enter a non-negative arrival rate (λ ≥ 0) and a positive service rate (μ > 0).'}
          </span>
        </div>
      ) : isOverloaded ? (
        <div className="bg-[#FCE8E6] border border-[#C5221F] p-5 space-y-2 text-[#C5221F]">
          <div className="flex items-start gap-3 text-sm font-bold">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              {isAr
                ? `تحذير حرج (انهيار النظام — ρ = ${rhoPct.toFixed(1)}%): معدل الوصول (${lambda}) أكبر من أو يساوي طاقة الخدمة الكلية (${safeChannels * mu})! الطابور سيتراكم إلى ما لا نهاية.`
                : `Critical Collapse Alert (ρ = ${rhoPct.toFixed(1)}%): Arrival rate (${lambda}) >= total service capacity (${safeChannels * mu})! The queue will grow infinitely.`}
            </span>
          </div>
          <p className="text-xs font-medium ps-8">
            {isAr
              ? `التوصية الهندسية الفورية: ارفع عدد القنوات إلى ${queueResult.minStableC} قنوات على الأقل، أو ارفع سرعة الخدمة (μ) لتقليل الإشغال عن 85%.`
              : `Immediate Action: Increase parallel channels to at least c = ${queueResult.minStableC} or improve service rate μ to bring utilization below 85%.`}
          </p>
        </div>
      ) : (
        <div className="bg-[#F4F5F7] border border-[#E3E0D8] p-5 sm:p-6 space-y-5">
          {/* Stability Banner */}
          <div
            className={`px-4 py-3 border flex flex-wrap items-center justify-between gap-2 text-xs ${
              isHeavyWarning
                ? 'bg-[#FFFDF6] border-[#E6C770] text-[#7A5B11]'
                : 'bg-[#E6F4EA] border-[#9CD4AC] text-[#0F5C29]'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {isHeavyWarning ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isHeavyWarning
                  ? isAr
                    ? `إشغال مرتفع (${rhoPct.toFixed(1)}%): النظام مستقر نظرياً لكن أي ذروة طفيفة ستضاعف أوقات الانتظار.`
                    : `Elevated Utilization (${rhoPct.toFixed(1)}%): System is mathematically stable, yet close to congestion spike (>85%).`
                  : isAr
                  ? `النظام مستقر تماماً (λ < c·μ): نسبة الإشغال = ${rhoPct.toFixed(1)}% وطاقة فائضة تبلغ ${(100 - rhoPct).toFixed(1)}%.`
                  : `System Stable (λ < c·μ): Server utilization is ${rhoPct.toFixed(1)}% with ${(100 - rhoPct).toFixed(1)}% slack capacity.`}
              </span>
            </div>
            <span dir="ltr" className="font-mono-num font-bold">
              c_min = {queueResult.minStableC}
            </span>
          </div>

          {/* 5 Queue Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'نسبة إشغال الخادم (ρ)' : 'Server Utilization (ρ)'}
              </p>
              <p
                dir="ltr"
                className={`text-xl font-bold font-mono-num tabular-nums ${
                  isHeavyWarning ? 'text-[#9E7823]' : 'text-[#0B5394]'
                }`}
              >
                {rhoPct.toFixed(1)}%
              </p>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'المتواجدون في النظام (L)' : 'Customers in System (L)'}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {queueResult.Ls.toFixed(2)}
              </p>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'إجمالي الوقت بالنظام (W)' : 'Time in System (W)'}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {queueResult.WsMin.toFixed(1)}{' '}
                <span className="text-xs font-normal text-[#5A6B7C]">
                  {isAr ? 'د' : 'min'} ({queueResult.WsHours.toFixed(2)} {isAr ? 'س' : 'hr'})
                </span>
              </p>
            </div>

            <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
              <p className="text-[11px] text-[#7A5B11] mb-1">
                {isAr ? 'طول طابور الانتظار (Lq)' : 'Avg Queue Length (Lq)'}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono-num tabular-nums text-[#122D4A]">
                {queueResult.Lq.toFixed(2)}
              </p>
            </div>

            <div className="bg-[#EEF4FB] border border-[#D3E0EE] p-4">
              <p className="text-[11px] text-[#0B5394] mb-1">
                {isAr ? 'متوسط انتظار الطابور (Wq)' : 'Queue Wait Time (Wq)'}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono-num tabular-nums text-[#0B5394]">
                {queueResult.WqMin.toFixed(1)}{' '}
                <span className="text-xs font-normal text-[#4A5E73]">
                  {isAr ? 'د' : 'min'} ({queueResult.WqHours.toFixed(2)} {isAr ? 'س' : 'hr'})
                </span>
              </p>
            </div>
          </div>

          {/* Utilization vs Wq Curve */}
          <div className="bg-white border border-[#E3E0D8] p-4 space-y-2.5">
            <h4 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#0B5394]" />
              <span>
                {isAr
                  ? 'منحنى تضخم وقت الانتظار (Wq) عند اقتراب الإشغال (ρ) من 100%'
                  : 'Queue Wait Exponential Spike (Wq) as Utilization Approaches 100%'}
              </span>
            </h4>
            <div className="h-52 w-full" dir="ltr">
              <canvas ref={chartCanvasRef} />
            </div>
          </div>
        </div>
      )}

      {/* Practical Application Guide */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3">
        <p className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-[#9E7823]" />
          <span>
            {isAr
              ? 'لماذا هذه الأداة ضرورية في المصانع والمنشآت الخدمية؟'
              : 'Why Queuing Theory Is Critical in Factories & Service Centers'}
          </span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">01</p>
            <p className="font-bold text-[#122D4A]">
              {isAr ? 'في صيانة الماكينات (Maintenance)' : 'Factory Maintenance Staffing'}
            </p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'تقيس انتظار الماكينات المتعطلة لدخول ورشة الصيانة (λ مقابل μ)، لمنع توقف خطوط الإنتاج وخسارة الوردية.'
                : 'Size technician teams so failed machines never idle in long repair queues.'}
            </p>
          </div>
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">02</p>
            <p className="font-bold text-[#122D4A]">
              {isAr ? 'في خدمة العملاء واللوجستيات' : 'Customer Counters & Loading Docks'}
            </p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'تحدد عدد شبابيك الكاشير أو أرصفة الشحن (c) اللازم لتحقيق توازن بين راتب الموظف وتكلفة انتظار العميل.'
                : 'Balance server payroll against customer or truck dock waiting costs.'}
            </p>
          </div>
          <div className="bg-white border border-[#E3E0D8] p-3.5 space-y-1">
            <p className="font-mono-num font-bold text-[#9E7823]">03</p>
            <p className="font-bold text-[#122D4A]">
              {isAr ? 'قاعدة الأمان الذهبية (ρ < 85%)' : 'The Golden Stability Buffer'}
            </p>
            <p className="text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'تشغيل المورد بنسبة 95% ليس كفاءة بل اختناق؛ التذبذب العشوائي في الوصول يضاعف الطابور أضعافاً فوق 85%.'
                : 'Running servers near 95% utilization explodes wait times nonlinearly due to arrival randomness.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

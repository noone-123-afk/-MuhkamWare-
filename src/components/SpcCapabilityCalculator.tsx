import React, { useMemo, useState } from 'react';
import Decimal from 'decimal.js';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';
import { ChkSheetPanel } from './ChkSheetPanel';
import {
  buildChkSuite,
  evaluateChk04UnitConsistency,
  evaluateChk05NonNegativity,
} from '../utils/chkEngine';
import {
  computeXbarRChart,
  DEFAULT_SUBGROUPS_TEXT,
  type SpcSubgroupPoint,
} from '../utils/spcChartsSolver';

type SpcViewMode = 'both' | 'capability' | 'xbar-r';

interface DatasetParseResult {
  active: boolean;
  errorAr: string | null;
  errorEn: string | null;
  n: number;
  mean: number;
  sigma: number;
}

function parseSampleDataset(raw: string): DatasetParseResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { active: false, errorAr: null, errorEn: null, n: 0, mean: 0, sigma: 0 };
  }

  const tokens = trimmed
    .split(/[,،;\n]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (tokens.length === 0) {
    return { active: false, errorAr: null, errorEn: null, n: 0, mean: 0, sigma: 0 };
  }

  const values: number[] = [];
  for (const tok of tokens) {
    const num = Number(tok);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      return {
        active: true,
        errorAr: `تحتوي مجموعة البيانات على قيمة غير رقمية: "${tok}"`,
        errorEn: `Dataset contains a non-numeric value: "${tok}"`,
        n: 0,
        mean: 0,
        sigma: 0,
      };
    }
    values.push(num);
  }

  if (values.length < 2) {
    return {
      active: true,
      errorAr: 'يرجى إدخال قيمتين رقميتين على الأقل لحساب الانحراف المعياري للعينة (n ≥ 2).',
      errorEn: 'Please enter at least 2 numeric values to calculate sample σ (n ≥ 2).',
      n: values.length,
      mean: values[0] ?? 0,
      sigma: 0,
    };
  }

  const n = values.length;
  const sumDec = values.reduce((acc, v) => acc.plus(new Decimal(v)), new Decimal(0));
  const meanDec = sumDec.div(n);
  const sumSqDec = values.reduce(
    (acc, v) => acc.plus(new Decimal(v).minus(meanDec).pow(2)),
    new Decimal(0)
  );
  const sigma = sumSqDec.div(n - 1).sqrt().toNumber();

  return {
    active: true,
    errorAr: null,
    errorEn: null,
    n,
    mean: meanDec.toNumber(),
    sigma,
  };
}

interface ControlChartSvgProps {
  title: string;
  centerLabel: string;
  points: SpcSubgroupPoint[];
  valueSelector: (p: SpcSubgroupPoint) => number;
  oocSelector: (p: SpcSubgroupPoint) => boolean;
  ucl: number;
  cl: number;
  lcl: number;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  isAr: boolean;
}

const ControlChartSvg: React.FC<ControlChartSvgProps> = ({
  title,
  centerLabel,
  points,
  valueSelector,
  oocSelector,
  ucl,
  cl,
  lcl,
  selectedIndex,
  onSelect,
  isAr,
}) => {
  const width = 680;
  const height = 220;
  const padL = 62;
  const padR = 26;
  const padT = 24;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = points.map(valueSelector);
  const rawMin = Math.min(lcl, ...vals);
  const rawMax = Math.max(ucl, ...vals);
  const rawSpan = Math.max(1e-4, rawMax - rawMin);
  const minY = rawMin - rawSpan * 0.14;
  const maxY = rawMax + rawSpan * 0.14;
  const spanY = Math.max(1e-4, maxY - minY);

  const toX = (idx: number) =>
    points.length <= 1
      ? padL + plotW / 2
      : padL + (idx / (points.length - 1)) * plotW;
  const toY = (v: number) => padT + plotH - ((v - minY) / spanY) * plotH;

  const uclY = toY(ucl);
  const clY = toY(cl);
  const lclY = toY(lcl);

  const polylinePts = points
    .map((p, i) => `${toX(i).toFixed(1)},${toY(valueSelector(p)).toFixed(1)}`)
    .join(' ');

  return (
    <div className="bg-[#FCFCFA] border border-[#E3E0D8] p-4 space-y-2 overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs sm:text-sm font-bold text-[#122D4A]">{title}</h4>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num" dir="ltr">
          <span className="text-[#C5221F] font-semibold">UCL={ucl.toFixed(3)}</span>
          <span className="text-[#122D4A] font-bold">
            {centerLabel}={cl.toFixed(3)}
          </span>
          <span className="text-[#C5221F] font-semibold">LCL={lcl.toFixed(3)}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[520px] block"
        style={{ direction: 'ltr' }}
        role="img"
        aria-label={title}
      >
        {/* In-control zone band */}
        <rect
          x={padL}
          y={Math.min(uclY, lclY)}
          width={plotW}
          height={Math.max(0, Math.abs(lclY - uclY))}
          fill="rgba(18, 45, 74, 0.035)"
        />

        {/* UCL Line */}
        <line
          x1={padL}
          y1={uclY}
          x2={width - padR}
          y2={uclY}
          stroke="#C5221F"
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
        <text
          x={padL - 6}
          y={uclY + 3.5}
          textAnchor="end"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          fill="#C5221F"
        >
          {ucl.toFixed(2)}
        </text>

        {/* CL Line */}
        <line
          x1={padL}
          y1={clY}
          x2={width - padR}
          y2={clY}
          stroke="#122D4A"
          strokeWidth={1.8}
        />
        <text
          x={padL - 6}
          y={clY + 3.5}
          textAnchor="end"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          fill="#122D4A"
        >
          {cl.toFixed(2)}
        </text>

        {/* LCL Line */}
        <line
          x1={padL}
          y1={lclY}
          x2={width - padR}
          y2={lclY}
          stroke="#C5221F"
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
        <text
          x={padL - 6}
          y={lclY + 3.5}
          textAnchor="end"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          fill="#C5221F"
        >
          {lcl.toFixed(2)}
        </text>

        {/* Series Path */}
        <polyline
          points={polylinePts}
          fill="none"
          stroke="#0B5394"
          strokeWidth={2}
        />

        {/* Points */}
        {points.map((p, i) => {
          const cx = toX(i);
          const cy = toY(valueSelector(p));
          const isOoc = oocSelector(p);
          const isSelected = selectedIndex === p.index;
          return (
            <g
              key={p.index}
              className="cursor-pointer"
              onClick={() => onSelect(p.index)}
            >
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={8.5}
                  fill="none"
                  stroke="#9E7823"
                  strokeWidth={2}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isOoc ? 5.5 : 4.2}
                fill={isOoc ? '#C5221F' : '#137333'}
                stroke="#FFFFFF"
                strokeWidth={1.5}
              >
                <title>
                  {isAr
                    ? `عينة #${p.index}: ${valueSelector(p).toFixed(4)} ${
                        isOoc ? '(خارج السيطرة)' : '(منضبط)'
                      }`
                    : `Subgroup #${p.index}: ${valueSelector(p).toFixed(4)} ${
                        isOoc ? '(OUT OF CONTROL)' : '(In Control)'
                      }`}
                </title>
              </circle>
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fontFamily="monospace"
                fontWeight={isOoc ? '700' : '500'}
                fill={isOoc ? '#C5221F' : '#5A6B7C'}
              >
                #{p.index}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const SpcCapabilityCalculator: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [viewMode, setViewMode] = useState<SpcViewMode>('both');
  const [usl, setUsl] = useState<number>(52);
  const [lsl, setLsl] = useState<number>(48);
  const [manualMean, setManualMean] = useState<number>(50.15);
  const [manualSigma, setManualSigma] = useState<number>(0.45);
  const [datasetText, setDatasetText] = useState<string>('');
  const [subgroupsText, setSubgroupsText] = useState<string>(DEFAULT_SUBGROUPS_TEXT);
  const [selectedSubgroup, setSelectedSubgroup] = useState<number | null>(null);

  const datasetStats = useMemo(() => parseSampleDataset(datasetText), [datasetText]);

  const effectiveMean =
    datasetStats.active && !datasetStats.errorAr ? datasetStats.mean : manualMean;
  const effectiveSigma =
    datasetStats.active && !datasetStats.errorAr ? datasetStats.sigma : manualSigma;

  const invalidUsl = !Number.isFinite(usl) || (Number.isFinite(lsl) && usl <= lsl);
  const invalidLsl = !Number.isFinite(lsl) || (Number.isFinite(usl) && usl <= lsl);
  const invalidMean = !Number.isFinite(effectiveMean);
  const invalidSigma = !Number.isFinite(effectiveSigma) || effectiveSigma <= 0;
  const hasDatasetError = Boolean(datasetStats.active && datasetStats.errorAr);

  const isValid =
    !invalidUsl && !invalidLsl && !invalidMean && !invalidSigma && !hasDatasetError;

  const metrics = useMemo(() => {
    if (!isValid) {
      return null;
    }
    const u = new Decimal(usl);
    const l = new Decimal(lsl);
    const m = new Decimal(effectiveMean);
    const s = new Decimal(effectiveSigma);

    const cp = u.minus(l).div(s.times(6)).toNumber();
    const cpu = u.minus(m).div(s.times(3)).toNumber();
    const cpl = m.minus(l).div(s.times(3)).toNumber();
    const cpk = Math.min(cpu, cpl);

    if (
      !Number.isFinite(cp) ||
      !Number.isFinite(cpu) ||
      !Number.isFinite(cpl) ||
      !Number.isFinite(cpk)
    ) {
      return null;
    }

    const status: 'capable' | 'marginal' | 'incapable' =
      cpk >= 1.33 ? 'capable' : cpk >= 1.0 ? 'marginal' : 'incapable';

    return { cp, cpu, cpl, cpk, status };
  }, [isValid, usl, lsl, effectiveMean, effectiveSigma]);

  const capabilityChkReport = useMemo(() => {
    const tolSpan =
      Number.isFinite(usl) && Number.isFinite(lsl) ? new Decimal(usl).minus(lsl).toNumber() : Number.NaN;
    return buildChkSuite([
      evaluateChk05NonNegativity([
        {
          labelAr: 'نطاق المواصفة (USL − LSL > 0)',
          labelEn: 'Tolerance Span (USL − LSL > 0)',
          value: tolSpan,
          strictlyPositive: true,
        },
        {
          labelAr: 'الانحراف المعياري (σ > 0)',
          labelEn: 'Standard Deviation (σ > 0)',
          value: effectiveSigma,
          strictlyPositive: true,
        },
      ]),
      evaluateChk04UnitConsistency({
        inputUnitLabelAr: 'وحدات القياس الهندسي (USL / LSL / X̄ / σ)',
        inputUnitLabelEn: 'Unified Engineering Units (USL / LSL / X̄ / σ)',
        normalizedUnitLabelAr: 'وحدة قياس موحدة',
        normalizedUnitLabelEn: 'Unified Spec Unit',
        isNormalized: isValid,
      }),
    ]);
  }, [usl, lsl, effectiveSigma, isValid]);

  const xbarRResult = useMemo(() => computeXbarRChart(subgroupsText), [subgroupsText]);

  const svgGeometry = useMemo(() => {
    if (!metrics) return null;
    const minX = Math.min(lsl, effectiveMean - 3.6 * effectiveSigma) - 0.5 * effectiveSigma;
    const maxX = Math.max(usl, effectiveMean + 3.6 * effectiveSigma) + 0.5 * effectiveSigma;
    const span = Math.max(1e-6, maxX - minX);
    const width = 760;
    const height = 210;
    const padL = 36;
    const padR = 36;
    const padT = 26;
    const padB = 40;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const baseY = padT + plotH;
    const toX = (x: number) => padL + ((x - minX) / span) * plotW;

    const peak = 1 / (effectiveSigma * Math.sqrt(2 * Math.PI));
    const steps = 84;
    const linePts: string[] = [];
    const areaPts: string[] = [`${toX(minX).toFixed(1)},${baseY}`];

    for (let i = 0; i <= steps; i++) {
      const x = minX + (span * i) / steps;
      const z = (x - effectiveMean) / effectiveSigma;
      const d = (1 / (effectiveSigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
      const px = toX(x).toFixed(1);
      const py = (baseY - (d / peak) * (plotH - 10)).toFixed(1);
      linePts.push(`${px},${py}`);
      areaPts.push(`${px},${py}`);
    }
    areaPts.push(`${toX(maxX).toFixed(1)},${baseY}`);

    return {
      width,
      height,
      padL,
      padR,
      padT,
      baseY,
      lslX: toX(lsl),
      uslX: toX(usl),
      meanX: toX(effectiveMean),
      linePoints: linePts.join(' '),
      areaPoints: areaPts.join(' '),
    };
  }, [metrics, usl, lsl, effectiveMean, effectiveSigma]);

  const applyPreset = (u: number, l: number, m: number, s: number) => {
    setDatasetText('');
    setUsl(u);
    setLsl(l);
    setManualMean(m);
    setManualSigma(s);
  };

  const selectedPoint =
    selectedSubgroup !== null
      ? xbarRResult.points.find((p) => p.index === selectedSubgroup) ?? null
      : null;

  return (
    <div className="bg-white border border-[#E3E0D8] p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? '4.1 هندسة الجودة وضبط العمليات الإحصائي (SPC & X̄-R)'
                : '4.1 Quality Engineering & Statistical Process Control (SPC & X̄-R)'}
            </span>
          </div>
          <h3 className="text-lg font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة قدرة العملية وخرائط ضبط الجودة الإحصائي (Cp/Cpk · X̄-R Charts)'
              : 'Statistical Process Capability & Control Charts (Cp/Cpk · X̄-R)'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="spc" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة قدرة العملية الإحصائية وخرائط الضبط (SPC)'
                : 'Statistical Process Capability & Control Charts (SPC)'
            }
            fileName="spc-capability-audit"
            isValid={isValid && metrics !== null}
            mandatoryValues={[usl, lsl, effectiveMean, effectiveSigma]}
            inputs={[
              { label: isAr ? 'الحد الأعلى للمواصفة (USL)' : 'Upper Spec Limit (USL)', value: usl },
              { label: isAr ? 'الحد الأدنى للمواصفة (LSL)' : 'Lower Spec Limit (LSL)', value: lsl },
              {
                label: isAr ? 'متوسط العملية (Mean / X̄)' : 'Process Mean (X̄)',
                value: Number.isFinite(effectiveMean) ? effectiveMean.toFixed(4) : '',
              },
              {
                label: isAr ? 'الانحراف المعياري (σ)' : 'Standard Deviation (σ)',
                value: Number.isFinite(effectiveSigma) ? effectiveSigma.toFixed(4) : '',
              },
              {
                label: isAr ? 'مصدر البيانات' : 'Data Source',
                value:
                  datasetStats.active && !datasetStats.errorAr
                    ? isAr
                      ? `عينة قياسات (${datasetStats.n} قراءات)`
                      : `Sample dataset (n=${datasetStats.n})`
                    : isAr
                    ? 'إدخال يدوي مباشر'
                    : 'Direct manual input',
              },
            ]}
            equations={[
              { name: 'Potential Capability (Cp)', formula: 'Cp = (USL - LSL) / (6 * σ)' },
              { name: 'Actual Capability (Cpk)', formula: 'Cpk = Min((USL - Mean)/3σ, (Mean - LSL)/3σ)' },
              { name: 'X̄ Control Limits', formula: 'UCL/LCL_X̄ = X̄̄ ± A2 · R̄' },
              { name: 'R Control Limits', formula: 'UCL_R = D4 · R̄ , LCL_R = D3 · R̄' },
            ]}
            results={[
              ...(metrics
                ? [
                    { label: 'Cp', value: metrics.cp.toFixed(3) },
                    { label: 'Cpu', value: metrics.cpu.toFixed(3) },
                    { label: 'Cpl', value: metrics.cpl.toFixed(3) },
                    { label: 'Cpk', value: metrics.cpk.toFixed(3) },
                  ]
                : []),
              ...(xbarRResult.valid
                ? [
                    { label: 'X̄̄ / R̄', value: `${xbarRResult.xDoubleBar.toFixed(3)} / ${xbarRResult.rBar.toFixed(3)}` },
                    { label: 'UCL/LCL (X̄)', value: `${xbarRResult.uclX.toFixed(3)} / ${xbarRResult.lclX.toFixed(3)}` },
                    {
                      label: isAr ? 'نقاط خارج السيطرة' : 'Out-of-Control Points',
                      value: `${xbarRResult.outOfControlXCount} (X̄), ${xbarRResult.outOfControlRCount} (R)`,
                    },
                  ]
                : []),
            ]}
            interpretation={
              metrics
                ? metrics.status === 'capable'
                  ? isAr
                    ? `العملية قادرة ومقبولة إحصائياً (Cpk = ${metrics.cpk.toFixed(3)} ≥ 1.33).`
                    : `Process is statistically capable and acceptable (Cpk = ${metrics.cpk.toFixed(3)} ≥ 1.33).`
                  : metrics.status === 'marginal'
                  ? isAr
                    ? `العملية قادرة بشكل هامشي، تتطلب مراقبة (1.00 ≤ Cpk = ${metrics.cpk.toFixed(3)} < 1.33).`
                    : `Process is marginally capable and requires monitoring (1.00 ≤ Cpk = ${metrics.cpk.toFixed(3)} < 1.33).`
                  : isAr
                  ? `العملية غير قادرة، توجد نسبة إنتاج معيب متوقعة، يجب اتخاذ إجراء تصحيحي (Cpk = ${metrics.cpk.toFixed(3)} < 1.00).`
                  : `Process is incapable with expected defectives; corrective action required (Cpk = ${metrics.cpk.toFixed(3)} < 1.00).`
                : ''
            }
          />
          <a
            href={`${import.meta.env.BASE_URL}spc-capability-vanilla.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            {isAr ? 'النسخة المستقلة (Vanilla JS)' : 'Standalone Vanilla JS'}
          </a>
          <button
            type="button"
            onClick={() => {
              applyPreset(52, 48, 50.15, 0.45);
              setSubgroupsText(DEFAULT_SUBGROUPS_TEXT);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'مثال قياسي' : 'Reset Default'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="spc" />

      {/* Segmented View Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#EFECE4] pb-3">
        {(
          [
            { id: 'both', ar: 'العرض الشامل (Cp/Cpk + خرائط X̄-R)', en: 'Full Studio (Capability + X̄-R Charts)' },
            { id: 'capability', ar: 'قدرة العملية (Cp · Cpk)', en: 'Process Capability (Cp · Cpk)' },
            { id: 'xbar-r', ar: 'خرائط ضبط الجودة (X̄ − R Charts)', en: 'X̄ − R Control Charts' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setViewMode(m.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
              viewMode === m.id
                ? 'bg-[#122D4A] text-white border-[#122D4A]'
                : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
            }`}
          >
            {isAr ? m.ar : m.en}
          </button>
        ))}
      </div>

      {/* SECTION 1: PROCESS CAPABILITY (Cp, Cpu, Cpl, Cpk) */}
      {(viewMode === 'both' || viewMode === 'capability') && (
        <div className="space-y-5">
          {/* Quick Capability Scenarios */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset(52, 48, 50.15, 0.45)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#E6F4EA] border border-[#9CD4AC] text-[#137333] hover:border-[#137333] whitespace-nowrap shrink-0"
            >
              {isAr ? 'حالة عملية قادرة (Cpk ≥ 1.33)' : 'Capable Process (Cpk ≥ 1.33)'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(52, 48, 50.2, 0.5)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FEF7E0] border border-[#E6C770] text-[#9A5B00] hover:border-[#9E7823] whitespace-nowrap shrink-0"
            >
              {isAr ? 'حالة هامشية (1.00–1.33)' : 'Marginal Process (1.00–1.33)'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(52, 48, 50.9, 0.65)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FCE8E6] border border-[#F2B8B5] text-[#C5221F] hover:border-[#C5221F] whitespace-nowrap shrink-0"
            >
              {isAr ? 'حالة غير قادرة (Cpk < 1.00)' : 'Incapable Process (Cpk < 1.00)'}
            </button>
          </div>

          {/* Numeric Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'الحد الأعلى للمواصفة (USL)' : 'Upper Spec Limit (USL)'}
              </span>
              <input
                type="number"
                step="any"
                value={Number.isFinite(usl) ? usl : ''}
                onChange={(e) =>
                  setUsl(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                  invalidUsl
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>

            <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'الحد الأدنى للمواصفة (LSL)' : 'Lower Spec Limit (LSL)'}
              </span>
              <input
                type="number"
                step="any"
                value={Number.isFinite(lsl) ? lsl : ''}
                onChange={(e) =>
                  setLsl(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                  invalidLsl
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>

            <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'متوسط العملية (Mean / X̄)' : 'Process Mean (X̄)'}
              </span>
              <input
                type="number"
                step="any"
                disabled={datasetStats.active && !datasetStats.errorAr}
                value={Number.isFinite(effectiveMean) ? Number(effectiveMean.toFixed(4)) : ''}
                onChange={(e) =>
                  setManualMean(
                    e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                  )
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none disabled:opacity-80 ${
                  invalidMean
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>

            <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'الانحراف المعياري (σ)' : 'Standard Deviation (σ)'}
              </span>
              <input
                type="number"
                step="any"
                min={0.0001}
                disabled={datasetStats.active && !datasetStats.errorAr}
                value={Number.isFinite(effectiveSigma) ? Number(effectiveSigma.toFixed(4)) : ''}
                onChange={(e) =>
                  setManualSigma(
                    e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                  )
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none disabled:opacity-80 ${
                  invalidSigma
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>
          </div>

          {/* Comma-separated Sample Dataset Auto-Calculation */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? 'حساب المتوسط والانحراف المعياري تلقائياً من عينة بيانات (مفصولة بفواصل):'
                  : 'Auto-Calculate Mean & σ from Comma-Separated Sample Dataset:'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUsl(52);
                    setLsl(48);
                    setDatasetText('50.1, 49.9, 50.2, 50.0, 49.8, 50.3, 50.1, 49.9, 50.0, 50.2');
                  }}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
                >
                  {isAr ? 'تحميل عينة قياسات' : 'Load Sample Readings'}
                </button>
                {datasetText && (
                  <button
                    type="button"
                    onClick={() => setDatasetText('')}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]"
                  >
                    {isAr ? 'مسح العينة (إدخال يدوي)' : 'Clear Dataset'}
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={datasetText}
              onChange={(e) => setDatasetText(e.target.value)}
              dir="ltr"
              rows={2}
              placeholder="50.1, 49.9, 50.2, 50.0, 49.8, 50.3"
              className={`w-full px-3 py-2 text-xs font-mono-num bg-white border focus:outline-none ${
                hasDatasetError
                  ? 'border-[#C5221F] bg-[#FCE8E6] text-[#C5221F]'
                  : 'border-[#D3E0EE] text-[#122D4A] focus:border-[#122D4A]'
              }`}
            />

            {datasetStats.active && (
              <p
                className={`text-[11px] font-medium ${
                  hasDatasetError ? 'text-[#C5221F]' : 'text-[#137333]'
                }`}
              >
                {hasDatasetError
                  ? isAr
                    ? datasetStats.errorAr
                    : datasetStats.errorEn
                  : isAr
                  ? `تم الحساب تلقائياً من ${datasetStats.n} قراءات: X̄ = ${datasetStats.mean.toFixed(
                      4
                    )} | σ = ${datasetStats.sigma.toFixed(4)}`
                  : `Auto-computed from n=${datasetStats.n} readings: Mean = ${datasetStats.mean.toFixed(
                      4
                    )} | σ = ${datasetStats.sigma.toFixed(4)}`}
              </p>
            )}
          </div>

          {/* Documented Self-Check Sheet (CHK Sheet) */}
          <ChkSheetPanel report={capabilityChkReport} compact />

          {/* Interpretation / Validation Banner */}
          {!metrics ? (
            <div
              role="alert"
              className="bg-[#FCE8E6] border border-[#F2B8B5] px-4 py-3 text-xs text-[#C5221F] flex items-start gap-2 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {hasDatasetError
                  ? isAr
                    ? `تنبيه: البيانات المدخلة غير متسقة رياضياً — ${datasetStats.errorAr}`
                    : `Math Validation Alert: ${datasetStats.errorEn}`
                  : !Number.isFinite(usl) ||
                    !Number.isFinite(lsl) ||
                    !Number.isFinite(effectiveMean) ||
                    !Number.isFinite(effectiveSigma)
                  ? isAr
                    ? 'يرجى ملء جميع الحقول المطلوبة'
                    : 'Please fill in all required fields.'
                  : Number.isFinite(usl) && Number.isFinite(lsl) && usl <= lsl
                  ? isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — يجب أن يكون الحد الأعلى للمواصفة (USL) أكبر من الحد الأدنى (LSL).'
                    : 'Math Validation Alert: Upper Specification Limit (USL) must be greater than LSL.'
                  : Number.isFinite(effectiveSigma) && effectiveSigma <= 0
                  ? isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — يجب أن يكون الانحراف المعياري (σ) أكبر من الصفر (> 0).'
                    : 'Math Validation Alert: Standard deviation (σ) must be strictly positive (> 0).'
                  : isAr
                  ? 'يرجى ملء جميع الحقول المطلوبة'
                  : 'Please fill in all required fields.'}
              </span>
            </div>
          ) : (
            <>
              <div
                role="status"
                className={`px-4 py-3 border text-xs sm:text-sm font-bold flex items-start gap-2.5 ${
                  metrics.status === 'capable'
                    ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#137333]'
                    : metrics.status === 'marginal'
                    ? 'bg-[#FEF7E0] border-[#E6C770] text-[#9A5B00]'
                    : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
                }`}
              >
                {metrics.status === 'capable' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>
                  {metrics.status === 'capable'
                    ? isAr
                      ? `العملية قادرة ومقبولة إحصائياً (Cpk = ${metrics.cpk.toFixed(3)} ≥ 1.33)`
                      : `Process is statistically capable and acceptable (Cpk = ${metrics.cpk.toFixed(3)} ≥ 1.33)`
                    : metrics.status === 'marginal'
                    ? isAr
                      ? `العملية قادرة بشكل هامشي، تتطلب مراقبة (1.00 ≤ Cpk = ${metrics.cpk.toFixed(3)} < 1.33)`
                      : `Process is marginally capable and requires close monitoring (1.00 ≤ Cpk = ${metrics.cpk.toFixed(3)} < 1.33)`
                    : isAr
                    ? `العملية غير قادرة، توجد نسبة إنتاج معيب متوقعة، يجب اتخاذ إجراء تصحيحي (Cpk = ${metrics.cpk.toFixed(3)} < 1.00)`
                    : `Process is incapable with expected defectives; corrective action required (Cpk = ${metrics.cpk.toFixed(3)} < 1.00)`}
                </span>
              </div>

              {/* Capability KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C] mb-1">
                    {isAr ? 'القدرة المحتملة (Cp)' : 'Potential Capability (Cp)'}
                  </p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                    {metrics.cp.toFixed(3)}
                  </p>
                  <p className="text-[10px] text-[#5A6B7C] mt-1 font-mono-num" dir="ltr">
                    (USL − LSL) / 6σ
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C] mb-1">
                    {isAr ? 'القدرة العلوية (Cpu)' : 'Upper Capability (Cpu)'}
                  </p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                    {metrics.cpu.toFixed(3)}
                  </p>
                  <p className="text-[10px] text-[#5A6B7C] mt-1 font-mono-num" dir="ltr">
                    (USL − Mean) / 3σ
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C] mb-1">
                    {isAr ? 'القدرة السفلية (Cpl)' : 'Lower Capability (Cpl)'}
                  </p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                    {metrics.cpl.toFixed(3)}
                  </p>
                  <p className="text-[10px] text-[#5A6B7C] mt-1 font-mono-num" dir="ltr">
                    (Mean − LSL) / 3σ
                  </p>
                </div>

                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'مؤشر القدرة الفعلي (Cpk)' : 'Actual Capability (Cpk)'}
                  </p>
                  <p
                    dir="ltr"
                    className={`text-2xl font-bold font-mono-num ${
                      metrics.status === 'capable'
                        ? 'text-[#137333]'
                        : metrics.status === 'marginal'
                        ? 'text-[#9A5B00]'
                        : 'text-[#C5221F]'
                    }`}
                  >
                    {metrics.cpk.toFixed(3)}
                  </p>
                  <p className="text-[10px] text-[#5A6B7C] mt-1 font-mono-num" dir="ltr">
                    Min(Cpu, Cpl)
                  </p>
                </div>
              </div>

              {/* Normal Curve vs Spec Limits SVG */}
              {svgGeometry && (
                <div className="border border-[#E3E0D8] bg-[#FCFCFA] p-4 overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${svgGeometry.width} ${svgGeometry.height}`}
                    className="w-full min-w-[540px] block"
                    style={{ direction: 'ltr' }}
                    role="img"
                    aria-label={
                      isAr
                        ? 'توزيع العملية الطبيعي مقارنة بحدود المواصفة'
                        : 'Process normal curve vs specification limits'
                    }
                  >
                    <line
                      x1={svgGeometry.padL}
                      y1={svgGeometry.baseY}
                      x2={svgGeometry.width - svgGeometry.padR}
                      y2={svgGeometry.baseY}
                      stroke="#CBD5E1"
                      strokeWidth={1.5}
                    />
                    <polygon
                      points={svgGeometry.areaPoints}
                      fill={
                        metrics.status === 'capable'
                          ? 'rgba(19, 115, 51, 0.12)'
                          : metrics.status === 'marginal'
                          ? 'rgba(154, 91, 0, 0.14)'
                          : 'rgba(197, 34, 31, 0.12)'
                      }
                    />
                    <polyline
                      points={svgGeometry.linePoints}
                      fill="none"
                      stroke={
                        metrics.status === 'capable'
                          ? '#137333'
                          : metrics.status === 'marginal'
                          ? '#9A5B00'
                          : '#C5221F'
                      }
                      strokeWidth={2.5}
                    />
                    <line
                      x1={svgGeometry.lslX}
                      y1={svgGeometry.padT}
                      x2={svgGeometry.lslX}
                      y2={svgGeometry.baseY}
                      stroke="#C5221F"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={svgGeometry.lslX}
                      y={17}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill="#C5221F"
                    >
                      LSL={lsl}
                    </text>

                    <line
                      x1={svgGeometry.uslX}
                      y1={svgGeometry.padT}
                      x2={svgGeometry.uslX}
                      y2={svgGeometry.baseY}
                      stroke="#C5221F"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={svgGeometry.uslX}
                      y={17}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill="#C5221F"
                    >
                      USL={usl}
                    </text>

                    <line
                      x1={svgGeometry.meanX}
                      y1={svgGeometry.padT}
                      x2={svgGeometry.meanX}
                      y2={svgGeometry.baseY}
                      stroke="#122D4A"
                      strokeWidth={2}
                    />
                    <text
                      x={svgGeometry.meanX}
                      y={svgGeometry.baseY + 20}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill="#122D4A"
                    >
                      Mean={effectiveMean.toFixed(3)} · σ={effectiveSigma.toFixed(3)}
                    </text>
                  </svg>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SECTION 2: Xbar - R SUBGROUP CONTROL CHARTS */}
      {(viewMode === 'both' || viewMode === 'xbar-r') && (
        <div className="space-y-5 pt-4 border-t border-[#E3E0D8]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-[#122D4A]">
                {isAr
                  ? 'خرائط ضبط الجودة الإحصائي للعينات الدورية (X̄ − R Control Charts)'
                  : 'Statistical Process Control Subgroup Charts (X̄ − R)'}
              </h4>
              <p className="text-xs text-[#5A6B7C] mt-0.5">
                {isAr
                  ? 'أدخل كل عينة فرعية في سطر منفصل (حجم عينة موحد n بين 2 و 10 قراءات) لاكتشاف النقاط الخارجة عن حدود السيطرة (UCL/LCL) باللون الأحمر.'
                  : 'Enter one subgroup per line (constant sample size n = 2..10). Out-of-control observations exceeding UCL/LCL are highlighted in red.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubgroupsText(DEFAULT_SUBGROUPS_TEXT);
                  setSelectedSubgroup(null);
                }}
                className="px-2.5 py-1 text-[11px] font-semibold bg-[#FCE8E6] border border-[#F2B8B5] text-[#C5221F] hover:border-[#C5221F]"
              >
                {isAr ? 'مثال مع شذوذ (عينة #6)' : 'Preset w/ Shift (#6 OOC)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubgroupsText(`50.1, 49.9, 50.2, 50.0
50.2, 50.0, 49.9, 50.1
49.9, 50.0, 50.1, 49.9
50.1, 50.2, 50.0, 49.8
50.0, 49.9, 50.1, 50.2
50.0, 50.1, 49.9, 50.0`);
                  setSelectedSubgroup(null);
                }}
                className="px-2.5 py-1 text-[11px] font-semibold bg-[#E6F4EA] border border-[#9CD4AC] text-[#137333] hover:border-[#137333]"
              >
                {isAr ? 'عملية مستقرة بالكامل' : 'In-Control Baseline'}
              </button>
            </div>
          </div>

          {/* Subgroups Matrix Input */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-2">
            <label className="block text-xs font-bold text-[#122D4A]">
              {isAr
                ? 'مصفوفة العينات الفرعية (كل سطر = عينة فرعية مفصولة بفواصل):'
                : 'Subgroup Readings Matrix (1 subgroup per row, comma-separated):'}
            </label>
            <textarea
              value={subgroupsText}
              onChange={(e) => {
                setSubgroupsText(e.target.value);
                setSelectedSubgroup(null);
              }}
              dir="ltr"
              rows={5}
              placeholder="50.1, 49.9, 50.2, 50.0"
              className={`w-full px-3 py-2 text-xs font-mono-num bg-white border focus:outline-none ${
                !xbarRResult.valid
                  ? 'border-[#C5221F] bg-[#FCE8E6] text-[#C5221F]'
                  : 'border-[#D3E0EE] text-[#122D4A] focus:border-[#122D4A]'
              }`}
            />
          </div>

          <ChkSheetPanel report={xbarRResult.chkReport} compact />

          {!xbarRResult.valid ? (
            <div
              role="alert"
              className="bg-[#FCE8E6] border border-[#F2B8B5] px-4 py-3 text-xs text-[#C5221F] font-semibold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{isAr ? xbarRResult.errorMessageAr : xbarRResult.errorMessageEn}</span>
            </div>
          ) : (
            <>
              {/* Control Status Alert */}
              {(() => {
                const totalOoc = xbarRResult.outOfControlXCount + xbarRResult.outOfControlRCount;
                return (
                  <div
                    role="status"
                    className={`px-4 py-3 border text-xs sm:text-sm font-bold flex items-start gap-2.5 ${
                      totalOoc === 0
                        ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#137333]'
                        : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
                    }`}
                  >
                    {totalOoc === 0 ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>
                      {totalOoc === 0
                        ? isAr
                          ? `العملية في حالة ضبط إحصائي مستقر عبر جميع العينات (${xbarRResult.subgroupCount} عينات × حجم ${xbarRResult.subgroupSize}).`
                          : `Process is in statistical control across all ${xbarRResult.subgroupCount} subgroups (n=${xbarRResult.subgroupSize}).`
                        : isAr
                        ? `إنذار خروج عن السيطرة (Out of Control): رصد ${xbarRResult.outOfControlXCount} نقطة شاذة في متوسط X̄ و ${xbarRResult.outOfControlRCount} نقطة شاذة في المدى R.`
                        : `Out-of-Control Signal: ${xbarRResult.outOfControlXCount} point(s) violate X̄ limits and ${xbarRResult.outOfControlRCount} violate R limits.`}
                    </span>
                  </div>
                );
              })()}

              {/* Xbar-R Constants & Limits Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'المتوسط الكلي (X̄̄)' : 'Grand Average (X̄̄)'}
                  </p>
                  <p className="text-lg font-bold font-mono-num text-[#122D4A] mt-0.5" dir="ltr">
                    {xbarRResult.xDoubleBar.toFixed(4)}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    A₂ = {xbarRResult.a2} (n={xbarRResult.subgroupSize})
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'متوسط المدى (R̄)' : 'Average Range (R̄)'}
                  </p>
                  <p className="text-lg font-bold font-mono-num text-[#122D4A] mt-0.5" dir="ltr">
                    {xbarRResult.rBar.toFixed(4)}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    D₃={xbarRResult.d3} · D₄={xbarRResult.d4}
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'حدود السيطرة X̄ (UCL / LCL)' : 'X̄ Limits (UCL / LCL)'}
                  </p>
                  <p className="text-sm font-bold font-mono-num text-[#122D4A] mt-1" dir="ltr">
                    {xbarRResult.uclX.toFixed(3)} / {xbarRResult.lclX.toFixed(3)}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    X̄̄ ± A₂·R̄
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'حدود السيطرة R (UCL / LCL)' : 'R Limits (UCL / LCL)'}
                  </p>
                  <p className="text-sm font-bold font-mono-num text-[#122D4A] mt-1" dir="ltr">
                    {xbarRResult.uclR.toFixed(3)} / {xbarRResult.lclR.toFixed(3)}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    D₄·R̄ / D₃·R̄
                  </p>
                </div>
              </div>

              {/* Dual Interactive Control Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <ControlChartSvg
                  title={isAr ? 'لوحة المتوسطات (X̄ Chart)' : 'Subgroup Mean Chart (X̄)'}
                  centerLabel="X̄̄"
                  points={xbarRResult.points}
                  valueSelector={(p) => p.mean}
                  oocSelector={(p) => p.xOutOfControl}
                  ucl={xbarRResult.uclX}
                  cl={xbarRResult.xDoubleBar}
                  lcl={xbarRResult.lclX}
                  selectedIndex={selectedSubgroup}
                  onSelect={setSelectedSubgroup}
                  isAr={isAr}
                />

                <ControlChartSvg
                  title={isAr ? 'لوحة التشتت والمدى (R Chart)' : 'Subgroup Range Chart (R)'}
                  centerLabel="R̄"
                  points={xbarRResult.points}
                  valueSelector={(p) => p.range}
                  oocSelector={(p) => p.rOutOfControl}
                  ucl={xbarRResult.uclR}
                  cl={xbarRResult.rBar}
                  lcl={xbarRResult.lclR}
                  selectedIndex={selectedSubgroup}
                  onSelect={setSelectedSubgroup}
                  isAr={isAr}
                />
              </div>

              {selectedPoint && (
                <div className="bg-[#EEF4FB] border border-[#C9DCF0] px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 text-[#122D4A]">
                  <span className="font-bold">
                    {isAr
                      ? `تفاصيل العينة #${selectedPoint.index}:`
                      : `Selected Subgroup #${selectedPoint.index}:`}
                  </span>
                  <span className="font-mono-num" dir="ltr">
                    [{selectedPoint.values.join(', ')}] · X̄={selectedPoint.mean.toFixed(4)} · R=
                    {selectedPoint.range.toFixed(4)}
                  </span>
                  <span
                    className={`font-bold ${
                      selectedPoint.xOutOfControl || selectedPoint.rOutOfControl
                        ? 'text-[#C5221F]'
                        : 'text-[#137333]'
                    }`}
                  >
                    {selectedPoint.xOutOfControl || selectedPoint.rOutOfControl
                      ? isAr
                        ? 'خارج السيطرة'
                        : 'Out of Control'
                      : isAr
                      ? 'منضبط إحصائياً'
                      : 'In Control'}
                  </span>
                </div>
              )}

              {/* Subgroup Diagnostic Table */}
              <div className="overflow-x-auto border border-[#E3E0D8]">
                <table className="w-full text-xs border-collapse min-w-[560px]">
                  <thead>
                    <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                      <th className="py-2 px-3 text-center font-semibold">#</th>
                      <th className="py-2 px-3 text-start font-semibold">
                        {isAr ? 'القراءات' : 'Observations'}
                      </th>
                      <th className="py-2 px-3 text-center font-semibold">X̄ᵢ</th>
                      <th className="py-2 px-3 text-center font-semibold">Rᵢ</th>
                      <th className="py-2 px-3 text-center font-semibold">
                        {isAr ? 'حالة الضبط' : 'Control Status'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {xbarRResult.points.map((pt) => {
                      const ooc = pt.xOutOfControl || pt.rOutOfControl;
                      return (
                        <tr
                          key={pt.index}
                          onClick={() => setSelectedSubgroup(pt.index)}
                          className={`cursor-pointer ${
                            ooc ? 'bg-[#FEF4F3]' : 'hover:bg-[#FAF9F6]'
                          }`}
                        >
                          <td className="py-2 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                            #{pt.index}
                          </td>
                          <td className="py-2 px-3 font-mono-num text-[#3B4E62]" dir="ltr">
                            {pt.values.join(', ')}
                          </td>
                          <td
                            className={`py-2 px-3 text-center font-mono-num font-bold ${
                              pt.xOutOfControl ? 'text-[#C5221F]' : 'text-[#122D4A]'
                            }`}
                          >
                            {pt.mean.toFixed(4)}
                          </td>
                          <td
                            className={`py-2 px-3 text-center font-mono-num font-bold ${
                              pt.rOutOfControl ? 'text-[#C5221F]' : 'text-[#122D4A]'
                            }`}
                          >
                            {pt.range.toFixed(4)}
                          </td>
                          <td className="py-2 px-3 text-center font-bold">
                            <span className={ooc ? 'text-[#C5221F]' : 'text-[#137333]'}>
                              {ooc
                                ? isAr
                                  ? 'خارج السيطرة'
                                  : 'Out of Control'
                                : isAr
                                ? 'منضبط'
                                : 'In Control'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Equations Transparency Section Below Results */}
      <div className="border-t border-[#EFECE4] pt-4">
        <p className="text-xs font-bold text-[#122D4A] mb-2.5">
          {isAr
            ? 'المعادلات الرياضية المستخدمة (للشفافية المنهجية):'
            : 'Mathematical Formulas Used (Methodology Transparency):'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-2.5 font-mono-num" dir="ltr">
            Cp = (USL − LSL) / (6 · σ)
          </div>
          <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-2.5 font-mono-num" dir="ltr">
            Cpu = (USL − Mean) / (3 · σ)
          </div>
          <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-2.5 font-mono-num" dir="ltr">
            Cpk = Min(Cpu, Cpl)
          </div>
          <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-2.5 font-mono-num" dir="ltr">
            UCL_X̄ / LCL_X̄ = X̄̄ ± A₂ · R̄
          </div>
          <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-2.5 font-mono-num" dir="ltr">
            UCL_R = D₄ · R̄ , LCL_R = D₃ · R̄
          </div>
          <div className="bg-[#F4F2EC] border border-[#E3E0D8] p-2.5 font-mono-num" dir="ltr">
            Cpl = (Mean − LSL) / (3 · σ)
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpcCapabilityCalculator;

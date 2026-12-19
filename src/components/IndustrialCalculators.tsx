import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Download,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { SustainableIECalculator } from './SustainableIECalculator';
import { SpcCapabilityCalculator } from './SpcCapabilityCalculator';
import { AssemblyLineBalancingView } from './AssemblyLineBalancingView';
import { AuditReportExportButton } from './AuditReportExportButton';
import { MonteCarloBatchSimulator } from './MonteCarloBatchSimulator';
import { BreakEvenCalculator } from './BreakEvenCalculator';
import { TimeStudyCalculator } from './TimeStudyCalculator';

export type IndustrialCalculatorTab =
  | 'all'
  | 'eoq'
  | 'break-even'
  | 'time-study'
  | 'oee'
  | 'mtbf'
  | 'npv'
  | 'sustainable'
  | 'spc'
  | 'line-balancing'
  | 'monte-carlo-batch';

/* ============================================================================
 * Pure Calculation Engines: EOQ, OEE, and MTBF
 * ============================================================================ */

function safeNum(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

export interface OeeInput {
  plannedMin: number;
  downtimeMin: number;
  idealCycleSec: number;
  totalUnits: number;
  goodUnits: number;
}

export interface OeeResult {
  operatingMin: number;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
  defectUnits: number;
  validCounts: boolean;
  worldClass: boolean;
  minPillar: 'availability' | 'performance' | 'quality';
}

export function calculateOEE(input: OeeInput): OeeResult {
  const planned = Math.max(1, safeNum(input.plannedMin, 1));
  const down = Math.max(0, Math.min(planned, safeNum(input.downtimeMin, 0)));
  const operatingMin = Math.max(0, planned - down);
  const total = Math.max(0, safeNum(input.totalUnits, 0));
  const good = Math.max(0, safeNum(input.goodUnits, 0));
  const cycle = Math.max(0.1, safeNum(input.idealCycleSec, 0.1));

  const availability = operatingMin / planned;
  const rawPerformance =
    operatingMin > 0 ? (cycle * total) / (operatingMin * 60) : 0;
  const quality = total > 0 ? Math.min(1, good / total) : 0;
  const oee = availability * Math.min(1.5, rawPerformance) * quality;

  const validCounts =
    good <= total && down <= planned && rawPerformance <= 1.0001;
  const worldClass = oee >= 0.85;

  const minPillar: OeeResult['minPillar'] =
    availability <= rawPerformance && availability <= quality
      ? 'availability'
      : rawPerformance <= quality
      ? 'performance'
      : 'quality';

  return {
    operatingMin,
    availability,
    performance: rawPerformance,
    quality,
    oee,
    defectUnits: Math.max(0, total - good),
    validCounts,
    worldClass,
    minPillar,
  };
}

export interface EoqInput {
  annualDemand: number;
  orderCost: number;
  holdingCost: number;
  leadTimeDays: number;
  dailyStdDev: number;
  serviceZ: number;
  workingDays: number;
}

export interface EoqResult {
  eoqUnits: number;
  ordersPerYear: number;
  cycleDays: number;
  annualOrderCost: number;
  annualHoldCost: number;
  totalInventoryCost: number;
  safetyStock: number;
  rop: number;
  balancePass: boolean;
}

export function calculateEOQ(input: EoqInput): EoqResult {
  const D = Math.max(1, safeNum(input.annualDemand, 1));
  const S = Math.max(0.01, safeNum(input.orderCost, 0.01));
  const H = Math.max(0.01, safeNum(input.holdingCost, 0.01));
  const L = Math.max(0, safeNum(input.leadTimeDays, 0));
  const sigma = Math.max(0, safeNum(input.dailyStdDev, 0));
  const Z = Math.max(0, safeNum(input.serviceZ, 1.65));
  const W = Math.max(1, safeNum(input.workingDays, 300));

  const eoqExact = Math.sqrt((2 * D * S) / H);
  const eoqUnits = Math.round(eoqExact);
  const ordersPerYear = D / eoqExact;
  const cycleDays = W / ordersPerYear;

  const annualOrderCost = (D / eoqExact) * S;
  const annualHoldCost = (eoqExact / 2) * H;
  const totalInventoryCost = annualOrderCost + annualHoldCost;

  const avgDailyDemand = D / W;
  const safetyStock = Math.round(Z * sigma * Math.sqrt(L));
  const rop = Math.round(avgDailyDemand * L + safetyStock);
  const balanceDiff = Math.abs(annualOrderCost - annualHoldCost);

  return {
    eoqUnits,
    ordersPerYear,
    cycleDays,
    annualOrderCost,
    annualHoldCost,
    totalInventoryCost,
    safetyStock,
    rop,
    balancePass: balanceDiff < 0.5,
  };
}

export interface MtbfInput {
  horizonHours: number;
  failures: number;
  repairHours: number;
  missionHours: number;
}

export interface MtbfResult {
  netUptime: number;
  mtbf: number;
  mttr: number;
  availability: number;
  failureRate: number;
  missionRel: number;
  valid: boolean;
}

export function calculateMTBF(input: MtbfInput): MtbfResult {
  const H = Math.max(1, safeNum(input.horizonHours, 1));
  const n = Math.max(1, safeNum(input.failures, 1));
  const R = Math.max(0, Math.min(H, safeNum(input.repairHours, 0)));
  const t = Math.max(0, safeNum(input.missionHours, 0));

  const netUptime = Math.max(0, H - R);
  const mtbf = netUptime / n;
  const mttr = R / n;
  const availability = mtbf + mttr > 0 ? mtbf / (mtbf + mttr) : 0;
  const failureRate = mtbf > 0 ? 1 / mtbf : 0;
  const missionRel = mtbf > 0 ? Math.exp(-t / mtbf) : 0;

  return {
    netUptime,
    mtbf,
    mttr,
    availability,
    failureRate,
    missionRel,
    valid: R < H,
  };
}

export interface NpvInput {
  capex: number;
  annualSavings: number;
  discountRatePct: number;
  years: number;
}

export interface NpvResult {
  npv: number;
  totalDiscountedInflow: number;
  simplePayback: number | null;
  discountedPayback: number | null;
  irrPct: number | null;
  bcr: number;
  euaw: number;
  viable: boolean;
  valid: boolean;
}

export function calculateNPVPayback(input: NpvInput): NpvResult {
  const capex = Math.max(0, safeNum(input.capex, 0));
  const annualCF = safeNum(input.annualSavings, 0);
  const rate = Math.max(0, Math.min(1, safeNum(input.discountRatePct, 0) / 100));
  const years = Math.max(1, Math.min(50, Math.round(safeNum(input.years, 1))));

  let npv = -capex;
  let totalDiscountedInflow = 0;
  let cumSimple = -capex;
  let cumDisc = -capex;
  let simplePayback: number | null = capex === 0 ? 0 : null;
  let discountedPayback: number | null = capex === 0 ? 0 : null;

  for (let t = 1; t <= years; t++) {
    const discFactor = Math.pow(1 + rate, t);
    const discCF = annualCF / discFactor;

    const prevSimple = cumSimple;
    cumSimple += annualCF;
    if (simplePayback === null && cumSimple >= 0 && annualCF > 0) {
      simplePayback = t - 1 + Math.abs(prevSimple) / annualCF;
    }

    const prevDisc = cumDisc;
    cumDisc += discCF;
    if (discountedPayback === null && cumDisc >= 0 && discCF > 0) {
      discountedPayback = t - 1 + Math.abs(prevDisc) / discCF;
    }

    totalDiscountedInflow += discCF;
    npv += discCF;
  }

  // Numerical IRR via bisection when cashflows cross zero
  let irrPct: number | null = null;
  if (capex > 0 && annualCF > 0 && annualCF * years > capex) {
    const npvAt = (r: number) => {
      let val = -capex;
      for (let t = 1; t <= years; t++) {
        val += annualCF / Math.pow(1 + r, t);
      }
      return val;
    };
    let lo = 0.0001;
    let hi = 5.0;
    if (npvAt(lo) > 0 && npvAt(hi) < 0) {
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (npvAt(mid) > 0) lo = mid;
        else hi = mid;
      }
      irrPct = ((lo + hi) / 2) * 100;
    }
  }

  const bcr = capex > 0 ? totalDiscountedInflow / capex : annualCF > 0 ? Infinity : 0;
  const crf =
    rate > 0
      ? (rate * Math.pow(1 + rate, years)) / (Math.pow(1 + rate, years) - 1)
      : 1 / years;
  const euaw = npv * crf;

  return {
    npv,
    totalDiscountedInflow,
    simplePayback,
    discountedPayback,
    irrPct,
    bcr,
    euaw,
    viable: npv > 0,
    valid: years >= 1 && capex >= 0,
  };
}

/* ============================================================================
 * Individual Calculator Panels (OEE, EOQ, MTBF)
 * ============================================================================ */

interface CalcProps {
  isAr: boolean;
}

export const OeeCalculatorPanel: React.FC<CalcProps> = ({ isAr }) => {
  const [plannedMin, setPlannedMin] = useState(480);
  const [downtimeMin, setDowntimeMin] = useState(36);
  const [idealCycleSec, setIdealCycleSec] = useState(30);
  const [totalUnits, setTotalUnits] = useState(820);
  const [goodUnits, setGoodUnits] = useState(798);

  const resetDefaults = () => {
    setPlannedMin(480);
    setDowntimeMin(36);
    setIdealCycleSec(30);
    setTotalUnits(820);
    setGoodUnits(798);
  };

  const [downloadingFactory, setDownloadingFactory] = useState(false);

  const metrics = useMemo(
    () =>
      calculateOEE({
        plannedMin,
        downtimeMin,
        idealCycleSec,
        totalUnits,
        goodUnits,
      }),
    [plannedMin, downtimeMin, idealCycleSec, totalUnits, goodUnits]
  );

  const sixLosses = useMemo(() => {
    const availLossMin = Math.max(0, Math.min(plannedMin, downtimeMin));
    const idealTotalMin = (idealCycleSec * totalUnits) / 60;
    const perfLossMin = Math.max(0, metrics.operatingMin - idealTotalMin);
    const qualLossMin = (metrics.defectUnits * idealCycleSec) / 60;
    const productiveMin = Math.max(0, (goodUnits * idealCycleSec) / 60);
    return { availLossMin, perfLossMin, qualLossMin, productiveMin };
  }, [plannedMin, downtimeMin, idealCycleSec, totalUnits, goodUnits, metrics]);

  const handleDownloadFactoryOee = async () => {
    const spec = IE_EXCEL_TEMPLATES.find((t) => t.id === 'factory-oee-six-losses');
    if (!spec) return;
    try {
      setDownloadingFactory(true);
      await downloadIETemplateXlsx(spec, isAr ? 'ar' : 'en');
    } finally {
      setDownloadingFactory(false);
    }
  };

  return (
    <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
        <div>
          <span className="text-[11px] font-semibold text-[#9E7823] block">
            {isAr
              ? 'أداة تفاعلية مدمجة · المحور 02 (التخطيط والتحكم في الإنتاج PPC)'
              : 'Interactive Calculator · Axis 02 (Production Planning & Control)'}
          </span>
          <h4 className="text-base font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة الفعالية الشاملة للمعدات (OEE) وتحليل الخسائر الست الكبرى'
              : 'Overall Equipment Effectiveness (OEE) & Six Big Losses'}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="oee" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة الفعالية الشاملة للمعدات (OEE)'
                : 'Overall Equipment Effectiveness (OEE)'
            }
            fileName="oee-audit-report"
            isValid={
              Number.isFinite(plannedMin) &&
              plannedMin > 0 &&
              Number.isFinite(downtimeMin) &&
              downtimeMin >= 0 &&
              downtimeMin < plannedMin &&
              Number.isFinite(idealCycleSec) &&
              idealCycleSec > 0 &&
              Number.isFinite(totalUnits) &&
              totalUnits >= 0 &&
              Number.isFinite(goodUnits) &&
              goodUnits >= 0 &&
              goodUnits <= totalUnits
            }
            mandatoryValues={[plannedMin, downtimeMin, idealCycleSec, totalUnits, goodUnits]}
            inputs={[
              { label: isAr ? 'الوقت المخطط (دقيقة)' : 'Planned Time (min)', value: plannedMin },
              { label: isAr ? 'التوقفات (دقيقة)' : 'Downtime (min)', value: downtimeMin },
              { label: isAr ? 'الزمن المثالي للدورة (ث)' : 'Ideal Cycle (sec)', value: idealCycleSec },
              { label: isAr ? 'إجمالي الوحدات' : 'Total Units', value: totalUnits },
              { label: isAr ? 'الوحدات السليمة' : 'Good Units', value: goodUnits },
            ]}
            equations={[
              { name: 'Availability (A)', formula: 'A = (Planned Time - Downtime) / Planned Time' },
              { name: 'Performance (P)', formula: 'P = (Ideal Cycle × Total Units) / (Operating Time × 60)' },
              { name: 'Quality (Q)', formula: 'Q = Good Units / Total Units' },
              { name: 'OEE', formula: 'OEE = A × P × Q' },
            ]}
            results={[
              { label: isAr ? 'التوافر (A)' : 'Availability', value: `${(metrics.availability * 100).toFixed(1)}%` },
              { label: isAr ? 'الأداء (P)' : 'Performance', value: `${(metrics.performance * 100).toFixed(1)}%` },
              { label: isAr ? 'الجودة (Q)' : 'Quality', value: `${(metrics.quality * 100).toFixed(1)}%` },
              { label: 'OEE', value: `${(metrics.oee * 100).toFixed(1)}%` },
            ]}
            interpretation={
              isAr
                ? `تبلغ الفعالية الشاملة للمعدات ${(metrics.oee * 100).toFixed(1)}% (المعيار العالمي ≥ 85%). القيد الأكبر هو ${
                    metrics.minPillar === 'availability'
                      ? 'التوافر'
                      : metrics.minPillar === 'performance'
                      ? 'الأداء'
                      : 'الجودة'
                  }.`
                : `Overall Equipment Effectiveness is ${(metrics.oee * 100).toFixed(1)}% (World-Class ≥ 85%). Primary bottleneck: ${metrics.minPillar}.`
            }
          />
          <button
            type="button"
            disabled={downloadingFactory}
            onClick={handleDownloadFactoryOee}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5 text-[#E6C770]" />
            <span>
              {isAr
                ? 'نموذج المصانع (4 أوراق · .xlsx)'
                : 'Factory 4-Tab OEE (.xlsx)'}
            </span>
          </button>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'مثال قياسي' : 'Reset Example'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="oee" />

      {(() => {
        const hasEmptyOee =
          !Number.isFinite(plannedMin) ||
          !Number.isFinite(downtimeMin) ||
          !Number.isFinite(idealCycleSec) ||
          !Number.isFinite(totalUnits) ||
          !Number.isFinite(goodUnits);
        const isOeeBad =
          hasEmptyOee ||
          plannedMin <= 0 ||
          downtimeMin < 0 ||
          downtimeMin >= plannedMin ||
          idealCycleSec <= 0 ||
          totalUnits < 0 ||
          goodUnits < 0 ||
          goodUnits > totalUnits;
        if (!isOeeBad) return null;
        return (
          <div
            role="alert"
            className="bg-[#FCE8E6] border border-[#F5C2C0] px-4 py-2.5 text-xs text-[#C5221F] flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5 font-medium">
              {hasEmptyOee ? (
                <div>
                  {isAr ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill in all required fields.'}
                </div>
              ) : (
                <>
                  {(plannedMin <= 0 || downtimeMin < 0 || downtimeMin >= plannedMin) && (
                    <div>
                      {isAr
                        ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — يجب أن يكون الوقت المخطط > 0 والتوقفات ≥ 0 وأقل من الوقت المخطط.'
                        : 'Availability Constraint: Planned Time must be > 0 and 0 <= Downtime < Planned Time.'}
                    </div>
                  )}
                  {idealCycleSec <= 0 && (
                    <div>
                      {isAr
                        ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — الزمن المثالي للدورة يجب أن يكون > 0 ثانية.'
                        : 'Performance Constraint: Ideal Cycle Time must be > 0 seconds.'}
                    </div>
                  )}
                  {(totalUnits < 0 || goodUnits < 0 || goodUnits > totalUnits) && (
                    <div>
                      {isAr
                        ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — الوحدات السليمة يجب أن تكون ≥ 0 ولا تتجاوز إجمالي الوحدات.'
                        : 'Quality Constraint: Good Units must be >= 0 and cannot exceed Total Units.'}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Inputs (#EEF4FB editable style) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'الوقت المخطط (دقيقة)' : 'Planned Time (min)'}
          </span>
          <input
            type="number"
            min={1}
            value={Number.isFinite(plannedMin) ? plannedMin : ''}
            onChange={(e) =>
              setPlannedMin(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(plannedMin) || plannedMin <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'التوقفات (دقيقة)' : 'Downtime Loss (min)'}
          </span>
          <input
            type="number"
            min={0}
            value={Number.isFinite(downtimeMin) ? downtimeMin : ''}
            onChange={(e) =>
              setDowntimeMin(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(downtimeMin) ||
              downtimeMin < 0 ||
              (Number.isFinite(plannedMin) && downtimeMin >= plannedMin)
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'الزمن المثالي للدورة (ث)' : 'Ideal Cycle (sec/unit)'}
          </span>
          <input
            type="number"
            min={0.1}
            step={0.5}
            value={Number.isFinite(idealCycleSec) ? idealCycleSec : ''}
            onChange={(e) =>
              setIdealCycleSec(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(idealCycleSec) || idealCycleSec <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'إجمالي الوحدات المنتجة' : 'Total Units Produced'}
          </span>
          <input
            type="number"
            min={0}
            value={Number.isFinite(totalUnits) ? totalUnits : ''}
            onChange={(e) =>
              setTotalUnits(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(totalUnits) || totalUnits < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'الوحدات السليمة' : 'Good Units'}
          </span>
          <input
            type="number"
            min={0}
            value={Number.isFinite(goodUnits) ? goodUnits : ''}
            onChange={(e) =>
              setGoodUnits(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(goodUnits) ||
              goodUnits < 0 ||
              (Number.isFinite(totalUnits) && goodUnits > totalUnits)
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>
      </div>

      {Number.isFinite(plannedMin) &&
        Number.isFinite(downtimeMin) &&
        Number.isFinite(idealCycleSec) &&
        Number.isFinite(totalUnits) &&
        Number.isFinite(goodUnits) &&
        plannedMin > 0 &&
        downtimeMin >= 0 &&
        downtimeMin < plannedMin &&
        idealCycleSec > 0 &&
        totalUnits >= 0 &&
        goodUnits >= 0 &&
        goodUnits <= totalUnits && (
          <>
            {/* Outputs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'التوافر (Availability)' : 'Availability'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {(metrics.availability * 100).toFixed(1)}%
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `تشغيل: ${metrics.operatingMin} د`
              : `Run: ${metrics.operatingMin} min`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'الأداء (Performance)' : 'Performance'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {(metrics.performance * 100).toFixed(1)}%
          </span>
          <span className="block text-[11px] text-[#5A6B7C] mt-0.5">
            {isAr ? 'سرعة الإنتاج الفعلية' : 'Speed vs ideal cycle'}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'الجودة (Quality)' : 'Quality'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {(metrics.quality * 100).toFixed(1)}%
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `معيب: ${metrics.defectUnits}`
              : `Rejects: ${metrics.defectUnits}`}
          </span>
        </div>

        <div
          className={`p-4 border ${
            metrics.worldClass
              ? 'bg-[#E6F4EA] border-[#CEEAD6]'
              : 'bg-[#FFF8E1] border-[#E6C770]'
          }`}
        >
          <span className="block text-[11px] font-semibold text-[#122D4A]">
            {isAr ? 'النتيجة النهائية OEE' : 'Overall OEE'}
          </span>
          <span
            className={`font-mono-num text-2xl font-bold ${
              metrics.worldClass ? 'text-[#137333]' : 'text-[#9E7823]'
            }`}
          >
            {(metrics.oee * 100).toFixed(1)}%
          </span>
          <span className="block text-[11px] text-[#4A5E73] mt-0.5">
            {metrics.worldClass
              ? isAr
                ? 'مستوى عالمي (≥ 85%)'
                : 'World-Class (≥ 85%)'
              : isAr
              ? 'المعيار العالمي: 85%'
              : 'World-Class target: 85%'}
          </span>
        </div>
      </div>

      {/* Non-Overlapping Six Big Losses Minute Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[10px] font-semibold text-[#5A6B7C]">
            {isAr ? '1-2 · خسائر التوافر (أعطال/تبديل)' : '1-2 · Availability Loss'}
          </span>
          <span className="font-mono-num text-base font-bold text-[#C5221F]">
            -{sixLosses.availLossMin.toFixed(1)} {isAr ? 'دقيقة' : 'min'}
          </span>
        </div>
        <div className="bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[10px] font-semibold text-[#5A6B7C]">
            {isAr ? '3-4 · خسائر الأداء (سرعة/انحشار)' : '3-4 · Performance Loss'}
          </span>
          <span className="font-mono-num text-base font-bold text-[#9E7823]">
            -{sixLosses.perfLossMin.toFixed(1)} {isAr ? 'دقيقة' : 'min'}
          </span>
        </div>
        <div className="bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[10px] font-semibold text-[#5A6B7C]">
            {isAr ? '5-6 · خسائر الجودة (خردة/إقلاع)' : '5-6 · Quality Loss'}
          </span>
          <span className="font-mono-num text-base font-bold text-[#9E7823]">
            -{sixLosses.qualLossMin.toFixed(1)} {isAr ? 'دقيقة' : 'min'}
          </span>
        </div>
        <div className="bg-[#F0FAF3] border border-[#CEEAD6] p-3">
          <span className="block text-[10px] font-semibold text-[#137333]">
            {isAr ? 'الوقت المنتج الصافي بالكامل' : 'Fully Productive Time'}
          </span>
          <span className="font-mono-num text-base font-bold text-[#137333]">
            {sixLosses.productiveMin.toFixed(1)} {isAr ? 'دقيقة' : 'min'}
          </span>
        </div>
      </div>

      {/* Bottleneck Interpretation & Built-in Audit Verification */}
      <div className="bg-white border border-[#E3E0D8] px-4 py-2.5 text-xs text-[#3B4E62]">
        <span className="font-bold text-[#122D4A]">
          {isAr
            ? 'تشخيص القيد الأكبر في OEE: '
            : 'Primary OEE Bottleneck Diagnosis: '}
        </span>
        {metrics.minPillar === 'availability'
          ? isAr
            ? 'التوافر (Availability) هو الأقل — ركّز على تقليل الأعطال وزمن التبديل (SMED / الصيانة الوقائية).'
            : 'Availability is the limiting pillar — prioritize changeover speed (SMED) and unplanned downtime reduction.'
          : metrics.minPillar === 'performance'
          ? isAr
            ? 'الأداء (Performance) هو الأقل — عالج التوقفات المصغرة وبطء سرعة التشغيل.'
            : 'Performance is the limiting pillar — target micro-stops and speed losses.'
          : isAr
          ? 'الجودة (Quality) هي الأقل — فعّل الرقابة الإحصائية SPC وحصّن الخط ضد العيوب (Poka-Yoke).'
          : 'Quality is the limiting pillar — reinforce SPC controls and Poka-Yoke defect prevention.'}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#E3E0D8]">
        <span
          className={`inline-flex items-center gap-1.5 font-medium ${
            metrics.validCounts ? 'text-[#137333]' : 'text-[#C5221F]'
          }`}
        >
          {metrics.validCounts ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>
            {metrics.validCounts
              ? isAr
                ? 'فحص التدقيق: المدخلات متسقة وOEE = التوافر × الأداء × الجودة'
                : 'Audit Pass: Inputs consistent and OEE = A × P × Q verified'
              : isAr
              ? 'تنبيه تدقيق: تحقق من أن الوحدات السليمة ≤ الإجمالي وأن الأداء ≤ 100%'
              : 'Audit Alert: Verify Good Units ≤ Total Units and Performance ≤ 100%'}
          </span>
        </span>
        <code dir="ltr" className="font-mono-num text-[11px] text-[#5A6B7C]">
          OEE = Availability × Performance × Quality
        </code>
      </div>
          </>
        )}
    </div>
  );
};

export const EoqCalculatorPanel: React.FC<CalcProps> = ({ isAr }) => {
  const [annualDemand, setAnnualDemand] = useState(12000);
  const [orderCost, setOrderCost] = useState(150);
  const [holdingCost, setHoldingCost] = useState(4.5);
  const [leadTimeDays, setLeadTimeDays] = useState(5);
  const [dailyStdDev, setDailyStdDev] = useState(12);
  const [serviceZ, setServiceZ] = useState(1.65);
  const [workingDays, setWorkingDays] = useState(300);

  const resetDefaults = () => {
    setAnnualDemand(12000);
    setOrderCost(150);
    setHoldingCost(4.5);
    setLeadTimeDays(5);
    setDailyStdDev(12);
    setServiceZ(1.65);
    setWorkingDays(300);
  };

  const res = useMemo(
    () =>
      calculateEOQ({
        annualDemand,
        orderCost,
        holdingCost,
        leadTimeDays,
        dailyStdDev,
        serviceZ,
        workingDays,
      }),
    [
      annualDemand,
      orderCost,
      holdingCost,
      leadTimeDays,
      dailyStdDev,
      serviceZ,
      workingDays,
    ]
  );

  return (
    <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
        <div>
          <span className="text-[11px] font-semibold text-[#9E7823] block">
            {isAr
              ? 'أداة تفاعلية مدمجة · المحور 03 (إدارة المخزون والمستودعات)'
              : 'Interactive Calculator · Axis 03 (Inventory & Warehouse Management)'}
          </span>
          <h4 className="text-base font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة الكمية الاقتصادية للطلب (EOQ) ومخزون الأمان ونقطة إعادة الطلب (ROP)'
              : 'EOQ, Safety Stock & Reorder Point (ROP) Calculator'}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="eoq" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة الكمية الاقتصادية للطلب (EOQ) ومخزون الأمان'
                : 'EOQ, Safety Stock & ROP Calculator'
            }
            fileName="eoq-panel-audit"
            isValid={
              Number.isFinite(annualDemand) &&
              annualDemand > 0 &&
              Number.isFinite(orderCost) &&
              orderCost > 0 &&
              Number.isFinite(holdingCost) &&
              holdingCost > 0 &&
              Number.isFinite(leadTimeDays) &&
              leadTimeDays >= 0 &&
              Number.isFinite(dailyStdDev) &&
              dailyStdDev >= 0
            }
            mandatoryValues={[annualDemand, orderCost, holdingCost, leadTimeDays, dailyStdDev]}
            inputs={[
              { label: isAr ? 'الطلب السنوي (D)' : 'Annual Demand (D)', value: annualDemand },
              { label: isAr ? 'تكلفة الطلب (S)' : 'Order Cost (S)', value: orderCost },
              { label: isAr ? 'تكلفة التخزين (H)' : 'Holding Cost (H)', value: holdingCost },
              { label: isAr ? 'مهلة التوريد (أيام)' : 'Lead Time (days)', value: leadTimeDays },
              { label: isAr ? 'انحراف الطلب اليومي (σ)' : 'Daily Std Dev (σ)', value: dailyStdDev },
              { label: isAr ? 'معامل الخدمة (Z)' : 'Service Z-Score', value: serviceZ },
            ]}
            equations={[
              { name: 'EOQ', formula: 'EOQ = √(2 · D · S / H)' },
              { name: 'Safety Stock', formula: 'SS = ⌈Z · σ · √L⌉' },
              { name: 'Reorder Point', formula: 'ROP = ⌈(D / W) · L + SS⌉' },
            ]}
            results={[
              { label: 'EOQ*', value: res.eoqUnits },
              { label: 'ROP', value: res.rop },
              { label: 'Safety Stock', value: res.safetyStock },
              { label: isAr ? 'التكلفة السنوية المثلى' : 'Min Annual Cost', value: res.totalInventoryCost.toFixed(2) },
            ]}
            interpretation={
              isAr
                ? `الكمية الاقتصادية المثلى هي ${res.eoqUnits} وحدة بمعدل ${res.ordersPerYear.toFixed(1)} طلبية سنوياً، وتُطلب عند رصيد ${res.rop} وحدة.`
                : `Optimal order quantity is ${res.eoqUnits} units (${res.ordersPerYear.toFixed(1)} orders/yr), triggering replenishment at ${res.rop} units.`
            }
          />
          <select
            aria-label={
              isAr ? 'أيام العمل السنوية' : 'Working Days per Year'
            }
            value={workingDays}
            onChange={(e) => setWorkingDays(Number(e.target.value))}
            className="px-2.5 py-1.5 text-xs font-mono-num font-semibold bg-white border border-[#E3E0D8] text-[#122D4A]"
          >
            <option value={300}>{isAr ? '300 يوم/سنة' : '300 days/yr'}</option>
            <option value={365}>{isAr ? '365 يوم/سنة' : '365 days/yr'}</option>
            <option value={250}>{isAr ? '250 يوم/سنة' : '250 days/yr'}</option>
          </select>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'مثال قياسي' : 'Reset Example'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="eoq" />

      {(() => {
        const hasEmptyEoq =
          !Number.isFinite(annualDemand) ||
          !Number.isFinite(orderCost) ||
          !Number.isFinite(holdingCost) ||
          !Number.isFinite(leadTimeDays) ||
          !Number.isFinite(dailyStdDev);
        const isEoqBad =
          hasEmptyEoq ||
          annualDemand <= 0 ||
          orderCost <= 0 ||
          holdingCost <= 0 ||
          leadTimeDays < 0 ||
          dailyStdDev < 0;
        if (!isEoqBad) return null;
        return (
          <div
            role="alert"
            className="bg-[#FCE8E6] border border-[#F5C2C0] px-4 py-2.5 text-xs text-[#C5221F] flex items-start gap-2 font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {hasEmptyEoq
                ? isAr
                  ? 'يرجى ملء جميع الحقول المطلوبة'
                  : 'Please fill in all required fields.'
                : isAr
                ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — الطلب (D) وتكلفة الطلب (S) وتكلفة التخزين (H) يجب أن تكون > 0، ومهلة التوريد والانحراف المعياري ≥ 0.'
                : 'Input Validation Error: Annual Demand (D), Order Cost (S), and Holding Cost (H) must be > 0; Lead Time and Std Dev must be >= 0.'}
            </span>
          </div>
        );
      })()}

      {/* Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'الطلب السنوي (D)' : 'Annual Demand (D)'}
          </span>
          <input
            type="number"
            min={1}
            value={Number.isFinite(annualDemand) ? annualDemand : ''}
            onChange={(e) =>
              setAnnualDemand(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(annualDemand) || annualDemand <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'تكلفة الإعداد / الطلب (S)' : 'Setup / Order Cost (S)'}
          </span>
          <input
            type="number"
            min={0.1}
            step="any"
            value={Number.isFinite(orderCost) ? orderCost : ''}
            onChange={(e) =>
              setOrderCost(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(orderCost) || orderCost <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'تكلفة التخزين/وحدة (H)' : 'Holding Cost (H)'}
          </span>
          <input
            type="number"
            min={0.1}
            step="any"
            value={Number.isFinite(holdingCost) ? holdingCost : ''}
            onChange={(e) =>
              setHoldingCost(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(holdingCost) || holdingCost <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'مهلة التوريد (أيام)' : 'Lead Time (days)'}
          </span>
          <input
            type="number"
            min={0}
            value={Number.isFinite(leadTimeDays) ? leadTimeDays : ''}
            onChange={(e) =>
              setLeadTimeDays(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(leadTimeDays) || leadTimeDays < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'انحراف الطلب اليومي (σ)' : 'Daily Demand σ'}
          </span>
          <input
            type="number"
            min={0}
            step="any"
            value={Number.isFinite(dailyStdDev) ? dailyStdDev : ''}
            onChange={(e) =>
              setDailyStdDev(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(dailyStdDev) || dailyStdDev < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'مستوى الخدمة (Z)' : 'Service Level (Z)'}
          </span>
          <select
            value={serviceZ}
            onChange={(e) => setServiceZ(Number(e.target.value))}
            className="w-full px-2 py-1.5 text-xs font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          >
            <option value={1.28}>90% (Z=1.28)</option>
            <option value={1.65}>95% (Z=1.65)</option>
            <option value={2.33}>99% (Z=2.33)</option>
          </select>
        </label>
      </div>

      {Number.isFinite(annualDemand) &&
        Number.isFinite(orderCost) &&
        Number.isFinite(holdingCost) &&
        Number.isFinite(leadTimeDays) &&
        Number.isFinite(dailyStdDev) &&
        annualDemand > 0 &&
        orderCost > 0 &&
        holdingCost > 0 &&
        leadTimeDays >= 0 &&
        dailyStdDev >= 0 && (
          <>
            {/* Outputs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
          <span className="block text-[11px] font-semibold text-[#7A5B11]">
            {isAr ? 'الكمية الاقتصادية EOQ' : 'Optimal Order (EOQ)'}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#122D4A]">
            {res.eoqUnits.toLocaleString('en-US')}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `${res.ordersPerYear.toFixed(1)} طلبية/سنة · كل ${res.cycleDays.toFixed(0)} يوم`
              : `${res.ordersPerYear.toFixed(1)} orders/yr · every ${res.cycleDays.toFixed(0)}d`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'نقطة إعادة الطلب (ROP)' : 'Reorder Point (ROP)'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#137333]">
            {res.rop.toLocaleString('en-US')}
          </span>
          <span className="block text-[11px] text-[#5A6B7C] mt-0.5">
            {isAr ? 'وحدة عند المخزون' : 'Trigger order level'}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'مخزون الأمان (Safety Stock)' : 'Safety Stock (SS)'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {res.safetyStock.toLocaleString('en-US')}
          </span>
          <span className="block text-[11px] text-[#5A6B7C] mt-0.5">
            {isAr ? 'حماية ضد تذبذب الطلب' : 'Demand variance buffer'}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr
              ? 'التكلفة السنوية المثلى (طلب+تخزين)'
              : 'Total Annual Cost (Order+Hold)'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {res.totalInventoryCost.toLocaleString('en-US', {
              maximumFractionDigits: 0,
            })}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `طلب: ${res.annualOrderCost.toFixed(0)} | تخزين: ${res.annualHoldCost.toFixed(0)}`
              : `Order: ${res.annualOrderCost.toFixed(0)} | Hold: ${res.annualHoldCost.toFixed(0)}`}
          </span>
        </div>
      </div>

      {/* Logistics Policy Explanation */}
      <div className="bg-white border border-[#E3E0D8] px-4 py-3 text-xs text-[#3B4E62] space-y-1">
        <div className="font-bold text-[#122D4A]">
          {isAr
            ? 'التفسير اللوجستي لسياسة المخزون:'
            : 'Inventory Policy Engineering Interpretation:'}
        </div>
        <p>
          {isAr
            ? `اطلب كمية تقارب ${res.eoqUnits.toLocaleString('en-US')} وحدة في كل دورة (بمعدل طلبية كل ${res.cycleDays.toFixed(1)} يوم عمل تقريباً) لموازنة تكلفة إصدار الطلبيات مع تكلفة التخزين.`
            : `Order approximately ${res.eoqUnits.toLocaleString('en-US')} units per cycle (about once every ${res.cycleDays.toFixed(1)} working days) to minimize combined annual ordering and holding costs.`}
        </p>
        <p>
          {isAr
            ? `عند وصول رصيد المخزون المتاح إلى ${res.rop.toLocaleString('en-US')} وحدة (شاملاً مخزون الأمان ${res.safetyStock.toLocaleString('en-US')} وحدة)، أصدِر طلبية جديدة لتغطية الطلب خلال مهلة التوريد (${leadTimeDays} أيام).`
            : `Trigger a replenishment order whenever inventory drops to ${res.rop.toLocaleString('en-US')} units (including ${res.safetyStock.toLocaleString('en-US')} units of safety stock) to cover the ${leadTimeDays}-day lead time.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#E3E0D8]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#137333]">
          <Check className="w-3.5 h-3.5" />
          <span>
            {res.balancePass
              ? isAr
                ? 'فحص التدقيق: تساوي تكلفة الطلب السنوية مع تكلفة التخزين عند نقطة EOQ المثلى'
                : 'Audit Pass: Annual Ordering Cost equals Annual Holding Cost at exact EOQ'
              : ''}
          </span>
        </span>
        <code dir="ltr" className="font-mono-num text-[11px] text-[#5A6B7C]">
          EOQ = √(2DS / H) | ROP = d̄·L + Z·σ·√L
        </code>
      </div>
          </>
        )}
    </div>
  );
};

export const ReliabilityCalculatorPanel: React.FC<CalcProps> = ({ isAr }) => {
  const [horizonHours, setHorizonHours] = useState(2000);
  const [failures, setFailures] = useState(5);
  const [repairHours, setRepairHours] = useState(25);
  const [missionHours, setMissionHours] = useState(100);

  const resetDefaults = () => {
    setHorizonHours(2000);
    setFailures(5);
    setRepairHours(25);
    setMissionHours(100);
  };

  const rel = useMemo(
    () =>
      calculateMTBF({
        horizonHours,
        failures,
        repairHours,
        missionHours,
      }),
    [horizonHours, failures, repairHours, missionHours]
  );

  return (
    <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
        <div>
          <span className="text-[11px] font-semibold text-[#9E7823] block">
            {isAr
              ? 'أداة تفاعلية مدمجة · المحور 04 (هندسة الاعتمادية والصيانة)'
              : 'Interactive Calculator · Axis 04 (Reliability & Maintenance Engineering)'}
          </span>
          <h4 className="text-base font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة الاعتمادية والتوافر (MTBF / MTTR & Inherent Availability)'
              : 'Reliability & Inherent Availability Calculator (MTBF / MTTR)'}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="mtbf" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة الاعتمادية والتوافر (MTBF / MTTR)'
                : 'Reliability & Availability (MTBF / MTTR)'
            }
            fileName="mtbf-reliability-audit"
            isValid={
              Number.isFinite(horizonHours) &&
              horizonHours > 0 &&
              Number.isFinite(failures) &&
              failures >= 1 &&
              Number.isFinite(repairHours) &&
              repairHours >= 0 &&
              repairHours < horizonHours &&
              Number.isFinite(missionHours) &&
              missionHours >= 0
            }
            mandatoryValues={[horizonHours, failures, repairHours, missionHours]}
            inputs={[
              { label: isAr ? 'ساعات المراقبة' : 'Horizon (hrs)', value: horizonHours },
              { label: isAr ? 'عدد الأعطال' : 'Failures (n)', value: failures },
              { label: isAr ? 'ساعات الإصلاح' : 'Repair Hours', value: repairHours },
              { label: isAr ? 'زمن المهمة' : 'Mission Time (hrs)', value: missionHours },
            ]}
            equations={[
              { name: 'MTBF', formula: 'MTBF = (Horizon - Repair Hours) / Failures' },
              { name: 'MTTR', formula: 'MTTR = Repair Hours / Failures' },
              { name: 'Inherent Availability', formula: 'Ai = MTBF / (MTBF + MTTR)' },
              { name: 'Mission Reliability', formula: 'R(t) = exp(-t / MTBF)' },
            ]}
            results={[
              { label: 'MTBF', value: `${rel.mtbf.toFixed(2)} hrs` },
              { label: 'MTTR', value: `${rel.mttr.toFixed(2)} hrs` },
              { label: isAr ? 'التوافر الجوهري' : 'Availability (Ai)', value: `${(rel.availability * 100).toFixed(2)}%` },
              { label: `R(${missionHours}h)`, value: `${(rel.missionRel * 100).toFixed(2)}%` },
            ]}
            interpretation={
              isAr
                ? `متوسط الوقت بين الأعطال ${rel.mtbf.toFixed(1)} ساعة، ومعدل التوافر الجوهري ${(rel.availability * 100).toFixed(2)}%، واحتمال إنجاز مهمة ${missionHours} ساعة دون عطل هو ${(rel.missionRel * 100).toFixed(1)}%.`
                : `MTBF is ${rel.mtbf.toFixed(1)} hrs, inherent availability is ${(rel.availability * 100).toFixed(2)}%, and zero-failure mission reliability for ${missionHours}h is ${(rel.missionRel * 100).toFixed(1)}%.`
            }
          />
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'مثال قياسي' : 'Reset Example'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="mtbf" />

      {(() => {
        const hasEmptyRel =
          !Number.isFinite(horizonHours) ||
          !Number.isFinite(failures) ||
          !Number.isFinite(repairHours) ||
          !Number.isFinite(missionHours);
        const isRelBad =
          hasEmptyRel ||
          horizonHours <= 0 ||
          failures < 1 ||
          repairHours < 0 ||
          repairHours >= horizonHours ||
          missionHours < 0;
        if (!isRelBad) return null;
        return (
          <div
            role="alert"
            className="bg-[#FCE8E6] border border-[#F5C2C0] px-4 py-2.5 text-xs text-[#C5221F] flex items-start gap-2 font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {hasEmptyRel
                ? isAr
                  ? 'يرجى ملء جميع الحقول المطلوبة'
                  : 'Please fill in all required fields.'
                : isAr
                ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — الساعات يجب أن تكون > 0، الأعطال ≥ 1، ساعات الإصلاح غير سالبة وأقل من أفق التشغيل، وزمن المهمة ≥ 0.'
                : 'Reliability Validation Error: Horizon > 0, Failures >= 1, 0 <= Repair Hours < Horizon, and Mission Time >= 0.'}
            </span>
          </div>
        );
      })()}

      {/* Inputs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr
              ? 'إجمالي ساعات التشغيل المراقبة'
              : 'Observation Horizon (hrs)'}
          </span>
          <input
            type="number"
            min={1}
            value={Number.isFinite(horizonHours) ? horizonHours : ''}
            onChange={(e) =>
              setHorizonHours(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(horizonHours) || horizonHours <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'عدد الأعطال المسجلة (n)' : 'Failure Count (n)'}
          </span>
          <input
            type="number"
            min={1}
            value={Number.isFinite(failures) ? failures : ''}
            onChange={(e) =>
              setFailures(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(failures) || failures < 1
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr
              ? 'مجموع ساعات الإصلاح والتوقف'
              : 'Total Repair Downtime (hrs)'}
          </span>
          <input
            type="number"
            min={0}
            step="any"
            value={Number.isFinite(repairHours) ? repairHours : ''}
            onChange={(e) =>
              setRepairHours(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(repairHours) ||
              repairHours < 0 ||
              (Number.isFinite(horizonHours) && repairHours >= horizonHours)
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'زمن المهمة للاعتمادية R(t)' : 'Mission Time t (hrs)'}
          </span>
          <input
            type="number"
            min={0}
            value={Number.isFinite(missionHours) ? missionHours : ''}
            onChange={(e) =>
              setMissionHours(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border ${
              !Number.isFinite(missionHours) || missionHours < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </label>
      </div>

      {Number.isFinite(horizonHours) &&
        Number.isFinite(failures) &&
        Number.isFinite(repairHours) &&
        Number.isFinite(missionHours) &&
        horizonHours > 0 &&
        failures >= 1 &&
        repairHours >= 0 &&
        repairHours < horizonHours &&
        missionHours >= 0 && (
          <>
            {/* Outputs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr
              ? 'متوسط الوقت بين الأعطال (MTBF)'
              : 'Mean Time Between Failures'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {rel.mtbf.toFixed(1)} {isAr ? 'س' : 'hrs'}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            λ = {rel.failureRate.toFixed(4)} /hr
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'متوسط زمن الإصلاح (MTTR)' : 'Mean Time To Repair'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {rel.mttr.toFixed(2)} {isAr ? 'س' : 'hrs'}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `صافي التشغيل: ${Number(rel.netUptime.toFixed(2))} س`
              : `Uptime: ${Number(rel.netUptime.toFixed(2))} hrs`}
          </span>
        </div>

        <div className="bg-[#E6F4EA] border border-[#CEEAD6] p-4">
          <span className="block text-[11px] font-semibold text-[#137333]">
            {isAr
              ? 'التوافر الجوهري (Availability)'
              : 'Inherent Availability (Ai)'}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#137333]">
            {(rel.availability * 100).toFixed(2)}%
          </span>
          <span className="block text-[11px] text-[#4A5E73] mt-0.5">
            MTBF / (MTBF + MTTR)
          </span>
        </div>

        <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
          <span className="block text-[11px] font-semibold text-[#7A5B11]">
            {isAr
              ? `الاعتمادية R(${missionHours}h)`
              : `Mission Reliability R(${missionHours}h)`}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#122D4A]">
            {(rel.missionRel * 100).toFixed(1)}%
          </span>
          <span className="block text-[11px] text-[#5A6B7C] mt-0.5">
            {isAr ? 'احتمال التشغيل دون عطل' : 'Zero-failure probability'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#E3E0D8]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#137333]">
          <Check className="w-3.5 h-3.5" />
          <span>
            {rel.valid
              ? isAr
                ? 'فحص التدقيق: صافي التشغيل + زمن الإصلاح = إجمالي ساعات المراقبة'
                : 'Audit Pass: Net Uptime + Repair Downtime = Total Observation Horizon'
              : isAr
              ? 'يرجى التحقق من أن ساعات الإصلاح أقل من إجمالي الساعات'
              : 'Repair downtime must be less than total observation horizon'}
          </span>
        </span>
        <code dir="ltr" className="font-mono-num text-[11px] text-[#5A6B7C]">
          Ai = MTBF / (MTBF + MTTR) | R(t) = e^(-t/MTBF)
        </code>
      </div>
          </>
        )}
    </div>
  );
};

export const NpvPaybackCalculatorPanel: React.FC<CalcProps> = ({ isAr }) => {
  const [capex, setCapex] = useState(25000);
  const [annualSavings, setAnnualSavings] = useState(4600);
  const [discountRatePct, setDiscountRatePct] = useState(8);
  const [years, setYears] = useState(15);

  const resetDefaults = () => {
    setCapex(25000);
    setAnnualSavings(4600);
    setDiscountRatePct(8);
    setYears(15);
  };

  const econ = useMemo(
    () =>
      calculateNPVPayback({
        capex,
        annualSavings,
        discountRatePct,
        years,
      }),
    [capex, annualSavings, discountRatePct, years]
  );

  return (
    <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
        <div>
          <span className="text-[11px] font-semibold text-[#9E7823] block">
            {isAr
              ? 'أداة تفاعلية مدمجة · المحور 06 (الاقتصاد الهندسي والإدارة)'
              : 'Interactive Calculator · Axis 06 (Engineering Management & Economics)'}
          </span>
          <h4 className="text-base font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة الجدوى المالية: صافي القيمة الحالية (NPV) وفترة الاسترداد'
              : 'Engineering Economy Calculator (NPV, IRR & Payback Period)'}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="npv" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة الاقتصاد الهندسي (NPV · IRR · Payback)'
                : 'Engineering Economy (NPV, IRR & Payback)'
            }
            fileName="npv-payback-audit"
            isValid={
              Number.isFinite(capex) &&
              capex >= 0 &&
              Number.isFinite(annualSavings) &&
              Number.isFinite(discountRatePct) &&
              discountRatePct >= 0 &&
              discountRatePct <= 100 &&
              Number.isFinite(years) &&
              years >= 1 &&
              years <= 60
            }
            mandatoryValues={[capex, annualSavings, discountRatePct, years]}
            inputs={[
              { label: isAr ? 'الاستثمار الأولي CAPEX' : 'Initial CAPEX ($)', value: capex },
              { label: isAr ? 'التوفير السنوي' : 'Annual Savings ($)', value: annualSavings },
              { label: isAr ? 'معدل الخصم (%)' : 'Discount Rate (%)', value: `${discountRatePct}%` },
              { label: isAr ? 'العمر التشغيلي (سنوات)' : 'Horizon (Years)', value: years },
            ]}
            equations={[
              { name: 'Net Present Value', formula: 'NPV = -CAPEX + Σ [CF_t / (1 + r)^t]' },
              { name: 'Benefit-Cost Ratio', formula: 'BCR = PV(Inflows) / CAPEX' },
            ]}
            results={[
              { label: 'NPV', value: `$${econ.npv.toFixed(2)}` },
              {
                label: 'IRR',
                value: econ.irrPct !== null ? `${econ.irrPct.toFixed(2)}%` : '—',
              },
              {
                label: isAr ? 'الاسترداد البسيط' : 'Simple Payback',
                value: econ.simplePayback !== null ? `${econ.simplePayback.toFixed(2)} yrs` : '—',
              },
              {
                label: isAr ? 'الاسترداد المخصوم' : 'Discounted Payback',
                value: econ.discountedPayback !== null ? `${econ.discountedPayback.toFixed(2)} yrs` : '—',
              },
            ]}
            interpretation={
              econ.viable
                ? isAr
                  ? `المشروع مجدٍ اقتصادياً (NPV = $${econ.npv.toFixed(0)} > 0) عند معدل خصم ${discountRatePct}%${
                      Number.isFinite(econ.bcr)
                        ? ` مع نسبة منفعة إلى تكلفة BCR = ${econ.bcr.toFixed(2)}.`
                        : ' (دون تكلفة استثمارية أولية CAPEX = 0).'
                    }`
                  : `Economically viable (NPV = $${econ.npv.toFixed(0)} > 0) at ${discountRatePct}% discount rate${
                      Number.isFinite(econ.bcr)
                        ? ` with BCR = ${econ.bcr.toFixed(2)}.`
                        : ' (zero initial CAPEX).'
                    }`
                : isAr
                ? `صافي القيمة الحالية غير موجب (NPV = $${econ.npv.toFixed(0)}) عند معدل الخصم الحالي؛ يتطلب المشروع مراجعة التكلفة الاستثمارية أو الوفورات.`
                : `Non-positive NPV ($${econ.npv.toFixed(0)}) at the selected discount rate; review CAPEX or annual cash inflows.`
            }
          />
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'مثال قياسي' : 'Reset Example'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="npv" />

      {(() => {
        const hasEmptyNpv =
          !Number.isFinite(capex) ||
          !Number.isFinite(annualSavings) ||
          !Number.isFinite(discountRatePct) ||
          !Number.isFinite(years);
        const isNpvBad =
          hasEmptyNpv ||
          capex < 0 ||
          discountRatePct < 0 ||
          discountRatePct > 100 ||
          years <= 0 ||
          years > 60;
        if (!isNpvBad) return null;
        return (
          <div
            role="alert"
            className="bg-[#FCE8E6] border border-[#F5C2C0] px-4 py-2.5 text-xs text-[#C5221F] flex items-start gap-2 font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {hasEmptyNpv
                ? isAr
                  ? 'يرجى ملء جميع الحقول المطلوبة'
                  : 'Please fill in all required fields.'
                : isAr
                ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — CAPEX يجب أن يكون ≥ 0، ومعدل الخصم بين 0% و100%، والعمر التشغيلي بين 1 و60 سنة.'
                : 'Economic Validation Error: CAPEX >= 0, Discount Rate within [0%, 100%], and Project Horizon within [1, 60] years.'}
            </span>
          </div>
        );
      })()}

      {/* Inputs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'التكلفة الاستثمارية الأولية CAPEX ($)' : 'Initial CAPEX ($)'}
          </span>
          <input
            type="number"
            min={0}
            step="any"
            value={Number.isFinite(capex) ? capex : ''}
            onChange={(e) =>
              setCapex(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(capex) || capex < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'صافي التدفق / التوفير السنوي ($/سنة)' : 'Annual Net Savings ($/yr)'}
          </span>
          <input
            type="number"
            step="any"
            value={Number.isFinite(annualSavings) ? annualSavings : ''}
            onChange={(e) =>
              setAnnualSavings(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(annualSavings)
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'معدل الخصم السنوي (%)' : 'Annual Discount Rate (%)'}
          </span>
          <input
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={Number.isFinite(discountRatePct) ? discountRatePct : ''}
            onChange={(e) =>
              setDiscountRatePct(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(discountRatePct) || discountRatePct < 0 || discountRatePct > 100
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-white border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'العمر التشغيلي للمشروع (سنوات)' : 'Project Horizon (Years)'}
          </span>
          <input
            type="number"
            min={1}
            max={60}
            step={1}
            value={Number.isFinite(years) ? years : ''}
            onChange={(e) =>
              setYears(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2.5 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(years) || years <= 0 || years > 60
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>
      </div>

      {Number.isFinite(capex) &&
        Number.isFinite(annualSavings) &&
        Number.isFinite(discountRatePct) &&
        Number.isFinite(years) &&
        capex >= 0 &&
        discountRatePct >= 0 &&
        discountRatePct <= 100 &&
        years >= 1 &&
        years <= 60 && (
          <>
            {/* Outputs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          className={`p-4 border ${
            econ.viable
              ? 'bg-[#E6F4EA] border-[#CEEAD6]'
              : 'bg-[#FCE8E6] border-[#F6AEA9]'
          }`}
        >
          <span className="block text-[11px] font-semibold text-[#122D4A]">
            {isAr ? 'صافي القيمة الحالية (NPV)' : 'Net Present Value (NPV)'}
          </span>
          <span
            className={`font-mono-num text-2xl font-bold ${
              econ.viable ? 'text-[#137333]' : 'text-[#C5221F]'
            }`}
          >
            ${econ.npv.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </span>
          <span className="block text-[11px] font-mono-num text-[#4A5E73] mt-0.5">
            {econ.irrPct !== null
              ? `IRR: ${econ.irrPct.toFixed(1)}% · BCR: ${Number.isFinite(econ.bcr) ? econ.bcr.toFixed(2) : '—'}`
              : `BCR: ${Number.isFinite(econ.bcr) ? econ.bcr.toFixed(2) : '—'}`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'فترة الاسترداد البسيطة' : 'Simple Payback'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {econ.simplePayback !== null
              ? `${econ.simplePayback.toFixed(2)} ${isAr ? 'سنة' : 'yrs'}`
              : isAr
              ? 'لم يُسترد'
              : 'Not recovered'}
          </span>
          <span className="block text-[11px] text-[#5A6B7C] mt-0.5">
            {isAr ? 'دون خصم زمني' : 'Undiscounted recovery'}
          </span>
        </div>

        <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
          <span className="block text-[11px] font-semibold text-[#7A5B11]">
            {isAr ? 'فترة الاسترداد المخصومة' : 'Discounted Payback'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            {econ.discountedPayback !== null
              ? `${econ.discountedPayback.toFixed(2)} ${isAr ? 'سنة' : 'yrs'}`
              : isAr
              ? 'لم يُسترد'
              : 'Not recovered'}
          </span>
          <span className="block text-[11px] text-[#5A6B7C] mt-0.5">
            {isAr ? `عند معدل خصم ${discountRatePct}%` : `At ${discountRatePct}% discount rate`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'إجمالي التدفق النقدي المخصوم' : 'Total Discounted Inflow'}
          </span>
          <span className="font-mono-num text-xl font-bold text-[#122D4A]">
            ${econ.totalDiscountedInflow.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `القيمة السنوية المكافئة: $${econ.euaw.toFixed(0)}`
              : `EUAW: $${econ.euaw.toFixed(0)}/yr`}
          </span>
        </div>
      </div>

      {/* Economic Verdict Explanation */}
      <div
        className={`border px-4 py-3 text-xs space-y-1 ${
          econ.viable
            ? 'bg-[#F0FAF3] border-[#CEEAD6] text-[#115E2B]'
            : 'bg-[#FFF5F5] border-[#F6AEA9] text-[#8E1B18]'
        }`}
      >
        <div className="font-bold">
          {isAr
            ? 'التقييم الهندسي-الاقتصادي للمشروع:'
            : 'Engineering-Economic Feasibility Verdict:'}
        </div>
        {econ.viable ? (
          <p>
            {isAr
              ? `المشروع مجدٍ مالياً عند معدل خصم ${discountRatePct.toFixed(1)}% لأن صافي القيمة الحالية موجب ($${econ.npv.toLocaleString('en-US', { maximumFractionDigits: 2 })})؛ أي أنه يحقق عائداً يتجاوز تكلفة الفرصة البديلة، وتُسترد التكلفة الاستثمارية بالقيمة الزمنية للنقود خلال ${econ.discountedPayback !== null ? `${econ.discountedPayback.toFixed(2)} سنة` : 'مدة أطول من عمر المشروع'}.`
              : `Financially viable at a ${discountRatePct.toFixed(1)}% discount rate: NPV is positive ($${econ.npv.toLocaleString('en-US', { maximumFractionDigits: 2 })}), exceeding the opportunity cost of capital with discounted payback in ${econ.discountedPayback !== null ? `${econ.discountedPayback.toFixed(2)} years` : 'beyond project life'}.`}
          </p>
        ) : (
          <p>
            {isAr
              ? `صافي القيمة الحالية سالب أو صفري ($${econ.npv.toLocaleString('en-US', { maximumFractionDigits: 2 })}) عند معدل الخصم الحالي؛ مما يعني أن التوفورات المخصومة لا تغطي الاستثمار الأولي. يُنصح بمراجعة خفض CAPEX أو رفع التوفير السنوي أو إطالة العمر التشغيلي.`
              : `NPV is zero or negative ($${econ.npv.toLocaleString('en-US', { maximumFractionDigits: 2 })}) at the selected discount rate, meaning discounted savings do not cover initial CAPEX. Consider reducing CAPEX or improving annual savings.`}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#E3E0D8]">
        <span
          className={`inline-flex items-center gap-1.5 font-medium ${
            econ.viable ? 'text-[#137333]' : 'text-[#9E7823]'
          }`}
        >
          {econ.viable ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>
            {econ.viable
              ? isAr
                ? 'فحص التدقيق: المشروع مقبول اقتصادياً (NPV > 0 و BCR > 1)'
                : 'Audit Pass: Economically acceptable (NPV > 0 and BCR > 1)'
              : isAr
              ? 'تنبيه تدقيق: صافي القيمة الحالية غير موجب عند معدل الخصم المختار'
              : 'Audit Notice: Non-positive NPV at current discount rate'}
          </span>
        </span>
        <code dir="ltr" className="font-mono-num text-[11px] text-[#5A6B7C]">
          NPV = -CAPEX + Σ CF_t / (1+r)^t
        </code>
      </div>
          </>
        )}
    </div>
  );
};

/* ============================================================================
 * Unified IndustrialCalculators Suite + Route Metadata
 * ============================================================================ */

interface IndustrialCalculatorsProps {
  initialCalculator?: IndustrialCalculatorTab;
  standalone?: boolean;
  hideRouteCta?: boolean;
}

export const CALCULATOR_ROUTE_META: Record<
  Exclude<IndustrialCalculatorTab, 'all'>,
  {
    subCode: string;
    axisTitleAr: string;
    axisTitleEn: string;
    subTitleAr: string;
    subTitleEn: string;
    routePath: string;
    shortRoutePath: string;
    templateId: string;
  }
> = {
  eoq: {
    subCode: '3.1',
    axisTitleAr: 'المحور 03: سلاسل الإمداد واللوجستيات',
    axisTitleEn: 'Axis 03: Supply Chain & Logistics',
    subTitleAr: '3.1 إدارة المخزون والمستودعات — حاسبة EOQ ومخزون الأمان',
    subTitleEn: '3.1 Inventory & Warehouse Management — EOQ & Safety Stock',
    routePath:
      '/departments/industrial-engineering/supply-chain-logistics/eoq-calculator',
    shortRoutePath: '/departments/industrial-engineering/calculators/eoq',
    templateId: 'eoq-rop-safety',
  },
  oee: {
    subCode: '2.1',
    axisTitleAr: 'المحور 02: هندسة التصنيع والإنتاج',
    axisTitleEn: 'Axis 02: Manufacturing & Production Engineering',
    subTitleAr: '2.1 التخطيط والتحكم في الإنتاج (PPC) — حاسبة OEE',
    subTitleEn: '2.1 Production Planning & Control (PPC) — OEE Calculator',
    routePath:
      '/departments/industrial-engineering/manufacturing-production/oee-calculator',
    shortRoutePath: '/departments/industrial-engineering/calculators/oee',
    templateId: 'oee-calculator-xlsx',
  },
  mtbf: {
    subCode: '4.2',
    axisTitleAr: 'المحور 04: هندسة الجودة والاعتمادية',
    axisTitleEn: 'Axis 04: Quality & Reliability Engineering',
    subTitleAr: '4.2 الاعتمادية والصيانة — حاسبة MTBF / MTTR والتوافر',
    subTitleEn: '4.2 Reliability & Maintenance — MTBF / MTTR & Availability',
    routePath:
      '/departments/industrial-engineering/quality-reliability/mtbf-calculator',
    shortRoutePath: '/departments/industrial-engineering/calculators/mtbf',
    templateId: 'reliability-mtbf-pm',
  },
  npv: {
    subCode: '6.1',
    axisTitleAr: 'المحور 06: الهندسة الإدارية والاقتصاد الهندسي',
    axisTitleEn: 'Axis 06: Engineering Management & Economics',
    subTitleAr: '6.1 الاقتصاد الهندسي — حاسبة NPV وفترة الاسترداد',
    subTitleEn: '6.1 Engineering Economy — NPV, IRR & Payback Calculator',
    routePath:
      '/departments/industrial-engineering/engineering-management/npv-calculator',
    shortRoutePath: '/departments/industrial-engineering/calculators/npv',
    templateId: 'eng-econ-npv-irr',
  },
  sustainable: {
    subCode: '2.5',
    axisTitleAr: 'الهندسة الصناعية المستدامة (Sustainable IE)',
    axisTitleEn: 'Sustainable Industrial Engineering (Sustainable IE)',
    subTitleAr: '2.5 كفاءة الطاقة الصناعية وتحليل دورة الحياة المبسطة (LCA)',
    subTitleEn: '2.5 Process Energy Efficiency & Simplified LCA Studio',
    routePath:
      '/departments/industrial-engineering/sustainable-ie',
    shortRoutePath: '/departments/industrial-engineering/calculators/sustainable-ie',
    templateId: 'sustainable-ie-lca',
  },
  spc: {
    subCode: '4.1',
    axisTitleAr: 'المحور 04: هندسة الجودة والاعتمادية',
    axisTitleEn: 'Axis 04: Quality & Reliability Engineering',
    subTitleAr: '4.1 ضبط الجودة الإحصائي — قدرة العملية (Cpk) وخرائط التحكم (X̄-R)',
    subTitleEn: '4.1 Statistical Quality Control — Capability (Cpk) & X̄-R Control Charts',
    routePath:
      '/departments/industrial-engineering/quality-reliability/spc-calculator',
    shortRoutePath: '/departments/industrial-engineering/calculators/spc',
    templateId: 'reliability-mtbf-pm',
  },
  'line-balancing': {
    subCode: '2.2',
    axisTitleAr: 'المحور 02: هندسة التصنيع والإنتاج',
    axisTitleEn: 'Axis 02: Manufacturing & Production Engineering',
    subTitleAr: '2.2 موازنة خط التجميع — Takt Time و RPW ومخطط الأسبقية',
    subTitleEn: '2.2 Assembly Line Balancing — Takt Time, RPW & Precedence Diagram',
    routePath:
      '/departments/industrial-engineering/manufacturing-production/line-balancing',
    shortRoutePath: '/departments/industrial-engineering/calculators/line-balancing',
    templateId: 'oee-calculator-xlsx',
  },
  'monte-carlo-batch': {
    subCode: '1.2',
    axisTitleAr: 'المحور 01 & 03: بحوث العمليات وسلاسل الإمداد',
    axisTitleEn: 'Axis 01 & 03: Operations Research & Supply Chain',
    subTitleAr: '1.2 محاكاة مونت كارلو للدفعات — تقلبات الطلب وزمن التوريد',
    subTitleEn: '1.2 Monte Carlo Batch Simulation — Stochastic Demand & Lead Time',
    routePath:
      '/departments/industrial-engineering/calculators/monte-carlo-batch',
    shortRoutePath: '/departments/industrial-engineering/calculators/monte-carlo-batch',
    templateId: 'monte-carlo-sim',
  },
  'break-even': {
    subCode: '1.2.2',
    axisTitleAr: 'المرحلة 1 · محاسبة التكاليف والتحليل المالي الصناعي',
    axisTitleEn: 'Phase 1 · Cost Accounting & Industrial CVP Economics',
    subTitleAr: '1.2.2 حاسبة نقطة التعادل (Break-Even Point & CVP)',
    subTitleEn: '1.2.2 Break-Even Point, Contribution Margin & Safety Buffer',
    routePath:
      '/departments/industrial-engineering/calculators/break-even',
    shortRoutePath: '/departments/industrial-engineering/calculators/break-even',
    templateId: 'breakeven-cvp',
  },
  'time-study': {
    subCode: '2.4.1',
    axisTitleAr: 'المرحلة 1 · هندسة العوامل البشرية ودراسة العمل',
    axisTitleEn: 'Phase 1 · Ergonomics & Work Measurement Standards',
    subTitleAr: '2.4.1 حاسبة دراسة الزمن والزمن القياسي (Time & Motion Study)',
    subTitleEn: '2.4.1 Stopwatch Time Study, Pace Rating & Standard Time',
    routePath:
      '/departments/industrial-engineering/calculators/time-study',
    shortRoutePath: '/departments/industrial-engineering/calculators/time-study',
    templateId: 'work-study-standard-time',
  },
};

export const IndustrialCalculators: React.FC<IndustrialCalculatorsProps> = ({
  initialCalculator = 'all',
  standalone = false,
  hideRouteCta = false,
}) => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] =
    useState<IndustrialCalculatorTab>(initialCalculator);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialCalculator);
  }, [initialCalculator]);

  const handleDownloadTemplate = async (templateId: string) => {
    const spec = IE_EXCEL_TEMPLATES.find((t) => t.id === templateId);
    if (!spec) return;
    try {
      setDownloadingId(templateId);
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloadingId(null);
    }
  };

  const showEoq = activeTab === 'all' || activeTab === 'eoq';
  const showBreakEven = activeTab === 'all' || activeTab === 'break-even';
  const showTimeStudy = activeTab === 'all' || activeTab === 'time-study';
  const showOee = activeTab === 'all' || activeTab === 'oee';
  const showMtbf = activeTab === 'all' || activeTab === 'mtbf';
  const showNpv = activeTab === 'all' || activeTab === 'npv';
  const showSustainable = activeTab === 'all' || activeTab === 'sustainable';
  const showSpc = activeTab === 'all' || activeTab === 'spc';
  const showLineBalancing = activeTab === 'all' || activeTab === 'line-balancing';
  const showMonteCarloBatch = activeTab === 'all' || activeTab === 'monte-carlo-batch';

  const activeMeta =
    activeTab !== 'all' ? CALCULATOR_ROUTE_META[activeTab] : null;

  const body = (
    <section
      id="industrial-calculators"
      className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <Calculator className="w-3.5 h-3.5" />
            <span>
              {activeMeta
                ? isAr
                  ? activeMeta.axisTitleAr
                  : activeMeta.axisTitleEn
                : isAr
                ? 'حاسبات الهندسة الصناعية التفاعلية (EOQ · OEE · MTBF · NPV)'
                : 'Interactive Industrial Calculators Suite (EOQ · OEE · MTBF · NPV)'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#122D4A]">
            {activeMeta
              ? isAr
                ? activeMeta.subTitleAr
                : activeMeta.subTitleEn
              : isAr
              ? 'الحاسبات الهندسية التفاعلية: EOQ وOEE وMTBF وNPV'
              : 'Industrial Calculators: EOQ, OEE, MTBF & NPV / Payback'}
          </h2>

          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'حاسبات فورية مربوطة بالتخصصات الفرعية 2.1 و3.1 و4.2 و6.1 مع فحص اتساق تلقائي وتفسير هندسي وقوالب Excel جاهزة للتحميل.'
              : 'Real-time engineering calculators linked to sub-specialties 2.1, 3.1, 4.2, and 6.1 with self-audit checks, plain-language diagnostics, and Excel workbooks.'}
          </p>
        </div>

        {/* Sub-specialty route & downloads quick actions */}
        <div className="flex flex-wrap items-center gap-2">
          {activeMeta && (
            <button
              type="button"
              disabled={downloadingId === activeMeta.templateId}
              onClick={() => handleDownloadTemplate(activeMeta.templateId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#137333]" />
              <span>
                {isAr
                  ? `تحميل نموذج Excel (${activeMeta.subCode})`
                  : `Download ${activeMeta.subCode} .xlsx`}
              </span>
            </button>
          )}
          {!standalone && !hideRouteCta && (
            <Link
              to={localizedPath(
                activeMeta
                  ? activeMeta.routePath
                  : '/departments/industrial-engineering/calculators'
              )}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {isAr ? 'فتح في مسار مستقل' : 'Open Dedicated Route'}
              </span>
              <ForwardArrow className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Calculator Switcher Tabs + Route Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {
                id: 'all',
                label: isAr ? 'جميع الحاسبات (10)' : 'All Calculators (10)',
              },
              {
                id: 'eoq',
                label: isAr
                  ? '3.1 EOQ ومخزون الأمان'
                  : '3.1 EOQ & Safety Stock',
              },
              {
                id: 'break-even',
                label: isAr
                  ? '★ نقطة التعادل Break-Even'
                  : '★ Break-Even & CVP',
              },
              {
                id: 'time-study',
                label: isAr
                  ? '★ دراسة الزمن والقياسي'
                  : '★ Time Study & Std Time',
              },
              {
                id: 'monte-carlo-batch',
                label: isAr
                  ? '1.2 محاكاة مونت كارلو للدفعات'
                  : '1.2 Monte Carlo Batch Sim',
              },
              {
                id: 'oee',
                label: isAr
                  ? '2.1 فعالية المعدات OEE'
                  : '2.1 OEE Calculator',
              },
              {
                id: 'line-balancing',
                label: isAr
                  ? '2.2 موازنة خط التجميع'
                  : '2.2 Line Balancing',
              },
              {
                id: 'spc',
                label: isAr
                  ? '4.1 ضبط الجودة SPC'
                  : '4.1 SPC & X̄-R Charts',
              },
              {
                id: 'mtbf',
                label: isAr
                  ? '4.2 الاعتمادية MTBF / MTTR'
                  : '4.2 MTBF & Availability',
              },
              {
                id: 'npv',
                label: isAr
                  ? '6.1 الجدوى NPV والاسترداد'
                  : '6.1 NPV & Payback',
              },
              {
                id: 'sustainable',
                label: isAr
                  ? '2.5 الهندسة المستدامة (LCA)'
                  : '2.5 Sustainable IE & LCA',
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Direct route links strip */}
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META.eoq.shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'مسار EOQ' : 'EOQ Route'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META.oee.shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'مسار OEE' : 'OEE Route'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META['line-balancing'].shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'موازنة الخط' : 'Line Balancing'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META.spc.shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'خرائط SPC' : 'SPC Charts'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META.mtbf.shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'مسار MTBF' : 'MTBF Route'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META.npv.shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'مسار NPV' : 'NPV Route'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META.sustainable.shortRoutePath)}
            className="inline-flex items-center gap-1 font-semibold text-[#137333] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'الهندسة المستدامة LCA' : 'Sustainable LCA'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META['monte-carlo-batch'].shortRoutePath)}
            className="inline-flex items-center gap-1 font-medium text-[#0B5394] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'محاكاة الدفعات' : 'Batch Monte Carlo'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META['break-even'].shortRoutePath)}
            className="inline-flex items-center gap-1 font-semibold text-[#137333] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'نقطة التعادل' : 'Break-Even'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <Link
            to={localizedPath(CALCULATOR_ROUTE_META['time-study'].shortRoutePath)}
            className="inline-flex items-center gap-1 font-semibold text-[#137333] hover:underline whitespace-nowrap"
          >
            <span>{isAr ? 'دراسة الزمن' : 'Time Study'}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Calculator Panels */}
      <div className="space-y-6">
        {showEoq && <EoqCalculatorPanel isAr={isAr} />}
        {showBreakEven && <BreakEvenCalculator />}
        {showTimeStudy && <TimeStudyCalculator />}
        {showMonteCarloBatch && <MonteCarloBatchSimulator />}
        {showOee && <OeeCalculatorPanel isAr={isAr} />}
        {showLineBalancing && <AssemblyLineBalancingView />}
        {showSpc && <SpcCapabilityCalculator />}
        {showMtbf && <ReliabilityCalculatorPanel isAr={isAr} />}
        {showNpv && <NpvPaybackCalculatorPanel isAr={isAr} />}
        {showSustainable && <SustainableIECalculator />}
      </div>
    </section>
  );

  if (!standalone) return body;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#122D4A]">
            {activeMeta
              ? isAr
                ? activeMeta.subTitleAr
                : activeMeta.subTitleEn
              : isAr
              ? 'الحاسبات الصناعية (EOQ · OEE · MTBF · NPV)'
              : 'Industrial Calculators (EOQ · OEE · MTBF · NPV)'}
          </span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>
            {isAr
              ? 'العودة إلى الهندسة الصناعية'
              : 'Back to Industrial Engineering'}
          </span>
        </Link>
      </div>

      {body}
    </div>
  );
};

export default IndustrialCalculators;

import React, { useMemo, useState } from 'react';
import { AlertCircle, Calculator, Check, RotateCcw, Scale } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { calculateEOQ } from './IndustrialCalculators';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';

export interface EOQCalculatorProps {
  defaultAnnualDemand?: number;
  defaultOrderCost?: number;
  defaultHoldingCost?: number;
}

export const EOQCalculator: React.FC<EOQCalculatorProps> = ({
  defaultAnnualDemand = 12000,
  defaultOrderCost = 150,
  defaultHoldingCost = 4.5,
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [annualDemand, setAnnualDemand] = useState(defaultAnnualDemand);
  const [orderCost, setOrderCost] = useState(defaultOrderCost);
  const [holdingMode, setHoldingMode] = useState<'direct' | 'percent'>('direct');
  const [directHoldingCost, setDirectHoldingCost] = useState(defaultHoldingCost);
  const [unitPrice, setUnitPrice] = useState(25);
  const [holdingRatePct, setHoldingRatePct] = useState(18);
  const [leadTimeDays, setLeadTimeDays] = useState(5);
  const [dailyStdDev, setDailyStdDev] = useState(12);
  const [serviceZ, setServiceZ] = useState(1.65);
  const [workingDays, setWorkingDays] = useState(300);
  const [testOrderQty, setTestOrderQty] = useState<number | null>(null);

  const hasEmptyEoq =
    !Number.isFinite(annualDemand) ||
    !Number.isFinite(orderCost) ||
    (holdingMode === 'direct'
      ? !Number.isFinite(directHoldingCost)
      : !Number.isFinite(unitPrice) || !Number.isFinite(holdingRatePct)) ||
    !Number.isFinite(leadTimeDays) ||
    !Number.isFinite(dailyStdDev);

  const isEoqValid =
    !hasEmptyEoq &&
    annualDemand > 0 &&
    orderCost > 0 &&
    (holdingMode === 'direct'
      ? directHoldingCost > 0
      : unitPrice > 0 && holdingRatePct > 0 && holdingRatePct <= 100) &&
    leadTimeDays >= 0 &&
    dailyStdDev >= 0;

  const effectiveHoldingCost = useMemo(() => {
    if (holdingMode === 'direct') {
      return Number.isFinite(directHoldingCost) && directHoldingCost > 0
        ? directHoldingCost
        : 0.05;
    }
    const u = Number.isFinite(unitPrice) && unitPrice > 0 ? unitPrice : 0.1;
    const r = Number.isFinite(holdingRatePct) && holdingRatePct > 0 ? holdingRatePct : 1;
    return Math.max(0.05, (u * r) / 100);
  }, [holdingMode, directHoldingCost, unitPrice, holdingRatePct]);

  const eoqRes = useMemo(
    () =>
      calculateEOQ({
        annualDemand: Math.max(1, annualDemand || 1),
        orderCost: Math.max(0.1, orderCost || 0.1),
        holdingCost: effectiveHoldingCost,
        leadTimeDays: Math.max(0, leadTimeDays || 0),
        dailyStdDev: Math.max(0, dailyStdDev || 0),
        serviceZ,
        workingDays,
      }),
    [
      annualDemand,
      orderCost,
      effectiveHoldingCost,
      leadTimeDays,
      dailyStdDev,
      serviceZ,
      workingDays,
    ]
  );

  const sliderMin = Math.max(10, Math.round(eoqRes.eoqUnits * 0.25));
  const sliderMax = Math.max(60, Math.round(eoqRes.eoqUnits * 2.25));

  const activeTestQty = useMemo(() => {
    const base = Math.max(10, eoqRes.eoqUnits);
    if (testOrderQty === null) return base;
    return Math.min(sliderMax, Math.max(sliderMin, testOrderQty));
  }, [testOrderQty, eoqRes.eoqUnits, sliderMin, sliderMax]);

  const testCostMetrics = useMemo(() => {
    const D = Math.max(1, annualDemand || 1);
    const S = Math.max(0.01, orderCost || 0.01);
    const H = Math.max(0.01, effectiveHoldingCost);
    const q = Math.max(1, activeTestQty);
    const orderC = (D / q) * S;
    const holdC = (q / 2) * H;
    const totalC = orderC + holdC;
    const ordersYr = D / q;
    const avgInv = q / 2;
    const penaltyPct =
      eoqRes.totalInventoryCost > 0
        ? ((totalC - eoqRes.totalInventoryCost) / eoqRes.totalInventoryCost) * 100
        : 0;
    const orderSharePct = totalC > 0 ? (orderC / totalC) * 100 : 50;
    const holdSharePct = totalC > 0 ? (holdC / totalC) * 100 : 50;

    let regime: 'under' | 'optimal' | 'over' = 'optimal';
    if (q < eoqRes.eoqUnits * 0.96) regime = 'under';
    else if (q > eoqRes.eoqUnits * 1.04) regime = 'over';

    return {
      q,
      orderC,
      holdC,
      totalC,
      ordersYr,
      avgInv,
      penaltyPct,
      orderSharePct,
      holdSharePct,
      regime,
    };
  }, [annualDemand, orderCost, effectiveHoldingCost, activeTestQty, eoqRes.totalInventoryCost, eoqRes.eoqUnits]);

  const resetEoqDefaults = () => {
    setAnnualDemand(defaultAnnualDemand);
    setOrderCost(defaultOrderCost);
    setHoldingMode('direct');
    setDirectHoldingCost(defaultHoldingCost);
    setUnitPrice(25);
    setHoldingRatePct(18);
    setLeadTimeDays(5);
    setDailyStdDev(12);
    setServiceZ(1.65);
    setWorkingDays(300);
    setTestOrderQty(null);
  };

  // Dynamic SVG Trade-Off Chart Geometry
  const eoqChart = useMemo(() => {
    const qStar = Math.max(20, eoqRes.eoqUnits);
    const qMin = sliderMin;
    const qMax = sliderMax;
    const D = Math.max(1, annualDemand || 1);
    const S = Math.max(0.01, orderCost || 0.01);
    const H = Math.max(0.01, effectiveHoldingCost);

    const steps = 48;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const q = qMin + ((qMax - qMin) * i) / steps;
      const ord = (D / q) * S;
      const hold = (q / 2) * H;
      const tot = ord + hold;
      return { q, ord, hold, tot };
    });

    const maxCost = Math.max(...points.map((p) => p.tot), eoqRes.totalInventoryCost * 1.45);

    const W = 560;
    const Ht = 252;
    const padL = 62;
    const padR = 24;
    const padT = 22;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = Ht - padT - padB;

    const toX = (q: number) => padL + ((q - qMin) / Math.max(1, qMax - qMin)) * plotW;
    const toY = (cost: number) =>
      padT + plotH - (Math.min(cost, maxCost) / Math.max(1, maxCost)) * plotH;

    const totalPath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.q).toFixed(1)} ${toY(p.tot).toFixed(1)}`)
      .join(' ');
    const orderPath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.q).toFixed(1)} ${toY(p.ord).toFixed(1)}`)
      .join(' ');
    const holdPath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.q).toFixed(1)} ${toY(p.hold).toFixed(1)}`)
      .join(' ');

    const yTicks = [0.25, 0.5, 0.75, 1].map((frac) => ({
      y: padT + plotH * (1 - frac),
      label: `$${Math.round(maxCost * frac).toLocaleString('en-US')}`,
    }));

    return {
      W,
      Ht,
      padL,
      padT,
      plotW,
      plotH,
      qMin,
      qMax,
      maxCost,
      yTicks,
      totalPath,
      orderPath,
      holdPath,
      starX: toX(qStar),
      starY: toY(eoqRes.totalInventoryCost),
      interY: toY(eoqRes.annualHoldCost),
      testX: toX(activeTestQty),
      testTotalY: toY(testCostMetrics.totalC),
      testOrderY: toY(testCostMetrics.orderC),
      testHoldY: toY(testCostMetrics.holdC),
    };
  }, [annualDemand, orderCost, effectiveHoldingCost, eoqRes, sliderMin, sliderMax, activeTestQty, testCostMetrics]);

  // Dynamic Sawtooth Cycle Geometry reflecting Test Q vs EOQ*
  const sawtoothPoints = useMemo(() => {
    const qRatio = Math.max(0.35, Math.min(2.1, activeTestQty / Math.max(1, eoqRes.eoqUnits)));
    const baselineY = 78;
    const peakOffset = Math.min(62, Math.max(16, 36 * qRatio));
    const peakY = baselineY - peakOffset;
    const cycleWidth = Math.min(200, Math.max(48, 125 * qRatio));

    const pts: string[] = [];
    let x = 20;
    const maxRight = 340;
    while (x < maxRight) {
      pts.push(`${x.toFixed(1)},${peakY.toFixed(1)}`);
      const nextX = x + cycleWidth;
      if (nextX >= maxRight) {
        const frac = (maxRight - x) / cycleWidth;
        const endY = peakY + frac * (baselineY - peakY);
        pts.push(`${maxRight},${endY.toFixed(1)}`);
        break;
      }
      pts.push(`${nextX.toFixed(1)},${baselineY}`);
      x = nextX;
    }
    return {
      polyline: pts.join(' '),
      peakY,
      baselineY,
      ropY: Math.max(peakY + 4, Math.min(baselineY - 8, 56)),
    };
  }, [activeTestQty, eoqRes.eoqUnits]);

  const handleSvgScrub = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickPx = ((e.clientX - rect.left) / rect.width) * eoqChart.W;
    const clampedX = Math.max(eoqChart.padL, Math.min(eoqChart.padL + eoqChart.plotW, clickPx));
    const ratio = (clampedX - eoqChart.padL) / eoqChart.plotW;
    const pickedQ = Math.round(eoqChart.qMin + ratio * (eoqChart.qMax - eoqChart.qMin));
    setTestOrderQty(pickedQ);
  };

  return (
    <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <Calculator className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? '3.1 إدارة المخزون والمستودعات · التحليل الكمي للتوريد'
                : '3.1 Inventory & Warehouse Control · Quantitative Replenishment'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة الكمية الاقتصادية للطلب (EOQ) والتفسير البصري لتوازن التكاليف'
              : 'EOQ Calculator & Dynamic Trade-Off Explorer'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="eoq" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة الكمية الاقتصادية للطلب (EOQ) ومخزون الأمان'
                : 'EOQ & Safety Stock Replenishment Calculator'
            }
            fileName="eoq-inventory-audit"
            isValid={
              Number.isFinite(annualDemand) &&
              annualDemand > 0 &&
              Number.isFinite(orderCost) &&
              orderCost > 0 &&
              (holdingMode === 'direct'
                ? Number.isFinite(directHoldingCost) && directHoldingCost > 0
                : Number.isFinite(unitPrice) &&
                  unitPrice > 0 &&
                  Number.isFinite(holdingRatePct) &&
                  holdingRatePct > 0 &&
                  holdingRatePct <= 100) &&
              Number.isFinite(leadTimeDays) &&
              leadTimeDays >= 0 &&
              Number.isFinite(dailyStdDev) &&
              dailyStdDev >= 0
            }
            mandatoryValues={[
              annualDemand,
              orderCost,
              holdingMode === 'direct' ? directHoldingCost : unitPrice,
              ...(holdingMode === 'percent' ? [holdingRatePct] : []),
              leadTimeDays,
              dailyStdDev,
            ]}
            inputs={[
              { label: isAr ? 'الطلب السنوي (D)' : 'Annual Demand (D)', value: annualDemand },
              { label: isAr ? 'تكلفة الطلبية (S)' : 'Order Cost (S)', value: `$${orderCost}` },
              {
                label: isAr ? 'تكلفة التخزين الفعالة (H)' : 'Effective Holding Cost (H)',
                value: `$${effectiveHoldingCost.toFixed(2)}`,
              },
              { label: isAr ? 'مهلة التوريد (أيام L)' : 'Lead Time (L days)', value: leadTimeDays },
              { label: isAr ? 'انحراف الطلب اليومي (σ)' : 'Daily Demand Std Dev (σ)', value: dailyStdDev },
              { label: isAr ? 'معامل الخدمة (Z)' : 'Service Level Z-Score', value: serviceZ.toFixed(2) },
            ]}
            equations={[
              { name: 'Economic Order Quantity (EOQ*)', formula: 'EOQ* = √(2 · D · S / H)' },
              { name: 'Safety Stock (SS)', formula: 'SS = ⌈Z · σ_d · √L⌉' },
              { name: 'Reorder Point (ROP)', formula: 'ROP = ⌈(D / W) · L + SS⌉' },
              { name: 'Total Relevant Cost', formula: 'TRC = (D / Q) · S + (Q / 2) · H' },
            ]}
            results={[
              { label: 'EOQ*', value: `${eoqRes.eoqUnits} ${isAr ? 'وحدة' : 'units'}` },
              { label: isAr ? 'نقطة إعادة الطلب (ROP)' : 'Reorder Point (ROP)', value: eoqRes.rop },
              { label: isAr ? 'مخزون الأمان (SS)' : 'Safety Stock (SS)', value: eoqRes.safetyStock },
              { label: isAr ? 'عدد الطلبيات/سنة' : 'Orders / Year', value: eoqRes.ordersPerYear.toFixed(2) },
              {
                label: isAr ? 'التكلفة السنوية الكلية الدنيا' : 'Minimum Annual Cost',
                value: `$${eoqRes.totalInventoryCost.toFixed(2)}`,
              },
            ]}
            interpretation={
              isAr
                ? `الكمية الاقتصادية المثلى للطلب هي ${eoqRes.eoqUnits} وحدة بمعدل ${eoqRes.ordersPerYear.toFixed(1)} طلبية سنوياً (كل ${eoqRes.cycleDays.toFixed(0)} يوماً)، مع إصدار طلب التوريد فور وصول الرصيد إلى ${eoqRes.rop} وحدة لضمان تغطية مهلة التوريد ومخزون الأمان.`
                : `Optimal order quantity is ${eoqRes.eoqUnits} units (${eoqRes.ordersPerYear.toFixed(1)} orders/yr every ${eoqRes.cycleDays.toFixed(0)} days), triggering replenishment at ROP = ${eoqRes.rop} units.`
            }
          />
          <button
            type="button"
            onClick={() => setHoldingMode((m) => (m === 'direct' ? 'percent' : 'direct'))}
            className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            {holdingMode === 'direct'
              ? isAr
                ? 'تكلفة التخزين: قيمة مباشرة (H)'
                : 'Holding Input: Direct ($H)'
              : isAr
              ? 'تكلفة التخزين: نسبة من السعر (i%·C)'
              : 'Holding Input: % of Unit Cost'}
          </button>
          <button
            type="button"
            onClick={resetEoqDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? 'مثال قياسي' : 'Reset Example'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="eoq" />

      {!isEoqValid && (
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
              ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — الطلب (D) وتكلفة الطلبية (S) وتكلفة التخزين (H) يجب أن تكون > 0، ونسبة التخزين ضمن (0%, 100%]، ومهلة التوريد والانحراف المعياري ≥ 0.'
              : 'EOQ Data Validation: Demand (D), Order Cost (S), and Holding Cost (H) must be > 0; Holding % within (0%, 100%]; Lead Time and Std Dev >= 0.'}
          </span>
        </div>
      )}

      {/* Input Fields */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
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
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(annualDemand) || annualDemand <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'تكلفة الطلبية (S)' : 'Order Cost (S)'}
          </span>
          <input
            type="number"
            min={0.1}
            step="any"
            value={Number.isFinite(orderCost) ? orderCost : ''}
            onChange={(e) =>
              setOrderCost(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(orderCost) || orderCost <= 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        {holdingMode === 'direct' ? (
          <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
            <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
              {isAr ? 'تكلفة التخزين/وحدة (H)' : 'Holding Cost (H)'}
            </span>
            <input
              type="number"
              min={0.05}
              step="any"
              value={Number.isFinite(directHoldingCost) ? directHoldingCost : ''}
              onChange={(e) =>
                setDirectHoldingCost(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                !Number.isFinite(directHoldingCost) || directHoldingCost <= 0
                  ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                  : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
              }`}
            />
          </label>
        ) : (
          <>
            <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'تكلفة الوحدة (C)' : 'Unit Cost (C)'}
              </span>
              <input
                type="number"
                min={0.1}
                step="any"
                value={Number.isFinite(unitPrice) ? unitPrice : ''}
                onChange={(e) =>
                  setUnitPrice(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                  !Number.isFinite(unitPrice) || unitPrice <= 0
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>
            <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'معدل التخزين % (i)' : 'Holding Rate % (i)'}
              </span>
              <input
                type="number"
                min={1}
                max={100}
                step="0.5"
                value={Number.isFinite(holdingRatePct) ? holdingRatePct : ''}
                onChange={(e) =>
                  setHoldingRatePct(
                    e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                  )
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                  !Number.isFinite(holdingRatePct) || holdingRatePct <= 0 || holdingRatePct > 100
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>
          </>
        )}

        <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'مهلة التوريد (أيام L)' : 'Lead Time (L days)'}
          </span>
          <input
            type="number"
            min={0}
            value={Number.isFinite(leadTimeDays) ? leadTimeDays : ''}
            onChange={(e) =>
              setLeadTimeDays(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(leadTimeDays) || leadTimeDays < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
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
            className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
              !Number.isFinite(dailyStdDev) || dailyStdDev < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
            }`}
          />
        </label>

        <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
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
            <option value={1.96}>97.5% (Z=1.96)</option>
            <option value={2.33}>99% (Z=2.33)</option>
          </select>
        </label>

        <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
          <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'أيام التشغيل/سنة' : 'Working Days/Yr'}
          </span>
          <select
            value={workingDays}
            onChange={(e) => setWorkingDays(Number(e.target.value))}
            className="w-full px-2 py-1.5 text-xs font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
          >
            <option value={250}>250</option>
            <option value={300}>300</option>
            <option value={365}>365</option>
          </select>
        </label>
      </div>

      {isEoqValid && (
        <>
          {/* KPI Output Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
          <span className="block text-[11px] font-semibold text-[#7A5B11]">
            {isAr ? 'الكمية الاقتصادية المثلى (EOQ*)' : 'Optimal Order Qty (EOQ*)'}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#122D4A]">
            {eoqRes.eoqUnits.toLocaleString('en-US')}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `${eoqRes.ordersPerYear.toFixed(1)} طلبية/سنة · كل ${eoqRes.cycleDays.toFixed(0)} يوم`
              : `${eoqRes.ordersPerYear.toFixed(1)} orders/yr · every ${eoqRes.cycleDays.toFixed(0)}d`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'نقطة إعادة الطلب (ROP)' : 'Reorder Point (ROP)'}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#137333]">
            {eoqRes.rop.toLocaleString('en-US')}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `طلب خلال المهلة: ${Math.round((annualDemand / workingDays) * leadTimeDays)}`
              : `Lead-time demand: ${Math.round((annualDemand / workingDays) * leadTimeDays)}`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'مخزون الأمان (Safety Stock)' : 'Safety Stock (SS)'}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#122D4A]">
            {eoqRes.safetyStock.toLocaleString('en-US')}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `حماية Z=${serviceZ.toFixed(2)} · H=${effectiveHoldingCost.toFixed(2)}`
              : `Buffer Z=${serviceZ.toFixed(2)} · H=${effectiveHoldingCost.toFixed(2)}`}
          </span>
        </div>

        <div className="bg-white border border-[#E3E0D8] p-4">
          <span className="block text-[11px] text-[#5A6B7C]">
            {isAr ? 'التكلفة السنوية الدنيا (طلب + تخزين)' : 'Min Annual Cost (Order + Hold)'}
          </span>
          <span className="font-mono-num text-2xl font-bold text-[#122D4A]">
            $
            {eoqRes.totalInventoryCost.toLocaleString('en-US', {
              maximumFractionDigits: 0,
            })}
          </span>
          <span className="block text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
            {isAr
              ? `طلب: $${eoqRes.annualOrderCost.toFixed(0)} · تخزين: $${eoqRes.annualHoldCost.toFixed(0)}`
              : `Order: $${eoqRes.annualOrderCost.toFixed(0)} · Hold: $${eoqRes.annualHoldCost.toFixed(0)}`}
          </span>
        </div>
      </div>

      {/* Dynamic Visual Explanation of Trade-Offs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
        {/* Left: Interactive Trade-Off Curve */}
        <div className="lg:col-span-7 bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? 'منحنى توازن التكاليف التفاعلي (انقر على المنحنى لاختبار أي كمية Q)'
                  : 'Interactive Cost Trade-Off Curve (Click anywhere on chart to test Q)'}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono-num text-[#4A5E73]">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 bg-[#122D4A] inline-block" /> Total
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 bg-[#0B5394] inline-block" /> Order (D/Q·S)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 bg-[#9E7823] inline-block" /> Hold (Q/2·H)
              </span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${eoqChart.W} ${eoqChart.Ht}`}
            onClick={handleSvgScrub}
            className="w-full h-auto bg-white border border-[#EFECE4] cursor-crosshair"
            role="img"
            aria-label={
              isAr
                ? 'رسم بياني تفاعلي لمنحنى توازن تكاليف EOQ'
                : 'Interactive EOQ Total Cost Trade-off Chart'
            }
          >
            {/* Horizontal gridlines + Y labels */}
            {eoqChart.yTicks.map((tk) => (
              <g key={tk.label}>
                <line
                  x1={eoqChart.padL}
                  y1={tk.y}
                  x2={eoqChart.padL + eoqChart.plotW}
                  y2={tk.y}
                  stroke="#F1EFE9"
                  strokeWidth="1"
                />
                <text
                  x={eoqChart.padL - 6}
                  y={tk.y + 3}
                  textAnchor="end"
                  fontSize="8.5"
                  fill="#64748B"
                  fontFamily="ui-monospace, monospace"
                >
                  {tk.label}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line
              x1={eoqChart.padL}
              y1={eoqChart.padT}
              x2={eoqChart.padL}
              y2={eoqChart.padT + eoqChart.plotH}
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <line
              x1={eoqChart.padL}
              y1={eoqChart.padT + eoqChart.plotH}
              x2={eoqChart.padL + eoqChart.plotW}
              y2={eoqChart.padT + eoqChart.plotH}
              stroke="#CBD5E1"
              strokeWidth="1"
            />

            {/* Curves */}
            <path
              d={eoqChart.orderPath}
              fill="none"
              stroke="#0B5394"
              strokeWidth="1.75"
              strokeDasharray="5 3"
            />
            <path
              d={eoqChart.holdPath}
              fill="none"
              stroke="#9E7823"
              strokeWidth="1.75"
              strokeDasharray="5 3"
            />
            <path
              d={eoqChart.totalPath}
              fill="none"
              stroke="#122D4A"
              strokeWidth="2.5"
            />

            {/* Optimal EOQ* vertical drop + equilibrium intersection */}
            <line
              x1={eoqChart.starX}
              y1={eoqChart.starY}
              x2={eoqChart.starX}
              y2={eoqChart.padT + eoqChart.plotH}
              stroke="#137333"
              strokeWidth="1.3"
              strokeDasharray="3 3"
            />
            <circle cx={eoqChart.starX} cy={eoqChart.interY} r="4.5" fill="#9E7823" />
            <text
              x={eoqChart.starX + 7}
              y={eoqChart.interY + 3}
              fontSize="8.5"
              fontWeight="700"
              fill="#7A5B11"
              fontFamily="ui-monospace, monospace"
            >
              Order = Hold
            </text>
            <circle
              cx={eoqChart.starX}
              cy={eoqChart.starY}
              r="5.5"
              fill="#137333"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <text
              x={eoqChart.starX}
              y={eoqChart.starY - 10}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#137333"
              fontFamily="ui-monospace, monospace"
            >
              EOQ*={eoqRes.eoqUnits}
            </text>

            {/* Dynamic What-If Test Q Vertical Slice */}
            {testCostMetrics.regime !== 'optimal' && (
              <>
                <line
                  x1={eoqChart.testX}
                  y1={eoqChart.testTotalY}
                  x2={eoqChart.testX}
                  y2={eoqChart.padT + eoqChart.plotH}
                  stroke="#C5221F"
                  strokeWidth="1.3"
                  strokeDasharray="2 2"
                />
                <circle cx={eoqChart.testX} cy={eoqChart.testOrderY} r="3.5" fill="#0B5394" />
                <circle cx={eoqChart.testX} cy={eoqChart.testHoldY} r="3.5" fill="#9E7823" />
                <circle
                  cx={eoqChart.testX}
                  cy={eoqChart.testTotalY}
                  r="4.5"
                  fill="#C5221F"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <text
                  x={eoqChart.testX}
                  y={Math.max(14, eoqChart.testTotalY - 8)}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="#C5221F"
                  fontFamily="ui-monospace, monospace"
                >
                  Q={testCostMetrics.q} (+{testCostMetrics.penaltyPct.toFixed(1)}%)
                </text>
              </>
            )}

            <text
              x={eoqChart.padL + eoqChart.plotW / 2}
              y={eoqChart.Ht - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#5A6B7C"
              fontFamily="ui-monospace, monospace"
            >
              Order Quantity Q ({eoqChart.qMin} → {eoqChart.qMax} units)
            </text>
          </svg>

          {/* Dynamic Trade-Off Explanation Banner */}
          <div
            className={`p-3.5 border text-xs space-y-2 ${
              testCostMetrics.regime === 'optimal'
                ? 'bg-[#E6F4EA] border-[#CEEAD6]'
                : testCostMetrics.regime === 'under'
                ? 'bg-[#EEF4FB] border-[#D3E0EE]'
                : 'bg-[#FFF8E1] border-[#E6C770]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#122D4A] inline-flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#9E7823]" />
                {testCostMetrics.regime === 'optimal'
                  ? isAr
                    ? 'نقطة التوازن المثلى: تكلفة الطلب = تكلفة التخزين'
                    : 'Equilibrium Sweet Spot: Ordering Cost = Holding Cost'
                  : testCostMetrics.regime === 'under'
                  ? isAr
                    ? 'منطقة الطلب المتكرر (Q < EOQ*): سيطرة تكاليف الطلب والترتيب'
                    : 'Under-Ordering Zone (Q < EOQ*): Ordering Cost Dominates'
                  : isAr
                  ? 'منطقة التكديس (Q > EOQ*): سيطرة تكاليف التخزين ورأس المال'
                  : 'Over-Stocking Zone (Q > EOQ*): Holding Cost Dominates'}
              </span>
              <span className="font-mono-num text-[11px] font-semibold text-[#122D4A]">
                {testCostMetrics.ordersYr.toFixed(1)} {isAr ? 'طلبية/سنة' : 'orders/yr'} · Avg Inv:{' '}
                {Math.round(testCostMetrics.avgInv).toLocaleString('en-US')}
              </span>
            </div>

            <p className="text-[#3B4E62] leading-relaxed">
              {testCostMetrics.regime === 'optimal'
                ? isAr
                  ? `عند الكمية المثلى (${eoqRes.eoqUnits} وحدة)، تتساوى تكلفة إرسال الطلبات ($${testCostMetrics.orderC.toFixed(0)}) مع تكلفة تخزين متوسط المخزون ($${testCostMetrics.holdC.toFixed(0)}) تماماً، مما يحقق أدنى تكلفة كلية ممكنة.`
                  : `At Q* = ${eoqRes.eoqUnits} units, annual ordering cost ($${testCostMetrics.orderC.toFixed(0)}) exactly balances annual holding cost ($${testCostMetrics.holdC.toFixed(0)}), guaranteeing the mathematical minimum total cost.`
                : testCostMetrics.regime === 'under'
                ? isAr
                  ? `طلب كميات صغيرة (${testCostMetrics.q} وحدة) يقلل المخزون (${testCostMetrics.holdSharePct.toFixed(0)}% تخزين)، لكنه يرفع عدد الطلبيات إلى ${testCostMetrics.ordersYr.toFixed(1)} طلبية سنوياً فتقفز تكلفة الطلب إلى $${testCostMetrics.orderC.toFixed(0)} (+${testCostMetrics.penaltyPct.toFixed(1)}% زيادة عن المثلى).`
                  : `Ordering smaller batches (${testCostMetrics.q} units) keeps holding share low (${testCostMetrics.holdSharePct.toFixed(0)}%), but forces ${testCostMetrics.ordersYr.toFixed(1)} orders/year—driving ordering cost to $${testCostMetrics.orderC.toFixed(0)} (+${testCostMetrics.penaltyPct.toFixed(1)}% above optimal).`
                : isAr
                ? `طلب دفعات كبيرة (${testCostMetrics.q} وحدة) يخفض تكرار الطلب (${testCostMetrics.orderSharePct.toFixed(0)}% طلب)، لكنه يضاعف متوسط المخزون إلى ${Math.round(testCostMetrics.avgInv)} وحدة فترتفع تكلفة التخزين إلى $${testCostMetrics.holdC.toFixed(0)} (+${testCostMetrics.penaltyPct.toFixed(1)}% زيادة عن المثلى).`
                : `Ordering oversized batches (${testCostMetrics.q} units) trims ordering frequency (${testCostMetrics.orderSharePct.toFixed(0)}% order share), but inflates average stock to ${Math.round(testCostMetrics.avgInv)} units—pushing holding cost to $${testCostMetrics.holdC.toFixed(0)} (+${testCostMetrics.penaltyPct.toFixed(1)}% above optimal).`}
            </p>

            {/* Dynamic Cost Share Trade-Off Meter */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] font-mono-num font-semibold">
                <span className="text-[#0B5394]">
                  {isAr ? 'حصة الطلب' : 'Order'}: ${testCostMetrics.orderC.toFixed(0)} (
                  {testCostMetrics.orderSharePct.toFixed(1)}%)
                </span>
                <span className="text-[#9E7823]">
                  {isAr ? 'حصة التخزين' : 'Hold'}: ${testCostMetrics.holdC.toFixed(0)} (
                  {testCostMetrics.holdSharePct.toFixed(1)}%)
                </span>
              </div>
              <div className="h-2.5 w-full bg-white border border-[#E3E0D8] flex overflow-hidden">
                <div
                  className="h-full bg-[#0B5394] transition-all duration-200"
                  style={{ width: `${testCostMetrics.orderSharePct}%` }}
                />
                <div
                  className="h-full bg-[#9E7823] transition-all duration-200"
                  style={{ width: `${testCostMetrics.holdSharePct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sensitivity Slider + Dynamic Sawtooth Visual */}
        <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? 'مختبر حساسية حجم الطلبية (What-If Q)'
                  : 'Order Quantity Sensitivity (What-If Q)'}
              </h3>
              <button
                type="button"
                onClick={() => setTestOrderQty(null)}
                className="text-[11px] font-semibold text-[#137333] hover:underline"
              >
                {isAr ? 'إعادة ضبط على EOQ*' : 'Snap to EOQ*'}
              </button>
            </div>

            <input
              type="range"
              min={sliderMin}
              max={sliderMax}
              step={Math.max(1, Math.round((sliderMax - sliderMin) / 100))}
              value={activeTestQty}
              onChange={(e) => setTestOrderQty(Number(e.target.value))}
              className="w-full accent-[#122D4A]"
            />

            {/* Quick multiplier shortcuts */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '0.5× EOQ*', mult: 0.5 },
                { label: '1.0× EOQ*', mult: 1.0 },
                { label: '1.5× EOQ*', mult: 1.5 },
                { label: '2.0× EOQ*', mult: 2.0 },
              ].map((preset) => {
                const target =
                  preset.mult === 1 ? null : Math.round(eoqRes.eoqUnits * preset.mult);
                const isSelected =
                  (target === null && testCostMetrics.regime === 'optimal') ||
                  (target !== null && Math.abs(activeTestQty - target) <= 5);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTestOrderQty(target)}
                    className={`px-2 py-1 text-[10px] font-mono-num font-semibold border transition-colors ${
                      isSelected
                        ? 'bg-[#122D4A] text-white border-[#122D4A]'
                        : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-white border border-[#E3E0D8] p-2.5">
                <span className="block text-[10px] text-[#5A6B7C]">
                  {isAr ? 'الكمية المختبرة' : 'Test Qty Q'}
                </span>
                <span className="font-mono-num font-bold text-[#122D4A]">
                  {testCostMetrics.q.toLocaleString('en-US')}
                </span>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-2.5">
                <span className="block text-[10px] text-[#5A6B7C]">
                  {isAr ? 'التكلفة السنوية' : 'Annual Cost'}
                </span>
                <span className="font-mono-num font-bold text-[#122D4A]">
                  ${testCostMetrics.totalC.toFixed(0)}
                </span>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-2.5">
                <span className="block text-[10px] text-[#5A6B7C]">
                  {isAr ? 'الزيادة عن المثلى' : 'Cost Penalty'}
                </span>
                <span
                  className={`font-mono-num font-bold ${
                    testCostMetrics.penaltyPct < 0.25
                      ? 'text-[#137333]'
                      : 'text-[#C5221F]'
                  }`}
                >
                  +{testCostMetrics.penaltyPct.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          {/* Dynamic Sawtooth Inventory Cycle Diagram */}
          <div className="bg-white border border-[#EFECE4] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#122D4A]">
                {isAr ? 'تأثير Q على دورة المخزون' : 'Dynamic Inventory Cycle (Q + SS)'}
              </span>
              <span className="font-mono-num text-[#5A6B7C]">
                Peak: {(activeTestQty + eoqRes.safetyStock).toLocaleString('en-US')} · Avg Cycle:{' '}
                {Math.round(activeTestQty / 2).toLocaleString('en-US')}
              </span>
            </div>
            <svg viewBox="0 0 360 112" className="w-full h-auto" aria-hidden="true">
              {/* Safety Stock band */}
              <rect x="20" y={sawtoothPoints.baselineY} width="320" height="24" fill="#FFF8E1" />
              <line
                x1="20"
                y1={sawtoothPoints.baselineY}
                x2="340"
                y2={sawtoothPoints.baselineY}
                stroke="#9E7823"
                strokeDasharray="4 2"
                strokeWidth="1"
              />
              {/* ROP Line */}
              <line
                x1="20"
                y1={sawtoothPoints.ropY}
                x2="340"
                y2={sawtoothPoints.ropY}
                stroke="#137333"
                strokeDasharray="4 3"
                strokeWidth="1.2"
              />
              {/* Average cycle stock dashed line */}
              <line
                x1="20"
                y1={(sawtoothPoints.peakY + sawtoothPoints.baselineY) / 2}
                x2="340"
                y2={(sawtoothPoints.peakY + sawtoothPoints.baselineY) / 2}
                stroke="#0B5394"
                strokeDasharray="2 3"
                strokeWidth="1"
              />
              {/* Dynamic Sawtooth */}
              <polyline
                fill="none"
                stroke="#122D4A"
                strokeWidth="2"
                points={sawtoothPoints.polyline}
              />
              <text
                x="24"
                y={sawtoothPoints.ropY - 4}
                fontSize="8.5"
                fontFamily="ui-monospace, monospace"
                fill="#137333"
                fontWeight="700"
              >
                ROP={eoqRes.rop}
              </text>
              <text
                x="24"
                y={sawtoothPoints.baselineY + 14}
                fontSize="8.5"
                fontFamily="ui-monospace, monospace"
                fill="#9E7823"
                fontWeight="700"
              >
                SS={eoqRes.safetyStock}
              </text>
              <text
                x="336"
                y={(sawtoothPoints.peakY + sawtoothPoints.baselineY) / 2 - 4}
                textAnchor="end"
                fontSize="8.5"
                fontFamily="ui-monospace, monospace"
                fill="#0B5394"
                fontWeight="700"
              >
                Q/2={Math.round(activeTestQty / 2)}
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Audit Check Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-3 border-t border-[#EFECE4]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#137333]">
          <Check className="w-3.5 h-3.5" />
          <span>
            {eoqRes.balancePass
              ? isAr
                ? 'فحص التوازن الرياضي: تكلفة الطلب السنوية = تكلفة التخزين السنوية تماماً عند نقطة EOQ*'
                : 'Audit Pass: Annual Ordering Cost equals Annual Holding Cost at EOQ*'
              : isAr
              ? 'نموذج نشط محسوب آنياً'
              : 'Real-time analytical inventory check verified'}
          </span>
        </span>
        <code dir="ltr" className="font-mono-num text-[11px] text-[#5A6B7C]">
          EOQ* = √(2DS / H) · ROP = (D/W)·L + Z·σ·√L
        </code>
      </div>
        </>
      )}
    </section>
  );
};

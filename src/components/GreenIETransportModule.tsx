import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownUp,
  Leaf,
  RefreshCw,
  TreePine,
  Truck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { AuditReportExportButton } from './AuditReportExportButton';

export type GreenVehicleType = 'small_truck' | 'heavy_truck' | 'van';

const VEHICLE_PRESETS: Record<
  GreenVehicleType,
  { labelAr: string; labelEn: string; factor: number }
> = {
  small_truck: {
    labelAr: 'شاحنة صغيرة (0.10 كجم CO2/كم)',
    labelEn: 'Small Truck (0.10 kg CO₂/km)',
    factor: 0.1,
  },
  heavy_truck: {
    labelAr: 'شاحنة ثقيلة (0.12 كجم CO2/كم)',
    labelEn: 'Heavy Truck (0.12 kg CO₂/km)',
    factor: 0.12,
  },
  van: {
    labelAr: 'فان (0.08 كجم CO2/كم)',
    labelEn: 'Delivery Van (0.08 kg CO₂/km)',
    factor: 0.08,
  },
};

export interface GreenIETransportModuleProps {
  defaultBaselineCost?: number;
  defaultDistanceKm?: number;
  contextMode?: 'transport' | 'scheduling';
}

export const GreenIETransportModule: React.FC<GreenIETransportModuleProps> = ({
  defaultBaselineCost = 1075,
  defaultDistanceKm = 450,
  contextMode = 'transport',
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  // Optional Module Toggles
  const [showCarbonCalc, setShowCarbonCalc] = useState<boolean>(true);
  const [showTradeoff, setShowTradeoff] = useState<boolean>(true);

  // 1. Transport Carbon Footprint State
  const [distanceKm, setDistanceKm] = useState<number>(defaultDistanceKm);
  const [vehicleType, setVehicleType] = useState<GreenVehicleType>('heavy_truck');
  const [emissionFactor, setEmissionFactor] = useState<number>(
    VEHICLE_PRESETS.heavy_truck.factor
  );

  // 2. Trade-off Analysis State
  const [costA, setCostA] = useState<number>(
    defaultBaselineCost > 0 ? defaultBaselineCost : 1075
  );
  const [co2A, setCo2A] = useState<number>(
    Number((defaultDistanceKm * VEHICLE_PRESETS.heavy_truck.factor).toFixed(2))
  );
  const [costIncreasePct, setCostIncreasePct] = useState<number>(12);
  const [co2ReductionPct, setCo2ReductionPct] = useState<number>(35);

  const carbonValid =
    Number.isFinite(distanceKm) &&
    distanceKm >= 0 &&
    Number.isFinite(emissionFactor) &&
    emissionFactor >= 0;

  const totalCo2Kg = useMemo(() => {
    if (!carbonValid) return null;
    return distanceKm * emissionFactor;
  }, [carbonValid, distanceKm, emissionFactor]);

  const tradeoffValid =
    Number.isFinite(costA) &&
    costA > 0 &&
    Number.isFinite(co2A) &&
    co2A > 0 &&
    Number.isFinite(costIncreasePct) &&
    costIncreasePct >= 0 &&
    Number.isFinite(co2ReductionPct) &&
    co2ReductionPct >= 0 &&
    co2ReductionPct <= 100;

  const tradeoffResult = useMemo(() => {
    if (!tradeoffValid) return null;
    const costB = costA * (1 + costIncreasePct / 100);
    const co2B = co2A * (1 - co2ReductionPct / 100);
    const co2SavedKg = co2A - co2B;
    const extraCost = costB - costA;
    const abatementCostPerKg = co2SavedKg > 0 ? extraCost / co2SavedKg : null;
    return {
      costB,
      co2B,
      co2SavedKg,
      extraCost,
      abatementCostPerKg,
    };
  }, [tradeoffValid, costA, co2A, costIncreasePct, co2ReductionPct]);

  const handleVehicleChange = (nextType: GreenVehicleType) => {
    setVehicleType(nextType);
    setEmissionFactor(VEHICLE_PRESETS[nextType].factor);
  };

  return (
    <section className="bg-white border border-[#9CD4AC] p-6 sm:p-8 space-y-6">
      {/* Header + Optional Toggles */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 bg-[#E6F4EA] border border-[#9CD4AC] text-[#137333] flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-[#122D4A]">
                {isAr
                  ? 'وحدة الهندسة الصناعية المستدامة (Green IE Module)'
                  : 'Sustainable IE Add-On (Green IE Module)'}
              </h3>
              <a
                href={`${import.meta.env.BASE_URL}green-ie-transport-vanilla.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#137333] hover:underline underline-offset-4"
              >
                {isAr ? 'النسخة المستقلة (Vanilla JS)' : 'Standalone Vanilla JS'}
              </a>
            </div>
            <p className="text-xs text-[#5A6B7C] mt-1">
              {contextMode === 'transport'
                ? isAr
                  ? 'أقسام اختيارية لحساب البصمة الكربونية لمسارات النقل ومفاضلة التكلفة مقابل الاستدامة.'
                  : 'Optional modular sections to quantify shipment CO₂ emissions and cost-vs-sustainability trade-offs.'
                : isAr
                ? 'أقسام اختيارية لتقييم الانبعاثات اللوجستية ومفاضلة خطة التشغيل المستدامة.'
                : 'Optional modular sections to evaluate operational carbon emissions and cost-vs-sustainability trade-offs.'}
            </p>
          </div>
        </div>

        {/* Optional Section Toggles + Audit PDF Export */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-colors ${
              showCarbonCalc
                ? 'bg-[#E6F4EA] border-[#137333] text-[#137333]'
                : 'bg-[#FAF9F6] border-[#E3E0D8] text-[#5A6B7C]'
            }`}
          >
            <input
              type="checkbox"
              checked={showCarbonCalc}
              onChange={(e) => setShowCarbonCalc(e.target.checked)}
              className="accent-[#137333]"
            />
            <span>
              {isAr ? '1. حاسبة بصمة الكربون للنقل' : '1. Transport Carbon Calculator'}
            </span>
          </label>

          <label
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-colors ${
              showTradeoff
                ? 'bg-[#E6F4EA] border-[#137333] text-[#137333]'
                : 'bg-[#FAF9F6] border-[#E3E0D8] text-[#5A6B7C]'
            }`}
          >
            <input
              type="checkbox"
              checked={showTradeoff}
              onChange={(e) => setShowTradeoff(e.target.checked)}
              className="accent-[#137333]"
            />
            <span>
              {isAr ? '2. مفاضلة التكلفة مقابل الاستدامة' : '2. Cost vs. Sustainability Trade-off'}
            </span>
          </label>

          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'وحدة الهندسة الصناعية المستدامة للنقل والجدولة (Green IE)'
                : 'Sustainable IE Transport & Scheduling Module'
            }
            fileName="green-ie-module-audit"
            isValid={
              (showCarbonCalc || showTradeoff) &&
              (!showCarbonCalc || (carbonValid && totalCo2Kg !== null)) &&
              (!showTradeoff || (tradeoffValid && tradeoffResult !== null))
            }
            mandatoryValues={[
              ...(showCarbonCalc ? [distanceKm, emissionFactor] : []),
              ...(showTradeoff ? [costA, co2A, costIncreasePct, co2ReductionPct] : []),
            ]}
            inputs={[
              ...(showCarbonCalc
                ? [
                    { label: isAr ? 'المسافة (كم)' : 'Distance (km)', value: distanceKm },
                    {
                      label: isAr ? 'نوع المركبة' : 'Vehicle Type',
                      value: isAr
                        ? VEHICLE_PRESETS[vehicleType].labelAr
                        : VEHICLE_PRESETS[vehicleType].labelEn,
                    },
                    {
                      label: isAr ? 'عامل الانبعاث (kg CO₂/km)' : 'Emission Factor',
                      value: emissionFactor,
                    },
                  ]
                : []),
              ...(showTradeoff
                ? [
                    { label: isAr ? 'تكلفة الخيار أ' : 'Option A Cost', value: costA },
                    { label: isAr ? 'انبعاثات الخيار أ' : 'Option A Emissions', value: `${co2A} kg` },
                    { label: isAr ? 'زيادة التكلفة (%)' : 'Cost Premium (%)', value: `${costIncreasePct}%` },
                    { label: isAr ? 'خفض الانبعاثات (%)' : 'CO₂ Reduction (%)', value: `${co2ReductionPct}%` },
                  ]
                : []),
            ]}
            equations={[
              ...(showCarbonCalc
                ? [
                    {
                      name: 'Transport CO₂ Footprint',
                      formula: 'Total CO₂ (kg) = Distance (km) × Emission Factor (kg CO₂/km)',
                    },
                  ]
                : []),
              ...(showTradeoff
                ? [
                    {
                      name: 'Cost vs. Sustainability Trade-off',
                      formula: 'Cost_B = Cost_A·(1 + Y%/100), CO₂_B = CO₂_A·(1 - X%/100), Abatement = ΔCost / ΔCO₂',
                    },
                  ]
                : []),
            ]}
            results={[
              ...(showCarbonCalc && totalCo2Kg !== null
                ? [
                    { label: isAr ? 'إجمالي الانبعاثات' : 'Total CO₂', value: `${totalCo2Kg.toFixed(2)} kg CO₂` },
                    { label: isAr ? 'الطن الكربوني' : 'Metric Tons', value: `${(totalCo2Kg / 1000).toFixed(4)} tCO₂` },
                  ]
                : []),
              ...(showTradeoff && tradeoffResult
                ? [
                    { label: isAr ? 'تكلفة الخيار ب' : 'Option B Cost', value: tradeoffResult.costB.toFixed(2) },
                    { label: isAr ? 'انبعاثات الخيار ب' : 'Option B CO₂', value: `${tradeoffResult.co2B.toFixed(2)} kg` },
                    {
                      label: isAr ? 'تكلفة إزالة الكربون' : 'Abatement Cost',
                      value:
                        tradeoffResult.abatementCostPerKg !== null
                          ? `${tradeoffResult.abatementCostPerKg.toFixed(2)} / kg CO₂`
                          : '—',
                    },
                  ]
                : []),
            ]}
            interpretation={
              showTradeoff && tradeoffResult
                ? isAr
                  ? `إذا كانت أولوية المشروع هي الاستدامة، فإن الخيار ب يقلل الانبعاثات بنسبة ${co2ReductionPct.toFixed(
                      1
                    )}% مقابل زيادة تكلفة ${costIncreasePct.toFixed(1)}%.`
                  : `If sustainability is prioritized, Option B reduces emissions by ${co2ReductionPct.toFixed(
                      1
                    )}% at a ${costIncreasePct.toFixed(1)}% cost premium.`
                : totalCo2Kg !== null
                ? isAr
                  ? `إجمالي الانبعاثات المحسوبة يساوي ${totalCo2Kg.toFixed(2)} كجم CO₂.`
                  : `Total calculated emissions equal ${totalCo2Kg.toFixed(2)} kg CO₂.`
                : ''
            }
          />
        </div>
      </div>

      {/* Section 1: Transport Carbon Footprint Calculator */}
      {showCarbonCalc && (
        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="text-sm font-bold text-[#137333] inline-flex items-center gap-2">
              <Truck className="w-4 h-4" />
              <span>
                {isAr
                  ? 'حاسبة بصمة الكربون للنقل (CO₂ Emissions)'
                  : 'Transport Carbon Footprint Calculator'}
              </span>
            </h4>

            {totalCo2Kg !== null && totalCo2Kg > 0 && (
              <button
                type="button"
                onClick={() => setCo2A(Number(totalCo2Kg.toFixed(2)))}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-[#E6F4EA] border border-[#137333] text-[#137333] hover:bg-[#D7EEDF]"
              >
                <ArrowDownUp className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? 'تمرير الانبعاثات إلى الخيار أ'
                    : 'Use as Option A Emissions'}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block bg-white border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'المسافة (كم)' : 'Distance (km)'}
              </span>
              <input
                type="number"
                min={0}
                step="any"
                value={Number.isFinite(distanceKm) ? distanceKm : ''}
                onChange={(e) =>
                  setDistanceKm(
                    e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                  )
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                  !Number.isFinite(distanceKm) || distanceKm < 0
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>

            <label className="block bg-white border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr ? 'نوع المركبة' : 'Vehicle Type'}
              </span>
              <select
                value={vehicleType}
                onChange={(e) => handleVehicleChange(e.target.value as GreenVehicleType)}
                className="w-full px-2 py-1.5 text-sm font-semibold text-[#122D4A] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
              >
                {(Object.keys(VEHICLE_PRESETS) as GreenVehicleType[]).map((key) => (
                  <option key={key} value={key}>
                    {isAr ? VEHICLE_PRESETS[key].labelAr : VEHICLE_PRESETS[key].labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block bg-white border border-[#E3E0D8] p-3">
              <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                {isAr
                  ? 'عامل الانبعاث (كجم CO2/كم)'
                  : 'Emission Factor (kg CO₂/km)'}
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={Number.isFinite(emissionFactor) ? emissionFactor : ''}
                onChange={(e) =>
                  setEmissionFactor(
                    e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                  )
                }
                className={`w-full px-2 py-1.5 text-sm font-mono-num font-bold border focus:outline-none ${
                  !Number.isFinite(emissionFactor) || emissionFactor < 0
                    ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                    : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                }`}
              />
            </label>
          </div>

          {totalCo2Kg === null ? (
            <div
              role="alert"
              className="bg-[#FCE8E6] border border-[#F2B8B5] px-4 py-2.5 text-xs text-[#C5221F] flex items-center gap-2 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {!Number.isFinite(distanceKm) || !Number.isFinite(emissionFactor)
                  ? isAr
                    ? 'يرجى ملء جميع الحقول المطلوبة'
                    : 'Please fill in all required fields.'
                  : isAr
                  ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — المسافة وعامل الانبعاث يجب أن تكون ≥ 0.'
                  : 'Validation Alert: Distance and emission factor must be finite non-negative numbers.'}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#E6F4EA] border border-[#9CD4AC] p-4">
                <p className="text-[11px] font-semibold text-[#137333]">
                  {isAr
                    ? 'إجمالي انبعاثات ثاني أكسيد الكربون'
                    : 'Total CO₂ Emissions'}
                </p>
                <p
                  dir="ltr"
                  className="text-xl font-bold font-mono-num text-[#0D4B22] mt-1"
                >
                  {totalCo2Kg.toLocaleString('en-US', { maximumFractionDigits: 2 })} kg CO₂
                </p>
              </div>
              <div className="bg-[#E6F4EA] border border-[#9CD4AC] p-4">
                <p className="text-[11px] font-semibold text-[#137333]">
                  {isAr ? 'المكافئ بالطن الكربوني' : 'Metric Tons Equivalent'}
                </p>
                <p
                  dir="ltr"
                  className="text-xl font-bold font-mono-num text-[#0D4B22] mt-1"
                >
                  {(totalCo2Kg / 1000).toFixed(4)} tCO₂
                </p>
              </div>
              <div className="bg-[#E6F4EA] border border-[#9CD4AC] p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#137333]">
                    {isAr ? 'الأشجار المكافئة للامتصاص/سنة' : 'Annual Offset Trees'}
                  </p>
                  <p className="text-xl font-bold font-mono-num text-[#0D4B22] mt-1">
                    {Math.max(1, Math.ceil(totalCo2Kg / 21.77))}{' '}
                    <span className="text-xs font-normal">
                      {isAr ? 'شجرة' : 'trees'}
                    </span>
                  </p>
                </div>
                <TreePine className="w-6 h-6 text-[#137333] shrink-0" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Section 2: Cost vs. Sustainability Trade-off Analysis */}
      {showTradeoff && (
        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="text-sm font-bold text-[#137333] inline-flex items-center gap-2">
              <Leaf className="w-4 h-4" />
              <span>
                {isAr
                  ? 'مفاضلة التكلفة مقابل الاستدامة (Trade-off Analysis)'
                  : 'Cost vs. Sustainability Trade-off Analysis'}
              </span>
            </h4>

            {defaultBaselineCost > 0 && (
              <button
                type="button"
                onClick={() => setCostA(Number(defaultBaselineCost.toFixed(2)))}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              >
                <RefreshCw className="w-3 h-3" />
                <span>
                  {isAr
                    ? `مزامنة تكلفة الخطة الحالية (${defaultBaselineCost.toLocaleString('en-US')})`
                    : `Sync Current Plan Cost (${defaultBaselineCost.toLocaleString('en-US')})`}
                </span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto bg-white border border-[#E3E0D8]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                  <th className="py-2.5 px-3 text-start font-semibold">
                    {isAr ? 'بديل النقل' : 'Transport Option'}
                  </th>
                  <th className="py-2.5 px-3 text-start font-semibold">
                    {isAr ? 'التوصيف الهندسي' : 'Engineering Profile'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'التكلفة' : 'Cost'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'الانبعاثات (كجم CO2)' : 'Emissions (kg CO₂)'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'معاملات التحول (%)' : 'Shift Parameters (%)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#122D4A]">
                    {isAr ? 'الخيار أ' : 'Option A'}
                  </td>
                  <td className="py-2.5 px-3 text-[#4A5E73]">
                    {isAr
                      ? 'تكلفة أقل، انبعاثات أعلى'
                      : 'Lower cost, higher emissions'}
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      min={0.01}
                      step="any"
                      value={Number.isFinite(costA) ? costA : ''}
                      onChange={(e) =>
                        setCostA(
                          e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                        )
                      }
                      className={`w-28 px-2 py-1 text-center font-mono-num font-bold border ${
                        !Number.isFinite(costA) || costA <= 0
                          ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                          : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                      }`}
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      min={0.01}
                      step="any"
                      value={Number.isFinite(co2A) ? co2A : ''}
                      onChange={(e) =>
                        setCo2A(
                          e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                        )
                      }
                      className={`w-28 px-2 py-1 text-center font-mono-num font-bold border ${
                        !Number.isFinite(co2A) || co2A <= 0
                          ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                          : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                      }`}
                    />
                  </td>
                  <td className="py-2.5 px-3 text-center text-xs text-[#5A6B7C]">
                    {isAr ? 'خط الأساس' : 'Baseline'}
                  </td>
                </tr>

                <tr className="bg-[#F2FAF4]">
                  <td className="py-2.5 px-3 font-bold text-[#137333]">
                    {isAr ? 'الخيار ب (أخضر)' : 'Option B (Green)'}
                  </td>
                  <td className="py-2.5 px-3 text-[#4A5E73]">
                    {isAr
                      ? 'تكلفة أعلى بنسبة معينة، انبعاثات أقل بنسبة معينة'
                      : 'Higher cost by Y%, lower emissions by X%'}
                  </td>
                  <td
                    dir="ltr"
                    className="py-2.5 px-3 text-center font-mono-num font-bold text-[#122D4A]"
                  >
                    {tradeoffResult
                      ? tradeoffResult.costB.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })
                      : '—'}
                  </td>
                  <td
                    dir="ltr"
                    className="py-2.5 px-3 text-center font-mono-num font-bold text-[#137333]"
                  >
                    {tradeoffResult
                      ? `${tradeoffResult.co2B.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })} kg`
                      : '—'}
                  </td>
                  <td className="p-2">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <label className="text-[11px] text-[#4A5E73] flex flex-col items-center">
                        <span>{isAr ? '+تكلفة %' : '+Cost %'}</span>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={Number.isFinite(costIncreasePct) ? costIncreasePct : ''}
                          onChange={(e) =>
                            setCostIncreasePct(
                              e.target.value.trim() === ''
                                ? Number.NaN
                                : Number(e.target.value)
                            )
                          }
                          className={`w-20 px-1.5 py-1 text-center font-mono-num font-bold border ${
                            !Number.isFinite(costIncreasePct) || costIncreasePct < 0
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#0B5394] bg-white border-[#D3E0EE]'
                          }`}
                        />
                      </label>
                      <label className="text-[11px] text-[#137333] flex flex-col items-center">
                        <span>{isAr ? '-انبعاث %' : '-CO₂ %'}</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="any"
                          value={Number.isFinite(co2ReductionPct) ? co2ReductionPct : ''}
                          onChange={(e) =>
                            setCo2ReductionPct(
                              e.target.value.trim() === ''
                                ? Number.NaN
                                : Number(e.target.value)
                            )
                          }
                          className={`w-20 px-1.5 py-1 text-center font-mono-num font-bold border ${
                            !Number.isFinite(co2ReductionPct) ||
                            co2ReductionPct < 0 ||
                            co2ReductionPct > 100
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#137333] bg-white border-[#9CD4AC]'
                          }`}
                        />
                      </label>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {!tradeoffResult ? (
            <div
              role="alert"
              className="bg-[#FCE8E6] border border-[#F2B8B5] px-4 py-2.5 text-xs text-[#C5221F] flex items-center gap-2 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {!Number.isFinite(costA) ||
                !Number.isFinite(co2A) ||
                !Number.isFinite(costIncreasePct) ||
                !Number.isFinite(co2ReductionPct)
                  ? isAr
                    ? 'يرجى ملء جميع الحقول المطلوبة'
                    : 'Please fill in all required fields.'
                  : isAr
                  ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — التكلفة والانبعاثات يجب أن تكون > 0، ونسبة الخفض ضمن [0%, 100%].'
                  : 'Validation Alert: Baseline cost & CO₂ must be > 0 and emission reduction within [0%, 100%].'}
              </span>
            </div>
          ) : (
            <div
              role="status"
              className="bg-[#E6F4EA] border border-[#9CD4AC] px-4 py-3 text-xs sm:text-sm font-bold text-[#137333] flex items-start gap-2.5"
            >
              <Leaf className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isAr
                  ? `إذا كانت أولوية المشروع هي الاستدامة، فإن الخيار ب يقلل الانبعاثات بنسبة ${co2ReductionPct.toFixed(
                      1
                    )}% مقابل زيادة تكلفة ${costIncreasePct.toFixed(1)}%${
                      tradeoffResult.abatementCostPerKg !== null
                        ? ` (تكلفة إزالة الكربون ≈ ${tradeoffResult.abatementCostPerKg.toFixed(
                            2
                          )} لكل كجم CO₂).`
                        : '.'
                    }`
                  : `If sustainability is the project priority, Option B reduces emissions by ${co2ReductionPct.toFixed(
                      1
                    )}% at a ${costIncreasePct.toFixed(1)}% cost premium${
                      tradeoffResult.abatementCostPerKg !== null
                        ? ` (~${tradeoffResult.abatementCostPerKg.toFixed(
                            2
                          )} abatement cost per kg CO₂).`
                        : '.'
                    }`}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default GreenIETransportModule;

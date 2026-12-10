import React, { useMemo, useState } from 'react';
import Decimal from 'decimal.js';
import {
  AlertCircle,
  Download,
  Factory,
  Flame,
  Leaf,
  RotateCcw,
  Sun,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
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

interface SustainableInputs {
  annualGoodUnits: number;
  scrapRatePct: number;
  electricityKwh: number;
  gridCarbonFactor: number; // kg CO2e / kWh
  electricityCostPerKwh: number; // $/kWh
  thermalFuelGj: number;
  fuelCarbonFactor: number; // kg CO2e / GJ (natural gas ≈ 56.1)
  materialMassKgPerUnit: number;
  recycledContentPct: number;
  virginCarbonFactor: number; // kg CO2e / kg
  recycledCarbonFactor: number; // kg CO2e / kg
  materialCostPerKg: number; // $/kg
  transportDistanceKm: number;
  transportCarbonFactor: number; // kg CO2e / ton-km
  wasteKgPerYear: number;
  wasteCarbonFactor: number; // kg CO2e / kg industrial waste
  carbonPricePerTon: number; // $/tCO2e
  // Improvement scenario
  solarSharePct: number;
  processEnergyReductionPct: number;
  targetScrapRatePct: number;
  greenCapex: number;
}

const DEFAULT_SUSTAINABLE_INPUTS: SustainableInputs = {
  annualGoodUnits: 50000,
  scrapRatePct: 5,
  electricityKwh: 120000,
  gridCarbonFactor: 0.52,
  electricityCostPerKwh: 0.11,
  thermalFuelGj: 180,
  fuelCarbonFactor: 56.1,
  materialMassKgPerUnit: 1.2,
  recycledContentPct: 20,
  virginCarbonFactor: 2.8,
  recycledCarbonFactor: 0.7,
  materialCostPerKg: 2.4,
  transportDistanceKm: 250,
  transportCarbonFactor: 0.085,
  wasteKgPerYear: 1200,
  wasteCarbonFactor: 0.45,
  carbonPricePerTon: 45,
  solarSharePct: 30,
  processEnergyReductionPct: 15,
  targetScrapRatePct: 2.5,
  greenCapex: 45000,
};

interface ValidationIssue {
  field: keyof SustainableInputs;
  messageAr: string;
  messageEn: string;
}

export const SustainableIECalculator: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [inputs, setInputs] = useState<SustainableInputs>(DEFAULT_SUSTAINABLE_INPUTS);
  const [downloading, setDownloading] = useState(false);

  const updateField = (key: keyof SustainableInputs, rawValue: string) => {
    const trimmed = rawValue.trim();
    const num = Number(trimmed);
    setInputs((prev) => ({
      ...prev,
      [key]: trimmed === '' || !Number.isFinite(num) ? Number.NaN : num,
    }));
  };

  const validationIssues = useMemo<ValidationIssue[]>(() => {
    const issues: ValidationIssue[] = [];
    const checkFinite = (field: keyof SustainableInputs) => {
      if (!Number.isFinite(inputs[field])) {
        issues.push({
          field,
          messageAr: 'يرجى ملء جميع الحقول المطلوبة.',
          messageEn: 'Please fill in all required fields.',
        });
        return false;
      }
      return true;
    };

    if (checkFinite('annualGoodUnits') && inputs.annualGoodUnits <= 0) {
      issues.push({
        field: 'annualGoodUnits',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — عدد الوحدات السليمة السنوية يجب أن يكون > 0.',
        messageEn: 'Annual good units must be strictly greater than 0.',
      });
    }
    if (checkFinite('scrapRatePct') && (inputs.scrapRatePct < 0 || inputs.scrapRatePct >= 95)) {
      issues.push({
        field: 'scrapRatePct',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — نسبة الخردة الحالية يجب أن تقع بين 0% وأقل من 95%.',
        messageEn: 'Current scrap rate must be between 0% and < 95%.',
      });
    }
    if (checkFinite('electricityKwh') && inputs.electricityKwh < 0) {
      issues.push({
        field: 'electricityKwh',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — استهلاك الكهرباء السنوي لا يمكن أن يكون سالباً.',
        messageEn: 'Annual electricity consumption cannot be negative.',
      });
    }
    if (
      checkFinite('gridCarbonFactor') &&
      (inputs.gridCarbonFactor < 0 || inputs.gridCarbonFactor > 2.5)
    ) {
      issues.push({
        field: 'gridCarbonFactor',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — معامل انبعاث شبكة الكهرباء يجب أن يكون بين 0 و 2.5 kg CO₂e/kWh.',
        messageEn: 'Grid emission factor must be between 0 and 2.5 kg CO₂e/kWh.',
      });
    }
    if (checkFinite('electricityCostPerKwh') && inputs.electricityCostPerKwh < 0) {
      issues.push({
        field: 'electricityCostPerKwh',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — تعرفة الكهرباء لا يمكن أن تكون سالبة.',
        messageEn: 'Electricity tariff cannot be negative.',
      });
    }
    if (
      (checkFinite('thermalFuelGj') && inputs.thermalFuelGj < 0) ||
      (checkFinite('fuelCarbonFactor') && inputs.fuelCarbonFactor < 0)
    ) {
      issues.push({
        field: 'thermalFuelGj',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — كمية الوقود الحراري ومعامل انبعاثه يجب أن تكون ≥ 0.',
        messageEn: 'Thermal fuel consumption and emission factor must be non-negative.',
      });
    }
    if (checkFinite('materialMassKgPerUnit') && inputs.materialMassKgPerUnit <= 0) {
      issues.push({
        field: 'materialMassKgPerUnit',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — وزن المادة الصافي للوحدة يجب أن يكون > 0.',
        messageEn: 'Net material mass per unit must be greater than 0 kg.',
      });
    }
    if (
      checkFinite('recycledContentPct') &&
      (inputs.recycledContentPct < 0 || inputs.recycledContentPct > 100)
    ) {
      issues.push({
        field: 'recycledContentPct',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — نسبة المحتوى المعاد تدويره يجب أن تكون بين 0% و 100%.',
        messageEn: 'Recycled content percentage must be within [0%, 100%].',
      });
    }
    if (
      (checkFinite('virginCarbonFactor') && inputs.virginCarbonFactor < 0) ||
      (checkFinite('recycledCarbonFactor') && inputs.recycledCarbonFactor < 0) ||
      (checkFinite('materialCostPerKg') && inputs.materialCostPerKg < 0)
    ) {
      issues.push({
        field: 'virginCarbonFactor',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — معاملات انبعاث المواد وتكلفتها لا يمكن أن تكون سالبة.',
        messageEn: 'Material emission factors and unit costs cannot be negative.',
      });
    }
    if (
      (checkFinite('transportDistanceKm') && inputs.transportDistanceKm < 0) ||
      (checkFinite('transportCarbonFactor') && inputs.transportCarbonFactor < 0)
    ) {
      issues.push({
        field: 'transportDistanceKm',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — مسافة النقل ومعامل الشحن لا يمكن أن يكونا سالبين.',
        messageEn: 'Transport distance and freight emission factor must be non-negative.',
      });
    }
    if (checkFinite('solarSharePct') && (inputs.solarSharePct < 0 || inputs.solarSharePct > 100)) {
      issues.push({
        field: 'solarSharePct',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — نسبة الطاقة الشمسية (PV) يجب أن تكون بين 0% و 100%.',
        messageEn: 'Solar PV share must be between 0% and 100%.',
      });
    }
    if (
      checkFinite('processEnergyReductionPct') &&
      (inputs.processEnergyReductionPct < 0 || inputs.processEnergyReductionPct > 85)
    ) {
      issues.push({
        field: 'processEnergyReductionPct',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — نسبة خفض طاقة العملية يجب أن تكون بين 0% و 85%.',
        messageEn: 'Process energy reduction target must be between 0% and 85%.',
      });
    }
    if (
      checkFinite('targetScrapRatePct') &&
      (inputs.targetScrapRatePct < 0 ||
        (Number.isFinite(inputs.scrapRatePct) && inputs.targetScrapRatePct > inputs.scrapRatePct))
    ) {
      issues.push({
        field: 'targetScrapRatePct',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — نسبة الخردة المستهدفة يجب أن تكون ≥ 0 وألا تتجاوز الخردة الحالية.',
        messageEn: 'Target scrap rate must be >= 0% and <= current scrap rate.',
      });
    }
    if (checkFinite('greenCapex') && inputs.greenCapex < 0) {
      issues.push({
        field: 'greenCapex',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — التكلفة الاستثمارية للتحول الأخضر لا يمكن أن تكون سالبة.',
        messageEn: 'Green improvement CAPEX cannot be negative.',
      });
    }
    if (
      (checkFinite('wasteKgPerYear') && inputs.wasteKgPerYear < 0) ||
      (checkFinite('wasteCarbonFactor') && inputs.wasteCarbonFactor < 0)
    ) {
      issues.push({
        field: 'wasteKgPerYear',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — حجم النفايات ومعامل انبعاثها يجب أن تكون ≥ 0.',
        messageEn: 'Industrial waste volume and emission factor must be non-negative.',
      });
    }
    if (checkFinite('carbonPricePerTon') && inputs.carbonPricePerTon < 0) {
      issues.push({
        field: 'carbonPricePerTon',
        messageAr: 'تنبيه: البيانات المدخلة غير متسقة رياضياً — تسعير الكربون ($/tCO₂e) لا يمكن أن يكون سالباً.',
        messageEn: 'Carbon price ($/tCO₂e) cannot be negative.',
      });
    }
    return issues;
  }, [inputs]);

  const invalidFields = useMemo(
    () => new Set<keyof SustainableInputs>(validationIssues.map((v) => v.field)),
    [validationIssues]
  );

  const metrics = useMemo(() => {
    const units = Math.max(1, inputs.annualGoodUnits);
    const scrap = Math.min(0.94, Math.max(0, inputs.scrapRatePct / 100));
    const targetScrap = Math.min(scrap, Math.max(0, inputs.targetScrapRatePct / 100));
    const elec = Math.max(0, inputs.electricityKwh);
    const gridEf = Math.max(0, inputs.gridCarbonFactor);
    const elecCost = Math.max(0, inputs.electricityCostPerKwh);
    const fuelGj = Math.max(0, inputs.thermalFuelGj);
    const fuelEf = Math.max(0, inputs.fuelCarbonFactor);
    const netMass = Math.max(0.001, inputs.materialMassKgPerUnit);
    const recFrac = Math.min(1, Math.max(0, inputs.recycledContentPct / 100));
    const efVirgin = Math.max(0, inputs.virginCarbonFactor);
    const efRec = Math.max(0, inputs.recycledCarbonFactor);
    const matCostKg = Math.max(0, inputs.materialCostPerKg);
    const distKm = Math.max(0, inputs.transportDistanceKm);
    const trEf = Math.max(0, inputs.transportCarbonFactor);

    const solarFrac = Math.min(1, Math.max(0, inputs.solarSharePct / 100));
    const energyRedFrac = Math.min(0.85, Math.max(0, inputs.processEnergyReductionPct / 100));
    const capex = Math.max(0, inputs.greenCapex);
    const wasteKg = Math.max(0, inputs.wasteKgPerYear);
    const wasteEf = Math.max(0, inputs.wasteCarbonFactor);
    const carbonPrice = Math.max(0, inputs.carbonPricePerTon);

    // 1 GJ = 277.7778 kWh
    const fuelKwhEq = new Decimal(fuelGj).times(277.777778).toNumber();
    const totalEnergyKwhEq = new Decimal(elec).plus(fuelKwhEq).toNumber();
    const secKwhPerUnit = new Decimal(totalEnergyKwhEq).div(units).toNumber();

    // Blended material emission factor (kg CO2e / kg)
    const blendedMatEf = (1 - recFrac) * efVirgin + recFrac * efRec;

    // Gross material mass per good unit accounting for scrap yield loss
    const grossMassPerUnit = netMass / (1 - scrap);
    const scrapMassPerUnit = grossMassPerUnit - netMass;

    // Annual material tons (gross)
    const totalGrossMassKg = grossMassPerUnit * units;
    const totalGrossTons = totalGrossMassKg / 1000;

    // Baseline Annual Emissions in kg CO2e via Decimal.js (CO2e = Σ(Activity × Factor))
    const co2ElectricityKg = new Decimal(elec).times(gridEf).toNumber();
    const co2FuelKg = new Decimal(fuelGj).times(fuelEf).toNumber();
    const co2NetMaterialKg = new Decimal(netMass).times(units).times(blendedMatEf).toNumber();
    const co2ScrapMaterialKg = new Decimal(scrapMassPerUnit).times(units).times(blendedMatEf).toNumber();
    const co2MaterialTotalKg = new Decimal(co2NetMaterialKg).plus(co2ScrapMaterialKg).toNumber();
    const co2TransportKg = new Decimal(totalGrossTons).times(distKm).times(trEf).toNumber();
    const co2WasteKg = new Decimal(wasteKg).times(wasteEf).toNumber();

    const totalCo2Kg = new Decimal(co2ElectricityKg)
      .plus(co2FuelKg)
      .plus(co2MaterialTotalKg)
      .plus(co2TransportKg)
      .plus(co2WasteKg)
      .toNumber();
    const totalCo2Tons = new Decimal(totalCo2Kg).div(1000).toNumber();
    const carbonPerUnitKg = new Decimal(totalCo2Kg).div(units).toNumber();
    const annualCarbonCost = new Decimal(totalCo2Tons).times(carbonPrice).toNumber();

    // Improved Green Scenario
    const improvedElecTotalKwh = elec * (1 - energyRedFrac);
    const gridElecRemainingKwh = improvedElecTotalKwh * (1 - solarFrac);
    const improvedFuelGj = fuelGj * (1 - energyRedFrac);
    const improvedTotalEnergyKwhEq = improvedElecTotalKwh + improvedFuelGj * 277.777778;
    const improvedSec = improvedTotalEnergyKwhEq / units;

    const improvedGrossMassPerUnit = netMass / (1 - targetScrap);
    const improvedGrossTons = (improvedGrossMassPerUnit * units) / 1000;
    const scrapReductionRatio = scrap > 0 ? targetScrap / scrap : 1;
    const improvedCo2WasteKg = new Decimal(co2WasteKg).times(scrapReductionRatio).toNumber();

    const impCo2Elec = gridElecRemainingKwh * gridEf;
    const impCo2Fuel = improvedFuelGj * fuelEf;
    const impCo2Mat = improvedGrossMassPerUnit * units * blendedMatEf;
    const impCo2Tr = improvedGrossTons * distKm * trEf;
    const improvedTotalCo2Kg = new Decimal(impCo2Elec)
      .plus(impCo2Fuel)
      .plus(impCo2Mat)
      .plus(impCo2Tr)
      .plus(improvedCo2WasteKg)
      .toNumber();
    const improvedTotalCo2Tons = new Decimal(improvedTotalCo2Kg).div(1000).toNumber();
    const improvedCarbonPerUnitKg = new Decimal(improvedTotalCo2Kg).div(units).toNumber();

    const co2AbatementTons = Math.max(
      0,
      new Decimal(totalCo2Tons).minus(improvedTotalCo2Tons).toNumber()
    );
    const co2AbatementPct =
      totalCo2Tons > 0 ? new Decimal(co2AbatementTons).div(totalCo2Tons).times(100).toNumber() : 0;
    const carbonCostSavings = new Decimal(co2AbatementTons).times(carbonPrice).toNumber();

    // Annual Savings ($/yr): avoided electricity + avoided scrap raw material + carbon cost savings
    const annualElecSavings = (elec - gridElecRemainingKwh) * elecCost;
    const avoidedScrapMassKg = (grossMassPerUnit - improvedGrossMassPerUnit) * units;
    const annualScrapMaterialSavings = avoidedScrapMassKg * matCostKg;
    const totalAnnualSavings = new Decimal(annualElecSavings)
      .plus(annualScrapMaterialSavings)
      .plus(carbonCostSavings)
      .toNumber();
    const simpleGreenPaybackYears =
      totalAnnualSavings > 0 ? capex / totalAnnualSavings : Number.POSITIVE_INFINITY;

    const hotspots = [
      {
        id: 'material-net',
        labelAr: 'المواد الخام الصافية (Embodied Net)',
        labelEn: 'Net Embodied Materials',
        tons: co2NetMaterialKg / 1000,
        color: '#122D4A',
      },
      {
        id: 'electricity',
        labelAr: 'الكهرباء الصناعية (Scope 2)',
        labelEn: 'Grid Electricity (Scope 2)',
        tons: co2ElectricityKg / 1000,
        color: '#0B5394',
      },
      {
        id: 'fuel',
        labelAr: 'الوقود الحراري (Scope 1)',
        labelEn: 'Thermal Fuel (Scope 1)',
        tons: co2FuelKg / 1000,
        color: '#9E7823',
      },
      {
        id: 'scrap-waste',
        labelAr: 'فاقد الخردة غير المستغل (Scrap Waste)',
        labelEn: 'Scrap Yield Carbon Penalty',
        tons: co2ScrapMaterialKg / 1000,
        color: '#C5221F',
      },
      {
        id: 'waste-disposal',
        labelAr: 'معالجة النفايات الصناعية (Waste Disposal)',
        labelEn: 'Industrial Waste Disposal',
        tons: co2WasteKg / 1000,
        color: '#6B7280',
      },
      {
        id: 'transport',
        labelAr: 'النقل واللوجستيات الواردة',
        labelEn: 'Inbound Freight Transport',
        tons: co2TransportKg / 1000,
        color: '#137333',
      },
    ];

    return {
      totalEnergyKwhEq,
      secKwhPerUnit,
      improvedSec,
      grossMassPerUnit,
      totalCo2Tons,
      carbonPerUnitKg,
      annualCarbonCost,
      carbonCostSavings,
      improvedTotalCo2Tons,
      improvedCarbonPerUnitKg,
      co2AbatementTons,
      co2AbatementPct,
      annualElecSavings,
      annualScrapMaterialSavings,
      totalAnnualSavings,
      simpleGreenPaybackYears,
      hotspots,
    };
  }, [inputs]);

  const sustainableChkReport = useMemo(() => {
    return buildChkSuite([
      evaluateChk04UnitConsistency({
        inputUnitLabelAr: 'كيلوواط/ساعة + جيجاجول + كجم مواد/نفايات',
        inputUnitLabelEn: 'kWh + GJ Thermal + kg Material/Waste',
        normalizedUnitLabelAr: 'مكافئ kWh و طن CO₂e',
        normalizedUnitLabelEn: 'kWh-eq & metric tCO₂e',
        isNormalized: validationIssues.length === 0,
      }),
      evaluateChk05NonNegativity([
        { labelAr: 'الإنتاج السنوي', labelEn: 'Annual Good Units', value: inputs.annualGoodUnits, strictlyPositive: true },
        { labelAr: 'استهلاك الكهرباء', labelEn: 'Electricity kWh', value: inputs.electricityKwh },
        { labelAr: 'حجم النفايات', labelEn: 'Waste Volume (kg)', value: inputs.wasteKgPerYear },
        { labelAr: 'تسعير الكربون', labelEn: 'Carbon Price', value: inputs.carbonPricePerTon },
        { labelAr: 'الاستثمار الأخضر', labelEn: 'Green CAPEX', value: inputs.greenCapex },
      ]),
    ]);
  }, [inputs, validationIssues.length]);

  const handleDownloadWorkbook = async () => {
    const spec = IE_EXCEL_TEMPLATES.find((t) => t.presetType === 'sustainable-lca');
    if (!spec) return;
    try {
      setDownloading(true);
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloading(false);
    }
  };

  const inputClass = (field: keyof SustainableInputs) =>
    `w-full px-3 py-2 text-xs font-mono-num font-bold focus:outline-none transition-colors border ${
      invalidFields.has(field)
        ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
        : 'bg-[#EEF4FB] border-[#C9DCF0] text-[#0B5394] focus:border-[#122D4A]'
    }`;

  return (
    <div className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#137333]">
            <Leaf className="w-3.5 h-3.5" />
            <span className="font-mono-num">
              {isAr
                ? '2.5 · الهندسة الصناعية المستدامة (ISO 14040 / SDG 9 & 12)'
                : '2.5 · Sustainable IE (ISO 14040 / SDG 9 & 12)'}
            </span>
          </div>
          <h3 className="text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'حاسبة كفاءة الطاقة الصناعية وتحليل دورة الحياة المبسطة (LCA)'
              : 'Process Energy Efficiency & Simplified Life Cycle Assessment (LCA)'}
          </h3>
          <p className="text-xs text-[#4A5E73] max-w-[78ch] leading-relaxed">
            {isAr
              ? 'أداة هندسية للمشاريع الصغيرة والمتوسطة لحساب كثافة الطاقة (SEC)، البصمة الكربونية Gate-to-Gate لكل وحدة سليمة، كشف هدر الخردة الكربوني، وتقييم جدوى الطاقة الشمسية وتحسين الكفاءة.'
              : 'SME industrial engineering studio computing Specific Energy Consumption (SEC), Gate-to-Gate carbon intensity per good unit, scrap carbon penalty, and solar/efficiency abatement payback.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="sustainable-ie" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'حاسبة كفاءة الطاقة الصناعية وتحليل دورة الحياة المبسطة (LCA)'
                : 'Process Energy Efficiency & Simplified LCA'
            }
            fileName="sustainable-ie-lca-audit"
            isValid={validationIssues.length === 0}
            mandatoryValues={Object.values(inputs)}
            inputs={[
              {
                label: isAr ? 'الإنتاج السليم السنوي' : 'Annual Good Units',
                value: inputs.annualGoodUnits,
              },
              {
                label: isAr ? 'نسبة الخردة الحالية (%)' : 'Current Scrap Rate (%)',
                value: `${inputs.scrapRatePct}%`,
              },
              {
                label: isAr ? 'استهلاك الكهرباء (kWh/yr)' : 'Electricity (kWh/yr)',
                value: inputs.electricityKwh,
              },
              {
                label: isAr ? 'معامل شبكة الكهرباء (kg CO₂e/kWh)' : 'Grid Factor',
                value: inputs.gridCarbonFactor,
              },
              {
                label: isAr ? 'الوقود الحراري (GJ/yr)' : 'Thermal Fuel (GJ/yr)',
                value: inputs.thermalFuelGj,
              },
              {
                label: isAr ? 'وزن الوحدة الصافي (kg)' : 'Net Unit Mass (kg)',
                value: inputs.materialMassKgPerUnit,
              },
              {
                label: isAr ? 'المحتوى المعاد تدويره (%)' : 'Recycled Content (%)',
                value: `${inputs.recycledContentPct}%`,
              },
              {
                label: isAr ? 'حصة الطاقة الشمسية المستهدفة (%)' : 'Target Solar PV (%)',
                value: `${inputs.solarSharePct}%`,
              },
              {
                label: isAr ? 'استثمار التحول الأخضر ($)' : 'Green CAPEX ($)',
                value: `$${inputs.greenCapex.toLocaleString('en-US')}`,
              },
            ]}
            equations={[
              {
                name: 'Specific Energy Consumption (SEC)',
                formula: 'SEC = (Electricity_kWh + Fuel_GJ × 277.78) / Annual Good Units',
              },
              {
                name: 'Blended Material Emission & Scrap Penalty',
                formula: 'Gross Mass = Net Mass / (1 - Scrap%), CO2_mat = Gross Mass × [(1-r)·EF_virgin + r·EF_rec]',
              },
              {
                name: 'Simple Green Payback',
                formula: 'Payback (yrs) = Green CAPEX / (Avoided Grid Elec Cost + Avoided Scrap Cost)',
              },
            ]}
            results={[
              {
                label: isAr ? 'كثافة الطاقة SEC (الأساس)' : 'Baseline SEC',
                value: `${metrics.secKwhPerUnit.toFixed(2)} kWh/u`,
              },
              {
                label: isAr ? 'كثافة الطاقة بعد التحسين' : 'Improved SEC',
                value: `${metrics.improvedSec.toFixed(2)} kWh/u`,
              },
              {
                label: isAr ? 'إجمالي الانبعاثات السنوية' : 'Baseline Annual Footprint',
                value: `${metrics.totalCo2Tons.toFixed(2)} tCO₂e/yr`,
              },
              {
                label: isAr ? 'تكلفة الكربون السنوية' : 'Annual Carbon Cost',
                value: `$${metrics.annualCarbonCost.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr`,
              },
              {
                label: isAr ? 'البصمة الكربونية للوحدة' : 'Carbon Intensity / Unit',
                value: `${metrics.carbonPerUnitKg.toFixed(3)} kg CO₂e/u`,
              },
              {
                label: isAr ? 'الخفض الكربوني المتوقع' : 'Expected CO₂ Abatement',
                value: `${metrics.co2AbatementTons.toFixed(2)} t (${metrics.co2AbatementPct.toFixed(1)}%)`,
              },
              {
                label: isAr ? 'فترة الاسترداد البسيطة' : 'Simple Green Payback',
                value: Number.isFinite(metrics.simpleGreenPaybackYears)
                  ? `${metrics.simpleGreenPaybackYears.toFixed(2)} ${isAr ? 'سنة' : 'yrs'}`
                  : 'N/A',
              },
            ]}
            interpretation={
              isAr
                ? `يبلغ الأثر الكربوني الحالي ${metrics.totalCo2Tons.toFixed(1)} طن CO₂e سنوياً بمعدل ${metrics.carbonPerUnitKg.toFixed(2)} كجم للوحدة. يخفض سيناريو التحسين المستدام الانبعاثات بنسبة ${metrics.co2AbatementPct.toFixed(1)}% مع وفر سنوي $${metrics.totalAnnualSavings.toFixed(0)}.`
                : `Current annual footprint is ${metrics.totalCo2Tons.toFixed(1)} tCO₂e (${metrics.carbonPerUnitKg.toFixed(2)} kg/unit). The green scenario abates ${metrics.co2AbatementPct.toFixed(1)}% emissions with $${metrics.totalAnnualSavings.toFixed(0)}/yr savings.`
            }
          />
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadWorkbook}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5A27] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {downloading
                ? isAr
                  ? 'جارٍ التوليد...'
                  : 'Generating...'
                : isAr
                ? 'تحميل نموذج Excel'
                : 'Download .xlsx'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setInputs(DEFAULT_SUSTAINABLE_INPUTS)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] text-[#122D4A] hover:border-[#122D4A] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'القيم المرجعية' : 'Reset Benchmark'}</span>
          </button>
        </div>
      </div>

      {/* V&V Audit Strip */}
      <VVCertificateStrip toolId="sustainable-ie" />

      {/* Documented Self-Check Sheet (CHK Sheet) */}
      <ChkSheetPanel report={sustainableChkReport} compact />

      {/* Inline Validation Alert Banner */}
      {validationIssues.length > 0 && (
        <div
          role="alert"
          className="bg-[#FCE8E6] border border-[#F5C2C0] p-4 space-y-1.5 text-xs text-[#C5221F]"
        >
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? `تنبيه التحقق الهندسي من المدخلات (${validationIssues.length} مخالفة):`
                : `Engineering Input Validation Warning (${validationIssues.length} issue${validationIssues.length > 1 ? 's' : ''}):`}
            </span>
          </div>
          <ul className="list-disc ps-6 space-y-0.5 text-[11.5px] font-medium">
            {validationIssues.map((issue, idx) => (
              <li key={idx}>{isAr ? issue.messageAr : issue.messageEn}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Inputs + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Structured Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Group A: Production & Energy */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
              <Zap className="w-3.5 h-3.5 text-[#0B5394]" />
              <span>
                {isAr
                  ? '1. الإنتاج واستهلاك الطاقة (Scope 1 & 2)'
                  : '1. Production Volume & Process Energy (Scope 1 & 2)'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'الإنتاج السليم السنوي (وحدة)' : 'Annual Good Units'}
                </label>
                <input
                  type="number"
                  min={1}
                  step={500}
                  value={Number.isFinite(inputs.annualGoodUnits) ? inputs.annualGoodUnits : ''}
                  onChange={(e) => updateField('annualGoodUnits', e.target.value)}
                  className={inputClass('annualGoodUnits')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'نسبة الخردة والفاقد (%)' : 'Scrap / Reject Rate (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={94}
                  step={0.5}
                  value={Number.isFinite(inputs.scrapRatePct) ? inputs.scrapRatePct : ''}
                  onChange={(e) => updateField('scrapRatePct', e.target.value)}
                  className={inputClass('scrapRatePct')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'استهلاك الكهرباء (kWh/سنة)' : 'Electricity (kWh/yr)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={Number.isFinite(inputs.electricityKwh) ? inputs.electricityKwh : ''}
                  onChange={(e) => updateField('electricityKwh', e.target.value)}
                  className={inputClass('electricityKwh')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'معامل شبكة الكهرباء (kg/kWh)' : 'Grid Factor (kg CO₂e/kWh)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={2.5}
                  step={0.01}
                  value={Number.isFinite(inputs.gridCarbonFactor) ? inputs.gridCarbonFactor : ''}
                  onChange={(e) => updateField('gridCarbonFactor', e.target.value)}
                  className={inputClass('gridCarbonFactor')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'الوقود الحراري (GJ/سنة)' : 'Thermal Fuel (GJ/yr)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={Number.isFinite(inputs.thermalFuelGj) ? inputs.thermalFuelGj : ''}
                  onChange={(e) => updateField('thermalFuelGj', e.target.value)}
                  className={inputClass('thermalFuelGj')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'سعر الكهرباء ($/kWh)' : 'Electricity Tariff ($/kWh)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={
                    Number.isFinite(inputs.electricityCostPerKwh) ? inputs.electricityCostPerKwh : ''
                  }
                  onChange={(e) => updateField('electricityCostPerKwh', e.target.value)}
                  className={inputClass('electricityCostPerKwh')}
                />
              </div>
            </div>
          </div>

          {/* Group B: Material LCA & Logistics */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
              <Factory className="w-3.5 h-3.5 text-[#9E7823]" />
              <span>
                {isAr
                  ? '2. بصمة المواد الخام والنقل (Embodied LCA)'
                  : '2. Embodied Materials & Inbound Freight LCA'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'وزن الوحدة الصافي (kg)' : 'Net Unit Mass (kg)'}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step={0.1}
                  value={
                    Number.isFinite(inputs.materialMassKgPerUnit) ? inputs.materialMassKgPerUnit : ''
                  }
                  onChange={(e) => updateField('materialMassKgPerUnit', e.target.value)}
                  className={inputClass('materialMassKgPerUnit')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'المحتوى المعاد تدويره (%)' : 'Recycled Content (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  value={Number.isFinite(inputs.recycledContentPct) ? inputs.recycledContentPct : ''}
                  onChange={(e) => updateField('recycledContentPct', e.target.value)}
                  className={inputClass('recycledContentPct')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'سعر الخام ($/kg)' : 'Material Cost ($/kg)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={Number.isFinite(inputs.materialCostPerKg) ? inputs.materialCostPerKg : ''}
                  onChange={(e) => updateField('materialCostPerKg', e.target.value)}
                  className={inputClass('materialCostPerKg')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'بصمة الخام البكر (kg/kg)' : 'Virgin Factor (kg CO₂e/kg)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={Number.isFinite(inputs.virginCarbonFactor) ? inputs.virginCarbonFactor : ''}
                  onChange={(e) => updateField('virginCarbonFactor', e.target.value)}
                  className={inputClass('virginCarbonFactor')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'بصمة المعاد تدويره (kg/kg)' : 'Recycled Factor (kg CO₂e/kg)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={
                    Number.isFinite(inputs.recycledCarbonFactor) ? inputs.recycledCarbonFactor : ''
                  }
                  onChange={(e) => updateField('recycledCarbonFactor', e.target.value)}
                  className={inputClass('recycledCarbonFactor')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'مسافة النقل الوارد (km)' : 'Inbound Freight Dist. (km)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={
                    Number.isFinite(inputs.transportDistanceKm) ? inputs.transportDistanceKm : ''
                  }
                  onChange={(e) => updateField('transportDistanceKm', e.target.value)}
                  className={inputClass('transportDistanceKm')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'حجم النفايات السنوي (kg)' : 'Annual Waste Volume (kg)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={Number.isFinite(inputs.wasteKgPerYear) ? inputs.wasteKgPerYear : ''}
                  onChange={(e) => updateField('wasteKgPerYear', e.target.value)}
                  className={inputClass('wasteKgPerYear')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'معامل انبعاث النفايات (kg/kg)' : 'Waste Factor (kg CO₂e/kg)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.05}
                  value={Number.isFinite(inputs.wasteCarbonFactor) ? inputs.wasteCarbonFactor : ''}
                  onChange={(e) => updateField('wasteCarbonFactor', e.target.value)}
                  className={inputClass('wasteCarbonFactor')}
                />
              </div>
            </div>
          </div>

          {/* Group C: Decarbonization & Efficiency Action Plan */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#137333]">
              <Sun className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? '3. سيناريو التحسين المستدام وتسعير الكربون (SDG 9 & 12)'
                  : '3. Sustainable Decarbonization & Carbon Price (SDG 9 & 12)'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'حصة الطاقة الشمسية (%)' : 'Solar PV Share (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  value={Number.isFinite(inputs.solarSharePct) ? inputs.solarSharePct : ''}
                  onChange={(e) => updateField('solarSharePct', e.target.value)}
                  className={inputClass('solarSharePct')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'خفض طاقة العملية (%)' : 'Energy Saving (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={85}
                  step={1}
                  value={
                    Number.isFinite(inputs.processEnergyReductionPct)
                      ? inputs.processEnergyReductionPct
                      : ''
                  }
                  onChange={(e) => updateField('processEnergyReductionPct', e.target.value)}
                  className={inputClass('processEnergyReductionPct')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'الخردة المستهدفة (%)' : 'Target Scrap (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={Number.isFinite(inputs.scrapRatePct) ? inputs.scrapRatePct : undefined}
                  step={0.5}
                  value={Number.isFinite(inputs.targetScrapRatePct) ? inputs.targetScrapRatePct : ''}
                  onChange={(e) => updateField('targetScrapRatePct', e.target.value)}
                  className={inputClass('targetScrapRatePct')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'سعر الكربون ($/tCO₂e)' : 'Carbon Price ($/t)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={Number.isFinite(inputs.carbonPricePerTon) ? inputs.carbonPricePerTon : ''}
                  onChange={(e) => updateField('carbonPricePerTon', e.target.value)}
                  className={inputClass('carbonPricePerTon')}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                  {isAr ? 'استثمار التحول ($)' : 'Green CAPEX ($)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={Number.isFinite(inputs.greenCapex) ? inputs.greenCapex : ''}
                  onChange={(e) => updateField('greenCapex', e.target.value)}
                  className={inputClass('greenCapex')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: KPI Results & LCA Breakdown (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {validationIssues.length > 0 ? (
            <div className="bg-[#FCE8E6] border border-[#F5C2C0] p-5 text-xs text-[#C5221F] font-semibold flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isAr
                  ? 'تم إيقاف الحسابات وعرض النتائج لحين تصحيح المدخلات المظللة بالأحمر.'
                  : 'Calculations are halted until the highlighted input constraints are resolved.'}
              </span>
            </div>
          ) : (
            <>
              {/* Primary KPI Tiles */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
                  <div className="text-[11px] font-semibold text-[#5A6B7C] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#9E7823]" />
                    <span>{isAr ? 'كثافة الطاقة SEC' : 'Specific Energy (SEC)'}</span>
                  </div>
                  <div className="text-xl font-bold font-mono-num text-[#122D4A] mt-1">
                    {metrics.secKwhPerUnit.toFixed(2)}{' '}
                    <span className="text-xs font-normal text-[#5A6B7C]">kWh/u</span>
                  </div>
                  <div className="text-[11px] text-[#137333] font-mono-num mt-0.5">
                    {isAr ? 'بعد التحسين:' : 'Target:'} {metrics.improvedSec.toFixed(2)} kWh/u
                  </div>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
                  <div className="text-[11px] font-semibold text-[#5A6B7C]">
                    {isAr ? 'البصمة الكربونية للوحدة' : 'Carbon Intensity / Unit'}
                  </div>
                  <div className="text-xl font-bold font-mono-num text-[#122D4A] mt-1">
                    {metrics.carbonPerUnitKg.toFixed(2)}{' '}
                    <span className="text-xs font-normal text-[#5A6B7C]">kg CO₂e</span>
                  </div>
                  <div className="text-[11px] text-[#137333] font-mono-num mt-0.5">
                    {isAr ? 'المستهدف:' : 'Improved:'} {metrics.improvedCarbonPerUnitKg.toFixed(2)} kg
                  </div>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
                  <div className="text-[11px] font-semibold text-[#5A6B7C]">
                    {isAr ? 'إجمالي الانبعاثات وتكلفة الكربون' : 'Footprint & Carbon Cost'}
                  </div>
                  <div className="text-xl font-bold font-mono-num text-[#122D4A] mt-1">
                    {metrics.totalCo2Tons.toFixed(1)}{' '}
                    <span className="text-xs font-normal text-[#5A6B7C]">tCO₂e/yr</span>
                  </div>
                  <div className="text-[11px] text-[#9E7823] font-bold font-mono-num mt-0.5">
                    {isAr ? 'تكلفة الكربون:' : 'Carbon Cost:'} $
                    {metrics.annualCarbonCost.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}
                    /yr
                  </div>
                </div>

                <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-4">
                  <div className="text-[11px] font-bold text-[#137333]">
                    {isAr ? 'الوفورات السنوية والاسترداد' : 'Abatement & Green Payback'}
                  </div>
                  <div className="text-xl font-bold font-mono-num text-[#137333] mt-1">
                    -{metrics.co2AbatementTons.toFixed(1)} t ({metrics.co2AbatementPct.toFixed(1)}%)
                  </div>
                  <div className="text-[11px] text-[#0F5223] font-mono-num mt-0.5">
                    ${metrics.totalAnnualSavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    /yr ·{' '}
                    {Number.isFinite(metrics.simpleGreenPaybackYears)
                      ? `${metrics.simpleGreenPaybackYears.toFixed(2)} ${isAr ? 'سنة' : 'yrs'}`
                      : 'N/A'}
                  </div>
                </div>
              </div>

              {/* LCA Hotspot Breakdown */}
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#122D4A]">
                  <span>
                    {isAr
                      ? 'توزيع بؤر البصمة الكربونية (LCA Hotspots)'
                      : 'Gate-to-Gate LCA Carbon Hotspots'}
                  </span>
                  <span className="font-mono-num text-[#5A6B7C]">
                    {metrics.totalCo2Tons.toFixed(2)} tCO₂e
                  </span>
                </div>

                <div className="space-y-2.5">
                  {metrics.hotspots.map((hs) => {
                    const pct =
                      metrics.totalCo2Tons > 0 ? (hs.tons / metrics.totalCo2Tons) * 100 : 0;
                    return (
                      <div key={hs.id} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[#122D4A]">
                            {isAr ? hs.labelAr : hs.labelEn}
                          </span>
                          <span className="font-mono-num font-bold text-[#122D4A]">
                            {hs.tons.toFixed(2)} t ({pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 bg-[#E8E5DC] overflow-hidden">
                          <div
                            className="h-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, pct))}%`,
                              backgroundColor: hs.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* SDG Alignment Note */}
          <div className="bg-white border border-[#E3E0D8] p-3.5 text-[11.5px] text-[#4A5E73] leading-relaxed">
            <span className="font-bold text-[#122D4A]">
              {isAr ? 'مواءمة أهداف التنمية المستدامة (SDGs): ' : 'UN SDG Alignment: '}
            </span>
            {isAr
              ? 'يربط هذا النموذج مؤشرات الهندسة الصناعية مباشرة بالهدف 9 (الصناعة المستدامة)، الهدف 12 (الاستهلاك والإنتاج المسؤول)، والهدف 13 (خفض الانبعاثات عبر الطاقة النظيفة).'
              : 'Directly links shop-floor IE metrics to SDG 9 (Sustainable Industry), SDG 12 (Resource Efficiency & Zero-Scrap), and SDG 13 (Climate Decarbonization).'}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';
import {
  ABC_XYZ_POLICIES,
  ABC_XYZ_SAMPLE_SKUS,
  type AbcClass,
  type AbcXyzCode,
  type XyzClass,
  computeCombinedSafetyStock,
  evaluateAbcXyzPortfolio,
  normalInv,
} from '../utils/abcXyzInventory';

const MATRIX_ROWS: { abc: AbcClass; labelAr: string; labelEn: string }[] = [
  { abc: 'A', labelAr: 'A · قيمة عالية (≤80%)', labelEn: 'A · High Value (≤80%)' },
  { abc: 'B', labelAr: 'B · قيمة متوسطة (80–95%)', labelEn: 'B · Mid Value (80–95%)' },
  { abc: 'C', labelAr: 'C · قيمة منخفضة (>95%)', labelEn: 'C · Low Value (>95%)' },
];

const MATRIX_COLS: { xyz: XyzClass; labelAr: string; labelEn: string }[] = [
  { xyz: 'X', labelAr: 'X · مستقر (CV < 0.50)', labelEn: 'X · Stable (CV < 0.50)' },
  { xyz: 'Y', labelAr: 'Y · متذبذب (0.50–1.00)', labelEn: 'Y · Fluctuating (0.50–1.00)' },
  { xyz: 'Z', labelAr: 'Z · متقطع (CV > 1.00)', labelEn: 'Z · Erratic (CV > 1.00)' },
];

function getCellSurfaceClass(code: AbcXyzCode, selected: boolean): string {
  const baseRing = selected ? 'ring-2 ring-[#122D4A] border-[#122D4A]' : 'border-[#E3E0D8]';
  switch (code) {
    case 'AX':
    case 'AY':
    case 'BX':
      return `bg-[#E6F4EA] text-[#137333] ${baseRing}`;
    case 'AZ':
    case 'BY':
    case 'CX':
      return `bg-[#FFF8E1] text-[#8A6100] ${baseRing}`;
    case 'BZ':
    case 'CY':
      return `bg-[#FEF3C7] text-[#92400E] ${baseRing}`;
    case 'CZ':
      return `bg-[#FCE8E6] text-[#C5221F] ${baseRing}`;
  }
}

export const AbcXyzInventoryStudio: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [selectedCode, setSelectedCode] = useState<AbcXyzCode>('AX');
  const [filterBySelected, setFilterBySelected] = useState(false);
  const [onlyReorderAlerts, setOnlyReorderAlerts] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Editable Available Stock per SKU for interactive ROP trigger testing
  const [stockOverrides, setStockOverrides] = useState<Record<string, number>>(() =>
    Object.fromEntries(ABC_XYZ_SAMPLE_SKUS.map((s) => [s.sku, s.availableStock]))
  );

  // Interactive Combined Variability SS & ROP Calculator State
  const [calcServicePct, setCalcServicePct] = useState<number>(98);
  const [calcDailyMean, setCalcDailyMean] = useState<number>(4.8);
  const [calcDailySd, setCalcDailySd] = useState<number>(1.8);
  const [calcLeadTime, setCalcLeadTime] = useState<number>(12);
  const [calcLeadTimeSd, setCalcLeadTimeSd] = useState<number>(2.5);

  const portfolio = useMemo(() => {
    const skusWithStock = ABC_XYZ_SAMPLE_SKUS.map((s) => ({
      ...s,
      availableStock: stockOverrides[s.sku] ?? s.availableStock,
    }));
    return evaluateAbcXyzPortfolio(skusWithStock);
  }, [stockOverrides]);

  const totalPortfolioValue = useMemo(
    () => portfolio.reduce((acc, s) => acc + s.annualValue, 0),
    [portfolio]
  );

  const segmentStats = useMemo(() => {
    const map = new Map<
      AbcXyzCode,
      { count: number; value: number; pct: number; ssUnits: number }
    >();
    ABC_XYZ_POLICIES.forEach((p) =>
      map.set(p.code, { count: 0, value: 0, pct: 0, ssUnits: 0 })
    );
    portfolio.forEach((row) => {
      const cur = map.get(row.code)!;
      cur.count += 1;
      cur.value += row.annualValue;
      cur.ssUnits += row.safetyStock;
    });
    map.forEach((v) => {
      v.pct = totalPortfolioValue > 0 ? (v.value / totalPortfolioValue) * 100 : 0;
    });
    return map;
  }, [portfolio, totalPortfolioValue]);

  const selectedPolicy = useMemo(
    () => ABC_XYZ_POLICIES.find((p) => p.code === selectedCode) ?? ABC_XYZ_POLICIES[0],
    [selectedCode]
  );

  const calcZ = useMemo(() => normalInv(calcServicePct / 100), [calcServicePct]);
  const calcRes = useMemo(
    () =>
      computeCombinedSafetyStock({
        zScore: calcZ,
        dailyMean: calcDailyMean,
        dailySd: calcDailySd,
        leadTimeDays: calcLeadTime,
        leadTimeStdDev: calcLeadTimeSd,
      }),
    [calcZ, calcDailyMean, calcDailySd, calcLeadTime, calcLeadTimeSd]
  );

  const demandVarShare = useMemo(() => {
    const dPart = calcLeadTime * calcDailySd * calcDailySd;
    const lPart = calcDailyMean * calcDailyMean * calcLeadTimeSd * calcLeadTimeSd;
    const total = dPart + lPart;
    return total > 0 ? (dPart / total) * 100 : 50;
  }, [calcLeadTime, calcDailySd, calcDailyMean, calcLeadTimeSd]);

  const visibleRows = useMemo(() => {
    return portfolio.filter((row) => {
      if (filterBySelected && row.code !== selectedCode) return false;
      if (onlyReorderAlerts && row.status !== 'ORDER NOW') return false;
      return true;
    });
  }, [portfolio, filterBySelected, selectedCode, onlyReorderAlerts]);

  const reorderCount = useMemo(
    () => portfolio.filter((r) => r.status === 'ORDER NOW').length,
    [portfolio]
  );

  const handleDownloadWorkbook = async () => {
    const spec = IE_EXCEL_TEMPLATES.find((tpl) => tpl.id === 'inventory-abc-xyz-rop');
    if (!spec) return;
    try {
      setDownloading(true);
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloading(false);
    }
  };

  const resetSampleStocks = () => {
    setStockOverrides(
      Object.fromEntries(ABC_XYZ_SAMPLE_SKUS.map((s) => [s.sku, s.availableStock]))
    );
  };

  return (
    <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-8">
      {/* Header & Reference Diagram Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6 border-b border-[#EFECE4] items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
              <Layers className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? '3.1 تصنيف المخزون ثنائي الأبعاد ABC-XYZ ومخزون الأمان'
                  : '3.1 2D ABC-XYZ Inventory Matrix, Safety Stock & ROP'}
              </span>
            </div>
            <h2
              style={{ textWrap: 'balance' }}
              className="text-xl sm:text-2xl font-bold text-[#122D4A]"
            >
              {isAr
                ? 'مصفوفة ABC-XYZ وحساب مخزون الأمان المجمع ونقطة إعادة الطلب (ROP)'
                : '2D ABC-XYZ Portfolio Matrix, Combined-Variability Safety Stock & ROP'}
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'يدمج هذا النموذج بين الأهمية المالية السنوية (ABC) ومعامل الاختلاف لتذبذب الطلب (XYZ = σ/μ)، ثم يترجم كل خلية من المصفوفة التسع إلى مستوى خدمة مستهدف ومعامل أمان Z لحساب مخزون الأمان المجمع الذي يغطي تقلب الطلب وتأخر الموردين معاً.'
                : 'Combines annual consumption value (ABC) with demand volatility (XYZ via CV = σ/μ) across 9 strategic segments, translating each cell into a target service level Z-score and combined demand + lead-time Safety Stock and Reorder Point.'}
            </p>
          </div>

          {/* Core Engineering Formula Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
            <div>
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'معامل التذبذب (XYZ)' : 'Volatility Ratio (XYZ)'}
              </div>
              <code dir="ltr" className="text-xs font-mono-num font-bold text-[#122D4A]">
                CV = σ_m / μ_m
              </code>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'مخزون الأمان المجمع' : 'Combined Safety Stock'}
              </div>
              <code dir="ltr" className="text-xs font-mono-num font-bold text-[#122D4A]">
                SS = ⌈Z·√(L·σ_d² + d̄²·σ_L²)⌉
              </code>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'نقطة إعادة الطلب' : 'Reorder Point (ROP)'}
              </div>
              <code dir="ltr" className="text-xs font-mono-num font-bold text-[#137333]">
                ROP = ⌈d̄·L + SS⌉
              </code>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MethodologyTransparencyButton toolId="abc-xyz" />
            <AuditReportExportButton
              variant="compact"
              toolName={
                isAr
                  ? 'مصفوفة ABC-XYZ وحساب مخزون الأمان المجمع ونقطة إعادة الطلب (ROP)'
                  : '2D ABC-XYZ Portfolio & Combined Variability Safety Stock'
              }
              fileName="abc-xyz-inventory-audit"
              isValid={
                Number.isFinite(calcServicePct) &&
                calcServicePct >= 50 &&
                calcServicePct <= 99.9 &&
                Number.isFinite(calcDailyMean) &&
                calcDailyMean >= 0 &&
                Number.isFinite(calcDailySd) &&
                calcDailySd >= 0 &&
                Number.isFinite(calcLeadTime) &&
                calcLeadTime >= 0 &&
                Number.isFinite(calcLeadTimeSd) &&
                calcLeadTimeSd >= 0
              }
              mandatoryValues={[
                calcServicePct,
                calcDailyMean,
                calcDailySd,
                calcLeadTime,
                calcLeadTimeSd,
              ]}
              inputs={[
                { label: isAr ? 'الفئة المختارة' : 'Selected Segment', value: selectedPolicy.code },
                { label: isAr ? 'مستوى الخدمة المستهدف (%)' : 'Service Level (%)', value: `${calcServicePct}%` },
                { label: isAr ? 'الطلب اليومي المتوسط (d̄)' : 'Daily Mean Demand (d̄)', value: calcDailyMean },
                { label: isAr ? 'انحراف الطلب اليومي (σ_d)' : 'Daily Demand SD (σ_d)', value: calcDailySd },
                { label: isAr ? 'متوسط مهلة التوريد (L)' : 'Lead Time (L days)', value: calcLeadTime },
                { label: isAr ? 'انحراف مهلة التوريد (σ_L)' : 'LT Std Dev (σ_L)', value: calcLeadTimeSd },
              ]}
              equations={[
                { name: 'Coefficient of Variation (XYZ)', formula: 'CV = σ_m / μ_m' },
                { name: 'Combined Safety Stock', formula: 'SS = ⌈Z · √(L · σ_d² + d̄² · σ_L²)⌉' },
                { name: 'Reorder Point (ROP)', formula: 'ROP = ⌈d̄ · L + SS⌉' },
              ]}
              results={[
                { label: isAr ? 'معامل Z القياسي' : 'Normal Z-Score', value: calcZ.toFixed(3) },
                { label: isAr ? 'مخزون الأمان المطلوب (SS)' : 'Safety Stock (SS)', value: calcRes.safetyStock },
                { label: isAr ? 'نقطة إعادة الطلب (ROP)' : 'Reorder Point (ROP)', value: calcRes.rop },
                { label: isAr ? 'حصة تباين الطلب من المخاطرة' : 'Demand Variance Share', value: `${demandVarShare.toFixed(1)}%` },
                { label: isAr ? 'الأصناف تحت حد الطلب' : 'SKUs at ORDER NOW', value: reorderCount },
              ]}
              interpretation={
                isAr
                  ? `لتحقيق مستوى خدمة ${calcServicePct}% (Z=${calcZ.toFixed(2)}) مع تذبذب الطلب والموردين معاً، يلزم الاحتفاظ بمخزون أمان ${calcRes.safetyStock} وحدة ونقطة إعادة طلب ${calcRes.rop} وحدة. يوجد حالياً ${reorderCount} أصناف في المحفظة تستدعي أمر شراء فوري.`
                  : `To sustain ${calcServicePct}% service level (Z=${calcZ.toFixed(2)}) under combined demand and supplier variability, maintain SS=${calcRes.safetyStock} units and ROP=${calcRes.rop} units (${reorderCount} SKUs currently at ORDER NOW).`
              }
            />
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadWorkbook}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#1B3F66] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {downloading
                  ? isAr
                    ? 'جاري تجهيز ملف Excel...'
                    : 'Generating Workbook...'
                  : isAr
                  ? 'تحميل نموذج Excel الكامل (Inventory_ABC_XYZ_ROP_Model.xlsx)'
                  : 'Download Linked Workbook (Inventory_ABC_XYZ_ROP_Model.xlsx)'}
              </span>
            </button>
            <span className="text-xs text-[#5A6B7C]">
              {isAr
                ? '4 أوراق مترابطة: Policy_Settings · Item_Master_Demand · ABC_XYZ_Engine · Action_Dashboard'
                : '4 linked tabs: Policy_Settings · Item_Master_Demand · ABC_XYZ_Engine · Action_Dashboard'}
            </span>
          </div>

          <VVCertificateStrip toolId="abc-xyz" />
        </div>

        {/* Uploaded Reference Diagram */}
        <div className="lg:col-span-5 border border-[#E3E0D8] bg-[#FAF9F6] p-3 flex flex-col justify-between">
          {!imgError ? (
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/images__2__7c4ef93f.jpg`}
              alt={
                isAr
                  ? 'مصفوفة تحليل المخزون ثنائي الأبعاد ABC-XYZ: الحجم مقابل عدم اليقين'
                  : '2D ABC-XYZ Inventory Matrix: Volume (ABC) vs Demand Uncertainty (XYZ)'
              }
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-48 sm:h-56 object-contain bg-[#004A7C]"
            />
          ) : (
            <div className="w-full h-48 sm:h-56 bg-[#122D4A] text-white flex flex-col items-center justify-center p-4 text-center">
              <Layers className="w-7 h-7 text-[#F6D365] mb-2" />
              <div className="text-xs font-bold">ABC-XYZ 2D Matrix</div>
              <div className="text-[11px] text-white/80 mt-1">
                {isAr
                  ? 'القيمة المالية (A/B/C) × استقرار الطلب (X/Y/Z)'
                  : 'Consumption Value (A/B/C) × Demand Stability (X/Y/Z)'}
              </div>
            </div>
          )}
          <div className="pt-2.5 text-[11px] text-[#4A5E73] flex items-center justify-between gap-2">
            <span>
              {isAr
                ? 'مرجع المصفوفة: المحور الرأسي للأهمية المالية (ABC) والأفقي للتذبذب (XYZ)'
                : 'Reference Matrix: Vertical Volume/Value (ABC) vs Horizontal Uncertainty (XYZ)'}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive 3x3 Matrix + Selected Policy Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#122D4A]">
              {isAr
                ? '1. مصفوفة القرار التسع التفاعلية (انقر على أي خلية لاستعراض سياستها)'
                : '1. Interactive 9-Cell Decision Matrix (Click a Cell to Inspect Policy)'}
            </h3>
            <span className="text-[11px] text-[#5A6B7C]">
              {isAr ? 'إجمالي المحفظة النموذجية:' : 'Sample Portfolio:'}{' '}
              <span className="font-mono-num font-bold text-[#122D4A]">
                ${totalPortfolioValue.toLocaleString('en-US')}
              </span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs min-w-[500px]">
              <thead>
                <tr>
                  <th className="p-2 border border-[#E3E0D8] bg-[#F4F2EC] text-[#122D4A] text-start w-40">
                    {isAr ? 'القيمة \\ التذبذب' : 'Value \\ Volatility'}
                  </th>
                  {MATRIX_COLS.map((col) => (
                    <th
                      key={col.xyz}
                      className="p-2 border border-[#E3E0D8] bg-[#F4F2EC] text-[#122D4A] text-center font-semibold"
                    >
                      {isAr ? col.labelAr : col.labelEn}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX_ROWS.map((row) => (
                  <tr key={row.abc}>
                    <th className="p-2.5 border border-[#E3E0D8] bg-[#FAF9F6] text-[#122D4A] text-start font-semibold align-middle">
                      {isAr ? row.labelAr : row.labelEn}
                    </th>
                    {MATRIX_COLS.map((col) => {
                      const code = `${row.abc}${col.xyz}` as AbcXyzCode;
                      const pol = ABC_XYZ_POLICIES.find((p) => p.code === code)!;
                      const stat = segmentStats.get(code)!;
                      const isSelected = selectedCode === code;
                      return (
                        <td key={code} className="p-1.5 border border-[#E3E0D8] bg-white">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCode(code);
                              setCalcServicePct(Math.round(pol.serviceLevel * 100));
                            }}
                            className={`w-full text-start p-2.5 border transition-colors ${getCellSurfaceClass(
                              code,
                              isSelected
                            )}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono-num font-bold text-sm">
                                {code}
                              </span>
                              <span className="font-mono-num text-[11px] font-semibold">
                                SL {(pol.serviceLevel * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[11px] opacity-90 font-mono-num">
                              <span>
                                {stat.count} {isAr ? 'صنف' : 'SKUs'}
                              </span>
                              <span>{stat.pct.toFixed(1)}%</span>
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Cell Policy Inspector */}
        <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
            <div>
              <div className="text-[11px] font-semibold text-[#9E7823]">
                {isAr ? 'السياسة الهندسية للفئة المختارة' : 'Selected Segment Policy'}
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-mono-num font-bold text-[#122D4A]">
                  {selectedPolicy.code}
                </span>
                <span className="text-xs font-semibold text-[#4A5E73]">
                  · {isAr ? selectedPolicy.titleAr : selectedPolicy.titleEn}
                </span>
              </div>
            </div>
            <div className="text-end">
              <div className="text-[11px] text-[#5A6B7C]">
                {isAr ? 'مستوى الخدمة / Z' : 'Service / Z'}
              </div>
              <div className="font-mono-num text-sm font-bold text-[#137333]">
                {(selectedPolicy.serviceLevel * 100).toFixed(0)}% · Z=
                {normalInv(selectedPolicy.serviceLevel).toFixed(2)}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="bg-white border border-[#E3E0D8] p-3">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'سياسة التوريد والطلب' : 'Replenishment & Ordering Policy'}
              </div>
              <div className="font-semibold text-[#122D4A] mt-0.5">
                {isAr ? selectedPolicy.reviewPolicyAr : selectedPolicy.reviewPolicyEn}
              </div>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-3">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'دورية الجرد والرقابة' : 'Cycle Counting & Control'}
              </div>
              <div className="font-semibold text-[#122D4A] mt-0.5">
                {isAr ? selectedPolicy.cycleCountAr : selectedPolicy.cycleCountEn}
              </div>
            </div>
            <p className="text-xs text-[#3B4E62] leading-relaxed pt-1">
              {isAr ? selectedPolicy.guidanceAr : selectedPolicy.guidanceEn}
            </p>
          </div>

          <div className="pt-2 border-t border-[#E3E0D8] flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setFilterBySelected((v) => !v)}
              className={`px-3 py-1.5 font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                filterBySelected
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-white text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              {filterBySelected
                ? isAr
                  ? `إلغاء تصفية (${selectedCode})`
                  : `Clear Filter (${selectedCode})`
                : isAr
                ? `تصفية الجدول على ${selectedCode} فقط`
                : `Filter Table to ${selectedCode}`}
            </button>
            <span className="font-mono-num text-[11px] text-[#5A6B7C]">
              {isAr ? 'قيمة الفئة:' : 'Segment Value:'}{' '}
              <strong className="text-[#122D4A]">
                ${(segmentStats.get(selectedCode)?.value ?? 0).toLocaleString('en-US')}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Combined Demand & Lead-Time Safety Stock Micro-Calculator */}
      <div className="border border-[#E3E0D8] bg-[#FAF9F6] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3E0D8]">
          <div>
            <h3 className="text-sm font-bold text-[#122D4A]">
              {isAr
                ? '2. حاسبة مخزون الأمان المجمع ونقطة إعادة الطلب (تقلب الطلب + تأخر الموردين)'
                : '2. Combined Demand & Lead-Time Variability Safety Stock & ROP Calculator'}
            </h3>
            <p className="text-[11px] text-[#5A6B7C] mt-0.5">
              {isAr
                ? 'اختبر أثر رفع مستوى الخدمة أو ضغط زمن التوريد وتذبذبه على حجم مخزون الأمان المطلوب.'
                : 'Test how service level targets, demand volatility (σ_d), or supplier lead-time instability (σ_L) drive Safety Stock and ROP.'}
            </p>
          </div>
          {Number.isFinite(calcServicePct) &&
          calcServicePct >= 50 &&
          calcServicePct <= 99.9 &&
          Number.isFinite(calcZ) && (
            <code
              dir="ltr"
              className="text-[11px] font-mono-num text-[#122D4A] bg-white border border-[#E3E0D8] px-2.5 py-1"
            >
              Z = NORM.S.INV({(calcServicePct / 100).toFixed(2)}) = {calcZ.toFixed(3)}
            </code>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#3B4E62]">
              {isAr ? 'مستوى الخدمة (%)' : 'Service Level (%)'}
            </span>
            <input
              type="number"
              min={50}
              max={99.9}
              step={0.5}
              value={Number.isFinite(calcServicePct) ? calcServicePct : ''}
              onChange={(e) =>
                setCalcServicePct(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-2.5 py-1.5 border font-mono-num font-bold focus:outline-none ${
                !Number.isFinite(calcServicePct) || calcServicePct < 50 || calcServicePct > 99.9
                  ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                  : 'bg-[#EEF4FB] border-[#D5D0C5] text-[#0B5394]'
              }`}
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#3B4E62]">
              {isAr ? 'الطلب اليومي d̄ (وحدة/يوم)' : 'Daily Mean d̄ (u/d)'}
            </span>
            <input
              type="number"
              min={0}
              step={0.2}
              value={Number.isFinite(calcDailyMean) ? calcDailyMean : ''}
              onChange={(e) =>
                setCalcDailyMean(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-2.5 py-1.5 border font-mono-num font-bold focus:outline-none ${
                !Number.isFinite(calcDailyMean) || calcDailyMean < 0
                  ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                  : 'bg-[#EEF4FB] border-[#D5D0C5] text-[#0B5394]'
              }`}
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#3B4E62]">
              {isAr ? 'انحراف الطلب σ_d' : 'Daily Demand SD σ_d'}
            </span>
            <input
              type="number"
              min={0}
              step={0.1}
              value={Number.isFinite(calcDailySd) ? calcDailySd : ''}
              onChange={(e) =>
                setCalcDailySd(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-2.5 py-1.5 border font-mono-num font-bold focus:outline-none ${
                !Number.isFinite(calcDailySd) || calcDailySd < 0
                  ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                  : 'bg-[#EEF4FB] border-[#D5D0C5] text-[#0B5394]'
              }`}
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#3B4E62]">
              {isAr ? 'متوسط التوريد L (يوم)' : 'Lead Time L (days)'}
            </span>
            <input
              type="number"
              min={0}
              step={1}
              value={Number.isFinite(calcLeadTime) ? calcLeadTime : ''}
              onChange={(e) =>
                setCalcLeadTime(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-2.5 py-1.5 border font-mono-num font-bold focus:outline-none ${
                !Number.isFinite(calcLeadTime) || calcLeadTime < 0
                  ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                  : 'bg-[#EEF4FB] border-[#D5D0C5] text-[#0B5394]'
              }`}
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#3B4E62]">
              {isAr ? 'تذبذب التوريد σ_L (يوم)' : 'LT Std Dev σ_L (days)'}
            </span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={Number.isFinite(calcLeadTimeSd) ? calcLeadTimeSd : ''}
              onChange={(e) =>
                setCalcLeadTimeSd(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-2.5 py-1.5 border font-mono-num font-bold focus:outline-none ${
                !Number.isFinite(calcLeadTimeSd) || calcLeadTimeSd < 0
                  ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                  : 'bg-[#EEF4FB] border-[#D5D0C5] text-[#0B5394]'
              }`}
            />
          </label>
        </div>

        {(() => {
          const hasEmptyAbc =
            !Number.isFinite(calcServicePct) ||
            !Number.isFinite(calcDailyMean) ||
            !Number.isFinite(calcDailySd) ||
            !Number.isFinite(calcLeadTime) ||
            !Number.isFinite(calcLeadTimeSd);
          const isAbcInvalid =
            hasEmptyAbc ||
            calcServicePct < 50 ||
            calcServicePct > 99.9 ||
            calcDailyMean < 0 ||
            calcDailySd < 0 ||
            calcLeadTime < 0 ||
            calcLeadTimeSd < 0;
          if (isAbcInvalid) {
            return (
              <div
                role="alert"
                className="bg-[#FCE8E6] border border-[#F5C2C0] px-4 py-2.5 text-xs text-[#C5221F] flex items-center gap-2 font-semibold"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {hasEmptyAbc
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً — مستوى الخدمة ضمن [50%, 99.9%] وبقية القيم ≥ 0.'
                    : 'Validation Alert: Service Level must be within [50%, 99.9%] and all demand/lead-time values >= 0.'}
                </span>
              </div>
            );
          }
          return (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div className="bg-white border border-[#E3E0D8] p-3">
                <div className="text-[11px] text-[#5A6B7C]">
                  {isAr ? 'الطلب المتوقع أثناء التوريد (d̄·L)' : 'Expected Demand in LT (d̄·L)'}
                </div>
                <div className="text-lg font-mono-num font-bold text-[#122D4A] mt-0.5">
                  {(calcDailyMean * calcLeadTime).toFixed(1)}{' '}
                  <span className="text-xs font-normal text-[#5A6B7C]">
                    {isAr ? 'وحدة' : 'units'}
                  </span>
                </div>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-3">
                <div className="text-[11px] text-[#5A6B7C]">
                  {isAr ? 'مخزون الأمان المطلوب (SS)' : 'Safety Stock (SS)'}
                </div>
                <div className="text-lg font-mono-num font-bold text-[#0B5394] mt-0.5">
                  {calcRes.safetyStock.toLocaleString('en-US')}{' '}
                  <span className="text-xs font-normal text-[#5A6B7C]">
                    {isAr ? 'وحدة' : 'units'}
                  </span>
                </div>
              </div>
              <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-3">
                <div className="text-[11px] font-semibold text-[#137333]">
                  {isAr ? 'نقطة إعادة الطلب (ROP)' : 'Reorder Point (ROP)'}
                </div>
                <div className="text-lg font-mono-num font-bold text-[#137333] mt-0.5">
                  {calcRes.rop.toLocaleString('en-US')}{' '}
                  <span className="text-xs font-normal">
                    {isAr ? 'وحدة' : 'units'}
                  </span>
                </div>
              </div>
              <div className="bg-white border border-[#E3E0D8] p-3">
                <div className="text-[11px] text-[#5A6B7C]">
                  {isAr ? 'مصدر التباين السائد' : 'Dominant Variance Driver'}
                </div>
                <div className="text-xs font-semibold text-[#122D4A] mt-1 font-mono-num">
                  {isAr ? 'تذبذب الطلب' : 'Demand'} {demandVarShare.toFixed(0)}% ·{' '}
                  {isAr ? 'المورد' : 'Supplier'} {(100 - demandVarShare).toFixed(0)}%
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Live 12-SKU ABC-XYZ & Reorder Trigger Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#122D4A]">
              {isAr
                ? '3. جدول الأصناف النموذجي ومراقب أوامر الشراء الفورية (Live Reorder Monitor)'
                : '3. 12-SKU ABC-XYZ Classification & Live Reorder Trigger Table'}
            </h3>
            <p className="text-[11px] text-[#5A6B7C]">
              {isAr
                ? 'عدّل عمود "المخزون المتاح" لاختبار تفعيل تنبيه ORDER NOW تلقائياً عند نزول الرصيد عن ROP.'
                : 'Edit any Available Stock cell to test live ORDER NOW triggers when stock falls at or below ROP.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyReorderAlerts((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                onlyReorderAlerts
                  ? 'bg-[#C5221F] text-white border-[#C5221F]'
                  : 'bg-white text-[#C5221F] border-[#E3E0D8] hover:border-[#C5221F]'
              }`}
            >
              {isAr
                ? `تنبيهات الشراء فقط (${reorderCount})`
                : `ORDER NOW Only (${reorderCount})`}
            </button>
            <button
              type="button"
              onClick={resetSampleStocks}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#4A5E73] border border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة ضبط الأرصدة' : 'Reset Stock'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E3E0D8]">
          <table className="w-full text-xs border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                <th className="py-2.5 px-3 text-start font-semibold">SKU</th>
                <th className="py-2.5 px-3 text-start font-semibold">
                  {isAr ? 'الوصف' : 'Description'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">
                  {isAr ? 'القيمة السنوية' : 'Annual Value'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">
                  {isAr ? 'التراكمي' : 'Cum %'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">CV</th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  {isAr ? 'الفئة' : 'Segment'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">Z</th>
                <th className="py-2.5 px-3 text-end font-semibold">SS</th>
                <th className="py-2.5 px-3 text-end font-semibold">ROP</th>
                <th className="py-2.5 px-3 text-end font-semibold">
                  {isAr ? 'المتاح (قابل للتعديل)' : 'Available (Edit)'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">
                  {isAr ? 'الفرق' : 'Gap'}
                </th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  {isAr ? 'حالة القرار' : 'Action'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-6 text-center text-[#5A6B7C]">
                    {isAr
                      ? 'لا توجد أصناف مطابقة للتصفية الحالية.'
                      : 'No SKUs match the active filter criteria.'}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const isOrderNow = row.status === 'ORDER NOW';
                  return (
                    <tr key={row.sku} className="hover:bg-[#FAF9F6]">
                      <td className="py-2 px-3 font-mono-num font-bold text-[#122D4A]">
                        {row.sku}
                      </td>
                      <td className="py-2 px-3 text-[#1F2937]">
                        <div>{isAr ? row.nameAr : row.nameEn}</div>
                        <div className="text-[10px] text-[#5A6B7C]">
                          L={row.leadTimeDays}d · σL={row.leadTimeStdDev}d
                        </div>
                      </td>
                      <td className="py-2 px-3 text-end font-mono-num font-semibold text-[#122D4A]">
                        ${row.annualValue.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-3 text-end font-mono-num text-[#4A5E73]">
                        {(row.cumulativePct * 100).toFixed(1)}%
                      </td>
                      <td className="py-2 px-3 text-end font-mono-num text-[#4A5E73]">
                        {row.cv.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-mono-num font-bold border ${getCellSurfaceClass(
                            row.code,
                            false
                          )}`}
                        >
                          {row.code}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-end font-mono-num text-[#4A5E73]">
                        {row.zScore.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-end font-mono-num font-semibold text-[#0B5394]">
                        {row.safetyStock.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-3 text-end font-mono-num font-bold text-[#122D4A]">
                        {row.rop.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-3 text-end">
                        <input
                          type="number"
                          min={0}
                          value={row.availableStock}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setStockOverrides((prev) => ({ ...prev, [row.sku]: val }));
                          }}
                          className="w-20 px-2 py-1 text-end bg-[#EEF4FB] border border-[#D5D0C5] font-mono-num font-bold text-[#0B5394]"
                        />
                      </td>
                      <td
                        className={`py-2 px-3 text-end font-mono-num font-bold ${
                          row.varianceGap <= 0 ? 'text-[#C5221F]' : 'text-[#137333]'
                        }`}
                      >
                        {row.varianceGap > 0 ? `+${row.varianceGap}` : row.varianceGap}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold border whitespace-nowrap ${
                            isOrderNow
                              ? 'bg-[#FCE8E6] text-[#C5221F] border-[#F5C2BE]'
                              : 'bg-[#E6F4EA] text-[#137333] border-[#B7DFC3]'
                          }`}
                        >
                          {isOrderNow ? (
                            <AlertTriangle className="w-3 h-3" />
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                          <span>{isOrderNow ? 'ORDER NOW' : 'OK'}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

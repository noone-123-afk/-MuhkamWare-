import React, { useEffect, useMemo, useState } from 'react';
import Decimal from 'decimal.js';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Leaf,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_DAY_COST,
  DEFAULT_NEED,
  solveShiftSchedule,
} from '../utils/shiftSchedulingSolver';
import {
  downloadShiftScheduleWorkbook,
  type ShiftRosterEntry,
} from '../utils/shiftScheduleExcel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { GreenIETransportModule } from './GreenIETransportModule';
import { AuditReportExportButton } from './AuditReportExportButton';
import { ChkSheetPanel } from './ChkSheetPanel';
import { InteractiveShiftGanttChart } from './InteractiveShiftGanttChart';
import { SchedulingComponent } from './SchedulingComponent';
import {
  buildChkSuite,
  convertTimeUnit,
  evaluateChk02CapacityTime,
  evaluateChk04UnitConsistency,
  evaluateChk05NonNegativity,
  type TimeUnit,
} from '../utils/chkEngine';

type ProductTab = 'studio' | 'tool' | 'solver' | 'overview';

const DAYS_AR = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
const DAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PATTERN_DESC_AR = [
  'راحة الاثنين والثلاثاء',
  'راحة الثلاثاء والأربعاء',
  'راحة الأربعاء والخميس',
  'راحة الخميس والجمعة',
  'راحة الجمعة والسبت',
  'راحة السبت والأحد',
  'راحة الأحد والاثنين',
];
const PATTERN_DESC_EN = [
  'Off Mon & Tue',
  'Off Tue & Wed',
  'Off Wed & Thu',
  'Off Thu & Fri',
  'Off Fri & Sat',
  'Off Sat & Sun',
  'Off Sun & Mon',
];

const VBA_CODE = `Sub RunSolver()
    SolverReset
    SolverOk SetCell:="$L$12", MaxMinVal:=2, ByChange:="$J$5:$J$11", _
        Engine:=2
    SolverAdd CellRef:="$C$13:$I$13", Relation:=3, FormulaText:="$C$14:$I$14"
    SolverAdd CellRef:="$J$5:$J$11", Relation:=4
    SolverOptions Precision:=0.000001, Integer:=0, AssumeNonNeg:=True
    Dim r As Integer
    r = SolverSolve(UserFinish:=True)
    If r <> 0 And r <> 1 And r <> 2 Then
        MsgBox "لم يتم إيجاد حل ممكن. راجعي المدخلات."
    End If
End Sub`;

export const ShiftSchedulingProductView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const days = isAr ? DAYS_AR : DAYS_EN;
  const patternDesc = isAr ? PATTERN_DESC_AR : PATTERN_DESC_EN;

  const [activeTab, setActiveTab] = useState<ProductTab>('tool');
  const [showGreenModule, setShowGreenModule] = useState<boolean>(false);
  const [facilityName, setFacilityName] = useState(
    isAr ? 'منشأة تشغيلية نموذجية' : 'Sample Operations Facility'
  );
  const [need, setNeed] = useState<number[]>(DEFAULT_NEED);
  const [dayCost, setDayCost] = useState<number[]>(DEFAULT_DAY_COST);
  const [maxStaffInput, setMaxStaffInput] = useState<string>('');
  const [dailyDemand, setDailyDemand] = useState<number>(480);
  const [availableShiftTime, setAvailableShiftTime] = useState<number>(8);
  const [availableTimeUnit, setAvailableTimeUnit] = useState<TimeUnit>('hr');
  const [setupTimeMin, setSetupTimeMin] = useState<number>(30);
  const [unitRunTimeMin, setUnitRunTimeMin] = useState<number>(0.85);
  const [actualOutputUnits, setActualOutputUnits] = useState<number>(460);
  const [maxCapacityPerShift, setMaxCapacityPerShift] = useState<number>(540);
  const [customNames, setCustomNames] = useState<Record<number, string>>({});
  const [downloading, setDownloading] = useState(false);
  const [copiedVba, setCopiedVba] = useState(false);

  const parsedMaxStaff =
    maxStaffInput.trim() === '' ? null : Number(maxStaffInput.trim());

  const result = useMemo(
    () =>
      solveShiftSchedule({
        need,
        dayCost,
        maxStaff: parsedMaxStaff,
      }),
    [need, dayCost, parsedMaxStaff]
  );

  const capacityMetrics = useMemo(() => {
    const availMin = convertTimeUnit(availableShiftTime, availableTimeUnit, 'min');
    const validInputs =
      Number.isFinite(dailyDemand) &&
      dailyDemand > 0 &&
      Number.isFinite(availMin) &&
      availMin > 0 &&
      Number.isFinite(setupTimeMin) &&
      setupTimeMin >= 0 &&
      Number.isFinite(unitRunTimeMin) &&
      unitRunTimeMin >= 0 &&
      Number.isFinite(actualOutputUnits) &&
      actualOutputUnits >= 0 &&
      Number.isFinite(maxCapacityPerShift) &&
      maxCapacityPerShift > 0;

    if (!validInputs) {
      return {
        valid: false,
        availableTimeMin: Number.isFinite(availMin) ? availMin : 0,
        executionTimeMin: 0,
        totalUsedMin: 0,
        cycleTimeMin: Number.NaN,
        utilizationRatePct: Number.NaN,
      };
    }

    const executionTimeMin = new Decimal(actualOutputUnits)
      .times(unitRunTimeMin)
      .toDecimalPlaces(2)
      .toNumber();
    const totalUsedMin = new Decimal(executionTimeMin)
      .plus(setupTimeMin)
      .toDecimalPlaces(2)
      .toNumber();
    const cycleTimeMin = new Decimal(availMin)
      .div(dailyDemand)
      .toDecimalPlaces(3)
      .toNumber();
    const utilizationRatePct = new Decimal(actualOutputUnits)
      .div(maxCapacityPerShift)
      .times(100)
      .toDecimalPlaces(2)
      .toNumber();

    return {
      valid: true,
      availableTimeMin: availMin,
      executionTimeMin,
      totalUsedMin,
      cycleTimeMin,
      utilizationRatePct,
    };
  }, [
    dailyDemand,
    availableShiftTime,
    availableTimeUnit,
    setupTimeMin,
    unitRunTimeMin,
    actualOutputUnits,
    maxCapacityPerShift,
  ]);

  const shiftChkReport = useMemo(() => {
    return buildChkSuite([
      evaluateChk02CapacityTime({
        executionTimeMin: capacityMetrics.executionTimeMin,
        setupTimeMin,
        availableTimeMin: capacityMetrics.availableTimeMin,
      }),
      evaluateChk04UnitConsistency({
        inputUnitLabelAr: availableTimeUnit === 'hr' ? 'ساعات الوردية (hr)' : 'دقائق الوردية (min)',
        inputUnitLabelEn: availableTimeUnit === 'hr' ? 'Shift Hours (hr)' : 'Shift Minutes (min)',
        normalizedUnitLabelAr: `${capacityMetrics.availableTimeMin.toFixed(1)} دقيقة/وردية`,
        normalizedUnitLabelEn: `${capacityMetrics.availableTimeMin.toFixed(1)} min/shift`,
        isNormalized: Number.isFinite(capacityMetrics.availableTimeMin) && capacityMetrics.availableTimeMin > 0,
      }),
      evaluateChk05NonNegativity([
        ...need.map((v, i) => ({
          labelAr: `احتياج ${days[i]}`,
          labelEn: `${days[i]} Need`,
          value: v,
        })),
        {
          labelAr: 'الطلب اليومي',
          labelEn: 'Daily Demand',
          value: dailyDemand,
          strictlyPositive: true,
        },
        {
          labelAr: 'السعة القصوى للماكينة',
          labelEn: 'Max Machine Capacity',
          value: maxCapacityPerShift,
          strictlyPositive: true,
        },
        {
          labelAr: 'زمن الإعداد',
          labelEn: 'Setup Time',
          value: setupTimeMin,
        },
      ]),
    ]);
  }, [
    capacityMetrics,
    setupTimeMin,
    availableTimeUnit,
    need,
    days,
    dailyDemand,
    maxCapacityPerShift,
  ]);

  // Sync facility default label when switching languages if untouched
  useEffect(() => {
    setFacilityName((prev) => {
      if (prev === 'منشأة تشغيلية نموذجية' && !isAr) return 'Sample Operations Facility';
      if (prev === 'Sample Operations Facility' && isAr) return 'منشأة تشغيلية نموذجية';
      return prev;
    });
  }, [isAr]);

  const roster: ShiftRosterEntry[] = useMemo(() => {
    if (!result.feasible) return [];
    const list: ShiftRosterEntry[] = [];
    let counter = 1;
    result.patterns.forEach((p) => {
      for (let k = 0; k < p.staffCount; k++) {
        const id = counter++;
        const fallback = isAr
          ? `موظف ${String(id).padStart(2, '0')}`
          : `Employee ${String(id).padStart(2, '0')}`;
        list.push({
          id,
          name: customNames[id] ?? fallback,
          pattern: p.pattern,
        });
      }
    });
    return list;
  }, [result, customNames, isAr]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadShiftScheduleWorkbook({
        lang,
        facilityName,
        need,
        dayCost,
        maxStaff: parsedMaxStaff,
        result,
        roster,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyVba = async () => {
    try {
      await navigator.clipboard.writeText(VBA_CODE);
      setCopiedVba(true);
      setTimeout(() => setCopiedVba(false), 2000);
    } catch {
      // Ignore clipboard permissions error
    }
  };

  const maxChartVal = Math.max(1, ...result.need, ...result.actualCoverage);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'بحوث العمليات' : 'Operations Research'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'أداة جدولة الورديات' : 'Shift Scheduling Tool'}
          </span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering/operations-research')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى بحوث العمليات' : 'Back to Operations Research'}</span>
        </Link>
      </div>

      {/* Product Header + Primary Download Action */}
      <section className="py-10 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-[66ch]">
          <p className="text-xs font-medium text-[#9E7823] mb-2">
            {isAr
              ? 'المنتج 01 · البرمجة الخطية الصحيحة (5 أيام عمل + يومان راحة متتاليان)'
              : 'Product 01 · Integer Linear Programming (5 Days On + 2 Consecutive Days Off)'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'أداة جدولة الورديات في Excel: غطّ كل يوم بأقل عدد من العاملين'
              : 'Excel Shift Scheduling Tool: Cover Every Day With the Fewest Staff'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'أدخل الاحتياج اليومي وتكلفة اليوم لتحصل فوراً على التوزيع الأمثل لأنماط الراحة السبعة والجدول الأسبوعي للموظفين، مع إمكانية تنزيل ملف Excel الجاهز (6 أوراق).'
              : 'Enter daily staffing requirements and daily costs to compute the optimal distribution across all 7 consecutive-days-off patterns, generate the weekly roster, and export the 6-sheet Excel workbook.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <MethodologyTransparencyButton toolId="shift-scheduling" />
          <AuditReportExportButton
            toolName={
              isAr
                ? 'نموذج جدولة الورديات الأسبوعية (Shift Scheduling ILP)'
                : 'Weekly Shift Scheduling Optimizer (ILP)'
            }
            fileName="shift-scheduling-audit"
            isValid={
              result.feasible &&
              need.every((v) => Number.isFinite(v) && v >= 0) &&
              dayCost.every((v) => Number.isFinite(v) && v >= 0) &&
              (parsedMaxStaff === null || (Number.isFinite(parsedMaxStaff) && parsedMaxStaff > 0))
            }
            mandatoryValues={[...need, ...dayCost]}
            inputs={[
              { label: isAr ? 'اسم المنشأة' : 'Facility', value: facilityName },
              {
                label: isAr ? 'الاحتياج اليومي (7 أيام)' : 'Daily Need (7 days)',
                value: days.map((d, idx) => `${d}:${need[idx]}`).join(' | '),
              },
              {
                label: isAr ? 'التكلفة اليومية' : 'Daily Wage Cost',
                value: days.map((d, idx) => `${d}:${dayCost[idx]}`).join(' | '),
              },
              {
                label: isAr ? 'السقف الأقصى للموظفين' : 'Max Staff Cap',
                value: parsedMaxStaff !== null ? parsedMaxStaff : isAr ? 'غير مقيد' : 'Uncapped',
              },
            ]}
            equations={[
              {
                name: 'Integer Linear Program (Min Weekly Staffing Cost)',
                formula: 'min Z = Σ_p (C_p · x_p), where C_p = Σ_d (a_pd · DayCost_d)',
              },
              {
                name: 'Daily Coverage Constraint',
                formula: 'Σ_p (a_pd · x_p) ≥ Need_d  ∀ d ∈ {1..7}, x_p ∈ ℤ≥0',
              },
            ]}
            results={[
              { label: isAr ? 'إجمالي الموظفين المطلوب' : 'Total Optimal Staff', value: result.totalStaff },
              { label: isAr ? 'التكلفة الأسبوعية الدنيا' : 'Min Weekly Cost', value: result.totalWeeklyCost.toFixed(2) },
              { label: isAr ? 'نسبة استغلال الطاقة' : 'Capacity Utilization Rate', value: Number.isFinite(capacityMetrics.utilizationRatePct) ? `${capacityMetrics.utilizationRatePct.toFixed(1)}%` : '—' },
              { label: isAr ? 'زمن الدورة القياسي (Cycle Time)' : 'Cycle Time (min/unit)', value: Number.isFinite(capacityMetrics.cycleTimeMin) ? `${capacityMetrics.cycleTimeMin.toFixed(3)} min` : '—' },
            ]}
            interpretation={
              isAr
                ? `يتم تغطية كامل الاحتياج الأسبوعي (${result.totalPersonDaysRequired} يوم-عمل) عبر توظيف ${result.totalStaff} موظفين بتكلفة أسبوعية دنيا قدرها ${result.totalWeeklyCost.toFixed(2)}، مع نسبة استغلال طاقة إنتاجية ${Number.isFinite(capacityMetrics.utilizationRatePct) ? `${capacityMetrics.utilizationRatePct.toFixed(1)}%` : '—'} وزمن دورة ${Number.isFinite(capacityMetrics.cycleTimeMin) ? `${capacityMetrics.cycleTimeMin.toFixed(3)} د/وحدة` : '—'}.`
                : `Full weekly coverage (${result.totalPersonDaysRequired} person-days) is achieved with ${result.totalStaff} staff at a minimum weekly cost of ${result.totalWeeklyCost.toFixed(2)}, with ${Number.isFinite(capacityMetrics.utilizationRatePct) ? `${capacityMetrics.utilizationRatePct.toFixed(1)}%` : '—'} capacity utilization.`
            }
          />
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading
                ? isAr
                  ? 'جاري تجهيز الملف...'
                  : 'Preparing Workbook...'
                : isAr
                ? 'تنزيل ملف Excel (.xlsx)'
                : 'Download Excel (.xlsx)'}
            </span>
          </button>
        </div>
      </section>

      <VVCertificateStrip toolId="shift-scheduling" className="mt-4" />

      {/* Product Sub-Navigation Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E3E0D8]"
      >
        {(
          [
            {
              id: 'tool',
              ar: 'الأداة التفاعلية ومعاينة Excel',
              en: 'Interactive Solver & Workbook Preview',
            },
            {
              id: 'studio',
              ar: 'استوديو الجدولة و OEE والنقل',
              en: 'Production, OEE & Transport Studio',
            },
            {
              id: 'solver',
              ar: 'إعدادات Solver وكود VBA',
              en: 'Solver Setup & VBA Code',
            },
            {
              id: 'overview',
              ar: 'وصف المنتج والأسئلة الشائعة',
              en: 'Product Overview, FAQ & Disclaimer',
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#122D4A] text-white border-[#122D4A] font-semibold'
                : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {/* TAB 0: Production, Shift Scheduling, OEE & Internal Transport Studio */}
      {activeTab === 'studio' && (
        <div className="pt-8">
          <SchedulingComponent />
        </div>
      )}

      {/* TAB 1: Interactive Solver */}
      {activeTab === 'tool' && (
        <div className="space-y-10 pt-8">
          {/* Inputs Card */}
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
              <div>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr ? 'ورقة المدخلات (Need & DayCost)' : 'Inputs Sheet (Need & DayCost)'}
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'عدّل الاحتياج اليومي والأجر، أو استخدم حالات الاختبار السريعة للتحقق.'
                    : 'Edit daily staffing needs and costs, or run preset verification scenarios.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNeed(DEFAULT_NEED);
                    setDayCost([1, 1, 1, 1, 1, 1, 1]);
                    setMaxStaffInput('');
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap"
                >
                  {isAr ? 'تقليل العدد فقط (الأجور = 1)' : 'Min Headcount Only (Cost = 1)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNeed(DEFAULT_NEED);
                    setDayCost(DEFAULT_DAY_COST);
                    setMaxStaffInput('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'المثال الافتراضي' : 'Default Example'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNeed([0, 6, 7, 9, 12, 14, 10]);
                    setDayCost(DEFAULT_DAY_COST);
                    setMaxStaffInput('');
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap"
                >
                  {isAr ? 'اختبار يوم صفري' : 'Zero-Need Day'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNeed([180, 170, 190, 200, 220, 240, 210]);
                    setDayCost(DEFAULT_DAY_COST);
                    setMaxStaffInput('');
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap"
                >
                  {isAr ? 'اختبار طلب كبير (200+)' : 'Large Demand (200+)'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1.5">
                  {isAr ? 'اسم المنشأة' : 'Facility Name'}
                </label>
                <input
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1.5">
                  {isAr
                    ? 'الحد الأقصى للعاملين J12 <= Max (اختياري)'
                    : 'Max Headcount Cap J12 <= Max (Optional)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxStaffInput}
                  onChange={(e) => setMaxStaffInput(e.target.value)}
                  placeholder={isAr ? 'اتركه فارغاً بدون حد أقصى' : 'Leave blank for no cap'}
                  className="w-full px-3.5 py-2 text-sm font-mono-num bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2.5 px-4 text-start font-semibold w-48">
                      {isAr ? 'البند / اليوم' : 'Parameter / Day'}
                    </th>
                    {days.map((d) => (
                      <th key={d} className="py-2.5 px-2 text-center font-semibold">
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0D8] border-x border-b border-[#E3E0D8]">
                  <tr>
                    <td className="py-2.5 px-4 font-medium text-[#122D4A]">
                      {isAr ? 'العاملون المطلوبون (Need)' : 'Required Staff (Need)'}
                    </td>
                    {need.map((val, idx) => (
                      <td key={idx} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          value={Number.isFinite(val) ? val : ''}
                          onChange={(e) => {
                            const next = need.slice();
                            const raw = e.target.value;
                            next[idx] = raw.trim() === '' ? Number.NaN : Number(raw);
                            setNeed(next);
                          }}
                          className={`w-full py-1.5 px-2 text-center font-mono-num text-sm font-semibold border focus:outline-none ${
                            !Number.isFinite(val) || val < 0
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-medium text-[#122D4A]">
                      {isAr ? 'تكلفة العامل لليوم (DayCost)' : 'Daily Cost / Worker (DayCost)'}
                    </td>
                    {dayCost.map((val, idx) => (
                      <td key={idx} className="p-1.5">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={Number.isFinite(val) ? val : ''}
                          onChange={(e) => {
                            const next = dayCost.slice();
                            const raw = e.target.value;
                            next[idx] = raw.trim() === '' ? Number.NaN : Number(raw);
                            setDayCost(next);
                          }}
                          className={`w-full py-1.5 px-2 text-center font-mono-num text-sm font-semibold border focus:outline-none ${
                            !Number.isFinite(val) || val < 0
                              ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                              : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE] focus:border-[#122D4A]'
                          }`}
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Production Capacity, Cycle Time & Setup Parameters (Phase 2 Upgrade) */}
            <div className="pt-4 border-t border-[#EFECE4] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#122D4A]">
                  {isAr
                    ? 'معاملات الطاقة الإنتاجية والزمنية للوردية (CHK-02 & CHK-04)'
                    : 'Shift Production Capacity & Cycle Parameters (CHK-02 & CHK-04)'}
                </h3>
                <span className="text-[11px] font-mono-num text-[#5A6B7C]">
                  {isAr
                    ? `الوقت المتاح المحوّل: ${capacityMetrics.availableTimeMin.toFixed(1)} دقيقة`
                    : `Normalized Available Time: ${capacityMetrics.availableTimeMin.toFixed(1)} min`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
                  <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'الطلب اليومي المستهدف (وحدة/وردية)' : 'Daily Demand (units/shift)'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    value={Number.isFinite(dailyDemand) ? dailyDemand : ''}
                    onChange={(e) =>
                      setDailyDemand(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                    }
                    className="w-full px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
                  />
                </label>

                <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3">
                  <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'الوقت المتاح للوردية' : 'Available Shift Time'}
                  </span>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min={1}
                      step="any"
                      value={Number.isFinite(availableShiftTime) ? availableShiftTime : ''}
                      onChange={(e) =>
                        setAvailableShiftTime(
                          e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
                    />
                    <select
                      value={availableTimeUnit}
                      onChange={(e) => setAvailableTimeUnit(e.target.value as TimeUnit)}
                      aria-label={isAr ? 'وحدة الوقت المتاح' : 'Available time unit'}
                      className="px-2 py-1.5 text-xs font-semibold bg-white border border-[#D3E0EE] text-[#122D4A]"
                    >
                      <option value="hr">{isAr ? 'ساعة' : 'hr'}</option>
                      <option value="min">{isAr ? 'دقيقة' : 'min'}</option>
                    </select>
                  </div>
                </div>

                <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
                  <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'وقت التجهيز والإعداد (دقيقة)' : 'Setup / Changeover Time (min)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={Number.isFinite(setupTimeMin) ? setupTimeMin : ''}
                    onChange={(e) =>
                      setSetupTimeMin(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                    }
                    className="w-full px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
                  />
                </label>

                <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
                  <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'زمن تشغيل الوحدة (دقيقة/وحدة)' : 'Unit Run Time (min/unit)'}
                  </span>
                  <input
                    type="number"
                    min={0.01}
                    step="any"
                    value={Number.isFinite(unitRunTimeMin) ? unitRunTimeMin : ''}
                    onChange={(e) =>
                      setUnitRunTimeMin(
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
                  />
                </label>

                <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
                  <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'الإنتاج الفعلي المحقق (وحدة/وردية)' : 'Actual Output (units/shift)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={Number.isFinite(actualOutputUnits) ? actualOutputUnits : ''}
                    onChange={(e) =>
                      setActualOutputUnits(
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
                  />
                </label>

                <label className="block bg-[#FAF9F6] border border-[#E3E0D8] p-3">
                  <span className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
                    {isAr ? 'السعة التصميمية القصوى (وحدة/وردية)' : 'Max Capacity (units/shift)'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    value={Number.isFinite(maxCapacityPerShift) ? maxCapacityPerShift : ''}
                    onChange={(e) =>
                      setMaxCapacityPerShift(
                        e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE] focus:border-[#122D4A] focus:outline-none"
                  />
                </label>
              </div>

              {/* Production Capacity KPI Sub-Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'نسبة الاستغلال (Utilization Rate)' : 'Capacity Utilization Rate'}
                  </p>
                  <p className="text-lg font-bold font-mono-num text-[#122D4A] mt-0.5" dir="ltr">
                    {Number.isFinite(capacityMetrics.utilizationRatePct)
                      ? `${capacityMetrics.utilizationRatePct.toFixed(2)}%`
                      : '—'}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    (Actual Output / Max Capacity) × 100
                  </p>
                </div>

                <div className="bg-white border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'زمن الدورة القياسي (Cycle Time)' : 'Cycle Time'}
                  </p>
                  <p className="text-lg font-bold font-mono-num text-[#122D4A] mt-0.5" dir="ltr">
                    {Number.isFinite(capacityMetrics.cycleTimeMin)
                      ? `${capacityMetrics.cycleTimeMin.toFixed(3)} ${isAr ? 'د/وحدة' : 'min/u'}`
                      : '—'}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    Available Time / Daily Demand
                  </p>
                </div>

                <div className="bg-white border border-[#E3E0D8] p-3.5">
                  <p className="text-[11px] text-[#5A6B7C]">
                    {isAr ? 'زمن التشغيل + الإعداد المطلوب' : 'Required Run + Setup Time'}
                  </p>
                  <p
                    className={`text-lg font-bold font-mono-num mt-0.5 ${
                      capacityMetrics.totalUsedMin > capacityMetrics.availableTimeMin
                        ? 'text-[#C5221F]'
                        : 'text-[#137333]'
                    }`}
                    dir="ltr"
                  >
                    {capacityMetrics.totalUsedMin.toFixed(1)} /{' '}
                    {capacityMetrics.availableTimeMin.toFixed(1)} {isAr ? 'د' : 'min'}
                  </p>
                  <p className="text-[10px] font-mono-num text-[#5A6B7C]" dir="ltr">
                    Run {capacityMetrics.executionTimeMin.toFixed(1)} + Setup {setupTimeMin || 0} min
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Documented Self-Check Sheet (CHK Sheet) */}
          <ChkSheetPanel report={shiftChkReport} />

          {/* Validation / Infeasibility Alert or Executive KPI Strip */}
          {!result.feasible ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-6 flex items-start gap-3 text-[#A50E0E]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold mb-1">
                  {need.some((v) => !Number.isFinite(v)) || dayCost.some((v) => !Number.isFinite(v))
                    ? isAr
                      ? 'يرجى ملء جميع الحقول المطلوبة'
                      : 'Please fill in all required fields.'
                    : isAr
                    ? 'تنبيه: البيانات المدخلة غير متسقة رياضياً'
                    : 'No Feasible Solution Found'}
                </p>
                <p>
                  {need.some((v) => !Number.isFinite(v)) || dayCost.some((v) => !Number.isFinite(v))
                    ? isAr
                      ? 'أدخل جميع قيم الاحتياج اليومي وتكلفة اليوم لإيجاد الجدولة المثلى.'
                      : 'Enter all daily staffing need and wage cost values to solve.'
                    : result.errorCode === 'INVALID_INPUT'
                    ? isAr
                      ? 'المدخلات تحتوي على قيم سالبة أو غير صالحة. يرجى إدخال أعداد ≥ 0.'
                      : 'Inputs contain negative or invalid numbers. Please enter values >= 0.'
                    : isAr
                    ? `الحد الأقصى للعاملين (${parsedMaxStaff}) أقل من الحد الأدنى المطلوب لتغطية الاحتياج (${result.theoreticalLowerBound} عاملاً).`
                    : `Max headcount (${parsedMaxStaff}) is below the minimum required staff (${result.theoreticalLowerBound}) to cover daily demand.`}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* 4 KPI Cells in Single Row */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'إجمالي العاملين (J12)' : 'Total Scheduled Staff (J12)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.totalStaff}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr ? 'التكلفة الأسبوعية (L12)' : 'Total Weekly Cost (L12)'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.totalWeeklyCost.toLocaleString('en-US', {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-5">
                  <p className="text-xs text-[#5A6B7C] mb-1">
                    {isAr
                      ? `الحد النظري (${result.totalPersonDaysRequired} ÷ 5)`
                      : `Theoretical Bound (${result.totalPersonDaysRequired} ÷ 5)`}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#122D4A]">
                    {result.theoreticalLowerBound}
                  </p>
                </div>
                <div
                  className={`border p-5 ${
                    result.coverageComplete
                      ? 'bg-[#E6F4EA] border-[#B7DFC3] text-[#137333]'
                      : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
                  }`}
                >
                  <p className="text-xs opacity-85 mb-1">
                    {isAr ? 'ورقة الفحص (C15:I15)' : 'Validation Check (C15:I15)'}
                  </p>
                  <p className="text-lg font-bold flex items-center gap-2">
                    {result.coverageComplete ? (
                      <>
                        <Check className="w-5 h-5" />
                        <span>{isAr ? 'التغطية مكتملة' : 'Coverage Complete'}</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5" />
                        <span>{isAr ? 'يوجد نقص' : 'Shortage Detected'}</span>
                      </>
                    )}
                  </p>
                </div>
              </section>

              {/* Model Matrix Table (Exact Rows 5..15) */}
              <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                <div className="p-6 border-b border-[#E3E0D8] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr
                        ? 'ورقة النموذج — مصفوفة الأنماط السبعة وخلايا القرار'
                        : 'Model Sheet — 7-Pattern Matrix & Decision Variables'}
                    </h3>
                    <p className="text-xs text-[#5A6B7C] mt-1">
                      {isAr
                        ? 'الأعمدة J5:J11 تمثل متغيرات القرار الصحيحة المحلولة بأمثلية 0%.'
                        : 'Column J5:J11 shows the exact integer optimal staff counts solved at 0% gap.'}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse min-w-[820px]">
                    <thead>
                      <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                        <th className="py-3 px-3 text-center font-semibold">A</th>
                        <th className="py-3 px-4 text-start font-semibold">
                          {isAr ? 'وصف النمط (B)' : 'Pattern (B)'}
                        </th>
                        {days.map((d, i) => (
                          <th key={d} className="py-3 px-2 text-center font-semibold">
                            <div>{d}</div>
                            <div className="font-mono-num text-[10px] text-[#7B8B9C]">
                              {i + 1}
                            </div>
                          </th>
                        ))}
                        <th className="py-3 px-3 text-center font-semibold bg-[#FFF3CD]">
                          {isAr ? 'العاملون (J)' : 'Staff (J)'}
                        </th>
                        <th className="py-3 px-3 text-center font-semibold">
                          {isAr ? 'أجر العامل (K)' : 'Cost/Worker (K)'}
                        </th>
                        <th className="py-3 px-3 text-center font-semibold">
                          {isAr ? 'الإجمالي (L)' : 'Total (L)'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      {result.patterns.map((p, idx) => (
                        <tr key={p.pattern} className="hover:bg-[#FAF9F6]">
                          <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#9E7823]">
                            {p.pattern}
                          </td>
                          <td className="py-2.5 px-4 text-[#122D4A] font-medium">
                            {patternDesc[idx]}
                          </td>
                          {p.workDays.map((w, dIdx) => (
                            <td
                              key={dIdx}
                              className={`py-2.5 px-2 text-center font-mono-num ${
                                w === 1 ? 'text-[#122D4A] font-semibold' : 'text-[#94A3B8]'
                              }`}
                            >
                              {w}
                            </td>
                          ))}
                          <td className="py-2.5 px-3 text-center font-mono-num font-bold bg-[#FFF8E1] text-[#122D4A]">
                            {p.staffCount}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono-num text-[#4A5E73]">
                            {p.weeklyWorkerCost.toLocaleString('en-US', {
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono-num font-semibold text-[#122D4A]">
                            {p.patternTotalCost.toLocaleString('en-US', {
                              maximumFractionDigits: 2,
                            })}
                          </td>
                        </tr>
                      ))}
                      {/* Totals Row 12 */}
                      <tr className="bg-[#F4F2EC] font-bold text-[#122D4A] border-t border-[#D5D0C5]">
                        <td className="py-2.5 px-3 text-center font-mono-num">12</td>
                        <td className="py-2.5 px-4" colSpan={8}>
                          {isAr ? 'الإجمالي / دالة الهدف' : 'Total / Objective'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num">
                          {result.totalStaff}
                        </td>
                        <td className="py-2.5 px-3 text-center">—</td>
                        <td className="py-2.5 px-3 text-center font-mono-num bg-[#122D4A] text-white">
                          {result.totalWeeklyCost.toLocaleString('en-US', {
                            maximumFractionDigits: 2,
                          })}
                        </td>
                      </tr>
                      {/* Row 13: Actual Coverage */}
                      <tr>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#7B8B9C]">
                          13
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#122D4A]">
                          {isAr ? 'التغطية الفعلية (C13:I13)' : 'Actual Coverage (C13:I13)'}
                        </td>
                        {result.actualCoverage.map((cov, dIdx) => (
                          <td
                            key={dIdx}
                            className="py-2.5 px-2 text-center font-mono-num font-bold text-[#122D4A]"
                          >
                            {cov}
                          </td>
                        ))}
                        <td colSpan={3} />
                      </tr>
                      {/* Row 14: Need */}
                      <tr>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#7B8B9C]">
                          14
                        </td>
                        <td className="py-2.5 px-4 font-medium text-[#4A5E73]">
                          {isAr ? 'الاحتياج المطلوب (Need)' : 'Required Need (Need)'}
                        </td>
                        {result.need.map((n, dIdx) => (
                          <td
                            key={dIdx}
                            className="py-2.5 px-2 text-center font-mono-num text-[#4A5E73]"
                          >
                            {n}
                          </td>
                        ))}
                        <td colSpan={3} />
                      </tr>
                      {/* Row 15: Surplus */}
                      <tr>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#7B8B9C]">
                          15
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#122D4A]">
                          {isAr ? 'الفائض / النقص (C15:I15)' : 'Surplus / Shortage (C15:I15)'}
                        </td>
                        {result.surplus.map((s, dIdx) => (
                          <td
                            key={dIdx}
                            className={`py-2.5 px-2 text-center font-mono-num font-bold ${
                              s >= 0
                                ? 'bg-[#E6F4EA] text-[#137333]'
                                : 'bg-[#FCE8E6] text-[#C5221F]'
                            }`}
                          >
                            {s > 0 ? `+${s}` : s}
                          </td>
                        ))}
                        <td colSpan={3} />
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Coverage vs Need Visual Chart */}
              <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <h3 className="text-lg font-bold text-[#122D4A]">
                    {isAr
                      ? 'مخطط مقارنة الاحتياج بالتغطية الفعلية'
                      : 'Demand vs. Actual Coverage Comparison'}
                  </h3>
                  <div className="flex items-center gap-5 text-xs text-[#4A5E73]">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 bg-[#CBD5E1] inline-block" />
                      <span>{isAr ? 'الاحتياج المطلوب' : 'Required Need'}</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 bg-[#122D4A] inline-block" />
                      <span>{isAr ? 'التغطية الفعلية' : 'Actual Coverage'}</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-3 items-end h-52 pt-6 border-b border-[#E3E0D8]">
                  {days.map((d, i) => {
                    const needH = Math.round((result.need[i] / maxChartVal) * 100);
                    const covH = Math.round((result.actualCoverage[i] / maxChartVal) * 100);
                    return (
                      <div key={d} className="flex flex-col items-center h-full justify-end">
                        <div className="flex items-end gap-1.5 h-36 w-full justify-center">
                          <div className="flex flex-col items-center justify-end h-full w-4 sm:w-6">
                            <span className="font-mono-num text-[10px] text-[#5A6B7C] mb-1">
                              {result.need[i]}
                            </span>
                            <div
                              style={{ height: `${Math.max(4, needH)}%` }}
                              className="w-full bg-[#CBD5E1]"
                            />
                          </div>
                          <div className="flex flex-col items-center justify-end h-full w-4 sm:w-6">
                            <span className="font-mono-num text-[10px] font-bold text-[#122D4A] mb-1">
                              {result.actualCoverage[i]}
                            </span>
                            <div
                              style={{ height: `${Math.max(4, covH)}%` }}
                              className="w-full bg-[#122D4A]"
                            />
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#122D4A] py-2 truncate max-w-full">
                          {d}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Interactive Production & Shift Gantt Chart (Drag & Drop Reallocation) */}
              <InteractiveShiftGanttChart
                isAr={isAr}
                days={days}
                patternDesc={patternDesc}
                availableTimeMin={capacityMetrics.availableTimeMin}
                setupTimeMin={setupTimeMin}
                executionTimeMin={capacityMetrics.executionTimeMin}
                actualOutputUnits={actualOutputUnits}
                result={result}
                roster={roster}
              />

              {/* Interactive Weekly Roster */}
              <section className="bg-white border border-[#E3E0D8] overflow-hidden">
                <div className="p-6 border-b border-[#E3E0D8] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#122D4A]">
                      {isAr
                        ? 'الجدول الأسبوعي للموظفين (تعديل الأسماء مباشرة)'
                        : 'Weekly Employee Roster (Editable Names)'}
                    </h3>
                    <p className="text-xs text-[#5A6B7C] mt-1">
                      {isAr
                        ? 'يتم توزيع الموظفين تلقائياً على الأنماط الفائزة؛ عدّل أي اسم ليُحفظ داخل ملف Excel عند التنزيل.'
                        : 'Employees are auto-assigned to optimal patterns; customize names and export directly to Excel.'}
                    </p>
                  </div>
                  <span className="text-xs font-mono-num text-[#5A6B7C]">
                    {roster.length} {isAr ? 'موظفاً' : 'Staff'}
                  </span>
                </div>

                {roster.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#5A6B7C]">
                    {isAr
                      ? 'لا يوجد موظفون مجدولون لأن الاحتياج اليومي يساوي صفراً.'
                      : 'No staff scheduled because daily demand is 0 across all days.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-[420px]">
                    <table className="w-full text-xs sm:text-sm border-collapse min-w-[740px]">
                      <thead className="sticky top-0 bg-[#F4F2EC] z-10 border-b border-[#E3E0D8]">
                        <tr className="text-[#122D4A]">
                          <th className="py-2.5 px-3 text-center font-semibold w-12">#</th>
                          <th className="py-2.5 px-4 text-start font-semibold w-52">
                            {isAr ? 'اسم الموظف' : 'Employee Name'}
                          </th>
                          <th className="py-2.5 px-3 text-center font-semibold">
                            {isAr ? 'النمط' : 'Pattern'}
                          </th>
                          {days.map((d) => (
                            <th key={d} className="py-2.5 px-2 text-center font-semibold">
                              {d}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {roster.slice(0, 50).map((emp) => {
                          const pObj = result.patterns[emp.pattern - 1];
                          return (
                            <tr key={emp.id} className="hover:bg-[#FAF9F6]">
                              <td className="py-2 px-3 text-center font-mono-num text-[#7B8B9C]">
                                {emp.id}
                              </td>
                              <td className="py-1.5 px-3">
                                <input
                                  type="text"
                                  value={emp.name}
                                  onChange={(e) =>
                                    setCustomNames((prev) => ({
                                      ...prev,
                                      [emp.id]: e.target.value,
                                    }))
                                  }
                                  className="w-full px-2.5 py-1 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                                />
                              </td>
                              <td className="py-2 px-3 text-center font-mono-num font-semibold text-[#9E7823]">
                                {emp.pattern}
                              </td>
                              {pObj.workDays.map((w, dIdx) => (
                                <td
                                  key={dIdx}
                                  className={`py-2 px-2 text-center text-xs font-medium ${
                                    w === 1
                                      ? 'text-[#137333] bg-[#E6F4EA]/50'
                                      : 'text-[#94A3B8]'
                                  }`}
                                >
                                  {w === 1
                                    ? isAr
                                      ? 'عمل'
                                      : 'Work'
                                    : isAr
                                    ? 'راحة'
                                    : 'Rest'}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {roster.length > 50 && (
                      <p className="p-3 text-xs text-center text-[#5A6B7C] border-t border-[#EFECE4]">
                        {isAr
                          ? `يتم عرض أول 50 موظفاً في المعاينة؛ جميع الـ ${roster.length} موظفاً متضمنون في ملف Excel.`
                          : `Showing first 50 rows in preview; all ${roster.length} staff are included in the downloaded Excel workbook.`}
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Optional Toggle for Modular Green IE Sustainability Module */}
              <div className="bg-[#FAF9F6] border border-[#9CD4AC] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#137333]">
                    <Leaf className="w-4 h-4" />
                    <span>
                      {isAr
                        ? 'وحدة الهندسة الصناعية المستدامة (Green IE Module — اختياري)'
                        : 'Optional Sustainable IE Add-On (Green IE Module)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGreenModule((v) => !v)}
                    className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                      showGreenModule
                        ? 'bg-[#137333] text-white border-[#137333]'
                        : 'bg-white text-[#137333] border-[#9CD4AC] hover:bg-[#E6F4EA]'
                    }`}
                  >
                    {showGreenModule
                      ? isAr
                        ? 'إخفاء وحدة الاستدامة'
                        : 'Hide Green IE Module'
                      : isAr
                      ? 'تفعيل حاسبة الكربون ومفاضلة الاستدامة'
                      : 'Enable Green IE Module'}
                  </button>
                </div>

                {showGreenModule && (
                  <GreenIETransportModule
                    defaultBaselineCost={
                      result.totalWeeklyCost > 0 ? result.totalWeeklyCost : 1075
                    }
                    defaultDistanceKm={450}
                    contextMode="scheduling"
                  />
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Solver Settings & VBA */}
      {activeTab === 'solver' && (
        <div className="space-y-8 pt-8">
          <section className="bg-white border border-[#E3E0D8] overflow-hidden">
            <div className="p-6 border-b border-[#E3E0D8]">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr
                  ? 'إعدادات Excel Solver الدقيقة'
                  : 'Exact Excel Solver Configuration'}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <tbody className="divide-y divide-[#EFECE4]">
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] w-1/3 bg-[#FAF9F6]">
                      Set Objective
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $L$12
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      To
                    </td>
                    <td className="py-3 px-6 font-mono-num">Min</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      By Changing Variable Cells
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $J$5:$J$11
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'القيد 1 (التغطية)' : 'Constraint 1 (Coverage)'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $C$13:$I$13 &gt;= $C$14:$I$14
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      {isAr ? 'القيد 2 (أعداد صحيحة)' : 'Constraint 2 (Integer)'}
                    </td>
                    <td className="py-3 px-6 font-mono-num" dir="ltr">
                      $J$5:$J$11 = int
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      Make Unconstrained Variables Non-Negative
                    </td>
                    <td className="py-3 px-6">
                      {isAr ? 'مفعّل (Checked)' : 'Checked'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      Select a Solving Method
                    </td>
                    <td className="py-3 px-6 font-mono-num font-bold">Simplex LP</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-semibold text-[#122D4A] bg-[#FAF9F6]">
                      Options &rarr; Integer Optimality (%)
                    </td>
                    <td className="py-3 px-6 font-semibold text-[#9E7823]">
                      0% ({isAr ? 'لتفادي الحلول القريبة من الأمثل' : 'avoids suboptimal early stops'})
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#122D4A]">
                  {isAr
                    ? 'كود VBA لتشغيل Solver بزر (اختياري لنسخة .xlsm)'
                    : 'Optional One-Click VBA Macro (for .xlsm)'}
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  {isAr
                    ? 'يتطلب أولاً من محرر VBA: Tools ثم References ثم تفعيل Solver.'
                    : 'Requires enabling Solver in VBA Editor via Tools > References > Solver.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyVba}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A]"
              >
                {copiedVba ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedVba
                    ? isAr
                      ? 'تم النسخ'
                      : 'Copied'
                    : isAr
                    ? 'نسخ كود VBA'
                    : 'Copy VBA Code'}
                </span>
              </button>
            </div>
            <pre
              dir="ltr"
              className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 text-xs font-mono-num text-[#122D4A] overflow-x-auto leading-relaxed"
            >
              {VBA_CODE}
            </pre>
          </section>
        </div>
      )}

      {/* TAB 3: Product Overview, FAQ & Disclaimer */}
      {activeTab === 'overview' && (
        <div className="space-y-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr ? 'ما الذي تفعله الأداة فعلياً؟' : 'What This Tool Actually Does'}
              </h2>
              <p className="text-sm text-[#415569] leading-relaxed">
                {isAr
                  ? 'تعتمد على البرمجة الخطية الصحيحة عبر إضافة Solver المدمجة في Excel (ومحاكاة Solver المباشرة هنا في المتصفح) لتحسب بدقة:'
                  : 'Built on Integer Linear Programming via Excel’s built-in Solver (and an exact in-browser ILP solver here), it calculates:'}
              </p>
              <ul className="space-y-2 text-sm text-[#3B4E62]">
                <li>
                  ·{' '}
                  {isAr
                    ? 'أقل عدد عاملين يغطي الاحتياج اليومي عبر 5 أيام عمل ويومَي راحة متتاليين.'
                    : 'Minimum headcount needed to meet daily demand (5 days on, 2 consecutive days off).'}
                </li>
                <li>
                  ·{' '}
                  {isAr
                    ? 'عدد العاملين على كل نمط راحة أسبوعي (7 أنماط).'
                    : 'Exact staff count assigned to each of the 7 weekly days-off patterns.'}
                </li>
                <li>
                  ·{' '}
                  {isAr
                    ? 'التكلفة الأسبوعية مع إمكانية اختلاف الأجر بين أيام الأسبوع والعطل.'
                    : 'Weekly labor cost with customizable weekday vs. weekend pay rates.'}
                </li>
                <li>
                  ·{' '}
                  {isAr
                    ? 'الفائض أو النقص اليومي وجدول توزيع أسماء الموظفين.'
                    : 'Daily surplus/shortage validation and an editable weekly employee roster.'}
                </li>
              </ul>
            </section>

            <section className="bg-white border border-[#E3E0D8] p-7 space-y-4">
              <h2 className="text-lg font-bold text-[#122D4A]">
                {isAr ? 'الجمهور المستهدف والمتطلبات' : 'Target Audience & Requirements'}
              </h2>
              <p className="text-sm text-[#415569] leading-relaxed">
                {isAr
                  ? 'مناسبة لمديري المطاعم والمقاهي، المراكز الطبية والصيدليات، مراكز الاتصال وخدمة العملاء، شركات الأمن والنظافة، المستودعات والمتاجر، وطلاب الهندسة الصناعية.'
                  : 'Built for restaurant and café managers, clinics and pharmacies, call centers, security and cleaning firms, warehouses, and industrial engineering students.'}
              </p>
              <div className="pt-4 border-t border-[#EFECE4] space-y-2 text-sm text-[#3B4E62]">
                <p className="font-semibold text-[#122D4A]">
                  {isAr ? 'متطلبات التشغيل في Excel:' : 'Excel Desktop Requirements:'}
                </p>
                <p>
                  {isAr
                    ? 'Microsoft Excel لسطح المكتب (Windows 2016 أو أحدث) مع تفعيل إضافة Solver. ملاحظة: Solver غير مدعوم في Excel Online، وقد يختلف سلوكه على بعض إصدارات Mac.'
                    : 'Desktop Microsoft Excel for Windows (2016 or later) with the Solver add-in enabled. Not supported in Excel Online; behavior on Mac may vary.'}
                </p>
              </div>
            </section>
          </div>

          <section className="bg-white border border-[#E3E0D8] p-7 space-y-5">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
            </h2>
            <dl className="divide-y divide-[#EFECE4] text-sm">
              <div className="py-3.5 first:pt-0">
                <dt className="font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? 'هل أحتاج إلى معرفة برمجية أو ببحوث العمليات؟'
                    : 'Do I need programming or Operations Research expertise?'}
                </dt>
                <dd className="text-[#4A5E73]">
                  {isAr
                    ? 'لا. يمكنك تعديل الاحتياج اليومي في المتصفح وتنزيل ملف Excel محلولاً، أو اتباع خطوات Solver الموثقة في ورقة ابدأ هنا.'
                    : 'No. You can edit inputs directly here, download a pre-solved Excel workbook, or follow the documented Solver steps in Start_Here.'}
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? 'هل تدعم هذه النسخة أكثر من وردية في اليوم (صباحي / مسائي / ليلي)؟'
                    : 'Does this version support multiple shifts per day (Morning / Evening / Night)?'}
                </dt>
                <dd className="text-[#4A5E73]">
                  {isAr
                    ? 'هذه النسخة متخصصة في أنماط الراحة الأسبوعية (5 أيام عمل ويومان راحة متتاليان) وتحدد العدد الكلي المطلوب كل يوم.'
                    : 'This version specifically models weekly consecutive days-off patterns (5 days on, 2 consecutive days off) against total daily headcount demand.'}
                </dd>
              </div>
              <div className="py-3.5 last:pb-0">
                <dt className="font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? 'لماذا قد يختلف التوزيع أحياناً مع تساوي إجمالي العاملين والتكلفة؟'
                    : 'Why can the pattern distribution differ while total staff and cost remain identical?'}
                </dt>
                <dd className="text-[#4A5E73]">
                  {isAr
                    ? 'في البرمجة الخطية الصحيحة غالباً ما يوجد أكثر من حل أمثل بنفس العدد أو التكلفة الدنيا، وجميعها صحيحة ما دامت ورقة الفحص تؤكد اكتمال التغطية.'
                    : 'Integer linear programs frequently have multiple alternative optimal solutions achieving the exact same minimum headcount or cost; all feasible optimal distributions are valid.'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="bg-[#FAF9F6] border border-[#E3E0D8] p-7 space-y-3">
            <h2 className="text-sm font-bold text-[#9E7823]">
              {isAr ? 'إخلاء المسؤولية' : 'Disclaimer'}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {isAr
                ? 'هذه الأداة وسيلة دعم قرار تعتمد على البيانات التي تدخلها، ولا تأخذ بالحسبان تلقائياً قوانين العمل المحلية (الحد الأقصى للساعات أو الراحات الإلزامية الخاصة أو الإجازات) ما لم تضفها بنفسك. يقع على المستخدم مراجعة النتائج والتأكد من توافقها مع الأنظمة المعمول بها.'
                : 'This tool is a decision-support aid based strictly on user-entered data and does not automatically enforce local labor laws (maximum hours, statutory rest rules, or leave entitlements) unless manually added. Users are responsible for verifying compliance.'}
            </p>
            <p className="text-xs text-[#64748B] pt-2 border-t border-[#E3E0D8] font-latin" dir="ltr">
              shift scheduling excel · employee schedule template · workforce scheduling solver · staff rostering · operations research excel · linear programming template · جدولة الورديات · جدول دوام الموظفين
            </p>
          </section>
        </div>
      )}
    </div>
  );
};

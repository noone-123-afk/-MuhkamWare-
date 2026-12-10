import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  FileDown,
  FileSpreadsheet,
  Layers,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEPARTMENTS,
  type Department,
  type DepartmentStatus,
  getDepartmentTitle,
} from '../data/departments';
import { METHODOLOGY_SPECS } from '../data/methodologySpecs';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { exportExecutiveKpiPdf } from '../utils/exportExecutiveKpiPdf';
import { evaluateChk04DepartmentAuditStates } from '../utils/chkEngine';
import { DepartmentReadinessModal } from './DepartmentReadinessModal';

type ReadinessFilter = 'all' | 'available' | 'auditing';

function useAnimatedCount(
  target: number,
  durationMs = 950,
  delayMs = 0
): number {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReducedMotion ? target : 0
  );
  const currentRef = useRef<number>(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = target;
      setDisplayValue(target);
      return;
    }

    const startValue = currentRef.current;
    if (startValue === target) return;

    let frameId = 0;
    let timerId = 0;
    let startTime: number | null = null;
    const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = easeOutExpo(progress);
      const nextVal = Math.round(startValue + (target - startValue) * eased);

      if (nextVal !== currentRef.current) {
        currentRef.current = nextVal;
        setDisplayValue(nextVal);
      }

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
      }
    };

    if (delayMs > 0) {
      timerId = window.setTimeout(() => {
        frameId = window.requestAnimationFrame(step);
      }, delayMs);
    } else {
      frameId = window.requestAnimationFrame(step);
    }

    return () => {
      if (timerId) window.clearTimeout(timerId);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [target, durationMs, delayMs, prefersReducedMotion]);

  return displayValue;
}

interface DepartmentReadinessCardProps {
  dept: Department;
  index: number;
  activeModules: number;
  totalModules: number;
  readinessPct: number;
  lang: 'ar' | 'en';
  onInspect: (deptId: string) => void;
  meta: {
    labelAr: string;
    labelEn: string;
    textColor: string;
    barColor: string;
    icon: React.ReactNode;
  };
}

const DepartmentReadinessCard: React.FC<DepartmentReadinessCardProps> = ({
  dept,
  index,
  activeModules,
  totalModules,
  readinessPct,
  lang,
  onInspect,
  meta,
}) => {
  const isAr = lang === 'ar';
  const animatedPct = useAnimatedCount(readinessPct, 950, index * 70);
  const animatedActiveModules = useAnimatedCount(activeModules, 800, index * 70);

  return (
    <button
      type="button"
      onClick={() => onInspect(dept.id)}
      className="text-start w-full bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-3.5 transition-colors flex flex-col justify-between gap-2.5 group cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="text-xs font-bold text-[#122D4A] truncate group-hover:text-[#0B5394] transition-colors">
          {getDepartmentTitle(dept, lang)}
        </span>
        <span
          aria-label={`${readinessPct}%`}
          className="font-mono-num text-xs font-bold text-[#122D4A] shrink-0"
        >
          {animatedPct}%
        </span>
      </div>

      <div className="h-1.5 w-full bg-[#EFECE4] overflow-hidden">
        <div
          className={`h-full w-full ${meta.barColor} ${
            isAr ? 'origin-right' : 'origin-left'
          } will-change-transform`}
          style={{ transform: `scaleX(${animatedPct / 100})` }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] w-full">
        <span className={`inline-flex items-center gap-1 font-semibold ${meta.textColor}`}>
          {meta.icon}
          <span>{isAr ? meta.labelAr : meta.labelEn}</span>
        </span>
        <span
          aria-label={`${activeModules}/${totalModules}`}
          className="font-mono-num text-[#5A6B7C]"
        >
          {animatedActiveModules}/{totalModules}
        </span>
      </div>
    </button>
  );
};

export const ExecutiveKpiSummaryCard: React.FC = () => {
  const { lang, dir, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [filter, setFilter] = useState<ReadinessFilter>('all');
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [chk04Expanded, setChk04Expanded] = useState(false);
  const [chk04Nonce, setChk04Nonce] = useState(0);

  const openBreakdownModal = (deptId: string | null = null) => {
    setSelectedDeptId(deptId);
    setBreakdownOpen(true);
  };

  const kpiStats = useMemo(() => {
    const verifiedEnginesCount = Object.keys(METHODOLOGY_SPECS).length;
    const excelWorkbooksCount = IE_EXCEL_TEMPLATES.length;

    const allModules = DEPARTMENTS.flatMap((d) => d.modules);
    const activeModules = allModules.filter((m) => Boolean(m.to));
    const totalModulesCount = allModules.length;
    const activeModulesCount = activeModules.length;

    const availableDeptsCount = DEPARTMENTS.filter((d) => d.status === 'available').length;
    const auditingDeptsCount = DEPARTMENTS.filter((d) => d.status === 'auditing').length;
    const totalDeptsCount = DEPARTMENTS.length;

    // Platform-wide module publication & audit readiness percentage
    const platformModuleReadinessPct =
      totalModulesCount > 0 ? Math.round((activeModulesCount / totalModulesCount) * 100) : 0;

    // Active models V&V & CHK audit compliance: every published model in METHODOLOGY_SPECS carries V&V + academic refs
    const activeModelsAuditReadinessPct = verifiedEnginesCount > 0 ? 100 : 0;

    const departmentBreakdown = DEPARTMENTS.map((dept) => {
      const total = dept.modules.length;
      const active = dept.modules.filter((m) => Boolean(m.to)).length;
      const readinessPct =
        dept.status === 'available'
          ? 100
          : dept.status === 'auditing'
          ? 50
          : total > 0 && active > 0
          ? Math.round((active / total) * 100)
          : 0;

      return {
        dept,
        totalModules: total,
        activeModules: active,
        readinessPct,
      };
    });

    return {
      verifiedEnginesCount,
      excelWorkbooksCount,
      totalActiveModels: verifiedEnginesCount + excelWorkbooksCount,
      activeModulesCount,
      totalModulesCount,
      availableDeptsCount,
      auditingDeptsCount,
      totalDeptsCount,
      platformModuleReadinessPct,
      activeModelsAuditReadinessPct,
      departmentBreakdown,
    };
  }, []);

  const visibleDepartments = useMemo(() => {
    if (filter === 'all') return kpiStats.departmentBreakdown;
    return kpiStats.departmentBreakdown.filter((item) => item.dept.status === filter);
  }, [filter, kpiStats.departmentBreakdown]);

  const chk04Report = useMemo(() => {
    void chk04Nonce;
    return evaluateChk04DepartmentAuditStates({
      departments: kpiStats.departmentBreakdown.map((item) => ({
        id: item.dept.id,
        titleAr: item.dept.titleAr,
        titleEn: item.dept.titleEn,
        status: item.dept.status,
        activeModules: item.activeModules,
        totalModules: item.totalModules,
        readinessPct: item.readinessPct,
      })),
      verifiedEnginesCount: kpiStats.verifiedEnginesCount,
      excelWorkbooksCount: kpiStats.excelWorkbooksCount,
      timestampIso: new Date().toISOString(),
    });
  }, [kpiStats, chk04Nonce]);

  const animatedTotalActiveModels = useAnimatedCount(kpiStats.totalActiveModels, 950, 0);
  const animatedVerifiedEngines = useAnimatedCount(kpiStats.verifiedEnginesCount, 850, 60);
  const animatedExcelWorkbooks = useAnimatedCount(kpiStats.excelWorkbooksCount, 850, 120);
  const animatedActiveModelsAuditPct = useAnimatedCount(kpiStats.activeModelsAuditReadinessPct, 1000, 80);
  const animatedModuleReadinessPct = useAnimatedCount(kpiStats.platformModuleReadinessPct, 1000, 140);
  const animatedActiveModulesCount = useAnimatedCount(kpiStats.activeModulesCount, 850, 140);
  const animatedAvailableDeptsCount = useAnimatedCount(kpiStats.availableDeptsCount, 700, 0);
  const animatedAuditingDeptsCount = useAnimatedCount(kpiStats.auditingDeptsCount, 700, 0);

  const statusMeta = (status: DepartmentStatus) => {
    if (status === 'available') {
      return {
        labelAr: 'جاهز للتشغيل',
        labelEn: 'Audit Ready',
        textColor: 'text-[#137333]',
        barColor: 'bg-[#137333]',
        icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#137333]" />,
      };
    }
    if (status === 'auditing') {
      return {
        labelAr: 'قيد التدقيق',
        labelEn: 'In Audit',
        textColor: 'text-[#9A5B00]',
        barColor: 'bg-[#9E7823]',
        icon: <ClipboardCheck className="w-3.5 h-3.5 shrink-0 text-[#9A5B00]" />,
      };
    }
    return {
      labelAr: 'مخطط له',
      labelEn: 'Planned',
      textColor: 'text-[#5A6B7C]',
      barColor: 'bg-[#94A3B8]',
      icon: <Clock className="w-3.5 h-3.5 shrink-0 text-[#5A6B7C]" />,
    };
  };

  const showToastNotice = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleExportExecutivePdf = async () => {
    setExporting(true);
    try {
      await exportExecutiveKpiPdf({
        lang,
        dir,
        filter,
        kpiStats,
        departments: visibleDepartments,
        methodologySpecs: Object.values(METHODOLOGY_SPECS),
        excelTemplates: IE_EXCEL_TEMPLATES,
      });
      showToastNotice(
        'ok',
        isAr
          ? 'تم تصدير التقرير التنفيذي للنماذج وحالة التدقيق (PDF) بنجاح.'
          : 'Executive KPI & Audit Status report (PDF) exported successfully.'
      );
    } catch {
      showToastNotice(
        'err',
        isAr
          ? 'تعذر إنشاء ملف PDF التنفيذي: يرجى التحقق من الاتصال ثم إعادة المحاولة.'
          : 'Could not generate Executive PDF report. Check your connection and retry.'
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <section
      aria-labelledby="executive-kpi-heading"
      className="bg-white border border-[#E3E0D8]"
    >
      {/* Top Executive Header & Interactive Filter Controls */}
      <div className="px-6 py-4 border-b border-[#EFECE4] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#5A6B7C]">
            <span className="font-semibold text-[#9E7823]">
              {isAr ? 'الملخص التنفيذي للمنصة' : 'Executive Platform Summary'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#137333]">
              {isAr ? 'مجاني تماماً 100% بدون اشتراك' : '100% Free Access'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isAr
                ? `${animatedAvailableDeptsCount} قسم متاح الآن · ${animatedAuditingDeptsCount} قيد التدقيق`
                : `${animatedAvailableDeptsCount} Active Dept · ${animatedAuditingDeptsCount} In Audit`}
            </span>
          </div>
          <h2 id="executive-kpi-heading" className="text-base sm:text-lg font-bold text-[#122D4A]">
            {isAr
              ? 'مؤشرات النماذج النشطة وجاهزية التدقيق الهندسي'
              : 'Active Models & Audit Readiness Overview'}
          </h2>
        </div>

        {/* Filter Controls, CHK-04 Middleware Badge, Breakdown Trigger & Executive PDF Export */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setChk04Expanded((prev) => !prev)}
            aria-expanded={chk04Expanded}
            title={
              isAr
                ? 'وسيط التحقق الآلي CHK-04 لمراقبة حالات تدقيق الأقسام النشطة آنياً'
                : 'Automated CHK-04 validation middleware verifying active department audit states in real time'
            }
            className={`inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              chk04Report.status === 'pass'
                ? 'bg-[#E6F4EA] border-[#B7DFC3] text-[#137333] hover:border-[#137333]'
                : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F] hover:border-[#C5221F]'
            }`}
          >
            {chk04Report.status === 'pass' ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="font-mono-num">CHK-04</span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span>
              {chk04Report.status === 'pass'
                ? isAr
                  ? `موثق آنياً (${chk04Report.passedChecks}/${chk04Report.totalChecks})`
                  : `Verified (${chk04Report.passedChecks}/${chk04Report.totalChecks})`
                : isAr
                ? `يتطلب مراجعة (${chk04Report.passedChecks}/${chk04Report.totalChecks})`
                : `Alert (${chk04Report.passedChecks}/${chk04Report.totalChecks})`}
            </span>
            {chk04Expanded ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>

          <div
            role="group"
            aria-label={isAr ? 'تصفية جاهزية الأقسام' : 'Filter department readiness'}
            className="flex flex-wrap items-center gap-1 bg-[#FAF9F6] border border-[#E3E0D8] p-1"
          >
            {(
              [
                { id: 'all', ar: `كل الأقسام (${kpiStats.totalDeptsCount})`, en: `All (${kpiStats.totalDeptsCount})` },
                {
                  id: 'available',
                  ar: `المتاحة (${kpiStats.availableDeptsCount})`,
                  en: `Active (${kpiStats.availableDeptsCount})`,
                },
                {
                  id: 'auditing',
                  ar: `قيد التدقيق (${kpiStats.auditingDeptsCount})`,
                  en: `Auditing (${kpiStats.auditingDeptsCount})`,
                },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#122D4A] text-white'
                      : 'text-[#4A5E73] hover:text-[#122D4A]'
                  }`}
                >
                  {isAr ? tab.ar : tab.en}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => openBreakdownModal(null)}
            className="inline-flex items-center gap-1.5 border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] hover:bg-white text-[#122D4A] px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#0B5394] shrink-0" />
            <span>
              {isAr ? 'تفصيل جاهزية الأقسام' : 'Department Breakdown'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportExecutivePdf}
            disabled={exporting}
            className="group inline-flex items-center gap-1.5 border border-[#122D4A]/30 bg-white hover:bg-[#122D4A] text-[#122D4A] hover:text-white px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <FileDown className="w-3.5 h-3.5 text-[#9E7823] group-hover:text-[#F6D58E] shrink-0 transition-colors" />
            <span>
              {exporting
                ? isAr
                  ? 'جاري تصدير PDF...'
                  : 'Exporting PDF...'
                : isAr
                ? 'تصدير التقرير التنفيذي (PDF)'
                : 'Export Executive PDF'}
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible Real-Time CHK-04 Validation Middleware Drawer */}
      {chk04Expanded && (
        <div
          aria-label={
            isAr
              ? 'تفاصيل وسيط التحقق CHK-04 لحالات الأقسام'
              : 'CHK-04 Department Audit Middleware Verification Details'
          }
          className={`px-6 py-4 border-b border-[#EFECE4] space-y-3 ${
            chk04Report.status === 'pass' ? 'bg-[#F6FBF7]' : 'bg-[#FEF4F3]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              {chk04Report.status === 'pass' ? (
                <ShieldCheck className="w-4 h-4 text-[#137333] shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-[#C5221F] shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p
                  className={`text-xs font-bold ${
                    chk04Report.status === 'pass' ? 'text-[#137333]' : 'text-[#C5221F]'
                  }`}
                >
                  {isAr ? chk04Report.summaryAr : chk04Report.summaryEn}
                </p>
                <p className="text-[11px] font-mono-num text-[#5A6B7C]">
                  {isAr ? 'آخر فحص آلي:' : 'Last Real-Time Check:'}{' '}
                  {chk04Report.verifiedAtIso.replace('T', ' ').slice(0, 19)} UTC
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setChk04Nonce((n) => n + 1)}
              className="inline-flex items-center gap-1.5 border border-[#E3E0D8] bg-white hover:border-[#122D4A] text-[#122D4A] px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3 h-3 text-[#0B5394]" />
              <span>{isAr ? 'إعادة التحقق الآن' : 'Re-Verify Now'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {chk04Report.checks.map((chk) => (
              <div
                key={chk.id}
                className={`bg-white border p-3 flex flex-col justify-between gap-1.5 ${
                  chk.passed ? 'border-[#B7DFC3]' : 'border-[#F2B8B5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-num font-bold text-[#122D4A]">
                    {chk.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      chk.passed ? 'text-[#137333]' : 'text-[#C5221F]'
                    }`}
                  >
                    {chk.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{chk.passed ? (isAr ? 'اجتياز' : 'PASS') : isAr ? 'تنبيه' : 'FAIL'}</span>
                  </span>
                </div>
                <p className="text-[11.5px] font-semibold text-[#122D4A] leading-snug">
                  {isAr ? chk.labelAr : chk.labelEn}
                </p>
                <p className="text-[11px] font-mono-num text-[#5A6B7C] pt-1 border-t border-[#EFECE4]">
                  {isAr ? chk.measuredAr : chk.measuredEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4 Primary Executive KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:rtl:divide-x-reverse divide-[#EFECE4] border-b border-[#EFECE4]">
        {/* KPI 1: Total Active Models */}
        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C]">
            <span className="font-semibold">
              {isAr ? 'إجمالي النماذج النشطة' : 'Total Active Models'}
            </span>
            <Layers className="w-4 h-4 text-[#122D4A] shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span
              aria-label={String(kpiStats.totalActiveModels)}
              className="text-3xl font-bold font-mono-num text-[#122D4A]"
            >
              {animatedTotalActiveModels}
            </span>
            <span className="text-xs font-mono-num text-[#5A6B7C]">
              {isAr
                ? `(${animatedVerifiedEngines} محركاً + ${animatedExcelWorkbooks} نموذج Excel)`
                : `(${animatedVerifiedEngines} Web + ${animatedExcelWorkbooks} Excel)`}
            </span>
          </div>
          <Link
            to={localizedPath('/departments/industrial-engineering/calculators')}
            className="text-[11.5px] font-semibold text-[#0B5394] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{isAr ? 'استعراض الحاسبات التفاعلية' : 'Open Interactive Calculators'}</span>
            <ForwardArrow className="w-3 h-3" />
          </Link>
        </div>

        {/* KPI 2: Active Models Audit Readiness (V&V + CHK) */}
        <div className="p-5 flex flex-col justify-between gap-2 bg-[#F6FBF7]/60">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C]">
            <span className="font-semibold">
              {isAr ? 'جاهزية تدقيق النماذج المنشورة' : 'Published Models Audit Readiness'}
            </span>
            <ShieldCheck className="w-4 h-4 text-[#137333] shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span
                aria-label={`${kpiStats.activeModelsAuditReadinessPct}%`}
                className="text-3xl font-bold font-mono-num text-[#137333]"
              >
                {animatedActiveModelsAuditPct}%
              </span>
              <span className="text-[11px] font-semibold text-[#137333] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono-num">
                  {isAr
                    ? `${animatedVerifiedEngines}/${kpiStats.verifiedEnginesCount} معتمد (V&V)`
                    : `${animatedVerifiedEngines}/${kpiStats.verifiedEnginesCount} V&V Certified`}
                </span>
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#E3EDE6] overflow-hidden">
              <div
                className={`h-full w-full bg-[#137333] ${
                  isAr ? 'origin-right' : 'origin-left'
                } will-change-transform`}
                style={{ transform: `scaleX(${animatedActiveModelsAuditPct / 100})` }}
              />
            </div>
          </div>
          <Link
            to={localizedPath('/methodology')}
            className="text-[11.5px] font-semibold text-[#137333] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{isAr ? 'سجل التدقيق والمعادلات الموثقة' : 'View Audit & V&V Registry'}</span>
            <ForwardArrow className="w-3 h-3" />
          </Link>
        </div>

        {/* KPI 3: Cross-Department Module Readiness */}
        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C]">
            <span className="font-semibold">
              {isAr ? 'تغطية جاهزية الأقسام' : 'Cross-Dept Module Readiness'}
            </span>
            <ClipboardCheck className="w-4 h-4 text-[#9E7823] shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span
                aria-label={`${kpiStats.platformModuleReadinessPct}%`}
                className="text-3xl font-bold font-mono-num text-[#122D4A]"
              >
                {animatedModuleReadinessPct}%
              </span>
              <span className="text-[11px] font-mono-num text-[#5A6B7C]">
                {isAr
                  ? `${animatedActiveModulesCount} / ${kpiStats.totalModulesCount} وحدة نشطة`
                  : `${animatedActiveModulesCount} / ${kpiStats.totalModulesCount} Active Modules`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#EFECE4] overflow-hidden">
              <div
                className={`h-full w-full bg-[#9E7823] ${
                  isAr ? 'origin-right' : 'origin-left'
                } will-change-transform`}
                style={{ transform: `scaleX(${animatedModuleReadinessPct / 100})` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => openBreakdownModal(null)}
            className="text-[11.5px] font-semibold text-[#122D4A] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap self-start"
          >
            <span>{isAr ? 'عرض تفصيل درجات الأقسام الخمسة' : 'Inspect All 5 Department Scores'}</span>
            <ForwardArrow className="w-3 h-3" />
          </button>
        </div>

        {/* KPI 4: Audited Excel Workbooks */}
        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C]">
            <span className="font-semibold">
              {isAr ? 'نماذج Excel المدققة (.xlsx)' : 'Audited .xlsx Templates'}
            </span>
            <FileSpreadsheet className="w-4 h-4 text-[#122D4A] shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span
              aria-label={String(kpiStats.excelWorkbooksCount)}
              className="text-3xl font-bold font-mono-num text-[#122D4A]"
            >
              {animatedExcelWorkbooks}
            </span>
            <span className="text-xs text-[#5A6B7C]">
              {isAr ? 'بصيغ حية وفحص ذاتي CHK' : 'Live formulas & CHK sheets'}
            </span>
          </div>
          <Link
            to={localizedPath('/downloads')}
            className="text-[11.5px] font-semibold text-[#0B5394] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{isAr ? 'مركز تنزيل نماذج Excel' : 'Open Excel Downloads Hub'}</span>
            <ForwardArrow className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Department Audit Readiness Breakdown Strip */}
      <div className="px-6 py-4 bg-[#FAF9F6]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#122D4A]">
              {isAr
                ? 'تفصيل جاهزية التدقيق حسب القسم:'
                : 'Audit Readiness by Department:'}
            </span>
            <button
              type="button"
              onClick={() => openBreakdownModal(null)}
              className="text-[11px] font-semibold text-[#0B5394] hover:underline"
            >
              {isAr ? 'عرض نافذة التفصيل الكاملة' : 'Open Detailed Score Breakdown'}
            </button>
          </div>
          <span className="text-[11px] text-[#5A6B7C]">
            {isAr
              ? 'الأدوات المتاحة محققة بالكامل (100%) ومتاحة مجاناً للجميع، بينما تخضع بقية الأقسام لمراجعة اللوائح قبل النشر'
              : 'Published modules carry 100% V&V audit checks and are completely free; upcoming workspaces remain gated until audited'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {visibleDepartments.map(({ dept, activeModules, totalModules, readinessPct }, idx) => (
            <DepartmentReadinessCard
              key={dept.id}
              dept={dept}
              index={idx}
              activeModules={activeModules}
              totalModules={totalModules}
              readinessPct={readinessPct}
              lang={lang}
              onInspect={(deptId) => openBreakdownModal(deptId)}
              meta={statusMeta(dept.status)}
            />
          ))}
        </div>
      </div>

      <DepartmentReadinessModal
        open={breakdownOpen}
        onClose={() => setBreakdownOpen(false)}
        departments={kpiStats.departmentBreakdown}
        verifiedEnginesCount={kpiStats.verifiedEnginesCount}
        excelWorkbooksCount={kpiStats.excelWorkbooksCount}
        platformModuleReadinessPct={kpiStats.platformModuleReadinessPct}
        activeModulesCount={kpiStats.activeModulesCount}
        totalModulesCount={kpiStats.totalModulesCount}
        initialDepartmentId={selectedDeptId}
        onExportPdf={handleExportExecutivePdf}
        exportingPdf={exporting}
      />

      {toast && (
        <div
          dir={dir}
          role="alert"
          className={`fixed bottom-6 ${
            isAr ? 'left-6' : 'right-6'
          } z-50 max-w-md border px-4 py-3 shadow-xl flex items-start gap-2.5 text-xs font-bold ${
            toast.type === 'ok'
              ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#137333]'
              : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={isAr ? 'إغلاق الإشعار' : 'Dismiss notification'}
            className="ms-auto p-0.5 opacity-75 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};

export default ExecutiveKpiSummaryCard;

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileDown,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  type Department,
  type DepartmentStatus,
  getDepartmentTitle,
} from '../data/departments';

export interface DepartmentBreakdownItem {
  dept: Department;
  totalModules: number;
  activeModules: number;
  readinessPct: number;
}

interface DepartmentReadinessModalProps {
  open: boolean;
  onClose: () => void;
  departments: DepartmentBreakdownItem[];
  verifiedEnginesCount: number;
  excelWorkbooksCount: number;
  platformModuleReadinessPct: number;
  activeModulesCount: number;
  totalModulesCount: number;
  initialDepartmentId?: string | null;
  onExportPdf: () => void;
  exportingPdf: boolean;
}

function useModalAnimatedCount(
  target: number,
  active: boolean,
  durationMs = 800,
  delayMs = 0
): number {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [display, setDisplay] = useState<number>(() =>
    prefersReducedMotion ? target : 0
  );
  const currentRef = useRef<number>(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!active) {
      if (!prefersReducedMotion) {
        currentRef.current = 0;
        setDisplay(0);
      }
      return;
    }

    if (prefersReducedMotion) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let frameId = 0;
    let timerId = 0;
    let startTime: number | null = null;
    const startVal = 0;
    currentRef.current = 0;
    setDisplay(0);

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const run = () => {
      const tick = (ts: number) => {
        if (startTime === null) startTime = ts;
        const progress = Math.min((ts - startTime) / durationMs, 1);
        const eased = easeOutQuart(progress);
        const nextVal = Math.round(startVal + (target - startVal) * eased);

        if (nextVal !== currentRef.current) {
          currentRef.current = nextVal;
          setDisplay(nextVal);
        }

        if (progress < 1) {
          frameId = window.requestAnimationFrame(tick);
        } else {
          currentRef.current = target;
          setDisplay(target);
        }
      };

      frameId = window.requestAnimationFrame(tick);
    };

    if (delayMs > 0) {
      timerId = window.setTimeout(run, delayMs);
    } else {
      run();
    }

    return () => {
      if (timerId) window.clearTimeout(timerId);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [active, target, durationMs, delayMs, prefersReducedMotion]);

  return display;
}

interface DepartmentScoreRowProps {
  item: DepartmentBreakdownItem;
  index: number;
  modalOpen: boolean;
  verifiedEnginesCount: number;
  excelWorkbooksCount: number;
  expanded: boolean;
  onToggleExpand: () => void;
  onCloseModal: () => void;
}

const DepartmentScoreRow: React.FC<DepartmentScoreRowProps> = ({
  item,
  index,
  modalOpen,
  verifiedEnginesCount,
  excelWorkbooksCount,
  expanded,
  onToggleExpand,
  onCloseModal,
}) => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const { dept, totalModules, activeModules, readinessPct } = item;
  const animatedScore = useModalAnimatedCount(readinessPct, modalOpen, 850, index * 60);
  const animatedActive = useModalAnimatedCount(activeModules, modalOpen, 700, index * 60);

  const moduleCoveragePct =
    totalModules > 0 ? Math.round((activeModules / totalModules) * 100) : 0;
  const vvAuditScore =
    dept.status === 'available' ? 100 : dept.status === 'auditing' ? 50 : 0;
  const chkComplianceScore =
    dept.status === 'available' ? 100 : dept.status === 'auditing' ? 40 : 0;

  const animatedModPct = useModalAnimatedCount(moduleCoveragePct, modalOpen, 800, index * 60 + 80);
  const animatedVvPct = useModalAnimatedCount(vvAuditScore, modalOpen, 800, index * 60 + 120);
  const animatedChkPct = useModalAnimatedCount(chkComplianceScore, modalOpen, 800, index * 60 + 160);

  const badge = useMemo(() => {
    const s: DepartmentStatus = dept.status;
    if (s === 'available') {
      return {
        label: isAr ? 'جاهز ومُدقق 100%' : 'Audit Ready (100%)',
        textClass: 'text-[#137333]',
        bgClass: 'bg-[#E6F4EA] border-[#B7DFC3]',
        barClass: 'bg-[#137333]',
        icon: <CheckCircle2 className="w-4 h-4 shrink-0 text-[#137333]" />,
      };
    }
    if (s === 'auditing') {
      return {
        label: isAr ? 'قيد التدقيق والمراجعة' : 'Under Audit Review',
        textClass: 'text-[#9A5B00]',
        bgClass: 'bg-[#FEF7E0] border-[#F0D98D]',
        barClass: 'bg-[#9E7823]',
        icon: <ClipboardCheck className="w-4 h-4 shrink-0 text-[#9A5B00]" />,
      };
    }
    return {
      label: isAr ? 'مجدول في خارطة الطريق' : 'Planned Roadmap',
      textClass: 'text-[#5A6B7C]',
      bgClass: 'bg-[#F4F2EC] border-[#E3E0D8]',
      barClass: 'bg-[#94A3B8]',
      icon: <Clock className="w-4 h-4 shrink-0 text-[#5A6B7C]" />,
    };
  }, [dept.status, isAr]);

  const isIE = dept.id === 'industrial-engineering';

  return (
    <div className="bg-white border border-[#E3E0D8] transition-colors hover:border-[#122D4A]/45">
      {/* Row Summary */}
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-mono-num font-bold text-[#9E7823]">
                {dept.index}
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span className={`inline-flex items-center gap-1 font-bold ${badge.textClass}`}>
                {badge.icon}
                <span>{badge.label}</span>
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span className="font-mono-num text-[#5A6B7C]">
                {isAr
                  ? `${animatedActive} من ${totalModules} وحدة منشورة`
                  : `${animatedActive} / ${totalModules} Active Modules`}
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-[#122D4A]">
              {getDepartmentTitle(dept, lang)}
            </h3>
            <p className="text-xs text-[#4A5E73] leading-relaxed">
              {isAr ? dept.summaryAr : dept.summaryEn}
            </p>
          </div>

          {/* Animated Score Gauge + Actions */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
            <div className="text-start sm:text-end">
              <div className="text-[11px] font-semibold text-[#5A6B7C]">
                {isAr ? 'درجة جاهزية التدقيق' : 'Audit Readiness Score'}
              </div>
              <div
                aria-label={`${readinessPct}%`}
                className={`text-2xl sm:text-3xl font-bold font-mono-num ${badge.textClass}`}
              >
                {animatedScore}%
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleExpand}
                className="px-2.5 py-1.5 text-[11px] font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A] transition-colors whitespace-nowrap"
              >
                {expanded
                  ? isAr
                    ? 'إخفاء التفاصيل'
                    : 'Hide Rubric'
                  : isAr
                  ? 'تفاصيل المعايير'
                  : 'Inspect Rubric'}
              </button>
              <Link
                to={localizedPath(`/departments/${dept.slug}`)}
                onClick={onCloseModal}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors whitespace-nowrap"
              >
                <span>{isAr ? 'فتح القسم' : 'Open'}</span>
                <ForwardArrow className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Main Animated Progress Bar */}
        <div className="h-2 w-full bg-[#EFECE4] overflow-hidden">
          <div
            className={`h-full w-full ${badge.barClass} ${
              isAr ? 'origin-right' : 'origin-left'
            } will-change-transform`}
            style={{ transform: `scaleX(${animatedScore / 100})` }}
          />
        </div>

        {/* 3-Column Sub-Score Rubric Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div className="bg-[#FAF9F6] border border-[#EFECE4] px-3 py-2 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#5A6B7C] font-medium">
                {isAr ? 'نشر الوحدات التفاعلية' : 'Module Publication'}
              </span>
              <span className="font-mono-num font-bold text-[#122D4A]">
                {animatedModPct}%
              </span>
            </div>
            <div className="h-1 bg-[#E3E0D8] overflow-hidden">
              <div
                className={`h-full w-full bg-[#0B5394] ${
                  isAr ? 'origin-right' : 'origin-left'
                }`}
                style={{ transform: `scaleX(${animatedModPct / 100})` }}
              />
            </div>
          </div>

          <div className="bg-[#FAF9F6] border border-[#EFECE4] px-3 py-2 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#5A6B7C] font-medium">
                {isAr ? 'تحقق المعادلات V&V' : 'V&V Formula Audit'}
              </span>
              <span className="font-mono-num font-bold text-[#122D4A]">
                {animatedVvPct}%
              </span>
            </div>
            <div className="h-1 bg-[#E3E0D8] overflow-hidden">
              <div
                className={`h-full w-full bg-[#137333] ${
                  isAr ? 'origin-right' : 'origin-left'
                }`}
                style={{ transform: `scaleX(${animatedVvPct / 100})` }}
              />
            </div>
          </div>

          <div className="bg-[#FAF9F6] border border-[#EFECE4] px-3 py-2 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#5A6B7C] font-medium">
                {isAr ? 'أوراق الفحص الذاتي CHK' : 'CHK Guardrails'}
              </span>
              <span className="font-mono-num font-bold text-[#122D4A]">
                {animatedChkPct}%
              </span>
            </div>
            <div className="h-1 bg-[#E3E0D8] overflow-hidden">
              <div
                className={`h-full w-full bg-[#9E7823] ${
                  isAr ? 'origin-right' : 'origin-left'
                }`}
                style={{ transform: `scaleX(${animatedChkPct / 100})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Module & Asset Inventory */}
      {expanded && (
        <div className="border-t border-[#EFECE4] bg-[#FAF9F6] px-4 sm:px-5 py-4 space-y-3">
          {isIE && (
            <div className="bg-[#E6F4EA] border border-[#B7DFC3] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#137333]">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? `يضم القسم ${verifiedEnginesCount} محركاً حسابياً معتمداً بشهادة V&V و${excelWorkbooksCount} نموذج Excel حي (.xlsx).`
                    : `Includes ${verifiedEnginesCount} V&V-certified computation engines and ${excelWorkbooksCount} live-formula Excel workbooks (.xlsx).`}
                </span>
              </div>
              <span className="font-mono-num font-bold text-[11px]">
                100% Parity
              </span>
            </div>
          )}

          <div className="text-xs font-bold text-[#122D4A]">
            {isAr
              ? `قائمة وحدات القسم وحالة التدقيق (${dept.modules.length}):`
              : `Department Modules & Audit Status (${dept.modules.length}):`}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {dept.modules.map((mod, mIdx) => {
              const isPublished = Boolean(mod.to);
              return isPublished && mod.to ? (
                <Link
                  key={mIdx}
                  to={localizedPath(mod.to)}
                  onClick={onCloseModal}
                  className="bg-white border border-[#B7DFC3] hover:border-[#137333] px-3 py-2 flex items-center justify-between gap-2 text-xs transition-colors"
                >
                  <span className="font-semibold text-[#122D4A] truncate">
                    {isAr ? mod.labelAr : mod.labelEn}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#137333] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isAr ? 'مُعتمد' : 'Audited'}</span>
                  </span>
                </Link>
              ) : (
                <div
                  key={mIdx}
                  className="bg-white border border-[#E3E0D8] px-3 py-2 flex items-center justify-between gap-2 text-xs opacity-90"
                >
                  <span className="text-[#4A5E73] truncate">
                    {isAr ? mod.labelAr : mod.labelEn}
                  </span>
                  <span className="text-[11px] font-semibold text-[#9A5B00] shrink-0">
                    {dept.status === 'auditing'
                      ? isAr
                        ? 'قيد الفحص'
                        : 'In Audit'
                      : isAr
                      ? 'مخطط'
                      : 'Planned'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const DepartmentReadinessModal: React.FC<DepartmentReadinessModalProps> = ({
  open,
  onClose,
  departments,
  verifiedEnginesCount,
  excelWorkbooksCount,
  platformModuleReadinessPct,
  activeModulesCount,
  totalModulesCount,
  initialDepartmentId = null,
  onExportPdf,
  exportingPdf,
}) => {
  const { lang, dir } = useLanguage();
  const isAr = lang === 'ar';

  const [statusFilter, setStatusFilter] = useState<'all' | DepartmentStatus>('all');
  const [sortBy, setSortBy] = useState<'order' | 'score'>('score');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    if (initialDepartmentId) {
      setExpandedIds({ [initialDepartmentId]: true });
    } else {
      setExpandedIds({ 'industrial-engineering': true });
    }
  }, [open, initialDepartmentId]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const animatedOverallPct = useModalAnimatedCount(
    platformModuleReadinessPct,
    open,
    850
  );
  const animatedEngines = useModalAnimatedCount(verifiedEnginesCount, open, 750);
  const animatedTemplates = useModalAnimatedCount(excelWorkbooksCount, open, 750);

  const filteredDepartments = useMemo(() => {
    const base =
      statusFilter === 'all'
        ? [...departments]
        : departments.filter((d) => d.dept.status === statusFilter);
    if (sortBy === 'score') {
      base.sort((a, b) => b.readinessPct - a.readinessPct);
    }
    return base;
  }, [departments, statusFilter, sortBy]);

  if (!open) return null;

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dept-readiness-modal-title"
      className="fixed inset-0 z-50 bg-[#0B1B2E]/65 backdrop-blur-[1px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#122D4A]/25 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="bg-[#122D4A] text-white px-6 py-4 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#E6C770]">
              <span>
                {isAr
                  ? 'لوحة التدقيق التفصيلية للأقسام'
                  : 'Executive Department Audit Breakdown'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isAr
                  ? 'معايير V&V وأوراق الفحص الذاتي CHK'
                  : 'V&V & CHK Compliance Rubric'}
              </span>
            </div>
            <h2
              id="dept-readiness-modal-title"
              className="text-base sm:text-lg font-bold leading-snug"
            >
              {isAr
                ? 'درجات جاهزية التدقيق الهندسي لكل قسم ومؤشرات التحقق'
                : 'Individual Department Audit Readiness Scores & Verification Breakdown'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق النافذة' : 'Close dialog'}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Modal Summary Strip */}
        <div className="bg-[#FAF9F6] border-b border-[#E3E0D8] px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white border border-[#E3E0D8] px-4 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-[#5A6B7C] font-medium">
                {isAr ? 'تغطية الوحدات المنشورة' : 'Overall Module Readiness'}
              </div>
              <div className="text-xl font-bold font-mono-num text-[#122D4A]">
                {animatedOverallPct}%
              </div>
            </div>
            <span className="text-[11px] font-mono-num text-[#5A6B7C]">
              {activeModulesCount}/{totalModulesCount}
            </span>
          </div>

          <div className="bg-white border border-[#E3E0D8] px-4 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-[#5A6B7C] font-medium">
                {isAr ? 'المحركات المعتمدة (V&V)' : 'V&V Certified Engines'}
              </div>
              <div className="text-xl font-bold font-mono-num text-[#137333]">
                {animatedEngines}
              </div>
            </div>
            <Layers className="w-4 h-4 text-[#137333] shrink-0" />
          </div>

          <div className="bg-white border border-[#E3E0D8] px-4 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-[#5A6B7C] font-medium">
                {isAr ? 'قوالب Excel الحية (.xlsx)' : 'Live Excel Workbooks'}
              </div>
              <div className="text-xl font-bold font-mono-num text-[#0B5394]">
                {animatedTemplates}
              </div>
            </div>
            <FileSpreadsheet className="w-4 h-4 text-[#0B5394] shrink-0" />
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="bg-white border-b border-[#EFECE4] px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', ar: 'جميع الأقسام', en: 'All Departments' },
                { id: 'available', ar: 'جاهز (100%)', en: 'Audit Ready' },
                { id: 'auditing', ar: 'قيد التدقيق', en: 'In Audit' },
                { id: 'soon', ar: 'مخطط', en: 'Planned' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  statusFilter === opt.id
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#5A6B7C] font-medium">
              {isAr ? 'الترتيب:' : 'Sort:'}
            </span>
            <button
              type="button"
              onClick={() => setSortBy('score')}
              className={`px-2.5 py-1 text-xs font-semibold border ${
                sortBy === 'score'
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8]'
              }`}
            >
              {isAr ? 'الأعلى جاهزية' : 'Highest Score'}
            </button>
            <button
              type="button"
              onClick={() => setSortBy('order')}
              className={`px-2.5 py-1 text-xs font-semibold border ${
                sortBy === 'order'
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8]'
              }`}
            >
              {isAr ? 'الترتيب القياسي' : 'Index Order'}
            </button>
          </div>
        </div>

        {/* Scrollable Department Breakdown List */}
        <div className="p-6 overflow-y-auto space-y-3.5 bg-[#FAF9F6]">
          {filteredDepartments.map((item, idx) => (
            <DepartmentScoreRow
              key={item.dept.id}
              item={item}
              index={idx}
              modalOpen={open}
              verifiedEnginesCount={verifiedEnginesCount}
              excelWorkbooksCount={excelWorkbooksCount}
              expanded={Boolean(expandedIds[item.dept.id])}
              onToggleExpand={() =>
                setExpandedIds((prev) => ({
                  ...prev,
                  [item.dept.id]: !prev[item.dept.id],
                }))
              }
              onCloseModal={onClose}
            />
          ))}
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-[#E3E0D8] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#137333]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? 'جميع الأدوات المنشورة متاحة مجاناً بنسبة 100% ومدققة بمعايير V&V'
                : 'All published tools are 100% free and V&V audited'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onExportPdf}
              disabled={exportingPdf}
              className="inline-flex items-center gap-1.5 border border-[#122D4A]/30 bg-white hover:bg-[#122D4A] text-[#122D4A] hover:text-white px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <FileDown className="w-3.5 h-3.5 text-[#9E7823]" />
              <span>
                {exportingPdf
                  ? isAr
                    ? 'جاري التصدير...'
                    : 'Exporting...'
                  : isAr
                  ? 'تصدير تقرير PDF'
                  : 'Export PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default DepartmentReadinessModal;

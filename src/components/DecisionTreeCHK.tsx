import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  ShieldCheck,
  Wand2,
  XCircle,
} from 'lucide-react';
import type {
  DecisionChkMiddlewareResult,
  DecisionChkRuleCode,
} from '../utils/decisionTreeChk';

export interface DecisionTreeCHKProps {
  report: DecisionChkMiddlewareResult;
  lang: 'ar' | 'en';
  onAutoFix?: (code?: DecisionChkRuleCode) => void;
  canAutoFix?: boolean;
}

const RULE_TOOLTIPS: Record<
  DecisionChkRuleCode,
  { ar: string; en: string }
> = {
  'CHK-01': {
    ar: 'يجب أن يساوي مجموع احتمالات جميع حالات الطبيعة 1.000 (±0.001) لضمان تغطية الفضاء الاحتمالي بالكامل.',
    en: 'Sum of all state probabilities ΣP_i must equal 1.000 (±0.001) so the outcome space is exhaustive.',
  },
  'CHK-02': {
    ar: 'كل احتمال P_i يجب أن يقع في النطاق القياسي [0, 1]؛ الاحتمالات السالبة أو >1 مرفوضة رياضياً.',
    en: 'Every probability P_i must satisfy 0 ≤ P_i ≤ 1; negative values or values above 1 violate probability axioms.',
  },
  'CHK-03': {
    ar: 'يتطلب التحليل الاستراتيجي وجود بديلين (m ≥ 2) وحالتي طبيعة (n ≥ 2) على الأقل لإجراء مقارنة مفيدة.',
    en: 'Strategic decision modeling requires at least 2 alternatives (m ≥ 2) and 2 states of nature (n ≥ 2).',
  },
  'CHK-04': {
    ar: 'يجب أن تكون جميع خلايا مصفوفة العوائد V_ij مملوءة بأرقام حقيقية منتهية دون فراغات أو NaN.',
    en: 'Every cell V_ij in the payoff matrix must contain a valid finite numeric value with no blanks or NaN.',
  },
  'CHK-05': {
    ar: 'تحذير اتساق العملة: يُنصح بتوحيد العملة لجميع العوائد وتكلفة الدراسة لتفادي جمع قيم غير متجانسة.',
    en: 'Currency consistency check: all payoffs and study costs should share a single currency before aggregating EMV.',
  },
  'CHK-06': {
    ar: 'تكلفة الدراسة أو المعلومات C_study والتكاليف المبدئية لا يمكن أن تكون قيماً سالبة (C_study ≥ 0).',
    en: 'Feasibility study cost C_study and upfront capital investments must be non-negative (C_study ≥ 0).',
  },
  'CHK-07': {
    ar: 'يتحقق من لا سلبية قيمة المعلومات EVPI = EPPI - EMV* ≥ 0 ويقارن تكلفة الدراسة مع سقف EVPI.',
    en: 'Audits EVPI = EPPI - EMV* ≥ 0 and verifies whether C_study exceeds the maximum justified ceiling EVPI.',
  },
};

const AUTO_FIXABLE_CODES = new Set<DecisionChkRuleCode>([
  'CHK-01',
  'CHK-02',
  'CHK-04',
  'CHK-05',
  'CHK-06',
]);

export const DecisionTreeCHK: React.FC<DecisionTreeCHKProps> = ({
  report,
  lang,
  onAutoFix,
  canAutoFix = true,
}) => {
  const isAr = lang === 'ar';
  const [isExpanded, setIsExpanded] = useState<boolean>(!report.allPassed);
  const [activeTooltipCode, setActiveTooltipCode] =
    useState<DecisionChkRuleCode | null>(null);

  const hasCritical = report.criticalErrors.length > 0;
  const hasWarnings = !hasCritical && report.warnings.length > 0;

  const fixableFailures = report.allFailures.filter((r) =>
    AUTO_FIXABLE_CODES.has(r.code)
  );

  const statusTone = hasCritical
    ? {
        border: 'border-[var(--dt-error)]',
        headerBg: 'bg-[#ef4444]/10',
        text: 'text-[var(--dt-error)]',
        label: isAr ? 'فشل حرج — يتطلب المعالجة' : 'Critical Failure — Action Required',
        Icon: XCircle,
      }
    : hasWarnings
    ? {
        border: 'border-[var(--dt-warning)]',
        headerBg: 'bg-[#f59e0b]/10',
        text: 'text-[var(--dt-warning)]',
        label: isAr ? 'اجتياز مع تحذيرات' : 'Passed with Warnings',
        Icon: AlertTriangle,
      }
    : {
        border: 'border-[var(--dt-success)]',
        headerBg: 'bg-[#10b981]/10',
        text: 'text-[var(--dt-success)]',
        label: isAr ? 'اجتياز كامل لجميع قواعد الفحص' : 'All CHK Rules Passed',
        Icon: CheckCircle2,
      };

  const StatusIcon = statusTone.Icon;

  return (
    <section
      aria-label={isAr ? 'تقرير التحقق الذاتي CHK' : 'CHK Validation Report'}
      className={`dt-animate-in border ${statusTone.border} bg-[var(--dt-surface)] text-[var(--dt-text)] transition-colors`}
    >
      {/* Header Summary Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 ${statusTone.headerBg} border-b border-[var(--dt-border)]`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldCheck className={`w-4 h-4 shrink-0 ${statusTone.text}`} />
          <h3 className="text-xs sm:text-sm font-bold text-[var(--dt-text)] truncate">
            {isAr
              ? 'بوابة الفحص الذاتي الهندسي (CHK-01 .. CHK-07)'
              : 'Engineering Self-Check Gate (CHK-01 .. CHK-07)'}
          </h3>
          <span aria-hidden="true" className="text-[var(--dt-muted)] hidden sm:inline">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${statusTone.text} whitespace-nowrap`}
          >
            <StatusIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{statusTone.label}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 dt-no-print">
          <span className="text-xs font-mono-num tabular-nums text-[var(--dt-muted)] whitespace-nowrap">
            {report.passedCount}/{report.totalCount}{' '}
            {isAr ? 'مجتاز' : 'passed'}
          </span>

          {canAutoFix && onAutoFix && fixableFailures.length > 0 && (
            <button
              type="button"
              onClick={() => onAutoFix()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[var(--dt-primary)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAr
                  ? `إصلاح تلقائي (${fixableFailures.length})`
                  : `Auto-Fix (${fixableFailures.length})`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface)] text-[var(--dt-text)] hover:border-[var(--dt-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {isExpanded
                ? isAr
                  ? 'طي التفاصيل'
                  : 'Collapse'
                : isAr
                ? 'عرض القواعد'
                : 'Expand Rules'}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Quick failure alert summary when collapsed */}
      {!isExpanded && report.allFailures.length > 0 && (
        <div className="px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 bg-[var(--dt-surface-alt)]">
          <p className="text-[var(--dt-text)]">
            {report.criticalErrors.length > 0
              ? isAr
                ? `يوجد ${report.criticalErrors.length} خطأ حرج: ${report.criticalErrors.map((e) => e.code).join('، ')}`
                : `${report.criticalErrors.length} critical error(s): ${report.criticalErrors.map((e) => e.code).join(', ')}`
              : isAr
              ? `يوجد ${report.warnings.length} تحذير: ${report.warnings.map((w) => w.code).join('، ')}`
              : `${report.warnings.length} warning(s): ${report.warnings.map((w) => w.code).join(', ')}`}
          </p>
        </div>
      )}

      {/* Expandable 7-Rule Matrix */}
      {isExpanded && (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {report.results.map((rule) => {
            const passed = rule.isValid;
            const isCriticalFail = !passed && rule.priority === 'Critical';
            const isWarningFail = !passed && rule.priority === 'Warning';
            const tooltipOpen = activeTooltipCode === rule.code;
            const ruleFixable = !passed && AUTO_FIXABLE_CODES.has(rule.code);

            return (
              <div
                key={rule.code}
                className={`relative border p-3.5 flex flex-col justify-between gap-2 bg-[var(--dt-surface-alt)] ${
                  isCriticalFail
                    ? 'border-[var(--dt-error)]'
                    : isWarningFail
                    ? 'border-[var(--dt-warning)]'
                    : 'border-[var(--dt-border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-[var(--dt-muted)]">
                      <span className="font-bold text-[var(--dt-text)]">
                        {rule.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rule.priority}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTooltipCode((cur: DecisionChkRuleCode | null) =>
                            cur === rule.code ? null : rule.code
                          )
                        }
                        aria-label={
                          isAr
                            ? `شرح القاعدة ${rule.code}`
                            : `Explain rule ${rule.code}`
                        }
                        className="inline-flex items-center justify-center p-0.5 text-[var(--dt-muted)] hover:text-[var(--dt-primary)] transition-colors cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-[var(--dt-text)] mt-0.5 leading-snug">
                      {isAr ? rule.nameAr : rule.nameEn}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold shrink-0 whitespace-nowrap ${
                      passed
                        ? 'text-[var(--dt-success)]'
                        : isCriticalFail
                        ? 'text-[var(--dt-error)]'
                        : 'text-[var(--dt-warning)]'
                    }`}
                  >
                    {passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : isCriticalFail ? (
                      <XCircle className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {passed
                        ? isAr
                          ? 'اجتياز'
                          : 'PASS'
                        : isCriticalFail
                        ? isAr
                          ? 'حرج'
                          : 'FAIL'
                        : isAr
                        ? 'تحذير'
                        : 'WARN'}
                    </span>
                  </span>
                </div>

                {tooltipOpen && (
                  <p className="text-[11px] leading-relaxed p-2 bg-[var(--dt-surface)] border border-[var(--dt-primary)] text-[var(--dt-text)]">
                    {isAr
                      ? RULE_TOOLTIPS[rule.code].ar
                      : RULE_TOOLTIPS[rule.code].en}
                  </p>
                )}

                <p className="text-xs leading-relaxed text-[var(--dt-muted)]">
                  {isAr ? rule.message : rule.messageEn}
                </p>

                <div className="pt-2 border-t border-[var(--dt-border)] flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono-num tabular-nums text-[var(--dt-text)] truncate">
                    {isAr ? rule.measuredAr : rule.measuredEn}
                  </span>

                  {ruleFixable && canAutoFix && onAutoFix && (
                    <button
                      type="button"
                      onClick={() => onAutoFix(rule.code)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--dt-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>{isAr ? 'إصلاح' : 'Fix'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

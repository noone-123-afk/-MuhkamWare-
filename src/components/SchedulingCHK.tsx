import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Wand2,
  XCircle,
} from 'lucide-react';
import arScheduling from '../i18n/locales/ar/scheduling.json';
import enScheduling from '../i18n/locales/en/scheduling.json';
import type { SchedulingChkCode, SchedulingChkResult } from '../utils/schedulingChk';
import type { SchedulingMiddlewareReport } from '../utils/schedulingChkMiddleware';

export interface SchedulingCHKProps {
  report: SchedulingMiddlewareReport;
  lang: 'ar' | 'en';
  onCorrectiveAction?: (code?: SchedulingChkCode) => void;
}

const AUTO_CORRECTABLE_CODES = new Set<SchedulingChkCode>([
  'CHK-SCH-01',
  'CHK-SCH-02',
  'CHK-SCH-03',
  'CHK-SCH-04',
  'CHK-SCH-05',
  'CHK-SCH-06',
  'CHK-SCH-07',
  'CHK-SCH-08',
  'CHK-SCH-09',
  'CHK-SCH-11',
]);

/**
 * مكون عرض تقرير الفحص الذاتي (CHK Sheet) لأداة الجدولة والنقل الداخلي.
 * Displays Critical Errors and Warnings separately with expandable/collapsible details
 * and actionable corrective remediation controls.
 */
export const SchedulingCHK: React.FC<SchedulingCHKProps> = ({
  report,
  lang,
  onCorrectiveAction,
}) => {
  const isAr = lang === 'ar';
  const t = isAr ? arScheduling : enScheduling;
  const [isExpanded, setIsExpanded] = useState<boolean>(!report.isValid || report.warnings.length > 0);

  const hasCritical = report.criticalErrors.length > 0;
  const hasWarnings = !hasCritical && report.warnings.length > 0;

  const tone = hasCritical
    ? {
        border: 'border-[var(--sch-error-border)]',
        headerBg: 'bg-[var(--sch-error-bg)]',
        text: 'text-[var(--sch-error)]',
        summaryLabel: t.chk.failedSummary,
        Icon: XCircle,
      }
    : hasWarnings
    ? {
        border: 'border-[var(--sch-warning-border)]',
        headerBg: 'bg-[var(--sch-warning-bg)]',
        text: 'text-[var(--sch-warning)]',
        summaryLabel: t.chk.warningSummary,
        Icon: AlertTriangle,
      }
    : {
        border: 'border-[var(--sch-success-border)]',
        headerBg: 'bg-[var(--sch-success-bg)]',
        text: 'text-[var(--sch-success)]',
        summaryLabel: t.chk.passedSummary,
        Icon: CheckCircle2,
      };

  const StatusIcon = tone.Icon;

  const renderRuleRow = (
    rule: SchedulingChkResult,
    variant: 'critical' | 'warning' | 'pass'
  ) => {
    const canFix =
      variant !== 'pass' &&
      Boolean(onCorrectiveAction) &&
      AUTO_CORRECTABLE_CODES.has(rule.code);

    const borderClass =
      variant === 'critical'
        ? 'border-[var(--sch-error-border)] bg-[var(--sch-error-bg)]'
        : variant === 'warning'
        ? 'border-[var(--sch-warning-border)] bg-[var(--sch-warning-bg)]'
        : 'border-[var(--sch-border)] bg-[var(--sch-surface-alt)]';

    const statusColor =
      variant === 'critical'
        ? 'text-[var(--sch-error)]'
        : variant === 'warning'
        ? 'text-[var(--sch-warning)]'
        : 'text-[var(--sch-success)]';

    const RuleIcon =
      variant === 'critical'
        ? XCircle
        : variant === 'warning'
        ? AlertTriangle
        : CheckCircle2;

    const statusText =
      variant === 'critical'
        ? t.chk.statusFail
        : variant === 'warning'
        ? t.chk.statusWarn
        : t.chk.statusPass;

    const actionText = isAr ? rule.action : rule.actionEn;

    return (
      <div
        key={rule.code}
        className={`border p-3.5 space-y-2 ${borderClass}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-num text-[var(--sch-muted)]">
              <span className="font-bold text-[var(--sch-text)]">{rule.code}</span>
              <span aria-hidden="true">·</span>
              <span>
                {rule.priority === 'Critical'
                  ? t.chk.priorityCritical
                  : t.chk.priorityWarning}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[var(--sch-text)]">
                {isAr ? rule.measuredAr : rule.measuredEn}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-[var(--sch-text)] mt-0.5">
              {isAr ? rule.name : rule.nameEn}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 whitespace-nowrap ${statusColor}`}
          >
            <RuleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{statusText}</span>
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[var(--sch-text)]">
          {isAr ? rule.message : rule.messageEn}
        </p>

        {actionText && (
          <div className="pt-2 border-t border-[var(--sch-border)] flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-[var(--sch-muted)] leading-snug">
              <strong className="text-[var(--sch-text)]">
                {t.chk.suggestedAction}:
              </strong>{' '}
              {actionText}
            </p>

            {canFix && onCorrectiveAction && (
              <button
                type="button"
                onClick={() => onCorrectiveAction(rule.code)}
                aria-label={`${t.actions.applyFixRule} ${rule.code}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white bg-[var(--sch-primary)] hover:bg-[var(--sch-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wand2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{t.actions.applyFixRule}</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label={t.chk.title}
      className={`sch-surface border ${tone.border} transition-colors`}
    >
      {/* Header Summary Bar */}
      <div
        className={`px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sch-border)] ${tone.headerBg}`}
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <ShieldCheck className={`w-4 h-4 shrink-0 ${tone.text}`} aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-bold text-[var(--sch-text)]">
            {t.chk.title}
          </h3>
          <span aria-hidden="true" className="text-[var(--sch-muted)] hidden sm:inline">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap ${tone.text}`}
          >
            <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{tone.summaryLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sch-no-print">
          <span className="text-xs font-mono-num tabular-nums text-[var(--sch-muted)] whitespace-nowrap">
            {report.summary.passed}/{report.summary.total} {t.chk.rulesCountLabel}
          </span>

          {(report.criticalErrors.length > 0 || report.warnings.length > 0) &&
            onCorrectiveAction && (
              <button
                type="button"
                onClick={() => onCorrectiveAction()}
                aria-label={t.actions.autoFix}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[var(--sch-primary)] hover:bg-[var(--sch-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.actions.autoFix}</span>
              </button>
            )}

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? t.chk.collapse : t.chk.expand}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface)] text-[var(--sch-text)] hover:border-[var(--sch-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isExpanded ? t.chk.collapse : t.chk.expand}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsed Quick Status Strip */}
      {!isExpanded && (
        <div className="px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 bg-[var(--sch-surface-alt)]">
          <p className="text-[var(--sch-text)]">
            {report.isValid ? t.chk.canProceedNote : t.chk.blockedNote}
          </p>
        </div>
      )}

      {/* Expanded Details: Critical Errors, Warnings, and Passed Rules separated cleanly */}
      {isExpanded && (
        <div className="p-4 space-y-5">
          {report.criticalErrors.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-[var(--sch-error)] flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {t.chk.criticalSection} ({report.criticalErrors.length})
                </span>
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {report.criticalErrors.map((rule) => renderRuleRow(rule, 'critical'))}
              </div>
            </div>
          )}

          {report.warnings.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-[var(--sch-warning)] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {t.chk.warningsSection} ({report.warnings.length})
                </span>
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {report.warnings.map((rule) => renderRuleRow(rule, 'warning'))}
              </div>
            </div>
          )}

          {report.passed.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-[var(--sch-success)] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {t.chk.passedSection} ({report.passed.length})
                </span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {report.passed.map((rule) => renderRuleRow(rule, 'pass'))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default SchedulingCHK;

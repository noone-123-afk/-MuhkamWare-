import React from 'react';
import { CheckCircle2, ClipboardCheck, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { ChkSuiteReport } from '../utils/chkEngine';

interface ChkSheetPanelProps {
  report: ChkSuiteReport;
  compact?: boolean;
}

/**
 * ورقة الفحص الذاتي الموثقة (CHK Sheet) — معيار مُحْكَمْوِير الموحد
 * تعرض حالة كل قاعدة CHK بالأخضر (اجتياز) أو الأحمر (خطأ) قبل أو مع المخرجات.
 */
export const ChkSheetPanel: React.FC<ChkSheetPanelProps> = ({
  report,
  compact = false,
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  return (
    <section
      aria-label={isAr ? 'ورقة الفحص الذاتي الموثقة (CHK Sheet)' : 'Documented Self-Check Sheet (CHK)'}
      className={`border ${
        report.allPassed
          ? 'bg-[#F6FBF7] border-[#B7DFC3]'
          : 'bg-[#FEF4F3] border-[#F2B8B5]'
      } ${compact ? 'p-4' : 'p-5 sm:p-6'} space-y-3.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-2">
          <ClipboardCheck
            className={`w-4 h-4 shrink-0 ${
              report.allPassed ? 'text-[#137333]' : 'text-[#C5221F]'
            }`}
          />
          <h3 className="text-xs sm:text-sm font-bold text-[#122D4A]">
            {isAr
              ? 'ورقة الفحص الذاتي الموثقة (CHK Engineering Sheet)'
              : 'Documented Self-Check Sheet (CHK Engineering Middleware)'}
          </h3>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-bold font-mono-num ${
            report.allPassed ? 'text-[#137333]' : 'text-[#C5221F]'
          }`}
        >
          {report.allPassed ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <XCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>
            {isAr
              ? `${report.passedCount}/${report.totalCount} ${
                  report.allPassed ? 'اجتياز كامل' : 'يتطلب تصحيحاً'
                }`
              : `${report.passedCount}/${report.totalCount} ${
                  report.allPassed ? 'All Passed' : 'Action Required'
                }`}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {report.rules.map((rule) => {
          const passed = rule.status === 'pass';
          return (
            <div
              key={rule.id}
              className={`bg-white border p-3 flex flex-col justify-between gap-1.5 ${
                passed ? 'border-[#B7DFC3]' : 'border-[#F2B8B5]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold font-mono-num text-[#122D4A]">
                  {rule.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                    passed ? 'text-[#137333]' : 'text-[#C5221F]'
                  }`}
                >
                  {passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {passed
                      ? isAr
                        ? 'اجتياز'
                        : 'PASS'
                      : isAr
                      ? 'خطأ'
                      : 'ERROR'}
                  </span>
                </span>
              </div>

              <p className="text-xs font-bold text-[#122D4A]">
                {isAr ? rule.titleAr : rule.titleEn}
              </p>
              <p
                className={`text-[11px] leading-relaxed ${
                  passed ? 'text-[#3B4E62]' : 'text-[#C5221F]'
                }`}
              >
                {isAr ? rule.detailAr : rule.detailEn}
              </p>
              <p className="text-[11px] font-mono-num font-semibold text-[#5A6B7C] pt-1 border-t border-[#EFECE4]">
                {isAr ? rule.measuredLabelAr : rule.measuredLabelEn}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

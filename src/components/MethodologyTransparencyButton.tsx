import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FunctionSquare,
  Scale,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  GLOBAL_VV_STATEMENT_AR,
  GLOBAL_VV_STATEMENT_EN,
  METHODOLOGY_SPECS,
  type ToolMethodologyId,
} from '../data/methodologySpecs';

interface MethodologyTransparencyButtonProps {
  toolId: ToolMethodologyId;
  variant?: 'default' | 'compact';
  className?: string;
}

export const MethodologyTransparencyButton: React.FC<MethodologyTransparencyButtonProps> = ({
  toolId,
  variant = 'default',
  className = '',
}) => {
  const { lang, dir } = useLanguage();
  const isAr = lang === 'ar';
  const [open, setOpen] = useState(false);

  const spec = METHODOLOGY_SPECS[toolId];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!spec) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 border border-[#122D4A]/25 bg-[#FAF9F6] hover:bg-[#122D4A] text-[#122D4A] hover:text-white transition-colors font-semibold whitespace-nowrap shrink-0 ${
          variant === 'compact' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${className}`}
        title={
          isAr
            ? 'عرض المعادلات الرياضية، المراجع العلمية، حدود النموذج وشهادة التدقيق V&V'
            : 'View mathematical equations, academic references, model limitations & V&V certificate'
        }
      >
        <Scale className="w-3.5 h-3.5 text-[#9E7823] shrink-0" />
        <span>
          {isAr
            ? variant === 'compact'
              ? 'الشفافية المنهجية'
              : 'الشفافية المنهجية وV&V'
            : variant === 'compact'
            ? 'Methodology'
            : 'Methodology & V&V'}
        </span>
      </button>

      {open && (
        <div
          dir={dir}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`methodology-modal-title-${toolId}`}
          className="fixed inset-0 z-50 bg-[#0B1B2E]/65 backdrop-blur-[1px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white border border-[#122D4A]/25 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <header className="bg-[#122D4A] text-white px-6 py-4 flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num text-[#E6C770]">
                  <span>{spec.subFieldCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isAr ? spec.standardTagAr : spec.standardTagEn}</span>
                </div>
                <h2
                  id={`methodology-modal-title-${toolId}`}
                  className="text-base sm:text-lg font-bold leading-snug"
                >
                  {isAr ? spec.titleAr : spec.titleEn}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={isAr ? 'إغلاق النافذة' : 'Close dialog'}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 bg-[#FAF9F6]">
              {/* 1. V&V Benchmark Certificate Banner */}
              <section className="bg-[#E6F4EA] border border-[#B7DFC3] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#137333]">
                    <FileCheck2 className="w-4 h-4 shrink-0" />
                    <span>
                      {isAr
                        ? 'شهادة التحقق والتدقيق (Verification & Validation — V&V)'
                        : 'Verification & Validation (V&V) Audit Certificate'}
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] font-bold text-[#137333] bg-white px-2 py-0.5 border border-[#B7DFC3]">
                    {spec.vvCertificate.benchmarkId} · 100% Parity
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#0F5223] leading-relaxed">
                  {isAr ? GLOBAL_VV_STATEMENT_AR : GLOBAL_VV_STATEMENT_EN}
                </p>

                <div className="bg-white/90 border border-[#C9E8D3] p-3 text-[11.5px] space-y-1.5">
                  <div className="font-bold text-[#122D4A]">
                    {isAr ? spec.vvCertificate.benchmarkTitleAr : spec.vvCertificate.benchmarkTitleEn}
                  </div>
                  <div className="text-[#4A5E73]">
                    <span className="font-semibold text-[#122D4A]">
                      {isAr ? 'المدخلات المعيارية: ' : 'Benchmark Inputs: '}
                    </span>
                    <span className="font-mono-num">
                      {isAr ? spec.vvCertificate.benchmarkInputAr : spec.vvCertificate.benchmarkInputEn}
                    </span>
                  </div>
                  <div className="text-[#137333] font-medium">
                    <span className="font-bold">
                      {isAr ? 'النتيجة المدققة (100%): ' : 'Verified Output (100%): '}
                    </span>
                    <span className="font-mono-num">
                      {isAr
                        ? spec.vvCertificate.benchmarkExpectedAr
                        : spec.vvCertificate.benchmarkExpectedEn}
                    </span>
                  </div>
                </div>
              </section>

              {/* 2. Academic Mathematical Equations */}
              <section className="bg-white border border-[#E3E0D8] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A] pb-2 border-b border-[#EFECE4]">
                  <FunctionSquare className="w-4 h-4 text-[#9E7823]" />
                  <span>
                    {isAr
                      ? 'المعادلات الرياضية المعتمدة بصيغتها الأكاديمية'
                      : 'Academic Mathematical Formulation'}
                  </span>
                </div>

                <div className="space-y-3">
                  {spec.equations.map((eq, idx) => (
                    <div key={idx} className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5 space-y-1.5">
                      <div className="text-xs font-bold text-[#122D4A]">
                        {idx + 1}. {isAr ? eq.nameAr : eq.nameEn}
                      </div>
                      <pre
                        dir="ltr"
                        className="font-mono-num text-xs bg-white border border-[#E3E0D8] px-3 py-2 text-[#0B5394] font-semibold overflow-x-auto whitespace-pre-wrap"
                      >
                        {eq.formula}
                      </pre>
                      <p className="text-[11.5px] text-[#4A5E73] leading-relaxed">
                        {isAr ? eq.varsAr : eq.varsEn}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. References */}
              <section className="bg-white border border-[#E3E0D8] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A] pb-2 border-b border-[#EFECE4]">
                  <BookOpen className="w-4 h-4 text-[#9E7823]" />
                  <span>
                    {isAr
                      ? 'المصادر والمراجع العلمية والقياسية (References)'
                      : 'Authoritative References & Standards'}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {spec.references.map((ref, idx) => (
                    <li
                      key={idx}
                      className="text-xs bg-[#FAF9F6] border border-[#E3E0D8] p-3 space-y-1"
                    >
                      <div dir="ltr" className="font-mono-num text-[11px] font-semibold text-[#122D4A]">
                        {ref.citation}
                      </div>
                      <div className="text-[11.5px] text-[#4A5E73]">
                        {isAr ? ref.noteAr : ref.noteEn}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 4. Model Limitations */}
              <section className="bg-white border border-[#E3E0D8] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A] pb-2 border-b border-[#EFECE4]">
                  <AlertTriangle className="w-4 h-4 text-[#9E7823]" />
                  <span>
                    {isAr
                      ? 'حدود الاستخدام والافتراضات الهندسية (Model Limitations)'
                      : 'Model Assumptions & Usage Limitations'}
                  </span>
                </div>

                <ul className="space-y-2">
                  {(isAr ? spec.limitationsAr : spec.limitationsEn).map((lim, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[#3B4E62] leading-relaxed"
                    >
                      <span className="font-mono-num font-bold text-[#9E7823] shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-[#E3E0D8] px-6 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 text-[11px] text-[#137333] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isAr ? 'نموذج مدقق رقمياً 100%' : '100% Numerically Audited Model'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
};

interface VVCertificateStripProps {
  toolId: ToolMethodologyId;
  className?: string;
}

export const VVCertificateStrip: React.FC<VVCertificateStripProps> = ({
  toolId,
  className = '',
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const spec = METHODOLOGY_SPECS[toolId];
  if (!spec) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 bg-[#E6F4EA]/70 border border-[#B7DFC3] px-4 py-2.5 text-xs ${className}`}
    >
      <div className="flex items-center gap-2 text-[#137333] font-medium min-w-0">
        <FileCheck2 className="w-4 h-4 shrink-0" />
        <span className="leading-snug">
          {isAr ? GLOBAL_VV_STATEMENT_AR : GLOBAL_VV_STATEMENT_EN}
        </span>
      </div>
      <span className="font-mono-num text-[11px] font-bold text-[#137333] bg-white px-2 py-0.5 border border-[#B7DFC3] whitespace-nowrap shrink-0">
        {spec.vvCertificate.benchmarkId}
      </span>
    </div>
  );
};

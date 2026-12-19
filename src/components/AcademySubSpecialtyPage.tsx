import React, { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  Download,
  GraduationCap,
  HelpCircle,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  type AcademyConceptItem,
  getAcademySubSpecialty,
} from '../data/academyData';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';

export const AcademySubSpecialtyPage: React.FC = () => {
  const { branchSlug, subSlug } = useParams<{
    branchSlug: string;
    subSlug: string;
  }>();
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const match = getAcademySubSpecialty(branchSlug, subSlug);

  const [activeConcept, setActiveConcept] = useState<AcademyConceptItem | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const quizScore = useMemo(() => {
    if (!match) return 0;
    return match.sub.quiz.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
  }, [answers, match]);

  if (!match) {
    return <Navigate to={localizedPath('/academy')} replace />;
  }

  const { branch, sub } = match;
  const excelSpec = IE_EXCEL_TEMPLATES.find((t) => t.id === sub.tools.excelTemplateId);

  const handleDownloadProtectedExcel = async () => {
    if (!excelSpec) return;
    try {
      setDownloading(true);
      await downloadIETemplateXlsx(excelSpec, lang);
    } finally {
      setDownloading(false);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14 space-y-8">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={localizedPath('/academy')} className="hover:text-[#122D4A]">
            {isAr ? 'الأكاديمية' : 'Academy'}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{isAr ? branch.titleAr : branch.titleEn}</span>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#122D4A]">
            {isAr ? sub.titleAr : sub.titleEn}
          </span>
        </div>

        <Link
          to={localizedPath('/academy')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى دليل الأكاديمية' : 'Back to Academy Directory'}</span>
        </Link>
      </div>

      {/* Sub-Specialty Title Banner + Quick Jump Index */}
      <header className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
            <span className="font-mono-num">{sub.code}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? branch.titleAr : branch.titleEn}</span>
          </div>
          <span className="px-2.5 py-1 text-[11px] font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]">
            {sub.rolloutPhase === 1
              ? isAr
                ? 'المرحلة 1 · أولوية سوق العمل'
                : 'Phase 1 · Immediate Core'
              : sub.rolloutPhase === 2
              ? isAr
                ? 'المرحلة 2 · الجودة والعمليات'
                : 'Phase 2 · Ops & Quality'
              : isAr
              ? 'المرحلة 3 · المتقدم وسلسلة التوريد'
              : 'Phase 3 · Advanced & Supply Chain'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold text-[#122D4A]">
          {isAr ? sub.titleAr : sub.titleEn}
        </h1>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EFECE4] text-xs">
          {[
            { href: '#sec-01-intro', label: isAr ? '1. نبذة تعريفية' : '1. Intro' },
            { href: '#sec-02-concepts', label: isAr ? '2. المفاهيم والقاموس' : '2. Concepts & Glossary' },
            { href: '#sec-03-tools', label: isAr ? '3. الحاسبة وExcel المحمي' : '3. Tools & Protected .xlsx' },
            { href: '#sec-04-case', label: isAr ? '4. دراسة الحالة' : '4. Case Study' },
            { href: '#sec-05-learning', label: isAr ? '5. مسار التعلم' : '5. Learning Path' },
            { href: '#sec-06-quiz', label: isAr ? '6. الاختبار (5 أسئلة)' : '6. 5-Q Quiz' },
          ].map((nav) => (
            <a
              key={nav.href}
              href={nav.href}
              className="px-3 py-1.5 bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] font-semibold text-[#122D4A] whitespace-nowrap"
            >
              {nav.label}
            </a>
          ))}
        </div>
      </header>

      {/* ====================================================================
       * SECTION 01: Introduction (نبذة تعريفية)
       * ==================================================================== */}
      <section id="sec-01-intro" className="bg-white border border-[#E3E0D8] p-7 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFECE4]">
          <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#122D4A] text-white">
            01
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[#122D4A]">
            {isAr ? 'نبذة تعريفية: ما هو التخصص؟ ولماذا هو مهم للشركة؟' : 'Introduction: What Is It & Why It Matters'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-2">
            <h3 className="text-xs font-bold text-[#9E7823]">
              {isAr ? 'ما هو هذا التخصص؟' : 'Definition & Scope'}
            </h3>
            <p className="text-sm text-[#122D4A] leading-relaxed">
              {isAr ? sub.intro.whatIsAr : sub.intro.whatIsEn}
            </p>
          </div>

          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-2">
            <h3 className="text-xs font-bold text-[#137333]">
              {isAr ? 'لماذا هو مهم للشركة والمصنع؟' : 'Strategic & Operational Impact'}
            </h3>
            <p className="text-sm text-[#122D4A] leading-relaxed">
              {isAr ? sub.intro.whyImportantAr : sub.intro.whyImportantEn}
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 02: Core Concepts + Interactive Popover Glossary
       * ==================================================================== */}
      <section id="sec-02-concepts" className="bg-white border border-[#E3E0D8] p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFECE4]">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#122D4A] text-white">
              02
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? 'المفاهيم الأساسية (اضغط على أي مصطلح لفتح القاموس المنبثق)'
                : 'Core Concepts (Click Any Term for Interactive Popover Glossary)'}
            </h2>
          </div>
          <span className="text-xs text-[#5A6B7C] flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-[#9E7823]" />
            <span>{isAr ? 'قاموس تفاعلي فوري' : 'Interactive Popover Glossary'}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sub.concepts.map((concept) => {
            const isOpen = activeConcept?.id === concept.id;
            return (
              <button
                key={concept.id}
                type="button"
                onClick={() => setActiveConcept(isOpen ? null : concept)}
                className={`text-start p-5 border transition-colors flex flex-col justify-between gap-3 ${
                  isOpen
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">
                      {isAr ? concept.termAr : concept.termEn}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 border ${
                        isOpen
                          ? 'border-[#E6C770] text-[#E6C770]'
                          : 'border-[#D5D0C5] text-[#0B5394] bg-white'
                      }`}
                    >
                      {isAr ? 'افتح التعريف' : 'Glossary Info'}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isOpen ? 'text-[#E2E8F0]' : 'text-[#4A5E73]'}`}>
                    {isAr ? concept.shortDescAr : concept.shortDescEn}
                  </p>
                </div>
                {concept.formulaOrStandard && (
                  <code
                    dir="ltr"
                    className={`block font-mono-num text-[11px] px-2.5 py-1 border ${
                      isOpen
                        ? 'bg-[#0D2136] border-[#2D5580] text-[#E6C770]'
                        : 'bg-white border-[#EFECE4] text-[#122D4A]'
                    }`}
                  >
                    {concept.formulaOrStandard}
                  </code>
                )}
              </button>
            );
          })}
        </div>

        {/* Interactive Popover Glossary Panel */}
        {activeConcept && (
          <div
            role="dialog"
            aria-label={isAr ? activeConcept.termAr : activeConcept.termEn}
            className="bg-[#FFF8E1] border-2 border-[#C89B3C] p-5 space-y-2"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-[#9E7823] block">
                  {isAr ? 'قاموس مُحْكَمْوِير المنبثق · تعريف موسّع' : 'MuhkamWare Popover Glossary · Detailed Explanation'}
                </span>
                <h3 className="text-base font-bold text-[#122D4A]">
                  {isAr ? activeConcept.termAr : activeConcept.termEn}{' '}
                  <span className="text-xs font-normal text-[#5A6B7C]">
                    ({isAr ? activeConcept.termEn : activeConcept.termAr})
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveConcept(null)}
                aria-label={isAr ? 'إغلاق القاموس' : 'Close glossary'}
                className="p-1.5 bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#122D4A] leading-relaxed">
              {isAr ? activeConcept.glossaryDetailAr : activeConcept.glossaryDetailEn}
            </p>
            {activeConcept.formulaOrStandard && (
              <div className="pt-1">
                <code
                  dir="ltr"
                  className="inline-block font-mono-num text-xs font-bold bg-white border border-[#E6C770] px-3 py-1 text-[#122D4A]"
                >
                  {activeConcept.formulaOrStandard}
                </code>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ====================================================================
       * SECTION 03: Practical Tools (Live Calculator + Protected Excel)
       * ==================================================================== */}
      <section id="sec-03-tools" className="bg-white border border-[#E3E0D8] p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFECE4]">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#122D4A] text-white">
              03
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? 'الأدوات العملية: الحاسبة التفاعلية ونموذج Excel المدقق والمحمي'
                : 'Practical Tools: Interactive Web Calculator & Protected .xlsx Workbook'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#137333]">
            <Lock className="w-3.5 h-3.5" />
            <span>
              {isAr ? 'حماية جزئية للمعادلات (Protected Sheet)' : 'Formulas Protected (Editable Inputs Only)'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Action Card: Web Calculator + Excel Download */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-[#122D4A]">
                {isAr ? sub.tools.excelTitleAr : sub.tools.excelTitleEn}
              </h3>
              <p className="text-xs text-[#4A5E73] leading-relaxed">
                {isAr ? sub.tools.excelFormulaGuideAr : sub.tools.excelFormulaGuideEn}
              </p>
              <div className="bg-[#EEF4FB] border border-[#D3E0EE] px-3 py-2 text-[11px] text-[#0B5394] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? 'الخلايا الزرقاء الفاتحة فقط مفتوحة للتعديل؛ أما المعادلات وهيكل الورقة والتدقيق فمحمية بكلمة حماية منعاً للتلف العرضي.'
                    : 'Only light-blue input cells are unlocked for editing; all Excel formulas, headers, and audit sheets are locked against accidental edits.'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {sub.tools.interactiveCalculatorPath && (
                <Link
                  to={localizedPath(sub.tools.interactiveCalculatorPath)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
                >
                  <Calculator className="w-4 h-4 text-[#E6C770]" />
                  <span>
                    {isAr
                      ? sub.tools.interactiveCalculatorLabelAr ?? 'افتح الحاسبة التفاعلية'
                      : sub.tools.interactiveCalculatorLabelEn ?? 'Launch Live Calculator'}
                  </span>
                  <ForwardArrow className="w-3.5 h-3.5" />
                </Link>
              )}

              <button
                type="button"
                disabled={downloading || !excelSpec}
                onClick={handleDownloadProtectedExcel}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5C29] disabled:opacity-60 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloading
                    ? isAr
                      ? 'جاري التجهيز...'
                      : 'Generating .xlsx...'
                    : isAr
                    ? 'تحميل نموذج Excel المحمي (.xlsx)'
                    : 'Download Protected Excel (.xlsx)'}
                </span>
              </button>
            </div>
          </div>

          {/* Software Stack & Professional Implementation Guide */}
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-4">
            <div>
              <h3 className="text-xs font-bold text-[#9E7823] mb-2">
                {isAr ? 'البرامج والأنظمة المعتمدة في السوق:' : 'Industry Software Ecosystem:'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {sub.tools.softwareList.map((sw) => (
                  <span
                    key={sw}
                    dir="ltr"
                    className="px-2.5 py-1 text-xs font-mono-num font-semibold bg-white border border-[#E3E0D8] text-[#122D4A]"
                  >
                    {sw}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFECE4] space-y-1.5">
              <h3 className="text-xs font-bold text-[#122D4A]">
                {isAr ? 'الإرشادات المهنية والتشغيلية:' : 'Professional Best Practice Guide:'}
              </h3>
              <p className="text-xs text-[#4A5E73] leading-relaxed">
                {isAr ? sub.tools.professionalGuideAr : sub.tools.professionalGuideEn}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 04: Real-World Factory/Company Case Study
       * ==================================================================== */}
      <section id="sec-04-case" className="bg-white border border-[#E3E0D8] p-7 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFECE4]">
          <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#122D4A] text-white">
            04
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[#122D4A]">
            {isAr ? 'دراسة حالة واقعية من المصانع والشركات' : 'Real-World Industry Case Study'}
          </h2>
        </div>

        <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFECE4]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#122D4A]">
              <Briefcase className="w-4 h-4 text-[#9E7823]" />
              <span>{isAr ? sub.caseStudy.companyAr : sub.caseStudy.companyEn}</span>
            </div>
            <span className="px-3 py-1 text-xs font-bold bg-[#E6F4EA] border border-[#B7DFC3] text-[#137333]">
              {isAr ? sub.caseStudy.impactMetricAr : sub.caseStudy.impactMetricEn}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="bg-white border border-[#E3E0D8] p-4 space-y-1.5">
              <span className="block text-[11px] font-bold text-[#C5221F]">
                {isAr ? 'التحدي التشغيلي:' : 'Operational Challenge:'}
              </span>
              <p className="text-[#3B4E62] leading-relaxed">
                {isAr ? sub.caseStudy.challengeAr : sub.caseStudy.challengeEn}
              </p>
            </div>
            <div className="bg-white border border-[#E3E0D8] p-4 space-y-1.5">
              <span className="block text-[11px] font-bold text-[#137333]">
                {isAr ? 'الحل الهندسي / الإداري:' : 'Applied Method & Solution:'}
              </span>
              <p className="text-[#3B4E62] leading-relaxed">
                {isAr ? sub.caseStudy.solutionAr : sub.caseStudy.solutionEn}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 05: Learning Path (Books, Courses, Certifications)
       * ==================================================================== */}
      <section id="sec-05-learning" className="bg-white border border-[#E3E0D8] p-7 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFECE4]">
          <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#122D4A] text-white">
            05
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'مسار التعلم الموصى به لإتقان التخصص (كتب · دورات · شهادات)'
              : 'Recommended Learning Path (Books · Courses · Certifications)'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sub.learningPath.map((step, idx) => (
            <div
              key={idx}
              className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#122D4A]">
                <GraduationCap className="w-4 h-4 text-[#9E7823]" />
                <span>{isAr ? step.stageAr : step.stageEn}</span>
              </div>
              <dl className="space-y-2 text-xs">
                <div className="bg-white border border-[#EFECE4] p-2.5">
                  <dt className="font-bold text-[#5A6B7C] mb-0.5">
                    {isAr ? 'المرجع الأساسي / الكتاب:' : 'Core Reference Book:'}
                  </dt>
                  <dd className="text-[#122D4A] font-medium">
                    {isAr ? step.booksAr : step.booksEn}
                  </dd>
                </div>
                <div className="bg-white border border-[#EFECE4] p-2.5">
                  <dt className="font-bold text-[#5A6B7C] mb-0.5">
                    {isAr ? 'الدورة التطبيقية:' : 'Practical Coursework:'}
                  </dt>
                  <dd className="text-[#122D4A] font-medium">
                    {isAr ? step.coursesAr : step.coursesEn}
                  </dd>
                </div>
                <div className="bg-[#E6F4EA] border border-[#CEEAD6] p-2.5">
                  <dt className="font-bold text-[#137333] mb-0.5">
                    {isAr ? 'الشهادة المهنية المعتمدة:' : 'Target Professional Certification:'}
                  </dt>
                  <dd className="text-[#122D4A] font-bold">
                    {isAr ? step.certificationAr : step.certificationEn}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
       * SECTION 06: 5-Question Verification Quiz
       * ==================================================================== */}
      <section id="sec-06-quiz" className="bg-white border border-[#E3E0D8] p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFECE4]">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#122D4A] text-white">
              06
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#122D4A]">
              {isAr
                ? 'اختبار قصير: 5 أسئلة للتحقق من الفهم التطبيقي'
                : 'Quick Verification Quiz: 5 Questions to Test Mastery'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {submitted && (
              <span
                className={`px-3 py-1 text-xs font-mono-num font-bold border ${
                  quizScore >= 4
                    ? 'bg-[#E6F4EA] text-[#137333] border-[#B7DFC3]'
                    : 'bg-[#FFF8E1] text-[#9E7823] border-[#E6C770]'
                }`}
              >
                {isAr
                  ? `النتيجة: ${quizScore} / ${sub.quiz.length}`
                  : `Score: ${quizScore} / ${sub.quiz.length}`}
              </span>
            )}
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? 'إعادة المحاولة' : 'Reset Quiz'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {sub.quiz.map((q, qIdx) => {
            const chosen = answers[q.id];
            const isCorrect = submitted && chosen === q.correctIndex;
            const isWrong = submitted && chosen !== undefined && chosen !== q.correctIndex;

            return (
              <article
                key={q.id}
                className={`p-5 border space-y-3 ${
                  isCorrect
                    ? 'bg-[#F0FAF3] border-[#B7DFC3]'
                    : isWrong
                    ? 'bg-[#FFF5F5] border-[#F5C2C0]'
                    : 'bg-[#FAF9F6] border-[#E3E0D8]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-bold text-[#122D4A] flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-[#9E7823] shrink-0 mt-0.5" />
                    <span>
                      {qIdx + 1}. {isAr ? q.questionAr : q.questionEn}
                    </span>
                  </h3>
                  {submitted && (
                    <span className="shrink-0">
                      {chosen === q.correctIndex ? (
                        <CheckCircle2 className="w-5 h-5 text-[#137333]" />
                      ) : (
                        <XCircle className="w-5 h-5 text-[#C5221F]" />
                      )}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(isAr ? q.optionsAr : q.optionsEn).map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const highlightRight = submitted && optIdx === q.correctIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`text-start px-3.5 py-2.5 text-xs border transition-colors ${
                          highlightRight
                            ? 'bg-[#E6F4EA] border-[#137333] text-[#122D4A] font-bold'
                            : selected
                            ? 'bg-[#122D4A] border-[#122D4A] text-white font-semibold'
                            : 'bg-white border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p className="text-xs text-[#3B4E62] bg-white border border-[#E3E0D8] px-3.5 py-2">
                    <strong className="text-[#122D4A]">
                      {isAr ? 'التفسير العلمي: ' : 'Explanation: '}
                    </strong>
                    {isAr ? q.explanationAr : q.explanationEn}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={submitted || Object.keys(answers).length < sub.quiz.length}
            onClick={() => setSubmitted(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-50 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#E6C770]" />
            <span>
              {submitted
                ? isAr
                  ? `تم التصحيح (${quizScore} / ${sub.quiz.length})`
                  : `Graded (${quizScore} / ${sub.quiz.length})`
                : isAr
                ? `اعتماد الإجابات والتصحيح (${Object.keys(answers).length}/${sub.quiz.length})`
                : `Submit & Grade Answers (${Object.keys(answers).length}/${sub.quiz.length})`}
            </span>
          </button>

          {!submitted && Object.keys(answers).length < sub.quiz.length && (
            <span className="text-xs text-[#5A6B7C]">
              {isAr
                ? 'أجب على الأسئلة الخمسة لتفعيل زر التصحيح الفوري.'
                : 'Select an answer for all 5 questions to grade your attempt.'}
            </span>
          )}
        </div>
      </section>
    </div>
  );
};

export default AcademySubSpecialtyPage;

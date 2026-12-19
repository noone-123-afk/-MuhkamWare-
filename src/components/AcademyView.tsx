import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  Factory,
  FileSpreadsheet,
  GraduationCap,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  ACADEMY_BRANCHES,
  ACADEMY_PILLARS,
  type AcademyBranch,
  type AcademyPillarId,
  type RolloutPhase,
  getAllAcademySubSpecialties,
} from '../data/academyData';

const PHASE_BADGE: Record<RolloutPhase, { ar: string; en: string; cls: string }> = {
  1: {
    ar: 'المرحلة 1 · أولوية سوق العمل',
    en: 'Phase 1 · Immediate Core',
    cls: 'bg-[#E6F4EA] text-[#137333] border-[#B7DFC3]',
  },
  2: {
    ar: 'المرحلة 2 · الجودة والعمليات',
    en: 'Phase 2 · Ops & Quality',
    cls: 'bg-[#FFF8E1] text-[#9E7823] border-[#E6C770]',
  },
  3: {
    ar: 'المرحلة 3 · المتقدم وسلسلة التوريد',
    en: 'Phase 3 · Advanced & Supply Chain',
    cls: 'bg-[#F4F2EC] text-[#4A5E73] border-[#D5D0C5]',
  },
};

export const AcademyView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [selectedPillar, setSelectedPillar] = useState<'all' | AcademyPillarId>('all');
  const [selectedPhase, setSelectedPhase] = useState<'all' | RolloutPhase>('all');
  const [query, setQuery] = useState('');

  const totalSubCount = useMemo(() => getAllAcademySubSpecialties().length, []);

  const filteredBranches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACADEMY_BRANCHES.filter((branch) => {
      if (selectedPillar !== 'all' && branch.pillarId !== selectedPillar) return false;
      return true;
    })
      .map((branch): AcademyBranch => {
        const filteredSubs = branch.subSpecialties.filter((sub) => {
          if (selectedPhase !== 'all' && sub.rolloutPhase !== selectedPhase) return false;
          if (!q) return true;
          const haystack = [
            sub.titleAr,
            sub.titleEn,
            sub.intro.whatIsAr,
            sub.intro.whatIsEn,
            branch.titleAr,
            branch.titleEn,
            ...sub.concepts.map((c) => `${c.termAr} ${c.termEn}`),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        });
        return { ...branch, subSpecialties: filteredSubs };
      })
      .filter((branch) => branch.subSpecialties.length > 0);
  }, [selectedPillar, selectedPhase, query]);

  const visibleSubCount = useMemo(
    () => filteredBranches.reduce((acc, b) => acc + b.subSpecialties.length, 0),
    [filteredBranches]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14 space-y-10">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#122D4A]">
            {isAr ? 'الأكاديمية المرجعية ومختبر التطبيق' : 'MuhkamWare Digital Academy & Lab'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num text-[#5A6B7C]">
          <span>
            {isAr
              ? `2 محاور رئيسية · 9 تخصصات · ${totalSubCount} مساراً مرجعياً`
              : `2 Pillars · 9 Branches · ${totalSubCount} Sub-Specialties`}
          </span>
        </div>
      </div>

      {/* Academy Header & 6-Section Promise */}
      <section className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
              <GraduationCap className="w-4 h-4" />
              <span>
                {isAr
                  ? 'الأكاديمية الرقمية المتكاملة · الموظفون، الطلاب، والمديرون التنفيذيون'
                  : 'Digital Academy & Engineering Lab · Analysts, Students & Executives'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#122D4A] leading-tight">
              {isAr
                ? 'أكاديمية مُحْكَمْوِير: الدليل الشامل للإدارة والاقتصاد والهندسة الصناعية'
                : 'MuhkamWare Reference Academy: Management, Economics & Industrial Engineering'}
            </h1>

            <p className="text-sm sm:text-base text-[#415569] leading-relaxed max-w-[68ch]">
              {isAr
                ? 'مرجع عملي وتدريبي مبني على 9 تخصصات رئيسية و24 مساراً فرعياً؛ تضم كل صفحة تخصص 6 أقسام قياسية: نبذة تعريفية، قاموس مفاهيم منبثق، حاسبة تفاعلية ونموذج Excel محمي المعادلات، دراسة حالة واقعية، مسار تعلم، واختباراً من 5 أسئلة.'
                : 'Practical reference structured across 9 departments and 24 sub-specialties. Every sub-specialty page delivers all 6 standard sections: Intro, Popover Glossary, Interactive Calculator + Protected Excel Workbook, Real-World Case Study, Learning Path, and 5-Question Quiz.'}
            </p>
          </div>

          <div className="lg:col-span-4 bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#122D4A]">
              <ShieldCheck className="w-4 h-4 text-[#137333]" />
              <span>
                {isAr ? 'مواصفات كل صفحة تخصص (6 أقسام)' : 'Standard 6-Section Template'}
              </span>
            </div>
            <ol className="text-xs text-[#4A5E73] space-y-1.5 font-medium">
              <li>01 · {isAr ? 'نبذة تعريفية وأهميتها للشركة' : 'Executive Introduction & Business Value'}</li>
              <li>02 · {isAr ? 'المفاهيم الأساسية + قاموس منبثق' : 'Core Concepts + Interactive Popover Glossary'}</li>
              <li>03 · {isAr ? 'حاسبة ويب + نموذج Excel محمي (.xlsx)' : 'Live Web Calculator + Protected .xlsx Template'}</li>
              <li>04 · {isAr ? 'دراسة حالة واقعية بأرقام العائد' : 'Real-World Plant/Corporate Case Study'}</li>
              <li>05 · {isAr ? 'مسار التعلم (كتب، دورات، شهادات)' : 'Learning Path (Books, Courses, Certs)'}</li>
              <li>06 · {isAr ? 'اختبار تفاعلي قصير من 5 أسئلة' : '5-Question Verification Quiz'}</li>
            </ol>
          </div>
        </div>

        {/* Phase 1 Flagship Quick Launch Strip */}
        <div className="pt-5 border-t border-[#EFECE4] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#137333]">
              {isAr
                ? 'أدوات المرحلة الأولى الأكثر طلباً في سوق العمل (متاحة الآن بالحاسبة والملف المحمي):'
                : 'Phase 1 High-Demand Flagship Launchpads (Live Web Calculators + Protected .xlsx):'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              to={localizedPath('/academy/operations-research/inventory-management')}
              className="bg-[#FAF9F6] border border-[#B7DFC3] hover:border-[#122D4A] p-3.5 flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <span className="block text-[11px] font-semibold text-[#137333]">
                  {isAr ? 'المرحلة 1 · إدارة المخزون' : 'Phase 1 · Inventory Control'}
                </span>
                <span className="text-sm font-bold text-[#122D4A]">
                  {isAr ? 'نموذج EOQ ونقطة إعادة الطلب' : 'EOQ, Safety Stock & ROP'}
                </span>
              </div>
              <ForwardArrow className="w-4 h-4 text-[#122D4A] shrink-0" />
            </Link>

            <Link
              to={localizedPath('/academy/accounting/cost-accounting')}
              className="bg-[#FAF9F6] border border-[#B7DFC3] hover:border-[#122D4A] p-3.5 flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <span className="block text-[11px] font-semibold text-[#137333]">
                  {isAr ? 'المرحلة 1 · محاسبة التكاليف' : 'Phase 1 · Cost Accounting'}
                </span>
                <span className="text-sm font-bold text-[#122D4A]">
                  {isAr ? 'تحليل نقطة التعادل (Break-Even)' : 'Break-Even & CVP Margin'}
                </span>
              </div>
              <ForwardArrow className="w-4 h-4 text-[#122D4A] shrink-0" />
            </Link>

            <Link
              to={localizedPath('/academy/ergonomics-safety/time-motion-study')}
              className="bg-[#FAF9F6] border border-[#B7DFC3] hover:border-[#122D4A] p-3.5 flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <span className="block text-[11px] font-semibold text-[#137333]">
                  {isAr ? 'المرحلة 1 · العوامل البشرية' : 'Phase 1 · Work Measurement'}
                </span>
                <span className="text-sm font-bold text-[#122D4A]">
                  {isAr ? 'دراسة الحركة والزمن القياسي' : 'Time & Motion Study'}
                </span>
              </div>
              <ForwardArrow className="w-4 h-4 text-[#122D4A] shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-white border border-[#E3E0D8] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Pillar filter */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: isAr ? 'جميع الأقسام (9)' : 'All Branches (9)' },
                {
                  id: 'mgmt-econ',
                  label: isAr
                    ? '1. الإدارة والمحاسبة والاقتصاد (4)'
                    : '1. Management, Accounting & Econ (4)',
                },
                {
                  id: 'industrial-engineering',
                  label: isAr ? '2. الهندسة الصناعية (5)' : '2. Industrial Engineering (5)',
                },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSelectedPillar(btn.id)}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  selectedPillar === btn.id
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Search box */}
          <label className="relative flex-1 max-w-md block">
            <span className="sr-only">
              {isAr ? 'ابحث في التخصصات والمفاهيم' : 'Search specialties and concepts'}
            </span>
            <Search className="w-4 h-4 text-[#5A6B7C] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث عن تخصص أو أداة (مثال: EOQ، التعادل، SPC، دراسة الزمن)...'
                  : 'Search topic or tool (e.g. EOQ, Break-Even, SPC, Time Study)...'
              }
              className="w-full ps-9 pe-3 py-2 text-xs bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] focus:outline-none focus:border-[#122D4A]"
            />
          </label>
        </div>

        {/* Phase filter + Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFECE4]">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: isAr ? 'كل مراحل التنفيذ' : 'All Rollout Phases' },
                { id: 1, label: isAr ? 'المرحلة 1 (الأساسيات اليومية)' : 'Phase 1 (Core Daily)' },
                { id: 2, label: isAr ? 'المرحلة 2 (الجودة والعمليات)' : 'Phase 2 (Ops & Quality)' },
                { id: 3, label: isAr ? 'المرحلة 3 (المتقدم والتوريد)' : 'Phase 3 (Advanced)' },
              ] as const
            ).map((ph) => (
              <button
                key={String(ph.id)}
                type="button"
                onClick={() => setSelectedPhase(ph.id)}
                className={`px-3 py-1.5 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  selectedPhase === ph.id
                    ? 'bg-[#9E7823] text-white border-[#9E7823]'
                    : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {ph.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono-num text-[#5A6B7C]">
            {isAr
              ? `عرض ${visibleSubCount} من أصل ${totalSubCount} تخصصاً فرعياً`
              : `Showing ${visibleSubCount} of ${totalSubCount} sub-specialties`}
          </span>
        </div>
      </section>

      {/* Pillars & Branches Grid */}
      {ACADEMY_PILLARS.filter(
        (p) => selectedPillar === 'all' || selectedPillar === p.id
      ).map((pillar) => {
        const pillarBranches = filteredBranches.filter((b) => b.pillarId === pillar.id);
        if (pillarBranches.length === 0) return null;
        const PillarIcon = pillar.id === 'mgmt-econ' ? Briefcase : Factory;

        return (
          <section key={pillar.id} className="space-y-5">
            <div className="bg-[#122D4A] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-[#1B3D63] border border-[#2D5580] flex items-center justify-center shrink-0">
                  <PillarIcon className="w-5 h-5 text-[#E6C770]" />
                </div>
                <div>
                  <span className="font-mono-num text-xs text-[#E6C770] font-semibold">
                    {isAr ? `المحور الرئيسي ${pillar.code}` : `PILLAR ${pillar.code}`} ·{' '}
                    {isAr ? pillar.subtitleAr : pillar.subtitleEn}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                    {isAr ? pillar.titleAr : pillar.titleEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#D6E0EB] mt-1 max-w-[68ch]">
                    {isAr ? pillar.goalAr : pillar.goalEn}
                  </p>
                </div>
              </div>
              <div className="text-xs font-mono-num text-[#E6C770] shrink-0">
                {pillarBranches.length} {isAr ? 'أقسام فرعية' : 'Branches'}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pillarBranches.map((branch) => (
                <article
                  key={branch.slug}
                  className="bg-white border border-[#E3E0D8] p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFECE4]">
                      <div>
                        <span className="font-mono-num text-xs font-bold text-[#9E7823]">
                          {branch.code}
                        </span>
                        <h3 className="text-lg font-bold text-[#122D4A]">
                          {isAr ? branch.titleAr : branch.titleEn}
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono-num text-[#5A6B7C] bg-[#FAF9F6] border border-[#E3E0D8] px-2 py-1">
                        {branch.subSpecialties.length}{' '}
                        {isAr ? 'مسارات' : 'Modules'}
                      </span>
                    </div>

                    <p className="text-xs text-[#4A5E73] leading-relaxed">
                      {isAr ? branch.goalAr : branch.goalEn}
                    </p>

                    <div className="space-y-2.5 pt-1">
                      {branch.subSpecialties.map((sub) => {
                        const phaseMeta = PHASE_BADGE[sub.rolloutPhase];
                        return (
                          <Link
                            key={sub.slug}
                            to={localizedPath(`/academy/${branch.slug}/${sub.slug}`)}
                            className="block bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] p-3.5 transition-colors group"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                              <span className="text-sm font-bold text-[#122D4A] group-hover:text-[#0B5394] flex items-center gap-2">
                                <span className="font-mono-num text-xs text-[#9E7823]">
                                  {sub.code}
                                </span>
                                <span>{isAr ? sub.titleAr : sub.titleEn}</span>
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-semibold border whitespace-nowrap ${phaseMeta.cls}`}
                              >
                                {isAr ? phaseMeta.ar : phaseMeta.en}
                              </span>
                            </div>

                            <p className="text-xs text-[#5A6B7C] line-clamp-2 mb-2.5">
                              {isAr ? sub.intro.whatIsAr : sub.intro.whatIsEn}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-2 border-t border-[#EFECE4]">
                              <div className="flex flex-wrap items-center gap-3 text-[#4A5E73]">
                                <span className="inline-flex items-center gap-1 font-medium text-[#137333]">
                                  <FileSpreadsheet className="w-3.5 h-3.5" />
                                  <span>{isAr ? 'Excel محمي' : 'Protected .xlsx'}</span>
                                </span>
                                {sub.tools.interactiveCalculatorPath && (
                                  <span className="inline-flex items-center gap-1 font-medium text-[#0B5394]">
                                    <Calculator className="w-3.5 h-3.5" />
                                    <span>{isAr ? 'حاسبة تفاعلية' : 'Live Calculator'}</span>
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>{isAr ? '6 أقسام + 5 أسئلة' : '6 Sections + 5-Q Quiz'}</span>
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 font-semibold text-[#122D4A]">
                                <span>{isAr ? 'افتح الدليل' : 'Open Guide'}</span>
                                <ForwardArrow className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default AcademyView;

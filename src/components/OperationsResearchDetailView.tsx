import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  OR_COURSE_TRACKS,
  OR_DIAGRAMS,
  OR_JOB_TITLES,
  OR_LEARNING_PATH,
  OR_OPT_EXCEL_MODELS,
  OR_OPT_MODEL_TYPES,
  OR_OPT_SOFTWARE,
  OR_PREREQUISITES,
  OR_RISK_CONCEPTS,
  OR_RISK_EXCEL_MODELS,
  OR_RISK_SOFTWARE,
  OR_SECTORS,
  OR_SIMULATION_EXCEL_MODELS,
  OR_SIMULATION_SOFTWARE,
  OR_SIMULATION_TYPES,
  OR_SIMULATION_WHEN,
  OR_STUDENT_TIPS,
  OR_TOOL_DEEP_DIVES,
  type ExcelModelSpec,
  type ORTrackCategory,
} from '../data/operationsResearchDetail';
import { IE_AXES } from '../data/industrialEngineering';
import { LatexMath } from './LatexMath';
import { BreakEvenCalculator } from './BreakEvenCalculator';
import { Unit1LinearProgrammingQuickLab } from './Unit1LinearProgrammingQuickLab';
import { Unit1QueuingQuickLab } from './Unit1QueuingQuickLab';
import {
  Unit1ProfessionalGuidelinesSection,
  Unit1RoadmapAndTheorySection,
} from './Unit1OperationsResearchGuide';

type SectionTab = 'all' | 'sectors' | 'optimization' | 'simulation' | 'risk' | 'roadmap';

const DeepDiveToolsAndCourses: React.FC<{
  category: ORTrackCategory;
  lang: 'ar' | 'en';
}> = ({ category, lang }) => {
  const isAr = lang === 'ar';
  const tools = OR_TOOL_DEEP_DIVES.filter((t) => t.category === category);
  const courses = OR_COURSE_TRACKS.filter((c) => c.category === category);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#122D4A]">
          {isAr
            ? 'التفصيل الهندسي للأدوات والبرمجيات وكيفية التدرب العملي عليها'
            : 'Deep-Dive Tool Specifications, Practical Usage & Self-Training'}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {tools.map((tool) => (
            <article
              key={tool.id}
              className="bg-white border border-[#E3E0D8] p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3 text-sm">
                <div className="border-b border-[#EFECE4] pb-3">
                  <p className="text-[11px] font-semibold text-[#9E7823] mb-1">
                    {isAr ? tool.subCategoryAr : tool.subCategoryEn}
                  </p>
                  <h4 className="text-base font-bold text-[#122D4A] font-latin">
                    {isAr ? tool.nameAr : tool.nameEn}
                  </h4>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#122D4A]">
                    {isAr ? 'الوظيفة التقنية' : 'Technical Function'}
                  </p>
                  <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                    {isAr ? tool.functionAr : tool.functionEn}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#122D4A]">
                    {isAr ? 'الأهمية وحالات الاستخدام المثلى' : 'Importance & Best Use Cases'}
                  </p>
                  <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                    {isAr ? tool.importanceAr : tool.importanceEn}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#122D4A]">
                    {isAr ? 'المهارات المكتسبة' : 'Acquired Skills'}
                  </p>
                  <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                    {isAr ? tool.skillsAr : tool.skillsEn}
                  </p>
                </div>

                <div className="bg-[#FAF9F6] border border-[#EFECE4] p-3 space-y-2">
                  <div>
                    <p className="text-[11px] font-bold text-[#9E7823]">
                      {isAr ? 'كيف يُستخدم عملياً' : 'Practical Workflow'}
                    </p>
                    <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                      {isAr ? tool.practicalUseAr : tool.practicalUseEn}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#E3E0D8]">
                    <p className="text-[11px] font-bold text-[#122D4A]">
                      {isAr ? 'كيف تتدرب عليه كطالب' : 'Student Self-Practice Exercise'}
                    </p>
                    <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                      {isAr ? tool.selfPracticeAr : tool.selfPracticeEn}
                    </p>
                  </div>
                </div>
              </div>

              {tool.links.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EFECE4]">
                  {tool.links.map((lnk) => (
                    <a
                      key={lnk.url}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A]"
                    >
                      <span>{lnk.label}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {courses.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#122D4A]">
            {isAr ? 'الدورة والمسار التدريبي الموصى به' : 'Recommended Course & Training Track'}
          </h3>
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white border border-[#E3E0D8] p-6 space-y-3 text-sm"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-3">
                <div>
                  <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-1">
                    {course.platform}
                  </p>
                  <h4 className="text-base font-bold text-[#122D4A]">
                    {isAr ? course.titleAr : course.titleEn}
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {course.links.map((lnk) => (
                    <a
                      key={lnk.url + lnk.label}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors shrink-0"
                    >
                      <span>{lnk.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="font-bold text-[#122D4A] mb-1">
                    {isAr ? 'وظيفة الدورة' : 'Course Function'}
                  </p>
                  <p className="text-[#3B4E62] leading-relaxed">
                    {isAr ? course.functionAr : course.functionEn}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[#122D4A] mb-1">
                    {isAr ? 'أهميتها' : 'Why It Matters'}
                  </p>
                  <p className="text-[#3B4E62] leading-relaxed">
                    {isAr ? course.importanceAr : course.importanceEn}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[#122D4A] mb-1">
                    {isAr ? 'المهارات المكتسبة' : 'Skills Acquired'}
                  </p>
                  <p className="text-[#3B4E62] leading-relaxed">
                    {isAr ? course.skillsAr : course.skillsEn}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ExcelModelList: React.FC<{ models: ExcelModelSpec[]; lang: 'ar' | 'en' }> = ({
  models,
  lang,
}) => (
  <div className="divide-y divide-[#EFECE4] border border-[#E3E0D8] bg-white">
    {models.map((model) => (
      <div key={model.number + model.titleEn} className="p-6">
        <h4 className="text-base font-bold text-[#122D4A] mb-3">
          <span className="font-mono-num text-[#9E7823] me-2">
            {model.number})
          </span>
          <span>{lang === 'ar' ? model.titleAr : model.titleEn}</span>
        </h4>
        <div className="space-y-2.5 text-sm text-[#3B4E62]">
          {model.points.map((pt, idx) => {
            const label = lang === 'ar' ? pt.labelAr : pt.labelEn;
            const text = lang === 'ar' ? pt.textAr : pt.textEn;
            return (
              <div key={idx} className="leading-relaxed">
                {label && (
                  <span className="font-semibold text-[#122D4A] me-1.5">
                    {label}:
                  </span>
                )}
                <span>{text}</span>
                {pt.formula && (
                  <div className="mt-2">
                    {pt.formula.trim().startsWith('=') ? (
                      <code
                        dir="ltr"
                        className="inline-block font-mono-num text-xs bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A] px-3 py-1.5"
                      >
                        {pt.formula}
                      </code>
                    ) : (
                      <div className="inline-block bg-[#F4F2EC] border border-[#E3E0D8] px-3.5 py-2 overflow-x-auto max-w-full">
                        <LatexMath
                          latex={pt.formula
                            .replaceAll('ρ', String.raw`\rho`)
                            .replaceAll('λ', String.raw`\lambda`)
                            .replaceAll('μ', String.raw`\mu`)
                            .replaceAll('|', String.raw`\;\Big|\;`)}
                          displayMode={false}
                          className="text-xs sm:text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    ))}
  </div>
);

export const OperationsResearchDetailView: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const [activeTab, setActiveTab] = useState<SectionTab>('all');

  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;
  const iePath = localizedPath('/departments/industrial-engineering');

  const showSection = (section: Exclude<SectionTab, 'all'>) =>
    activeTab === 'all' || activeTab === section;

  const tabs: { id: SectionTab; label: string }[] = [
    { id: 'all', label: t.orDetail.tabAll },
    { id: 'sectors', label: t.orDetail.tabSectors },
    { id: 'optimization', label: t.orDetail.tabOptimization },
    { id: 'simulation', label: t.orDetail.tabSimulation },
    { id: 'risk', label: t.orDetail.tabRisk },
    { id: 'roadmap', label: t.orDetail.tabRoadmap },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb & Return */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A] transition-colors">
            {t.nav.home}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={iePath} className="hover:text-[#122D4A] transition-colors">
            {lang === 'ar' ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {t.orDetail.breadcrumbTitle}
          </span>
        </div>

        <Link
          to={iePath}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{t.orDetail.backToIe}</span>
        </Link>
      </div>

      {/* Header */}
      <section className="py-10 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-3 text-xs text-[#5A6B7C] mb-3">
          <span className="font-mono-num font-semibold text-[#9E7823]">01</span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'ar'
              ? 'Operations Research & Decision Sciences'
              : 'بحوث العمليات وعلوم القرار'}
          </span>
        </div>
        <h1
          style={{ textWrap: 'balance' }}
          className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
        >
          {t.orDetail.pageTitle}
        </h1>
        <p className="text-base text-[#4A5E73] max-w-[70ch] leading-relaxed">
          {t.orDetail.pageSubtitle}
        </p>
      </section>

      {/* Unit 1: Operations Research & Decision Making Theoretical Overview + 3 Core Tools */}
      <Unit1RoadmapAndTheorySection activeTool="overview" defaultConceptsExpanded={true} />

      {/* Unit 1 Embedded Interactive Calculators Suite */}
      <div className="my-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E3E0D8] px-5 py-3.5">
          <div>
            <p className="text-[11px] font-semibold text-[#9E7823]">
              {lang === 'ar' ? 'المختبرات التفاعلية الفورية — الوحدة الأولى' : 'Unit 01 Interactive Calculators Suite'}
            </p>
            <h2 className="text-sm sm:text-base font-bold text-[#122D4A]">
              {lang === 'ar'
                ? 'حاسبة نقطة التعادل · حاسبة البرمجة الخطية (Simplex) · حاسبة نظرية الطوابير (M/M/1 & M/M/c)'
                : 'Break-Even CVP · Linear Programming Simplex · Queuing Theory Analyzer'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a
              href="#unit1-lp-lab"
              className="px-3 py-1.5 bg-white border border-[#E3E0D8] text-[#122D4A] font-semibold hover:border-[#122D4A]"
            >
              {lang === 'ar' ? 'البرمجة الخطية' : 'Linear Programming'}
            </a>
            <a
              href="#unit1-queueing-lab"
              className="px-3 py-1.5 bg-white border border-[#E3E0D8] text-[#122D4A] font-semibold hover:border-[#122D4A]"
            >
              {lang === 'ar' ? 'نظرية الطوابير' : 'Queuing Theory'}
            </a>
            <Link
              to={localizedPath('/departments/industrial-engineering/operations-research/decision-tree-evpi')}
              className="px-3 py-1.5 bg-[#122D4A] text-white font-semibold hover:bg-[#0D2136]"
            >
              {lang === 'ar' ? 'شجرة القرارات EVPI' : 'Decision Tree EVPI'}
            </Link>
          </div>
        </div>

        <BreakEvenCalculator />
        <Unit1LinearProgrammingQuickLab />
        <Unit1QueuingQuickLab />
      </div>

      {/* Specialist Role, Daily Tasks, Work Environment & Certifications */}
      {(() => {
        const orAxis = IE_AXES.find((a) => a.id === 'operations-research');
        const profile = orAxis?.profile;
        if (!orAxis || !profile) return null;

        return (
          <section className="py-8 border-b border-[#E3E0D8] space-y-6">
            <h2 className="text-lg font-bold text-[#122D4A]">
              {t.orDetail.profileTitle}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              <div className="bg-white border border-[#E3E0D8] p-6 space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-[#9E7823] mb-1">
                    {t.ie.functionLabel}
                  </h3>
                  <p className="text-[#3B4E62] leading-relaxed">
                    {lang === 'ar' ? orAxis.functionAr : orAxis.functionEn}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EFECE4]">
                  <h3 className="text-xs font-bold text-[#9E7823] mb-1">
                    {t.ie.objectivesLabel}
                  </h3>
                  <p className="text-[#3B4E62] leading-relaxed">
                    {lang === 'ar' ? orAxis.objectivesAr : orAxis.objectivesEn}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E3E0D8] p-6 space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-[#9E7823] mb-2">
                    {t.ie.importanceLabel}
                  </h3>
                  <ul className="space-y-1.5 text-[#3B4E62] leading-relaxed">
                    {(lang === 'ar'
                      ? profile.importancePointsAr
                      : profile.importancePointsEn
                    ).map((pt) => (
                      <li key={pt}>· {pt}</li>
                    ))}
                  </ul>
                </div>
                <div className="pt-3 border-t border-[#EFECE4]">
                  <h3 className="text-xs font-bold text-[#9E7823] mb-2">
                    {t.ie.workEnvLabel}
                  </h3>
                  <ul className="space-y-1.5 text-[#3B4E62] leading-relaxed">
                    {(lang === 'ar'
                      ? profile.workEnvironmentAr
                      : profile.workEnvironmentEn
                    ).map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-white border border-[#E3E0D8] p-6">
                <h3 className="text-xs font-bold text-[#122D4A] mb-3">
                  {t.ie.dailyTasksLabel}
                </h3>
                <ul className="space-y-2 text-[#3B4E62] leading-relaxed">
                  {(lang === 'ar' ? profile.dailyTasksAr : profile.dailyTasksEn).map(
                    (task, idx) => (
                      <li key={task} className="flex items-baseline gap-2.5">
                        <span className="font-mono-num text-xs font-semibold text-[#9E7823] shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{task}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="bg-white border border-[#E3E0D8] p-6 space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-[#122D4A] mb-2.5">
                    {t.ie.requiredSoftwareLabel}
                  </h3>
                  <dl className="space-y-2">
                    {profile.softwareGroups.map((grp) => (
                      <div key={grp.groupEn}>
                        <dt className="text-xs font-semibold text-[#122D4A]">
                          {lang === 'ar' ? grp.groupAr : grp.groupEn}
                        </dt>
                        <dd className="text-xs text-[#4A5E73] mt-0.5 leading-relaxed">
                          {lang === 'ar' ? grp.detailsAr : grp.detailsEn}
                        </dd>
                        {grp.links && grp.links.length > 0 && (
                          <dd className="flex flex-wrap items-center gap-2 mt-1.5">
                            {grp.links.map((lnk) => (
                              <a
                                key={lnk.url}
                                href={lnk.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A]"
                              >
                                <span>{lnk.label}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ))}
                          </dd>
                        )}
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="pt-3 border-t border-[#EFECE4]">
                  <h3 className="text-xs font-bold text-[#122D4A] mb-2">
                    {t.ie.certificationsLabel}
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#4A5E73] leading-relaxed">
                    {(lang === 'ar'
                      ? profile.certificationsAr
                      : profile.certificationsEn
                    ).map((cert) => (
                      <li key={cert}>· {cert}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Ready Interactive Products & Excel Downloads */}
      <section className="py-8 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 className="text-lg font-bold text-[#122D4A]">
            {lang === 'ar'
              ? 'المنتجات والحزمة الموحدة للمحور الأول (حل تفاعلي + ملفات Excel احترافية)'
              : 'Interactive Products & Ready Multi-Sheet Excel Workbooks'}
          </h2>
          <span className="text-xs font-mono-num text-[#5A6B7C]">
            {lang === 'ar' ? '6 أدوات + حزمة موحدة' : '6 Tools + 1 Bundle'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/shift-scheduling'
            )}
            className="group bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'المنتج 01 · البرمجة الصحيحة' : 'Product 01 · Integer LP'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'أداة جدولة الورديات (5 أيام عمل + يومان راحة)'
                  : 'Shift Scheduling Tool (5 Days On + 2 Days Off)'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'حساب أقل عدد عاملين أو أقل تكلفة أسبوعية عبر 7 أنماط راحة، مع جدول الموظفين وتصدير Excel جاهز لـ Solver.'
                  : 'Minimize weekly headcount or labor cost across 7 rest patterns with an editable roster and Solver-ready .xlsx export.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'فتح الأداة وتنزيل Excel' : 'Open Tool & Export Excel'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>

          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/transportation'
            )}
            className="group bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'المنتج 02 · نموذج النقل (8 × 8)' : 'Product 02 · Transportation (8 × 8)'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'قالب النقل المرن مع صف النقص والأسعار الظل'
                  : 'Flexible Transportation Model with Shortage Row & Shadow Prices'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'توزيع الشحنات بأقل تكلفة مع معالجة عدم التوازن، حظر المسارات، تفسير الأسعار الظل، وتصدير 6 أوراق Excel.'
                  : 'Minimize total shipping cost with automatic unbalanced handling, route locks, shadow prices, and 6-sheet .xlsx export.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'فتح الأداة وتنزيل Excel' : 'Open Tool & Export Excel'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>

          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/product-mix'
            )}
            className="group bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'المنتج 03 · خلطة المنتجات (10 × 8)' : 'Product 03 · Product Mix (10 × 8)'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'قالب خلطة المنتجات وتحليل الحساسية'
                  : 'Product Mix Optimizer & Bottleneck Sensitivity'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'تعظيم الربح في الوضع المستمر والصحيح مع قياس اختناقات الموارد ونطاقات ثبات الأرباح وتصدير 6 أوراق Excel.'
                  : 'Maximize profit in Continuous or Integer modes with bottleneck shadow prices, stability ranges, and 6-sheet .xlsx export.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'فتح الأداة وتنزيل Excel' : 'Open Tool & Export Excel'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>

          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/optitools-bundle'
            )}
            className="group bg-[#FAF9F6] border border-[#C89B3C] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'الحزمة الموحدة #1 · OptiTools' : 'Unified Bundle #1 · OptiTools'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'حزمة OptiTools: القوالب الثلاثة الموحدة والدليل'
                  : 'OptiTools Suite: Unified 3-Model Bundle & Guide'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'جمع أدوات الورديات والنقل وخلطة المنتجات بمعيار واحد، مع الأرقام المرجعية ودليل أخطاء Solver وشروط الترخيص.'
                  : 'Unified suite combining Shifts, Transport & Product Mix with verified benchmarks, Solver troubleshooting, and licensing.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'استعراض الحزمة الموحدة' : 'Explore Unified Bundle'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>

          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/monte-carlo'
            )}
            className="group bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'المنتج 04 · تحليل المخاطر (7 أوراق)' : 'Product 04 · Risk Simulation (7 Sheets)'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'نموذج محاكاة مونت كارلو (1,000 / 5,000 تجربة)'
                  : 'Monte Carlo Risk Simulator (1,000 / 5,000 Trials)'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'قياس احتمال الخسارة ونطاق p5–p95 ومخطط تورنادو للارتباط ومقارنة السيناريوهات وتصدير Excel بدون إضافات.'
                  : 'Quantify loss probability, p5–p95 spread, tornado correlations, scenario snapshots, and native 7-sheet .xlsx export.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'تشغيل المحاكاة وتنزيل Excel' : 'Run Simulation & Export Excel'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>

          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/queueing'
            )}
            className="group bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'المنتج 05 · صفوف الانتظار (Erlang C)' : 'Product 05 · Queueing (Erlang C)'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'حاسبة صفوف الانتظار وتحديد الموظفين (M/M/1 & M/M/c)'
                  : 'M/M/1 & M/M/c Queueing and Staffing Calculator'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'حساب عدد الموظفين المطلوب لتحقيق مستوى الخدمة مع التغيب Shrinkage والحاسبة العكسية وصيغة POISSON.DIST.'
                  : 'Calculate optimal agent staffing, rostered shrinkage headcount, reverse peak capacity, and stable POISSON.DIST .xlsx.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'فتح الحاسبة وتنزيل Excel' : 'Open Calculator & Export Excel'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>

          <Link
            to={localizedPath(
              '/departments/industrial-engineering/operations-research/decision-tree-evpi'
            )}
            className="group bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-6 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono-num font-semibold text-[#9E7823] mb-2">
                {lang === 'ar' ? 'المنتج 06 · تحليل القرارات و EVPI' : 'Product 06 · Decision Tree & EVPI'}
              </p>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {lang === 'ar'
                  ? 'شجرة القرارات وقيمة المعلومات التامة (EVPI)'
                  : 'Decision Tree & Expected Value of Perfect Information'}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {lang === 'ar'
                  ? 'بناء عقد القرار والفرص والاحتمالات لحساب EMV* و EPPI و EVPI وحساسية الاحتمالات مع تصدير 6 أوراق Excel.'
                  : 'Build decision & chance nodes with probabilities to calculate EMV*, EPPI, EVPI, probability sensitivity, and 6-sheet .xlsx.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#122D4A] inline-flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'بناء الشجرة وتنزيل Excel' : 'Build Tree & Export Excel'}</span>
              {lang === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </Link>
        </div>
      </section>

      {/* Section Navigation Tabs */}
      <div
        role="tablist"
        aria-label={t.orDetail.pageTitle}
        className="flex flex-wrap items-center gap-2 py-6 border-b border-[#E3E0D8]"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#122D4A] text-white border-[#122D4A] font-semibold'
                  : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-12 pt-10">
        {/* 1. Industry Sectors & Job Titles */}
        {showSection('sectors') && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#122D4A]">
              {t.orDetail.sec1Title}
            </h2>

            <div className="bg-white border border-[#E3E0D8] overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                    <th className="py-3.5 px-6 text-start font-semibold w-1/3">
                      {t.orDetail.colSector}
                    </th>
                    <th className="py-3.5 px-6 text-start font-semibold">
                      {t.orDetail.colApplication}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {OR_SECTORS.map((row) => (
                    <tr key={row.sectorEn} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-[#122D4A]">
                        {lang === 'ar' ? row.sectorAr : row.sectorEn}
                      </td>
                      <td className="py-3.5 px-6 text-[#3B4E62]">
                        {lang === 'ar' ? row.applicationAr : row.applicationEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-6">
              <p className="text-xs font-semibold text-[#9E7823] mb-2">
                {t.orDetail.jobTitlesLabel}
              </p>
              <p className="text-sm text-[#122D4A] leading-relaxed">
                {OR_JOB_TITLES[lang].join(' · ')}
              </p>
            </div>
          </section>
        )}

        {/* 2. Optimization & Mathematical Programming */}
        {showSection('optimization') && (
          <section className="space-y-8">
            <h2 className="text-2xl font-bold text-[#122D4A]">
              {t.orDetail.sec2Title}
            </h2>

            {/* Model Types */}
            <div className="bg-white border border-[#E3E0D8] p-7">
              <h3 className="text-base font-bold text-[#122D4A] mb-5">
                {t.orDetail.optModelsHeading}
              </h3>
              <dl className="divide-y divide-[#EFECE4]">
                {OR_OPT_MODEL_TYPES.map((item) => (
                  <div
                    key={item.nameEn}
                    className="py-3.5 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6"
                  >
                    <dt className="md:col-span-4 font-semibold text-sm text-[#122D4A]">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </dt>
                    <dd className="md:col-span-8 text-sm text-[#415569] leading-relaxed">
                      {lang === 'ar' ? item.descriptionAr : item.descriptionEn}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Optimization Software Table */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#122D4A]">
                {t.orDetail.optSoftwareHeading}
              </h3>
              <div className="bg-white border border-[#E3E0D8] overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                      <th className="py-3.5 px-6 text-start font-semibold w-1/3">
                        {t.orDetail.colSoftware}
                      </th>
                      <th className="py-3.5 px-6 text-start font-semibold">
                        {t.orDetail.colActualUsage}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {OR_OPT_SOFTWARE.map((row) => (
                      <tr key={row.software} className="hover:bg-[#FAF9F6] transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-[#122D4A] font-latin">
                          {row.software}
                        </td>
                        <td className="py-3.5 px-6 text-[#3B4E62]">
                          {lang === 'ar' ? row.usageAr : row.usageEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Optimization Graphical Diagram */}
            <figure className="bg-white border border-[#E3E0D8] p-5 space-y-3">
              <figcaption className="text-sm font-bold text-[#122D4A]">
                {lang === 'ar'
                  ? OR_DIAGRAMS.optimization.titleAr
                  : OR_DIAGRAMS.optimization.titleEn}
              </figcaption>
              <div className="bg-[#FAF9F6] border border-[#EFECE4] p-3 flex items-center justify-center">
                <img
                  src={OR_DIAGRAMS.optimization.src}
                  alt={
                    lang === 'ar'
                      ? OR_DIAGRAMS.optimization.altAr
                      : OR_DIAGRAMS.optimization.altEn
                  }
                  className="w-full h-auto max-h-[360px] object-contain"
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-[#4A5E73] leading-relaxed">
                {lang === 'ar'
                  ? OR_DIAGRAMS.optimization.captionAr
                  : OR_DIAGRAMS.optimization.captionEn}
              </p>
            </figure>

            {/* Deep-dive Optimization Tools & Course Track */}
            <DeepDiveToolsAndCourses category="optimization" lang={lang} />

            {/* 7 Excel Models */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#122D4A]">
                {t.orDetail.optExcelHeading}
              </h3>
              <ExcelModelList models={OR_OPT_EXCEL_MODELS} lang={lang} />
            </div>
          </section>
        )}

        {/* 3. Computer Simulation */}
        {showSection('simulation') && (
          <section className="space-y-8">
            <h2 className="text-2xl font-bold text-[#122D4A]">
              {t.orDetail.sec3Title}
            </h2>

            <div className="bg-white border border-[#E3E0D8] p-7 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5">
                <h3 className="text-base font-bold text-[#122D4A] mb-2.5">
                  {t.orDetail.simWhenHeading}
                </h3>
                <p className="text-sm text-[#3B4E62] leading-relaxed">
                  {OR_SIMULATION_WHEN[lang]}
                </p>
              </div>
              <div className="lg:col-span-7 pt-6 lg:pt-0 lg:ps-8 border-t lg:border-t-0 lg:border-s border-[#E3E0D8]">
                <h3 className="text-base font-bold text-[#122D4A] mb-3">
                  {t.orDetail.simTypesHeading}
                </h3>
                <dl className="space-y-3">
                  {OR_SIMULATION_TYPES.map((item) => (
                    <div key={item.nameEn}>
                      <dt className="text-sm font-semibold text-[#122D4A]">
                        {lang === 'ar' ? item.nameAr : item.nameEn}
                      </dt>
                      <dd className="text-sm text-[#4A5E73]">
                        {lang === 'ar' ? item.descriptionAr : item.descriptionEn}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Simulation Software Table */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#122D4A]">
                {t.orDetail.simSoftwareHeading}
              </h3>
              <div className="bg-white border border-[#E3E0D8] overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                      <th className="py-3.5 px-6 text-start font-semibold w-1/3">
                        {t.orDetail.colSoftware}
                      </th>
                      <th className="py-3.5 px-6 text-start font-semibold">
                        {t.orDetail.colUsage}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {OR_SIMULATION_SOFTWARE.map((row) => (
                      <tr key={row.software} className="hover:bg-[#FAF9F6] transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-[#122D4A] font-latin">
                          {row.software}
                        </td>
                        <td className="py-3.5 px-6 text-[#3B4E62]">
                          {lang === 'ar' ? row.usageAr : row.usageEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Simulation Flow Diagram */}
            <figure className="bg-white border border-[#E3E0D8] p-5 space-y-3">
              <figcaption className="text-sm font-bold text-[#122D4A]">
                {lang === 'ar'
                  ? OR_DIAGRAMS.simulation.titleAr
                  : OR_DIAGRAMS.simulation.titleEn}
              </figcaption>
              <div className="bg-[#FAF9F6] border border-[#EFECE4] p-3 flex items-center justify-center">
                <img
                  src={OR_DIAGRAMS.simulation.src}
                  alt={
                    lang === 'ar'
                      ? OR_DIAGRAMS.simulation.altAr
                      : OR_DIAGRAMS.simulation.altEn
                  }
                  className="w-full h-auto max-h-[360px] object-contain"
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-[#4A5E73] leading-relaxed">
                {lang === 'ar'
                  ? OR_DIAGRAMS.simulation.captionAr
                  : OR_DIAGRAMS.simulation.captionEn}
              </p>
            </figure>

            {/* Deep-dive Simulation Tools & Course Track */}
            <DeepDiveToolsAndCourses category="simulation" lang={lang} />

            {/* Simulation Excel Models */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#122D4A]">
                {t.orDetail.simExcelHeading}
              </h3>
              <ExcelModelList models={OR_SIMULATION_EXCEL_MODELS} lang={lang} />
            </div>
          </section>
        )}

        {/* 4. Risk Analysis & Decision Making */}
        {showSection('risk') && (
          <section className="space-y-8">
            <h2 className="text-2xl font-bold text-[#122D4A]">
              {t.orDetail.sec4Title}
            </h2>

            <div className="bg-white border border-[#E3E0D8] p-7 space-y-6">
              <div>
                <h3 className="text-base font-bold text-[#122D4A] mb-4">
                  {t.orDetail.riskConceptsHeading}
                </h3>
                <dl className="divide-y divide-[#EFECE4]">
                  {OR_RISK_CONCEPTS.map((item) => (
                    <div
                      key={item.nameEn}
                      className="py-3 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6"
                    >
                      <dt className="md:col-span-4 font-semibold text-sm text-[#122D4A]">
                        {lang === 'ar' ? item.nameAr : item.nameEn}
                      </dt>
                      <dd className="md:col-span-8 text-sm text-[#415569]">
                        {lang === 'ar' ? item.descriptionAr : item.descriptionEn}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="pt-5 border-t border-[#E3E0D8]">
                <h3 className="text-sm font-bold text-[#9E7823] mb-2">
                  {t.orDetail.riskSoftwareHeading}
                </h3>
                <p className="text-sm text-[#122D4A] leading-relaxed">
                  {OR_RISK_SOFTWARE[lang]}
                </p>
              </div>
            </div>

            {/* Deep-dive Risk & Decision Analysis Tools & Course Track */}
            <DeepDiveToolsAndCourses category="risk" lang={lang} />

            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#122D4A]">
                {t.orDetail.riskExcelHeading}
              </h3>
              <ExcelModelList models={OR_RISK_EXCEL_MODELS} lang={lang} />
            </div>
          </section>
        )}

        {/* 5 & 6. Prerequisites & Learning Roadmap */}
        {showSection('roadmap') && (
          <section className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 5. Scientific Prerequisites */}
              <div className="bg-white border border-[#E3E0D8] p-7 flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#122D4A] mb-5">
                    {t.orDetail.sec5Title}
                  </h2>
                  <ul className="space-y-2.5 text-sm text-[#3B4E62] mb-6">
                    {(lang === 'ar'
                      ? OR_PREREQUISITES.itemsAr
                      : OR_PREREQUISITES.itemsEn
                    ).map((item, idx) => (
                      <li key={item} className="flex items-baseline gap-2.5">
                        <span className="font-mono-num text-xs font-semibold text-[#9E7823]">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#E3E0D8]">
                  <p className="text-xs font-semibold text-[#9E7823] mb-1.5">
                    {lang === 'ar'
                      ? OR_PREREQUISITES.edgeLabelAr
                      : OR_PREREQUISITES.edgeLabelEn}
                  </p>
                  <p className="text-sm font-medium text-[#122D4A] leading-relaxed">
                    {lang === 'ar'
                      ? OR_PREREQUISITES.edgeTextAr
                      : OR_PREREQUISITES.edgeTextEn}
                  </p>
                </div>
              </div>

              {/* 6. Learning Roadmap */}
              <div className="bg-white border border-[#E3E0D8] p-7">
                <h2 className="text-xl font-bold text-[#122D4A] mb-5">
                  {t.orDetail.sec6Title}
                </h2>
                <ol className="divide-y divide-[#EFECE4]">
                  {(lang === 'ar' ? OR_LEARNING_PATH.ar : OR_LEARNING_PATH.en).map(
                    (step, idx) => (
                      <li
                        key={step}
                        className="py-3.5 first:pt-0 last:pb-0 flex items-baseline gap-3 text-sm text-[#3B4E62]"
                      >
                        <span className="font-mono-num text-xs font-semibold text-[#122D4A] bg-[#F4F2EC] border border-[#E3E0D8] px-2 py-0.5 shrink-0">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    )
                  )}
                </ol>
              </div>
            </div>

            {/* Quick Student Practice Roadmap */}
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-7">
              <h3 className="text-base font-bold text-[#122D4A] mb-4">
                {lang === 'ar' ? OR_STUDENT_TIPS.titleAr : OR_STUDENT_TIPS.titleEn}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                {(lang === 'ar'
                  ? OR_STUDENT_TIPS.itemsAr
                  : OR_STUDENT_TIPS.itemsEn
                ).map((tip, idx) => (
                  <div
                    key={tip}
                    className="bg-white border border-[#E3E0D8] p-5 flex flex-col gap-2"
                  >
                    <span className="font-mono-num text-xs font-bold text-[#9E7823]">
                      0{idx + 1}
                    </span>
                    <p className="text-xs text-[#3B4E62] leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Step 4: Professional Usage Guidelines */}
      <Unit1ProfessionalGuidelinesSection />
    </div>
  );
};

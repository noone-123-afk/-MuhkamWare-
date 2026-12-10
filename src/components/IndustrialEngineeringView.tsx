import React, { useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  IE_AXES,
  IE_CERTIFICATIONS,
  IE_COURSES,
  type CoursePricingType,
} from '../data/industrialEngineering';
import {
  CALCULATOR_ROUTE_META,
  IndustrialCalculators,
  type IndustrialCalculatorTab,
} from './IndustrialCalculators';
import { IndustrialEngineeringKnowledge } from './IndustrialEngineeringKnowledge';
import { IEDownloadsHub } from './IEDownloadsHub';
import { IEVideoLibrary } from './IEVideoLibrary';
import { IEDiscussionRooms } from './IEDiscussionRooms';
import { IEQuizStudio } from './IEQuizStudio';
import { AppliedCapstoneView } from './AppliedCapstoneView';
import { IEAboutUsSection } from './IEAboutUsSection';

type EncyclopediaViewMode =
  | 'all'
  | 'industrial-engineering'
  | 'axes'
  | 'capstone'
  | 'calculators'
  | 'downloads'
  | 'videos'
  | 'discussions'
  | 'quizzes'
  | 'courses'
  | 'certs'
  | 'tools'
  | 'about';
type CoursePricingFilter = 'all' | CoursePricingType;
type CertLevelFilter = 'all' | 'beginner' | 'intermediate' | 'advanced';

export const IndustrialEngineeringView: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const isAr = lang === 'ar';

  const [viewMode, setViewMode] = useState<EncyclopediaViewMode>('all');
  const [selectedAxisId, setSelectedAxisId] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [pricingFilter, setPricingFilter] = useState<CoursePricingFilter>('all');
  const [certOnlyFilter, setCertOnlyFilter] = useState<boolean>(false);
  const [certLevelFilter, setCertLevelFilter] = useState<CertLevelFilter>('all');

  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;
  const normalizedQuery = query.trim().toLowerCase();

  const axisShortLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    IE_AXES.forEach((ax) => {
      const clean = isAr
        ? ax.titleAr.replace(/^المحور [^:]+:\s*/, '')
        : ax.titleEn.replace(/^Axis \d+:\s*/, '');
      map.set(ax.id, `${ax.number}. ${clean}`);
    });
    return map;
  }, [isAr]);

  const filteredAxes = useMemo(() => {
    return IE_AXES.filter((axis) => selectedAxisId === 'all' || axis.id === selectedAxisId)
      .map((axis) => {
        if (!normalizedQuery) return axis;

        const profileHaystack = axis.profile
          ? [
              ...axis.profile.importancePointsAr,
              ...axis.profile.importancePointsEn,
              ...axis.profile.dailyTasksAr,
              ...axis.profile.dailyTasksEn,
              ...axis.profile.workEnvironmentAr,
              ...axis.profile.workEnvironmentEn,
              ...axis.profile.certificationsAr,
              ...axis.profile.certificationsEn,
              ...axis.profile.softwareGroups.flatMap((g) => [
                g.groupAr,
                g.groupEn,
                g.detailsAr,
                g.detailsEn,
              ]),
            ]
          : [];

        const axisTextMatch =
          axis.titleAr.toLowerCase().includes(normalizedQuery) ||
          axis.titleEn.toLowerCase().includes(normalizedQuery) ||
          axis.functionAr.toLowerCase().includes(normalizedQuery) ||
          axis.functionEn.toLowerCase().includes(normalizedQuery) ||
          axis.objectivesAr.toLowerCase().includes(normalizedQuery) ||
          axis.objectivesEn.toLowerCase().includes(normalizedQuery) ||
          profileHaystack.some((item) => item.toLowerCase().includes(normalizedQuery));

        const matchingSubFields = axis.subFields.filter((sf) => {
          const haystacks = [
            sf.code,
            sf.titleAr,
            sf.titleEn,
            ...sf.scientificAr,
            ...sf.scientificEn,
            ...sf.softwareAr,
            ...sf.softwareEn,
            ...sf.excelModelsAr,
            ...sf.excelModelsEn,
          ];
          return haystacks.some((item) => item.toLowerCase().includes(normalizedQuery));
        });

        if (matchingSubFields.length > 0) {
          return { ...axis, subFields: matchingSubFields };
        }
        if (axisTextMatch) {
          return axis;
        }
        return null;
      })
      .filter((axis): axis is NonNullable<typeof axis> => axis !== null);
  }, [selectedAxisId, normalizedQuery]);

  const filteredCourses = useMemo(() => {
    return IE_COURSES.filter((course) => {
      if (selectedAxisId !== 'all' && !course.axisIds.includes(selectedAxisId)) {
        return false;
      }
      if (pricingFilter !== 'all' && course.pricing !== pricingFilter) {
        return false;
      }
      if (certOnlyFilter && !course.hasCertificate) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        course.platform,
        course.titleAr,
        course.titleEn,
        course.descriptionAr,
        course.descriptionEn,
      ];
      return haystack.some((item) => item.toLowerCase().includes(normalizedQuery));
    });
  }, [selectedAxisId, pricingFilter, certOnlyFilter, normalizedQuery]);

  const filteredCertifications = useMemo(() => {
    return IE_CERTIFICATIONS.filter((cert) => {
      if (selectedAxisId !== 'all' && !cert.axisIds.includes(selectedAxisId)) {
        return false;
      }
      if (certLevelFilter !== 'all') {
        if (certLevelFilter === 'beginner' && cert.level !== 'beginner') return false;
        if (
          certLevelFilter === 'intermediate' &&
          cert.level !== 'intermediate' &&
          cert.level !== 'intermediate_advanced'
        ) {
          return false;
        }
        if (
          certLevelFilter === 'advanced' &&
          cert.level !== 'advanced' &&
          cert.level !== 'intermediate_advanced'
        ) {
          return false;
        }
      }
      if (!normalizedQuery) return true;
      const haystack = [
        cert.code,
        cert.nameAr,
        cert.nameEn,
        cert.issuer,
        cert.focusAr,
        cert.focusEn,
        cert.levelLabelAr,
        cert.levelLabelEn,
      ];
      return haystack.some((item) => item.toLowerCase().includes(normalizedQuery));
    });
  }, [selectedAxisId, certLevelFilter, normalizedQuery]);

  const totalSubFieldsShown = useMemo(
    () => filteredAxes.reduce((acc, axis) => acc + axis.subFields.length, 0),
    [filteredAxes]
  );

  const showIeSubSection =
    viewMode === 'all' ||
    viewMode === 'industrial-engineering' ||
    viewMode === 'axes' ||
    viewMode === 'tools';
  const ieSubSectionFocus =
    viewMode === 'axes' ? 'axes' : viewMode === 'tools' ? 'tools' : 'all';
  const showCalculators = viewMode === 'calculators';
  const showCapstone = viewMode === 'all' || viewMode === 'capstone';
  const showDownloads = viewMode === 'all' || viewMode === 'downloads';
  const showVideos = viewMode === 'all' || viewMode === 'videos';
  const showDiscussions = viewMode === 'all' || viewMode === 'discussions';
  const showQuizzes = viewMode === 'all' || viewMode === 'quizzes';
  const showCourses = viewMode === 'all' || viewMode === 'courses';
  const showCerts = viewMode === 'all' || viewMode === 'certs';
  const showAbout = viewMode === 'all' || viewMode === 'about';

  const resetAllFilters = () => {
    setQuery('');
    setSelectedAxisId('all');
    setPricingFilter('all');
    setCertOnlyFilter(false);
    setCertLevelFilter('all');
  };

  const renderCalculatorRouteView = (initialCalc: IndustrialCalculatorTab) => {
    const BackIcon = isAr ? ArrowRight : ArrowLeft;
    const calcRoutes: Array<{
      id: IndustrialCalculatorTab;
      to: string;
      label: string;
    }> = [
      {
        id: 'all',
        to: '/departments/industrial-engineering/calculators',
        label: isAr ? 'جميع الحاسبات (8)' : 'All Calculators (8)',
      },
      {
        id: 'eoq',
        to: CALCULATOR_ROUTE_META.eoq.shortRoutePath,
        label: isAr ? '3.1 حاسبة EOQ' : '3.1 EOQ Calculator',
      },
      {
        id: 'monte-carlo-batch',
        to: CALCULATOR_ROUTE_META['monte-carlo-batch'].shortRoutePath,
        label: isAr ? '1.2 محاكاة مونت كارلو للدفعات' : '1.2 Monte Carlo Batch',
      },
      {
        id: 'oee',
        to: CALCULATOR_ROUTE_META.oee.shortRoutePath,
        label: isAr ? '2.1 حاسبة OEE' : '2.1 OEE Calculator',
      },
      {
        id: 'line-balancing',
        to: CALCULATOR_ROUTE_META['line-balancing'].shortRoutePath,
        label: isAr ? '2.2 موازنة خط التجميع' : '2.2 Line Balancing',
      },
      {
        id: 'spc',
        to: CALCULATOR_ROUTE_META.spc.shortRoutePath,
        label: isAr ? '4.1 ضبط الجودة SPC' : '4.1 SPC & X̄-R',
      },
      {
        id: 'mtbf',
        to: CALCULATOR_ROUTE_META.mtbf.shortRoutePath,
        label: isAr ? '4.2 حاسبة MTBF' : '4.2 MTBF Calculator',
      },
      {
        id: 'npv',
        to: CALCULATOR_ROUTE_META.npv.shortRoutePath,
        label: isAr ? '6.1 حاسبة NPV والاسترداد' : '6.1 NPV & Payback',
      },
      {
        id: 'sustainable',
        to: CALCULATOR_ROUTE_META.sustainable.shortRoutePath,
        label: isAr ? '2.5 الهندسة المستدامة (LCA)' : '2.5 Sustainable IE & LCA',
      },
    ];

    return (
      <div className="space-y-6 pt-10">
        <div className="bg-white border border-[#E3E0D8] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {calcRoutes.map((item) => {
              const active = initialCalc === item.id;
              return (
                <Link
                  key={item.id}
                  to={localizedPath(item.to)}
                  className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <BackIcon className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'العودة إلى موسوعة الهندسة الصناعية'
                : 'Back to IE Encyclopedia'}
            </span>
          </Link>
        </div>

        <IndustrialCalculators initialCalculator={initialCalc} hideRouteCta />
      </div>
    );
  };

  const encyclopediaIndexView = (
    <div className="space-y-12 pt-10">
      {/* 1. Unified Encyclopedia Workspace Controls (Section Switch + Global Search + Axis Filter) */}
      <section className="space-y-5">
        {/* Top Encyclopedia Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E3E0D8] pb-4">
          {(
            [
              { id: 'all', label: t.ie.viewAllSections },
              { id: 'industrial-engineering', label: t.ie.viewIeSubSection },
              { id: 'axes', label: t.ie.viewAxesSection },
              {
                id: 'capstone',
                label: isAr ? 'المشروع الأكاديمي المتكامل' : 'Applied Capstone Project',
              },
              { id: 'calculators', label: t.ie.viewCalculatorsSection },
              { id: 'downloads', label: t.ie.viewDownloadsSection },
              { id: 'videos', label: t.ie.viewVideosSection },
              { id: 'discussions', label: t.ie.viewDiscussionsSection },
              { id: 'quizzes', label: t.ie.viewQuizzesSection },
              { id: 'courses', label: t.ie.viewCoursesSection },
              { id: 'certs', label: t.ie.viewCertsSection },
              { id: 'tools', label: t.ie.viewToolsSection },
              { id: 'about', label: t.ie.viewAboutSection },
            ] as const
          ).map((modeTab) => {
            const active = viewMode === modeTab.id;
            return (
              <button
                key={modeTab.id}
                type="button"
                onClick={() => setViewMode(modeTab.id)}
                className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
                }`}
              >
                {modeTab.label}
              </button>
            );
          })}
        </div>

        {/* Immediate Calculator Route Bar */}
        <div className="bg-white border border-[#E3E0D8] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#122D4A]">
            <Calculator className="w-4 h-4 text-[#9E7823]" />
            <span>
              {isAr
                ? 'مسارات الحاسبات التفاعلية المباشرة:'
                : 'Direct Interactive Calculator Routes:'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={localizedPath('/departments/industrial-engineering/calculators')}
              className="px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'جميع الحاسبات (6)' : 'All Calculators Suite (6)'}
            </Link>
            <Link
              to={localizedPath(CALCULATOR_ROUTE_META.eoq.shortRoutePath)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'مسار EOQ (3.1)' : 'EOQ Route (3.1)'}
            </Link>
            <Link
              to={localizedPath(CALCULATOR_ROUTE_META.oee.shortRoutePath)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'مسار OEE (2.1)' : 'OEE Route (2.1)'}
            </Link>
            <Link
              to={localizedPath(CALCULATOR_ROUTE_META.spc.shortRoutePath)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'قدرة العملية SPC (4.1)' : 'SPC Capability (4.1)'}
            </Link>
            <Link
              to={localizedPath(CALCULATOR_ROUTE_META.sustainable.shortRoutePath)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#E6F4EA] border border-[#B7DFC2] text-[#137333] hover:border-[#137333] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'الهندسة المستدامة LCA (2.5)' : 'Sustainable IE & LCA (2.5)'}
            </Link>
            <Link
              to={localizedPath(CALCULATOR_ROUTE_META.mtbf.shortRoutePath)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'مسار MTBF (4.2)' : 'MTBF Route (4.2)'}
            </Link>
            <Link
              to={localizedPath(CALCULATOR_ROUTE_META.npv.shortRoutePath)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'مسار NPV (6.1)' : 'NPV Route (6.1)'}
            </Link>
            <Link
              to={localizedPath('/departments/industrial-engineering/supply-chain-logistics')}
              className="px-3 py-1.5 text-xs font-semibold bg-[#9E7823] text-white hover:bg-[#82621A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr
                ? 'استوديو سلاسل الإمداد والخرائط (EOQ · Network LP)'
                : 'Supply Chain & Network Map Studio'}
            </Link>
            <Link
              to={localizedPath('/departments/industrial-engineering/academic-project')}
              className="px-3 py-1.5 text-xs font-semibold bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr
                ? 'المشروع الأكاديمي المتكامل (الطاقة · البيانات · بحوث العمليات)'
                : 'Integrated Academic Capstone'}
            </Link>
          </div>
        </div>

        {viewMode !== 'about' && (
          <>
        {/* Search + Dynamic Counts */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#122D4A]">
              {t.ie.axesSectionTitle}
            </h2>
            <p className="text-xs text-[#5A6B7C] mt-1 font-mono-num">
              {t.ie.showingCountLabel}: {totalSubFieldsShown} ·{' '}
              {isAr ? `الكورسات: ${filteredCourses.length}` : `Courses: ${filteredCourses.length}`} ·{' '}
              {isAr
                ? `الشهادات: ${filteredCertifications.length}`
                : `Certifications: ${filteredCertifications.length}`}
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-[#5A6B7C] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.ie.searchPlaceholder}
              className="w-full bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none ps-10 pe-10 py-2.5 text-sm text-[#122D4A] placeholder:text-[#7B8B9C]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.ie.clearSearch}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-[#5A6B7C] hover:text-[#122D4A]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Segmented Axis Filter Controls */}
        <div
          role="tablist"
          aria-label={t.ie.axesSectionTitle}
          className="flex flex-wrap items-center gap-2 border-b border-[#E3E0D8] pb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedAxisId === 'all'}
            onClick={() => setSelectedAxisId('all')}
            className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              selectedAxisId === 'all'
                ? 'bg-[#122D4A] text-white border-[#122D4A]'
                : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
            }`}
          >
            {t.ie.allAxesTab}
          </button>
          {IE_AXES.map((axis) => {
            const active = selectedAxisId === axis.id;
            const shortTitle = isAr
              ? axis.titleAr.replace(/^المحور [^:]+:\s*/, '')
              : axis.titleEn.replace(/^Axis \d+:\s*/, '');
            return (
              <button
                key={axis.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedAxisId(axis.id)}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
                }`}
              >
                <span className="font-mono-num me-1.5 opacity-80">{axis.number}</span>
                <span>{shortTitle}</span>
              </button>
            );
          })}
        </div>
          </>
        )}

        {/* 2. Industrial Engineering Knowledge Base (7 Pillars, 7 Axes / 19 Sub-Specialties, Tools & Excel Models) */}
        {showIeSubSection && (
          <IndustrialEngineeringKnowledge
            focus={ieSubSectionFocus}
            filteredAxes={filteredAxes}
            selectedAxisId={selectedAxisId}
            onSelectAxis={setSelectedAxisId}
            onResetFilters={resetAllFilters}
            onSwitchToToolsOrAxes={() => setViewMode('axes')}
            renderSubSpecialtyCalculator={(subFieldCode) => {
              if (subFieldCode === '2.1') {
                return <IndustrialCalculators initialCalculator="oee" />;
              }
              if (subFieldCode === '3.1') {
                return <IndustrialCalculators initialCalculator="eoq" />;
              }
              if (subFieldCode === '4.2') {
                return <IndustrialCalculators initialCalculator="mtbf" />;
              }
              if (subFieldCode === '6.1') {
                return <IndustrialCalculators initialCalculator="npv" />;
              }
              return null;
            }}
          />
        )}

        {/* 3b. Dedicated Embedded Engineering Calculators & OR Tools Workspace */}
        {showCalculators && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E3E0D8] p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4]">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
                    <Calculator className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? 'أدوات وحاسبات الهندسة الصناعية التفاعلية'
                        : 'Interactive Industrial Engineering Calculators'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#122D4A]">
                    {isAr
                      ? 'الحاسبات الهندسية المدمجة وأدوات بحوث العمليات'
                      : 'Embedded Engineering Calculators & Operations Research Suite'}
                  </h3>
                </div>
                <Link
                  to={localizedPath('/departments/industrial-engineering/operations-research')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.ie.openDetailedAxisCta}</span>
                  <ForwardArrow className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#5A6B7C] mb-3">
                  {isAr
                    ? 'روابط سريعة لأدوات المحور الأول (بحوث العمليات وعلوم القرار):'
                    : 'Quick launch — Axis 01 Operations Research & Decision Science tools:'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/shift-scheduling'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? '01. جدولة الورديات' : '01. Shift Scheduling'}</span>
                  </Link>
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/transportation'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? '02. النقل والتوزيع' : '02. Transportation'}</span>
                  </Link>
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/product-mix'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? '03. خلطة المنتجات' : '03. Product Mix'}</span>
                  </Link>
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/optitools-bundle'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#9E7823] bg-[#FFF8E1] border border-[#E6C770] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? 'حزمة OptiTools الموحّدة' : 'OptiTools Bundle'}</span>
                  </Link>
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/monte-carlo'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? '04. محاكاة مونت كارلو' : '04. Monte Carlo'}</span>
                  </Link>
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/queueing'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? '05. صفوف الانتظار' : '05. Queueing'}</span>
                  </Link>
                  <Link
                    to={localizedPath(
                      '/departments/industrial-engineering/operations-research/decision-tree-evpi'
                    )}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isAr ? '06. شجرة القرارات (EVPI)' : '06. Decision Tree & EVPI'}</span>
                  </Link>
                </div>
              </div>
            </div>

            <IndustrialCalculators />
          </div>
        )}
      </section>

      {/* 3c. Integrated Academic & Research Capstone Axis */}
      {showCapstone && <AppliedCapstoneView />}

      {/* 4. Curated Courses & Learning Resources (Filterable) */}
      {showCourses && (
        <section className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isAr ? 'دليل التعلم والتطوير' : 'Learning Directory'}</span>
              </div>
              <h2 className="text-xl font-bold text-[#122D4A]">
                {t.ie.coursesSectionTitle}
              </h2>
              <p className="text-xs text-[#5A6B7C] mt-1">
                {t.ie.coursesSectionSubtitle}
              </p>
            </div>

            {/* Interactive Course Pricing & Certificate Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: t.ie.filterAllPricing },
                  { id: 'free', label: t.ie.filterFree },
                  { id: 'freemium', label: t.ie.filterFreemium },
                  { id: 'paid', label: t.ie.filterPaid },
                ] as const
              ).map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setPricingFilter(pf.id)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    pricingFilter === pf.id
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {pf.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setCertOnlyFilter((prev) => !prev)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  certOnlyFilter
                    ? 'bg-[#FFF8E1] text-[#7A5B11] border-[#C89B3C]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                {t.ie.filterCertOnly}
              </button>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="p-8 text-center bg-[#FAF9F6] border border-[#E3E0D8]">
              <p className="text-sm text-[#4A5E73] mb-3">{t.ie.noResultsTitle}</p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
              >
                {t.ie.noResultsReset}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCourses.map((course) => {
                const pricingText =
                  course.pricing === 'free'
                    ? isAr
                      ? 'مجاني'
                      : 'Free'
                    : course.pricing === 'freemium'
                    ? isAr
                      ? 'تدقيق مجاني / شهادة مدفوعة'
                      : 'Free Audit / Paid Cert'
                    : isAr
                    ? 'مدفوع'
                    : 'Paid';

                const certText = course.hasCertificate
                  ? isAr
                    ? 'يمنح شهادة'
                    : 'Certificate'
                  : isAr
                  ? 'محتوى مفتوح'
                  : 'Open Courseware';

                return (
                  <article
                    key={course.id}
                    className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5A6B7C]">
                        <span className="font-bold text-[#9E7823] font-latin">
                          {course.platform}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            course.pricing === 'free'
                              ? 'text-[#137333] font-semibold'
                              : 'font-medium text-[#4A5E73]'
                          }
                        >
                          {pricingText}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{certText}</span>
                      </div>

                      <h3 className="text-sm font-bold text-[#122D4A] leading-snug">
                        {isAr ? course.titleAr : course.titleEn}
                      </h3>

                      <p className="text-xs text-[#4A5E73] leading-relaxed">
                        {isAr ? course.descriptionAr : course.descriptionEn}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E3E0D8] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[11px] text-[#5A6B7C] truncate max-w-[190px]">
                        {course.axisIds
                          .map((id) => axisShortLabelMap.get(id) ?? id)
                          .join(' · ')}
                      </span>
                      <a
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0B5394] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        <span>{t.ie.visitResource}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 5. Accredited Professional Certifications */}
      {showCerts && (
        <section className="bg-white border border-[#E3E0D8] overflow-hidden">
          <div className="p-7 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
                <Award className="w-3.5 h-3.5" />
                <span>{isAr ? 'الاعتمادات الدولية' : 'International Credentials'}</span>
              </div>
              <h2 className="text-xl font-bold text-[#122D4A]">
                {t.ie.certSectionTitle}
              </h2>
              <p className="text-xs text-[#5A6B7C] mt-1">
                {t.ie.certSectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: t.ie.filterAllLevels },
                  { id: 'beginner', label: t.ie.levelBeginner },
                  { id: 'intermediate', label: t.ie.levelIntermediate },
                  { id: 'advanced', label: t.ie.levelAdvanced },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setCertLevelFilter(lvl.id)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    certLevelFilter === lvl.id
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {filteredCertifications.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-[#4A5E73] mb-3">{t.ie.noResultsTitle}</p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
              >
                {t.ie.noResultsReset}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                    <th className="py-3.5 px-5 text-start font-semibold">
                      {isAr ? 'الشهادة' : 'Certification'}
                    </th>
                    <th className="py-3.5 px-5 text-start font-semibold">
                      {isAr ? 'الجهة المانحة' : 'Issuing Body'}
                    </th>
                    <th className="py-3.5 px-5 text-start font-semibold">
                      {isAr ? 'المستوى' : 'Level'}
                    </th>
                    <th className="py-3.5 px-5 text-start font-semibold">
                      {isAr ? 'المحور المرتبط' : 'Linked Axis'}
                    </th>
                    <th className="py-3.5 px-5 text-start font-semibold">
                      {isAr ? 'التركيز المهني' : 'Core Focus'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {filteredCertifications.map((cert) => (
                    <tr key={cert.code} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-3.5 px-5 font-bold text-[#122D4A]">
                        <span className="font-mono-num text-xs text-[#9E7823] block">
                          {cert.code}
                        </span>
                        <span>{isAr ? cert.nameAr : cert.nameEn}</span>
                      </td>
                      <td className="py-3.5 px-5 font-latin font-medium text-[#3B4E62]">
                        {cert.issuer}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold text-[#122D4A] whitespace-nowrap">
                        {isAr ? cert.levelLabelAr : cert.levelLabelEn}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#4A5E73]">
                        {cert.axisIds
                          .map((id) => axisShortLabelMap.get(id) ?? id)
                          .join(' · ')}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#415569] leading-relaxed">
                        {isAr ? cert.focusAr : cert.focusEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* 6. Downloadable Excel Templates (/downloads) */}
      {showDownloads && <IEDownloadsHub initialAxisId={selectedAxisId} />}

      {/* 7. Educational Videos per Axis */}
      {showVideos && <IEVideoLibrary initialAxisId={selectedAxisId} />}

      {/* 8. Separate Discussion Rooms (Students & Engineers) */}
      {showDiscussions && <IEDiscussionRooms />}

      {/* 9. Self-Assessment Mastery Quizzes */}
      {showQuizzes && <IEQuizStudio />}

      {/* 10. About Us (من نحن) — Department Lead & Contact */}
      {showAbout && <IEAboutUsSection />}
    </div>
  );

  return (
    <Routes>
      <Route index element={encyclopediaIndexView} />
      <Route
        path="about"
        element={
          <div className="space-y-6 pt-10">
            <IEAboutUsSection />
          </div>
        }
      />
      <Route path="calculators" element={renderCalculatorRouteView('all')} />
      <Route path="calculators/eoq" element={renderCalculatorRouteView('eoq')} />
      <Route path="calculators/oee" element={renderCalculatorRouteView('oee')} />
      <Route path="calculators/mtbf" element={renderCalculatorRouteView('mtbf')} />
      <Route path="calculators/npv" element={renderCalculatorRouteView('npv')} />
      <Route path="calculators/spc" element={renderCalculatorRouteView('spc')} />
      <Route path="calculators/monte-carlo-batch" element={renderCalculatorRouteView('monte-carlo-batch')} />
      <Route path="calculators/sustainable-ie" element={renderCalculatorRouteView('sustainable')} />
      <Route path="sustainable-ie" element={renderCalculatorRouteView('sustainable')} />
      <Route
        path="manufacturing-production/oee-calculator"
        element={renderCalculatorRouteView('oee')}
      />
      <Route
        path="supply-chain-logistics/eoq-calculator"
        element={renderCalculatorRouteView('eoq')}
      />
      <Route
        path="quality-reliability/spc-calculator"
        element={renderCalculatorRouteView('spc')}
      />
      <Route
        path="quality-reliability/mtbf-calculator"
        element={renderCalculatorRouteView('mtbf')}
      />
      <Route
        path="engineering-management/npv-calculator"
        element={renderCalculatorRouteView('npv')}
      />
      <Route path="*" element={<Navigate to="." replace />} />
    </Routes>
  );
};

import React, { useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useParams,
} from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calculator,
  Compass,
  Factory,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AcademySubSpecialtyPage } from './components/AcademySubSpecialtyPage';
import { AcademyView } from './components/AcademyView';
import { AppliedCapstoneView } from './components/AppliedCapstoneView';
import { AuditMethodologyView } from './components/AuditMethodologyView';
import { BrandLogo } from './components/BrandLogo';
import { DecisionTreeEvpiView } from './components/DecisionTreeEvpiView';
import { DecisionTriageView } from './components/DecisionTriageView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExecutiveKpiSummaryCard } from './components/ExecutiveKpiSummaryCard';
import { IEDownloadsHub } from './components/IEDownloadsHub';
import { IndustrialCalculators } from './components/IndustrialCalculators';
import { IndustrialEngineeringView } from './components/IndustrialEngineeringView';
import { MonteCarloView } from './components/MonteCarloView';
import { OperationsResearchDetailView } from './components/OperationsResearchDetailView';
import { OptiToolsBundleView } from './components/OptiToolsBundleView';
import { ProductMixView } from './components/ProductMixView';
import { QueueingCalculatorView } from './components/QueueingCalculatorView';
import { ShiftSchedulingProductView } from './components/ShiftSchedulingProductView';
import { SupplyChainLogisticsView } from './components/SupplyChainLogisticsView';
import { TopBar } from './components/TopBar';
import { TransportationProductView } from './components/TransportationProductView';
import {
  LanguageProvider,
  getInitialPreferredLang,
  useLanguage,
} from './contexts/LanguageContext';
import {
  DEPARTMENTS,
  type DepartmentId,
  type DepartmentStatus,
  getDepartmentBySlug,
  getDepartmentSummary,
  getDepartmentTitle,
  QUICK_GOAL_ROUTES,
} from './data/departments';

const DEPARTMENT_ICONS: Record<DepartmentId, React.ReactNode> = {
  accounting: <Calculator className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />,
  'business-administration': (
    <Briefcase className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />
  ),
  'human-resources': <Users className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />,
  'industrial-engineering': (
    <Factory className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />
  ),
  'marketing-sales': (
    <TrendingUp className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />
  ),
};

const STATUS_STYLE: Record<DepartmentStatus, string> = {
  available: 'bg-[#E6F4EA] text-[#137333] border-[#B7DFC3]',
  auditing: 'bg-[#FFF8E1] text-[#9E7823] border-[#E6C770]',
  soon: 'bg-[#F4F2EC] text-[#4A5E73] border-[#D5D0C5]',
};

const HomeView: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;
  const [selectedGoalId, setSelectedGoalId] = useState<string>(QUICK_GOAL_ROUTES[0].id);

  const activeGoal =
    QUICK_GOAL_ROUTES.find((g) => g.id === selectedGoalId) ?? QUICK_GOAL_ROUTES[0];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14 space-y-12">
      {/* Executive KPI Summary Card: Active Models & Audit Readiness */}
      <ExecutiveKpiSummaryCard />

      {/* Hero Section: Editorial Title + Compact Brand & Live Engineering Preview Frame */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pb-12 border-b border-[#E3E0D8]">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#5A6B7C] tracking-wide mb-3">
            <span className={isAr ? 'font-latin' : 'font-arabic'}>
              {t.brand.secondaryWordmark}
            </span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{t.brand.tagline}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span className="font-semibold text-[#137333]">
              {isAr ? 'مجاني تماماً 100% بدون اشتراك' : '100% Free & Open Access'}
            </span>
          </p>

          <h1
            style={{ textWrap: 'balance' }}
            className="text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.18] text-[#122D4A] mb-4"
          >
            {t.home.heroHeadline}
          </h1>

          <p className="text-base leading-[1.75] text-[#415569] max-w-[62ch] mb-7">
            {t.home.heroDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={localizedPath('/departments')}
              className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
            >
              <span>{t.home.heroCta}</span>
              <ForwardArrow className="w-4 h-4" />
            </Link>

            <Link
              to={localizedPath('/methodology')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] hover:border-[#122D4A] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-[#9E7823]" />
              <span>{t.home.heroAuditCta}</span>
            </Link>

            <Link
              to={localizedPath('/academy')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#137333] bg-[#E6F4EA] border border-[#B7DFC3] hover:border-[#137333] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-4 h-4 text-[#137333]" />
              <span>{isAr ? 'الأكاديمية المرجعية (24 تخصصاً)' : 'Reference Academy (24 Guides)'}</span>
            </Link>
          </div>

          <p className="mt-4 text-xs font-semibold text-[#137333]">
            {isAr
              ? 'موقع مجاني تماماً 100% — جميع الحاسبات الهندسية، نماذج Excel (.xlsx)، وتقارير التدقيق PDF متاحة مجاناً بدون رسوم أو اشتراكات أو تسجيل دخول.'
              : '100% Free Forever — All engineering calculators, .xlsx workbooks, and PDF audit reports are completely free with no fees, subscriptions, or sign-up.'}
          </p>
        </div>

        {/* Compact Brand Frame + Live Engineering Model Snapshot */}
        <div className="lg:col-span-5">
          <div className="h-full bg-white border border-[#E3E0D8] p-5 flex flex-col justify-between gap-4">
            {/* Compact Identity Strip */}
            <div className="flex items-center gap-4 pb-4 border-b border-[#EFECE4]">
              <div className="w-16 h-16 border border-[#E3E0D8] bg-[#FAF9F6] overflow-hidden shrink-0">
                <BrandLogo className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-[#122D4A]">
                  {t.brand.wordmark}{' '}
                  <span className="text-xs font-medium text-[#5A6B7C]">
                    ({t.brand.secondaryWordmark})
                  </span>
                </p>
                <p className="text-xs text-[#9E7823] font-semibold mt-0.5">
                  {t.brand.tagline}
                </p>
                <p className="text-[11px] text-[#5A6B7C] mt-1 font-mono-num">
                  {isAr
                    ? 'مجاني 100% · حاسبات تفاعلية + ملفات Excel مدققة'
                    : '100% Free · Live Calculators + Audited .xlsx Workbooks'}
                </p>
              </div>
            </div>

            {/* Live Mini Preview of Analytical Workspace */}
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-[#122D4A]">
                  {isAr ? 'معاينة حية: شجرة القرارات (EVPI)' : 'Live Preview: Decision Tree & EVPI'}
                </span>
                <span className="font-mono-num text-[#137333] font-semibold">
                  CHK-01: ΣP=100%
                </span>
              </div>

              {/* Compact SVG Tree Preview */}
              <svg
                viewBox="0 0 340 86"
                className="w-full h-22 bg-white border border-[#EFECE4]"
                aria-hidden="true"
                style={{ direction: 'ltr' }}
              >
                <path d="M 32 43 C 75 43, 75 20, 125 20" fill="none" stroke="#137333" strokeWidth="2.5" />
                <path d="M 32 43 C 75 43, 75 66, 125 66" fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
                <path d="M 125 20 C 165 20, 175 12, 225 12" fill="none" stroke="#137333" strokeWidth="2" />
                <path d="M 125 20 C 165 20, 175 34, 225 34" fill="none" stroke="#64748B" strokeWidth="1.5" />
                <rect x="24" y="35" width="14" height="14" fill="#137333" stroke="#0F5C29" strokeWidth="2" />
                <circle cx="125" cy="20" r="7" fill="#E6F4EA" stroke="#137333" strokeWidth="1.8" />
                <circle cx="125" cy="66" r="6" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
                <polygon points="222,7 232,12 222,17" fill="#137333" />
                <polygon points="222,29 232,34 222,39" fill="#64748B" />
                <text x="58" y="16" fontSize="8.5" fontFamily="sans-serif" fontWeight="700" fill="#137333">
                  {isAr ? 'البديل أ (الأمثل)' : 'Alt A (Optimal)'}
                </text>
                <text x="237" y="15" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#137333">+500k (60%)</text>
                <text x="237" y="37" fontSize="9.5" fontFamily="monospace" fill="#C5221F">-200k (40%)</text>
                <text x="137" y="69" fontSize="9" fontFamily="sans-serif" fill="#64748B" textDecoration="line-through">
                  {isAr ? 'EMV (البديل ب): 200k //' : 'EMV (Alt B): 200k //'}
                </text>
              </svg>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white border border-[#E3E0D8] py-1.5 px-2">
                  <span className="block text-[10px] text-[#5A6B7C]">EMV*</span>
                  <span className="font-mono-num text-xs font-bold text-[#137333]">220,000</span>
                </div>
                <div className="bg-white border border-[#E3E0D8] py-1.5 px-2">
                  <span className="block text-[10px] text-[#5A6B7C]">EPPI</span>
                  <span className="font-mono-num text-xs font-bold text-[#122D4A]">340,000</span>
                </div>
                <div className="bg-[#FFF8E1] border border-[#E6C770] py-1.5 px-2">
                  <span className="block text-[10px] text-[#7A5B11]">EVPI</span>
                  <span className="font-mono-num text-xs font-bold text-[#122D4A]">120,000</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <Link
                to={localizedPath('/departments/industrial-engineering/operations-research/decision-tree-evpi')}
                className="font-semibold text-[#122D4A] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
              >
                <span>{isAr ? 'افتح حاسبة شجرة القرارات الآن' : 'Launch Decision Tree & EVPI'}</span>
                <ForwardArrow className="w-3.5 h-3.5" />
              </Link>
              <Link
                to={localizedPath('/departments/industrial-engineering/decision-triage')}
                className="font-medium text-[#137333] hover:underline underline-offset-4"
              >
                {isAr ? 'الفرز والتقييم والقرار' : 'Sort, Score & Decide'}
              </Link>
              <Link
                to={localizedPath('/departments/industrial-engineering/operations-research/optitools-bundle')}
                className="font-medium text-[#9E7823] hover:underline underline-offset-4"
              >
                {isAr ? 'حزمة OptiTools' : 'OptiTools Suite'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Quick-Goal Routing Bar */}
      <section aria-labelledby="quick-goal-title" className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-[#EFECE4]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-[#F4F2EC] border border-[#E3E0D8] flex items-center justify-center shrink-0 mt-0.5">
              <Compass className="w-4 h-4 text-[#122D4A]" />
            </div>
            <div>
              <h2 id="quick-goal-title" className="text-lg sm:text-xl font-bold text-[#122D4A]">
                {t.home.quickGoalHeading}
              </h2>
              <p className="text-xs text-[#5A6B7C] mt-1">
                {t.home.quickGoalSubheading}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {QUICK_GOAL_ROUTES.map((goal) => {
              const selected = goal.id === activeGoal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => setSelectedGoalId(goal.id)}
                  className={`text-start p-3.5 border transition-colors flex flex-col justify-between gap-1.5 ${
                    selected
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold leading-snug">
                    {isAr ? goal.titleAr : goal.titleEn}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      selected
                        ? 'text-[#E6C770]'
                        : goal.status === 'available'
                        ? 'text-[#137333]'
                        : goal.status === 'auditing'
                        ? 'text-[#9E7823]'
                        : 'text-[#5A6B7C]'
                    }`}
                  >
                    {isAr ? goal.departmentLabelAr : goal.departmentLabelEn}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col justify-between gap-5">
            <div>
              <span
                className={`inline-block px-2 py-0.5 text-[11px] font-semibold border mb-3 ${
                  STATUS_STYLE[activeGoal.status]
                }`}
              >
                {isAr ? activeGoal.departmentLabelAr : activeGoal.departmentLabelEn}
              </span>
              <h3 className="text-base font-bold text-[#122D4A] mb-2">
                {isAr ? activeGoal.titleAr : activeGoal.titleEn}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed">
                {isAr ? activeGoal.descAr : activeGoal.descEn}
              </p>
            </div>

            <Link
              to={localizedPath(activeGoal.to)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors whitespace-nowrap"
            >
              <span>{t.home.quickGoalAction}</span>
              <ForwardArrow className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const DepartmentsView: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 space-y-10">
      {/* Breadcrumb & Return */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A] transition-colors">
            {t.nav.home}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">{t.nav.departments}</span>
        </div>

        <Link
          to={localizedPath('/')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى الرئيسية' : 'Back to Home'}</span>
        </Link>
      </div>

      {/* Main Departments & Readiness Status Header */}
      <section aria-labelledby="departments-page-title">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1
              id="departments-page-title"
              style={{ textWrap: 'balance' }}
              className="text-3xl sm:text-4xl font-bold text-[#122D4A]"
            >
              {t.home.departmentsTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#5A6B7C] mt-2 max-w-[65ch]">
              {t.home.departmentsSubtitle}
            </p>
          </div>
          <p className="text-xs font-mono-num text-[#5A6B7C] whitespace-nowrap">
            {t.home.departmentsCount}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEPARTMENTS.map((dept) => {
            const title = getDepartmentTitle(dept, lang);
            const secondaryTitle = isAr ? dept.titleEn : dept.titleAr;
            const summary = getDepartmentSummary(dept, lang);
            const statusText = isAr ? dept.statusAr : dept.statusEn;

            return (
              <article
                key={dept.id}
                className="bg-white border border-[#E3E0D8] hover:border-[#122D4A] p-7 transition-colors duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-10 h-10 bg-[#F4F2EC] border border-[#E3E0D8] flex items-center justify-center shrink-0">
                      {DEPARTMENT_ICONS[dept.id]}
                    </span>
                    <div>
                      <span className="font-mono-num text-xs font-semibold text-[#9E7823] block">
                        {dept.index}
                      </span>
                      <span
                        className={`text-[11px] font-medium text-[#5A6B7C] ${
                          isAr ? 'font-latin' : 'font-arabic'
                        }`}
                      >
                        {secondaryTitle}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <h2 className="text-xl font-bold text-[#122D4A]">
                      <Link
                        to={localizedPath(`/departments/${dept.slug}`)}
                        className="hover:underline underline-offset-4"
                      >
                        {title}
                      </Link>
                    </h2>

                    <span
                      className={`px-2.5 py-1 text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                        STATUS_STYLE[dept.status]
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#4A5E73] mb-5">
                    {summary}
                  </p>

                  {/* Department Tools / Planned Modules List */}
                  <div className="bg-[#FAF9F6] border border-[#EFECE4] p-4 mb-6">
                    <p className="text-[11px] font-semibold text-[#5A6B7C] mb-2">
                      {dept.status === 'available'
                        ? t.home.readyToolsLabel
                        : t.home.plannedModulesLabel}
                    </p>
                    <ul className="space-y-1.5 text-xs">
                      {dept.modules.map((mod) => (
                        <li key={mod.labelEn} className="flex items-center justify-between gap-2">
                          {mod.to ? (
                            <Link
                              to={localizedPath(mod.to)}
                              className="font-semibold text-[#122D4A] hover:text-[#0B5394] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                            >
                              <span aria-hidden="true" className="text-[#137333]">·</span>
                              <span>{isAr ? mod.labelAr : mod.labelEn}</span>
                            </Link>
                          ) : (
                            <span className="text-[#5A6B7C]">
                              · {isAr ? mod.labelAr : mod.labelEn}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  to={localizedPath(`/departments/${dept.slug}`)}
                  className="pt-4 border-t border-[#EFECE4] flex items-center justify-between text-xs font-semibold text-[#122D4A] hover:text-[#0B5394]"
                >
                  <span>{t.home.enterDepartment}</span>
                  <ForwardArrow className="w-4 h-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const DepartmentView: React.FC<{ forcedSlug?: string }> = ({ forcedSlug }) => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, localizedPath } = useLanguage();
  const department = getDepartmentBySlug(forcedSlug ?? slug);

  if (!department) {
    return <Navigate to={localizedPath('/')} replace />;
  }

  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const title = getDepartmentTitle(department, lang);
  const secondaryTitle = isAr ? department.titleEn : department.titleAr;
  const summary = getDepartmentSummary(department, lang);
  const currentStatusText = isAr ? department.statusAr : department.statusEn;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb & Return */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-2 text-xs text-[#5A6B7C]">
          <Link
            to={localizedPath('/')}
            className="hover:text-[#122D4A] transition-colors"
          >
            {t.nav.home}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments')}
            className="hover:text-[#122D4A] transition-colors"
          >
            {t.nav.departments}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">{title}</span>
        </div>

        <Link
          to={localizedPath('/departments')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{t.department.backToHome}</span>
        </Link>
      </div>

      {/* Department Header */}
      <section className="py-10 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-3 text-xs text-[#5A6B7C] mb-3">
          <span className="font-mono-num font-semibold text-[#9E7823]">
            {department.index}
          </span>
          <span aria-hidden="true">·</span>
          <span className={isAr ? 'font-latin font-medium' : 'font-arabic font-medium'}>
            {secondaryTitle}
          </span>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white border border-[#E3E0D8] flex items-center justify-center shrink-0 mt-1">
            {DEPARTMENT_ICONS[department.id]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h1 className="text-3xl font-bold text-[#122D4A]">{title}</h1>
              <span
                className={`px-2.5 py-1 text-[11px] font-semibold border whitespace-nowrap ${
                  STATUS_STYLE[department.status]
                }`}
              >
                {currentStatusText}
              </span>
            </div>
            <p className="text-base text-[#4A5E73] max-w-[65ch] leading-relaxed">
              {summary}
            </p>
          </div>
        </div>
      </section>

      {department.id === 'industrial-engineering' ? (
        <>
          <IndustrialEngineeringView />
          <section className="pt-12">
            <div className="bg-white border border-[#E3E0D8] p-7">
              <p className="text-xs font-medium text-[#5A6B7C] mb-3">
                {t.department.switchHeading}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DEPARTMENTS.map((item) => {
                  const isCurrent = item.id === department.id;
                  const itemStatus = isAr ? item.statusAr : item.statusEn;
                  return (
                    <Link
                      key={item.id}
                      to={localizedPath(`/departments/${item.slug}`)}
                      className={`p-3 border transition-colors flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'bg-[#122D4A] text-white border-[#122D4A]'
                          : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                      }`}
                    >
                      <span className="text-xs font-semibold truncate">
                        {item.index}. {getDepartmentTitle(item, lang)}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold border whitespace-nowrap shrink-0 ${
                          STATUS_STYLE[item.status]
                        }`}
                      >
                        {itemStatus}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="py-12">
          <div className="bg-white border border-[#E3E0D8] p-8 sm:p-10">
            <h2 className="text-lg font-bold text-[#122D4A] mb-2">
              {t.department.readyTitle}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed max-w-[65ch] mb-8">
              {t.department.readyDescriptionPrefix}
              {title}
              {t.department.readyDescriptionSuffix}
            </p>

            <div className="pt-6 border-t border-[#EFECE4]">
              <p className="text-xs font-medium text-[#5A6B7C] mb-3">
                {t.department.switchHeading}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DEPARTMENTS.map((item) => {
                  const isCurrent = item.id === department.id;
                  const itemStatus = isAr ? item.statusAr : item.statusEn;
                  return (
                    <Link
                      key={item.id}
                      to={localizedPath(`/departments/${item.slug}`)}
                      className={`p-3 border transition-colors flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'bg-[#122D4A] text-white border-[#122D4A]'
                          : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                      }`}
                    >
                      <span className="text-xs font-semibold truncate">
                        {item.index}. {getDepartmentTitle(item, lang)}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold border whitespace-nowrap shrink-0 ${
                          STATUS_STYLE[item.status]
                        }`}
                      >
                        {itemStatus}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

const Footer: React.FC = () => {
  const { lang, t, switchLanguage, localizedPath } = useLanguage();

  return (
    <footer className="border-t border-[#E3E0D8] bg-[#FAF9F6]">
      <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5A6B7C]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-[#122D4A]">{t.brand.wordmark}</span>
          <span aria-hidden="true">·</span>
          <span className={lang === 'ar' ? 'font-latin' : 'font-arabic'}>
            {t.brand.secondaryWordmark}
          </span>
          <span aria-hidden="true">·</span>
          <span>{t.footer.rights}</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          {DEPARTMENTS.map((dept) => (
            <Link
              key={dept.id}
              to={localizedPath(`/departments/${dept.slug}`)}
              className="hover:text-[#122D4A] transition-colors whitespace-nowrap"
            >
              {getDepartmentTitle(dept, lang)}
            </Link>
          ))}
          <Link
            to={localizedPath('/methodology')}
            className="hover:text-[#122D4A] transition-colors whitespace-nowrap"
          >
            {t.nav.methodology}
          </Link>
          <button
            type="button"
            onClick={() => switchLanguage()}
            className="text-[#122D4A] font-semibold hover:underline underline-offset-4 whitespace-nowrap"
          >
            {t.footer.switchLangPrompt}
          </button>
        </div>
      </div>
    </footer>
  );
};

const LocalizedShell: React.FC = () => {
  const { dir } = useLanguage();

  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#122D4A]">
      <TopBar />
      <main className="flex-1">
        <Routes>
          <Route index element={<HomeView />} />
          <Route path="academy" element={<AcademyView />} />
          <Route path="academy/:branchSlug/:subSlug" element={<AcademySubSpecialtyPage />} />
          <Route path="methodology" element={<AuditMethodologyView />} />
          <Route
            path="departments/industrial-engineering/operations-research"
            element={<OperationsResearchDetailView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/shift-scheduling"
            element={<ShiftSchedulingProductView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/transportation"
            element={<TransportationProductView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/product-mix"
            element={<ProductMixView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/optitools-bundle"
            element={<OptiToolsBundleView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/monte-carlo"
            element={<MonteCarloView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/queueing"
            element={<QueueingCalculatorView />}
          />
          <Route
            path="departments/industrial-engineering/operations-research/decision-tree-evpi"
            element={<DecisionTreeEvpiView />}
          />
          <Route
            path="departments/industrial-engineering/decision-triage"
            element={<DecisionTriageView />}
          />
          <Route
            path="departments/industrial-engineering/calculators"
            element={<IndustrialCalculators standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/eoq"
            element={<IndustrialCalculators initialCalculator="eoq" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/break-even"
            element={<IndustrialCalculators initialCalculator="break-even" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/time-study"
            element={<IndustrialCalculators initialCalculator="time-study" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/oee"
            element={<IndustrialCalculators initialCalculator="oee" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/mtbf"
            element={<IndustrialCalculators initialCalculator="mtbf" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/npv"
            element={<IndustrialCalculators initialCalculator="npv" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/spc"
            element={<IndustrialCalculators initialCalculator="spc" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/line-balancing"
            element={<IndustrialCalculators initialCalculator="line-balancing" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/sustainable-ie"
            element={<IndustrialCalculators initialCalculator="sustainable" standalone />}
          />
          <Route
            path="departments/industrial-engineering/calculators/monte-carlo-batch"
            element={<IndustrialCalculators initialCalculator="monte-carlo-batch" standalone />}
          />
          <Route
            path="departments/industrial-engineering/sustainable-ie"
            element={<IndustrialCalculators initialCalculator="sustainable" standalone />}
          />
          <Route
            path="departments/industrial-engineering/manufacturing-production/oee-calculator"
            element={<IndustrialCalculators initialCalculator="oee" standalone />}
          />
          <Route
            path="departments/industrial-engineering/manufacturing-production/line-balancing"
            element={<IndustrialCalculators initialCalculator="line-balancing" standalone />}
          />
          <Route
            path="departments/industrial-engineering/supply-chain-logistics"
            element={<SupplyChainLogisticsView />}
          />
          <Route
            path="departments/industrial-engineering/supply-chain-logistics/eoq-calculator"
            element={<SupplyChainLogisticsView initialTab="eoq" />}
          />
          <Route
            path="departments/industrial-engineering/quality-reliability/spc-calculator"
            element={<IndustrialCalculators initialCalculator="spc" standalone />}
          />
          <Route
            path="departments/industrial-engineering/quality-reliability/mtbf-calculator"
            element={<IndustrialCalculators initialCalculator="mtbf" standalone />}
          />
          <Route
            path="departments/industrial-engineering/engineering-management/npv-calculator"
            element={<IndustrialCalculators initialCalculator="npv" standalone />}
          />
          <Route
            path="departments/industrial-engineering/academic-project"
            element={<AppliedCapstoneView standalone />}
          />
          <Route
            path="departments/industrial-engineering/*"
            element={<DepartmentView forcedSlug="industrial-engineering" />}
          />
          <Route path="downloads" element={<IEDownloadsHub standalone />} />
          <Route path="departments" element={<DepartmentsView />} />
          <Route path="departments/:slug" element={<DepartmentView />} />
          <Route path="*" element={<Navigate to="." replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  const defaultLang = getInitialPreferredLang();

  return (
    <ErrorBoundary>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <LanguageProvider>
          <Routes>
            <Route path="/" element={<Navigate to={`/${defaultLang}`} replace />} />
            <Route path="/ar/*" element={<LocalizedShell />} />
            <Route path="/en/*" element={<LocalizedShell />} />
            <Route
              path="/downloads"
              element={<Navigate to={`/${defaultLang}/downloads`} replace />}
            />
            <Route
              path="/departments"
              element={<Navigate to={`/${defaultLang}/departments`} replace />}
            />
            <Route
              path="/departments/:slug"
              element={<Navigate to={`/${defaultLang}`} replace />}
            />
            <Route path="*" element={<Navigate to={`/${defaultLang}`} replace />} />
          </Routes>
        </LanguageProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

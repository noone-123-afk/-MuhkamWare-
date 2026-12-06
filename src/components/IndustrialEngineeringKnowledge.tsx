import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Layers,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  IE_AXES,
  IE_GENERAL_DEFINITION,
  IE_SCIENTIFIC_FOUNDATION,
  IE_SHARED_EXCEL_SKILLS,
  IE_SUMMARY_TABLE,
  type IEAxis,
} from '../data/industrialEngineering';
import { IE_EXCEL_TEMPLATES, type IEExcelTemplateSpec } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import {
  IndustrialCalculators,
  type IndustrialCalculatorTab,
} from './IndustrialCalculators';

export type IEKnowledgeFocus = 'all' | 'axes' | 'tools';

export interface IndustrialEngineeringKnowledgeProps {
  focus?: IEKnowledgeFocus;
  filteredAxes?: IEAxis[];
  selectedAxisId?: string;
  onSelectAxis?: (axisId: string) => void;
  onResetFilters?: () => void;
  onSwitchToToolsOrAxes?: () => void;
  renderSubSpecialtyCalculator?: (subFieldCode: string) => React.ReactNode;
}

const PILLAR_CONTEXT = {
  ar: [
    'التحسين المستمر ونمذجة معدلات التغير',
    'حل أنظمة المعادلات والبرمجة الخطية',
    'تحليل التباين، الجودة، والمحاكاة العشوائية',
    'فهم الأنظمة الميكانيكية والطاقة وبيئة العمل',
    'تقييم الجدوى المالية وبدائل الاستثمار الهندسي',
    'أتمتة التحليل الرياضي وبناء النماذج التفاعلية',
    'استخراج وتنظيم بيانات الإنتاج وسلاسل الإمداد',
  ],
  en: [
    'Optimization modeling and rates of change',
    'Matrix systems and linear programming formulations',
    'Quality variation, reliability, and stochastic simulation',
    'Mechanics, energy balance, and physical ergonomics',
    'Financial feasibility and capital replacement evaluation',
    'Analytical automation and interactive model scripting',
    'Querying industrial, ERP, and supply-chain datasets',
  ],
};

export const IndustrialEngineeringKnowledge: React.FC<
  IndustrialEngineeringKnowledgeProps
> = ({
  focus = 'all',
  filteredAxes,
  selectedAxisId,
  onSelectAxis,
  onResetFilters,
  onSwitchToToolsOrAxes,
  renderSubSpecialtyCalculator,
}) => {
  const { lang, t, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [internalAxisId, setInternalAxisId] = useState<string>('all');
  const activeAxisId = selectedAxisId ?? internalAxisId;
  const handleSelectAxis = (axisId: string) => {
    if (onSelectAxis) {
      onSelectAxis(axisId);
    } else {
      setInternalAxisId(axisId);
    }
  };
  const handleResetFilters = () => {
    if (onResetFilters) {
      onResetFilters();
    } else {
      setInternalAxisId('all');
    }
  };

  const axesToDisplay = useMemo(() => {
    if (filteredAxes) return filteredAxes;
    if (activeAxisId === 'all') return IE_AXES;
    return IE_AXES.filter((ax) => ax.id === activeAxisId);
  }, [filteredAxes, activeAxisId]);

  const pillars = IE_SCIENTIFIC_FOUNDATION[lang];
  const pillarNotes = PILLAR_CONTEXT[lang];
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleQuickDownload = async (tpl: IEExcelTemplateSpec) => {
    try {
      setDownloadingId(tpl.id);
      await downloadIETemplateXlsx(tpl, lang);
    } finally {
      setDownloadingId(null);
    }
  };

  const totalSpecStats = useMemo(() => {
    let subSpecialties = 0;
    let softwareMentions = 0;
    let excelModels = 0;
    IE_AXES.forEach((ax) => {
      subSpecialties += ax.subFields.length;
      ax.subFields.forEach((sf) => {
        softwareMentions += sf.softwareEn.length;
        excelModels += sf.excelModelsEn.length;
      });
    });
    return {
      pillars: pillars.length,
      axes: IE_AXES.length,
      subSpecialties,
      softwareMentions,
      excelModels,
    };
  }, [pillars.length]);

  const showOverviewAndPillars = focus === 'all';
  const showAxesSection = focus === 'all' || focus === 'axes';
  const showToolsAndExcel = focus === 'all' || focus === 'tools';

  return (
    <section
      id="industrial-engineering-knowledge"
      aria-labelledby="ie-knowledge-heading"
      className="space-y-8"
    >
      {/* Knowledge Base Header & Summary Metrics */}
      <div className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2 max-w-[70ch]">
            <p className="text-xs font-semibold text-[#9E7823]">
              {t.ie.docBadgeTitle}
            </p>
            <h2
              id="ie-knowledge-heading"
              className="text-2xl sm:text-3xl font-bold text-[#122D4A]"
            >
              {t.ie.ieSubSectionTitle}
            </h2>
            <p className="text-sm text-[#4A5E73] leading-relaxed">
              {t.ie.ieSubSectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3 text-center">
              <span className="font-mono-num text-xl font-bold text-[#122D4A] block">
                {totalSpecStats.pillars}
              </span>
              <span className="text-[11px] font-medium text-[#5A6B7C]">
                {isAr ? 'ركائز علمية' : 'Scientific Pillars'}
              </span>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3 text-center">
              <span className="font-mono-num text-xl font-bold text-[#122D4A] block">
                {totalSpecStats.axes}
              </span>
              <span className="text-[11px] font-medium text-[#5A6B7C]">
                {isAr ? 'محاور رئيسية' : 'Main Axes'}
              </span>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3 text-center">
              <span className="font-mono-num text-xl font-bold text-[#9E7823] block">
                {totalSpecStats.subSpecialties}
              </span>
              <span className="text-[11px] font-medium text-[#5A6B7C]">
                {isAr ? 'تخصصاً فرعياً' : 'Sub-Specialties'}
              </span>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-4 py-3 text-center">
              <span className="font-mono-num text-xl font-bold text-[#137333] block">
                {totalSpecStats.excelModels}
              </span>
              <span className="text-[11px] font-medium text-[#5A6B7C]">
                {isAr ? 'نموذج Excel' : 'Excel Models'}
              </span>
            </div>
          </div>
        </div>

        {/* Clean Internal Navigation Strip */}
        {focus === 'all' && (
          <div className="pt-4 border-t border-[#EFECE4] flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-[#5A6B7C]">
              {isAr ? 'أجزاء الموسوعة المعرفية:' : 'Knowledge index:'}
            </span>
            <a
              href="#ie-pillars"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] font-medium hover:border-[#122D4A] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#9E7823]" />
              <span>{t.ie.pillarsSectionTitle}</span>
            </a>
            <a
              href="#ie-axes-list"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] font-medium hover:border-[#122D4A] transition-colors whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-[#9E7823]" />
              <span>{t.ie.viewAxesSection}</span>
            </a>
            <a
              href="#ie-tools-excel"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] font-medium hover:border-[#122D4A] transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#137333]" />
              <span>{t.ie.toolsAndExcelTitle}</span>
            </a>
          </div>
        )}
      </div>

      {/* A. General Definition & The 7 Scientific Pillars */}
      {showOverviewAndPillars && (
        <div
          id="ie-pillars"
          className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6"
        >
          <div className="pb-5 border-b border-[#EFECE4]">
            <h3 className="text-base font-bold text-[#122D4A] mb-2">
              {t.ie.generalDefinitionLabel}
            </h3>
            <p className="text-sm sm:text-base leading-[1.85] text-[#3B4E62]">
              {IE_GENERAL_DEFINITION[lang]}
            </p>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h3 className="text-lg font-bold text-[#122D4A]">
                {t.ie.pillarsSectionTitle}
              </h3>
              <span className="font-mono-num text-xs font-semibold text-[#9E7823]">
                {isAr ? '01 — 07 الأساس العلمي' : '01 — 07 Foundation'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {pillars.map((pillar, idx) => (
                <div
                  key={pillar}
                  className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="font-mono-num text-xs font-bold text-[#9E7823] block mb-1">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h4 className="text-sm font-bold text-[#122D4A] leading-snug">
                      {pillar}
                    </h4>
                  </div>
                  <p className="text-xs text-[#5A6B7C] leading-relaxed">
                    {pillarNotes[idx]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* B. The 7 Main Axes & 19 Sub-Specialties */}
      {showAxesSection && (
        <div id="ie-axes-list" className="space-y-8">
          {axesToDisplay.length === 0 ? (
            <div className="bg-white border border-[#E3E0D8] p-10 text-center">
              <p className="text-sm text-[#4A5E73] mb-4">{t.ie.noResultsTitle}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
              >
                {t.ie.noResultsReset}
              </button>
            </div>
          ) : (
            axesToDisplay.map((axis) => (
              <article key={axis.id} className="bg-white border border-[#E3E0D8]">
                {/* Axis Header */}
                <div className="p-7 border-b border-[#E3E0D8]">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-[#122D4A]">
                        {isAr ? axis.titleAr : axis.titleEn}
                      </h3>
                      <span className="text-xs text-[#5A6B7C] block mt-1">
                        {isAr ? axis.titleEn : axis.titleAr}
                      </span>
                    </div>

                    {axis.id === 'operations-research' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/shift-scheduling'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{isAr ? '01. الورديات' : '01. Shifts'}</span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/transportation'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{isAr ? '02. النقل' : '02. Transport'}</span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/product-mix'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isAr ? '03. خلطة المنتجات' : '03. Product Mix'}
                          </span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/optitools-bundle'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#9E7823] bg-[#FFF8E1] border border-[#E6C770] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isAr ? 'حزمة OptiTools' : 'OptiTools Bundle'}
                          </span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/monte-carlo'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isAr ? '04. مونت كارلو' : '04. Monte Carlo'}
                          </span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/queueing'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{isAr ? '05. الانتظار' : '05. Queueing'}</span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research/decision-tree-evpi'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isAr
                              ? '06. شجرة القرارات (EVPI)'
                              : '06. Decision Tree & EVPI'}
                          </span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/operations-research'
                          )}
                          className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{t.ie.openDetailedAxisCta}</span>
                          <ForwardArrow className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}

                    {axis.id === 'supply-chain-logistics' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/supply-chain-logistics/eoq-calculator'
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isAr ? '3.1 حاسبة EOQ' : '3.1 EOQ Calculator'}
                          </span>
                        </Link>
                        <Link
                          to={localizedPath(
                            '/departments/industrial-engineering/supply-chain-logistics'
                          )}
                          className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isAr
                              ? 'فتح مختبر سلاسل الإمداد وخريطة الشبكة'
                              : 'Open Supply Chain & Network Studio'}
                          </span>
                          <ForwardArrow className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>

                  <dl className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#EFECE4] text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-[#9E7823] mb-1">
                        {t.ie.functionLabel}
                      </dt>
                      <dd className="text-[#3B4E62] leading-relaxed">
                        {isAr ? axis.functionAr : axis.functionEn}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#9E7823] mb-1">
                        {t.ie.objectivesLabel}
                      </dt>
                      <dd className="text-[#3B4E62] leading-relaxed">
                        {isAr ? axis.objectivesAr : axis.objectivesEn}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#9E7823] mb-1">
                        {t.ie.importanceLabel}
                      </dt>
                      <dd className="text-[#3B4E62] leading-relaxed">
                        {isAr ? axis.importanceAr : axis.importanceEn}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Professional Specialization Profile */}
                {axis.profile && (
                  <div className="p-7 bg-[#FAF9F6] border-b border-[#E3E0D8] space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3E0D8]">
                      <h4 className="text-sm font-bold text-[#122D4A]">
                        {t.ie.profileSectionTitle}
                      </h4>
                      <span className="font-mono-num text-[11px] font-semibold text-[#9E7823]">
                        {axis.number} ·{' '}
                        {isAr ? 'دليل الممارس' : 'Practitioner Guide'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
                      <div className="bg-white border border-[#E3E0D8] p-5">
                        <h5 className="text-xs font-bold text-[#9E7823] mb-3">
                          {t.ie.importanceLabel}
                        </h5>
                        <ul className="space-y-2 text-[#3B4E62] leading-relaxed">
                          {(isAr
                            ? axis.profile.importancePointsAr
                            : axis.profile.importancePointsEn
                          ).map((pt) => (
                            <li key={pt} className="flex items-baseline gap-2">
                              <span className="text-[#9E7823] shrink-0">·</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-[#E3E0D8] p-5">
                        <h5 className="text-xs font-bold text-[#9E7823] mb-3">
                          {t.ie.workEnvLabel}
                        </h5>
                        <ul className="space-y-2 text-[#3B4E62] leading-relaxed">
                          {(isAr
                            ? axis.profile.workEnvironmentAr
                            : axis.profile.workEnvironmentEn
                          ).map((envItem) => (
                            <li
                              key={envItem}
                              className="flex items-baseline gap-2"
                            >
                              <span className="text-[#9E7823] shrink-0">·</span>
                              <span>{envItem}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-[#E3E0D8] p-5">
                        <h5 className="text-xs font-bold text-[#122D4A] mb-3">
                          {t.ie.dailyTasksLabel}
                        </h5>
                        <ul className="space-y-2 text-[#3B4E62] leading-relaxed">
                          {(isAr
                            ? axis.profile.dailyTasksAr
                            : axis.profile.dailyTasksEn
                          ).map((task, idx) => (
                            <li
                              key={task}
                              className="flex items-baseline gap-2.5"
                            >
                              <span className="font-mono-num text-xs font-semibold text-[#9E7823] shrink-0">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-[#E3E0D8] p-5 space-y-5">
                        <div>
                          <h5 className="text-xs font-bold text-[#122D4A] mb-3">
                            {t.ie.requiredSoftwareLabel}
                          </h5>
                          <dl className="space-y-2.5 text-sm">
                            {axis.profile.softwareGroups.map((grp) => (
                              <div key={grp.groupEn}>
                                <dt className="text-xs font-semibold text-[#122D4A]">
                                  {isAr ? grp.groupAr : grp.groupEn}
                                </dt>
                                <dd className="text-[#4A5E73] text-xs mt-0.5 leading-relaxed">
                                  {isAr ? grp.detailsAr : grp.detailsEn}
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

                        <div className="pt-4 border-t border-[#EFECE4]">
                          <h5 className="text-xs font-bold text-[#122D4A] mb-2.5">
                            {t.ie.certificationsLabel}
                          </h5>
                          <ul className="space-y-1.5 text-xs text-[#4A5E73] leading-relaxed">
                            {(isAr
                              ? axis.profile.certificationsAr
                              : axis.profile.certificationsEn
                            ).map((cert) => (
                              <li
                                key={cert}
                                className="flex items-baseline gap-2"
                              >
                                <span className="text-[#9E7823] shrink-0">
                                  ·
                                </span>
                                <span>{cert}</span>
                              </li>
                            ))}
                          </ul>
                          {axis.profile.certificationLinks &&
                            axis.profile.certificationLinks.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 mt-3">
                                {axis.profile.certificationLinks.map((lnk) => (
                                  <a
                                    key={lnk.url + lnk.label}
                                    href={lnk.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A]"
                                  >
                                    <span>{lnk.label}</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                ))}
                              </div>
                            )}
                        </div>
                      </div>
                    </div>

                    {axis.profile.visualDiagrams &&
                      axis.profile.visualDiagrams.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-[#E3E0D8]">
                          <h5 className="text-xs font-bold text-[#122D4A] mb-3">
                            {isAr
                              ? 'الرسوم والمخططات التوضيحية المرجعية'
                              : 'Reference Engineering Diagrams'}
                          </h5>
                          <div
                            className={
                              axis.profile.visualDiagrams.length === 1
                                ? 'grid grid-cols-1 gap-6'
                                : 'grid grid-cols-1 lg:grid-cols-2 gap-6'
                            }
                          >
                            {axis.profile.visualDiagrams.map((diag) => (
                              <figure
                                key={diag.src}
                                className="bg-white border border-[#E3E0D8] p-4 flex flex-col gap-3"
                              >
                                <figcaption className="text-xs font-bold text-[#122D4A]">
                                  {isAr ? diag.titleAr : diag.titleEn}
                                </figcaption>
                                <div className="bg-[#FAF9F6] border border-[#EFECE4] p-2 flex items-center justify-center">
                                  <img
                                    src={diag.src}
                                    alt={isAr ? diag.altAr : diag.altEn}
                                    className={`w-full h-auto object-contain ${
                                      axis.profile?.visualDiagrams?.length === 1
                                        ? 'max-h-[420px]'
                                        : 'max-h-[340px]'
                                    }`}
                                    loading="lazy"
                                  />
                                </div>
                                <p className="text-xs text-[#4A5E73] leading-relaxed">
                                  {isAr ? diag.captionAr : diag.captionEn}
                                </p>
                              </figure>
                            ))}
                          </div>
                        </div>
                      )}

                    {axis.profile.toolGuides &&
                      axis.profile.toolGuides.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-[#E3E0D8] space-y-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h5 className="text-xs font-bold text-[#122D4A]">
                              {isAr
                                ? 'الاستخدام العملي للأدوات والبرمجيات ومسارات التدرب الذاتي'
                                : 'Hands-On Tool Usage, Self-Training Exercises & Official Docs'}
                            </h5>
                            <span className="font-mono-num text-[11px] text-[#9E7823] font-semibold">
                              {axis.profile.toolGuides.length}{' '}
                              {isAr ? 'أدوات تطبيقية' : 'Applied Tools'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {axis.profile.toolGuides.map((tg) => (
                              <article
                                key={tg.id}
                                className="bg-white border border-[#E3E0D8] p-5 flex flex-col justify-between gap-3.5"
                              >
                                <div className="space-y-2.5">
                                  <div className="border-b border-[#EFECE4] pb-2.5">
                                    <p className="text-[11px] font-semibold text-[#9E7823] mb-0.5">
                                      {isAr ? tg.categoryAr : tg.categoryEn}
                                    </p>
                                    <h6 className="text-sm font-bold text-[#122D4A]">
                                      {isAr ? tg.toolNameAr : tg.toolNameEn}
                                    </h6>
                                  </div>
                                  <div>
                                    <p className="text-[11px] font-bold text-[#122D4A]">
                                      {isAr
                                        ? 'كيف يُستخدم عملياً'
                                        : 'Practical Usage'}
                                    </p>
                                    <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                                      {isAr ? tg.practicalUseAr : tg.practicalUseEn}
                                    </p>
                                  </div>
                                  <div className="bg-[#FAF9F6] border border-[#EFECE4] p-3">
                                    <p className="text-[11px] font-bold text-[#9E7823]">
                                      {isAr
                                        ? 'كيف تتدرب عليه كطالب'
                                        : 'How to Practice as a Student'}
                                    </p>
                                    <p className="text-xs text-[#3B4E62] leading-relaxed mt-0.5">
                                      {isAr ? tg.selfPracticeAr : tg.selfPracticeEn}
                                    </p>
                                  </div>
                                </div>
                                {tg.links && tg.links.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFECE4]">
                                    {tg.links.map((lnk) => (
                                      <a
                                        key={lnk.url + lnk.label}
                                        href={lnk.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A]"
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
                      )}

                    {axis.profile.courseTracks &&
                      axis.profile.courseTracks.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-[#E3E0D8] space-y-3">
                          <h5 className="text-xs font-bold text-[#122D4A]">
                            {isAr
                              ? 'تفصيل الدورات والشهادات التخصصية والمهارات المكتسبة'
                              : 'Specialized Credentials, Courses & Acquired Competencies'}
                          </h5>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {axis.profile.courseTracks.map((ct) => (
                              <div
                                key={ct.id}
                                className="bg-white border border-[#E3E0D8] p-5 flex flex-col justify-between gap-3 text-xs"
                              >
                                <div className="space-y-2.5">
                                  <div className="border-b border-[#EFECE4] pb-2.5">
                                    <p className="font-mono-num text-[11px] font-semibold text-[#9E7823] mb-0.5">
                                      {ct.platform}
                                    </p>
                                    <h6 className="text-sm font-bold text-[#122D4A]">
                                      {isAr ? ct.titleAr : ct.titleEn}
                                    </h6>
                                  </div>
                                  <div>
                                    <span className="font-bold text-[#122D4A]">
                                      {isAr ? 'وظيفتها: ' : 'Function: '}
                                    </span>
                                    <span className="text-[#3B4E62] leading-relaxed">
                                      {isAr ? ct.functionAr : ct.functionEn}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="font-bold text-[#122D4A]">
                                      {isAr ? 'أهميتها: ' : 'Importance: '}
                                    </span>
                                    <span className="text-[#3B4E62] leading-relaxed">
                                      {isAr ? ct.importanceAr : ct.importanceEn}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="font-bold text-[#122D4A]">
                                      {isAr
                                        ? 'المهارات المكتسبة: '
                                        : 'Skills Acquired: '}
                                    </span>
                                    <span className="text-[#3B4E62] leading-relaxed">
                                      {isAr ? ct.skillsAr : ct.skillsEn}
                                    </span>
                                  </div>
                                </div>
                                {ct.links && ct.links.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFECE4]">
                                    {ct.links.map((lnk) => (
                                      <a
                                        key={lnk.url + lnk.label}
                                        href={lnk.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#0B5394] hover:border-[#122D4A]"
                                      >
                                        <span>{lnk.label}</span>
                                        <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}

                {/* 19 Sub-Specialties List (Scientific Concepts, Tools & Excel Models) */}
                <div className="divide-y divide-[#EFECE4]">
                  {axis.subFields.map((sf) => {
                    const scientific = isAr ? sf.scientificAr : sf.scientificEn;
                    const software = isAr ? sf.softwareAr : sf.softwareEn;
                    const excelModels = isAr
                      ? sf.excelModelsAr
                      : sf.excelModelsEn;

                    return (
                      <div key={sf.code} className="p-7">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                          <h4 className="text-base font-bold text-[#122D4A]">
                            <span className="font-mono-num text-[#9E7823] me-2">
                              {sf.code}
                            </span>
                            <span>{isAr ? sf.titleAr : sf.titleEn}</span>
                          </h4>
                          <span className="text-xs text-[#6A7B8C]">
                            {isAr ? sf.titleEn : sf.titleAr}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                          <div>
                            <p className="text-xs font-semibold text-[#122D4A] pb-2 mb-2.5 border-b border-[#EFECE4]">
                              {t.ie.scientificColLabel}
                            </p>
                            <ul className="space-y-1.5 text-[#415569]">
                              {scientific.map((item) => (
                                <li key={item} className="leading-relaxed">
                                  · {item}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-[#122D4A] pb-2 mb-2.5 border-b border-[#EFECE4]">
                              {t.ie.softwareColLabel}
                            </p>
                            <ul className="space-y-1.5 text-[#415569]">
                              {software.map((item) => (
                                <li key={item} className="leading-relaxed">
                                  · {item}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-[#122D4A] pb-2 mb-2.5 border-b border-[#EFECE4]">
                              {t.ie.excelColLabel}
                            </p>
                            <ul className="space-y-1.5 text-[#415569]">
                              {excelModels.map((item) => (
                                <li key={item} className="leading-relaxed">
                                  · {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Direct /downloads .xlsx template & dedicated calculator route buttons */}
                        {(() => {
                          const linkedTemplates = IE_EXCEL_TEMPLATES.filter(
                            (tpl) => tpl.subFieldCode === sf.code
                          );
                          const calcRouteMap: Record<
                            string,
                            { to: string; labelAr: string; labelEn: string }
                          > = {
                            '2.1': {
                              to: '/departments/industrial-engineering/manufacturing-production/oee-calculator',
                              labelAr: 'فتح حاسبة OEE التفاعلية (2.1)',
                              labelEn: 'Open 2.1 OEE Calculator',
                            },
                            '3.1': {
                              to: '/departments/industrial-engineering/supply-chain-logistics/eoq-calculator',
                              labelAr: 'فتح حاسبة EOQ ومخزون الأمان (3.1)',
                              labelEn: 'Open 3.1 EOQ Calculator',
                            },
                            '4.2': {
                              to: '/departments/industrial-engineering/quality-reliability/mtbf-calculator',
                              labelAr: 'فتح حاسبة MTBF والتوافر (4.2)',
                              labelEn: 'Open 4.2 MTBF Calculator',
                            },
                          };
                          const calcLink = calcRouteMap[sf.code];

                          if (linkedTemplates.length === 0 && !calcLink)
                            return null;
                          return (
                            <div className="mt-5 pt-4 border-t border-[#EFECE4] flex flex-wrap items-center gap-2">
                              {calcLink && (
                                <Link
                                  to={localizedPath(calcLink.to)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors whitespace-nowrap"
                                >
                                  <span>
                                    {isAr
                                      ? calcLink.labelAr
                                      : calcLink.labelEn}
                                  </span>
                                  <ForwardArrow className="w-3 h-3" />
                                </Link>
                              )}
                              {linkedTemplates.length > 0 && (
                                <span className="text-[11px] font-semibold text-[#5A6B7C] me-1">
                                  {isAr
                                    ? 'تحميل ملفات Excel (/downloads):'
                                    : 'Download Excel (.xlsx):'}
                                </span>
                              )}
                              {linkedTemplates.map((tpl) => (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  disabled={downloadingId === tpl.id}
                                  onClick={() => handleQuickDownload(tpl)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors"
                                >
                                  <Download className="w-3 h-3 text-[#137333]" />
                                  <span>
                                    {isAr ? tpl.titleAr : tpl.titleEn}
                                  </span>
                                </button>
                              ))}
                            </div>
                          );
                        })()}

                        {/* Direct Sub-Specialty Interactive Calculator */}
                        {(() => {
                          const defaultMap: Record<
                            string,
                            IndustrialCalculatorTab
                          > = {
                            '2.1': 'oee',
                            '3.1': 'eoq',
                            '4.2': 'mtbf',
                          };
                          const node = renderSubSpecialtyCalculator ? (
                            renderSubSpecialtyCalculator(sf.code)
                          ) : defaultMap[sf.code] ? (
                            <IndustrialCalculators
                              initialCalculator={defaultMap[sf.code]}
                            />
                          ) : null;
                          if (!node) return null;
                          return (
                            <div className="mt-6 pt-5 border-t border-[#E3E0D8]">
                              {node}
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* C. Core Tools, Shared Excel Skills & Complete 19-Specialty Excel Models Matrix */}
      {showToolsAndExcel && (
        <div id="ie-tools-excel" className="space-y-8">
          <div className="bg-white border border-[#E3E0D8] p-7 sm:p-9">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{t.ie.toolsAndExcelTitle}</span>
            </div>
            <h3 className="text-xl font-bold text-[#122D4A] mb-6">
              {t.ie.sharedExcelTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {IE_SHARED_EXCEL_SKILLS.map((skill) => {
                const category = isAr ? skill.categoryAr : skill.categoryEn;
                const items = isAr ? skill.itemsAr : skill.itemsEn;
                return (
                  <div
                    key={skill.categoryEn}
                    className="pt-3 border-t border-[#E3E0D8]"
                  >
                    <h4 className="text-sm font-bold text-[#122D4A] mb-3">
                      {category}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#4A5E73]">
                      {items.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Complete 19 Sub-Specialties Tools & Excel Models Reference Table */}
          <div className="bg-white border border-[#E3E0D8] overflow-hidden">
            <div className="p-7 border-b border-[#E3E0D8] flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#9E7823]" />
                <h3 className="text-xl font-bold text-[#122D4A]">
                  {isAr
                    ? 'دليل الأدوات ونماذج Excel عبر التخصصات الفرعية الـ 19'
                    : 'Tools & Excel Models Directory Across All 19 Sub-Specialties'}
                </h3>
              </div>
              <span className="font-mono-num text-xs text-[#5A6B7C]">
                {activeAxisId === 'all'
                  ? isAr
                    ? '19 تخصصاً فرعياً'
                    : '19 Sub-Specialties'
                  : isAr
                  ? 'مُفلتر حسب المحور المحدد'
                  : 'Filtered by selected axis'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                    <th className="py-3 px-5 text-start font-semibold whitespace-nowrap">
                      {isAr ? 'التخصص الفرعي' : 'Sub-Specialty'}
                    </th>
                    <th className="py-3 px-5 text-start font-semibold">
                      {t.ie.softwareColLabel}
                    </th>
                    <th className="py-3 px-5 text-start font-semibold">
                      {t.ie.excelColLabel}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {axesToDisplay.flatMap((axis) =>
                    axis.subFields.map((sf) => (
                      <tr
                        key={`matrix-${sf.code}`}
                        className="hover:bg-[#FAF9F6] transition-colors"
                      >
                        <td className="py-3 px-5 align-top font-semibold text-[#122D4A] min-w-[210px]">
                          <span className="font-mono-num text-xs text-[#9E7823] me-2">
                            {sf.code}
                          </span>
                          <span>{isAr ? sf.titleAr : sf.titleEn}</span>
                        </td>
                        <td className="py-3 px-5 align-top text-xs text-[#3B4E62] leading-relaxed">
                          {(isAr ? sf.softwareAr : sf.softwareEn).join(' · ')}
                        </td>
                        <td className="py-3 px-5 align-top text-xs text-[#122D4A] leading-relaxed">
                          {(isAr ? sf.excelModelsAr : sf.excelModelsEn).join(
                            ' · '
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Clickable Quick Summary Table: Primary Software per Axis */}
          <div className="bg-white border border-[#E3E0D8] overflow-hidden">
            <div className="p-7 border-b border-[#E3E0D8] flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xl font-bold text-[#122D4A]">
                {t.ie.summaryTableTitle}
              </h3>
              <span className="text-xs text-[#5A6B7C]">
                {isAr
                  ? 'انقر على أي محور لعرض تخصصاته وكورساته'
                  : 'Click any axis row to filter its sub-fields & courses'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                    <th className="py-3.5 px-6 text-start font-semibold w-1/3">
                      {t.ie.summaryColAxis}
                    </th>
                    <th className="py-3.5 px-6 text-start font-semibold">
                      {t.ie.summaryColSoftware}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {IE_SUMMARY_TABLE.map((row, index) => {
                    const targetAxis = IE_AXES[index];
                    return (
                      <tr
                        key={row.axisEn}
                        onClick={() => {
                          if (targetAxis) {
                            handleSelectAxis(targetAxis.id);
                            onSwitchToToolsOrAxes?.();
                          }
                        }}
                        className="hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-6 font-medium text-[#122D4A]">
                          <span className="font-mono-num text-xs text-[#9E7823] me-2">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          {isAr ? row.axisAr : row.axisEn}
                        </td>
                        <td className="py-3.5 px-6 text-[#415569]">
                          {isAr ? row.softwareAr : row.softwareEn}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default IndustrialEngineeringKnowledge;

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  FileCheck2,
  FileSpreadsheet,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_AXES } from '../data/industrialEngineering';
import { IE_EXCEL_TEMPLATES, type IEExcelTemplateSpec } from '../data/ieExtras';
import {
  GLOBAL_VV_STATEMENT_AR,
  GLOBAL_VV_STATEMENT_EN,
} from '../data/methodologySpecs';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';

interface IEDownloadsHubProps {
  standalone?: boolean;
  initialAxisId?: string;
}

export const IEDownloadsHub: React.FC<IEDownloadsHubProps> = ({
  standalone = false,
  initialAxisId = 'all',
}) => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [axisFilter, setAxisFilter] = useState<string>(initialAxisId);
  const [subFilter, setSubFilter] = useState<string>('all');

  useEffect(() => {
    setAxisFilter(initialAxisId);
    setSubFilter('all');
  }, [initialAxisId]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<Record<string, boolean>>({});

  const availableSubFields = useMemo(() => {
    const axes =
      axisFilter === 'all' ? IE_AXES : IE_AXES.filter((a) => a.id === axisFilter);
    return axes.flatMap((a) =>
      a.subFields.map((sf) => ({
        code: sf.code,
        label: isAr ? `${sf.code} ${sf.titleAr}` : `${sf.code} ${sf.titleEn}`,
      }))
    );
  }, [axisFilter, isAr]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return IE_EXCEL_TEMPLATES.filter((tpl) => {
      if (axisFilter !== 'all' && tpl.axisId !== axisFilter) return false;
      if (subFilter !== 'all' && tpl.subFieldCode !== subFilter) return false;
      if (!q) return true;
      return [
        tpl.subFieldCode,
        tpl.fileName,
        tpl.titleAr,
        tpl.titleEn,
        tpl.descriptionAr,
        tpl.descriptionEn,
        tpl.formulasSummary,
      ].some((s) => s.toLowerCase().includes(q));
    });
  }, [axisFilter, subFilter, searchQuery]);

  const handleDownload = async (tpl: IEExcelTemplateSpec) => {
    try {
      setDownloadingId(tpl.id);
      await downloadIETemplateXlsx(tpl, lang);
      setDownloadedIds((prev) => ({ ...prev, [tpl.id]: true }));
    } finally {
      setDownloadingId(null);
    }
  };

  const axisNameMap = useMemo(() => {
    const map = new Map<string, string>();
    IE_AXES.forEach((ax) => {
      map.set(
        ax.id,
        isAr
          ? `${ax.number}. ${ax.titleAr.replace(/^المحور [^:]+:\s*/, '')}`
          : `${ax.number}. ${ax.titleEn.replace(/^Axis \d+:\s*/, '')}`
      );
    });
    return map;
  }, [isAr]);

  const content = (
    <section
      id="ie-downloads-hub"
      className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="font-mono-num">/downloads · .xlsx</span>
            <span aria-hidden="true" className="text-[#5A6B7C]">·</span>
            <span className="text-[#137333]">
              {isAr ? 'تنزيل مجاني تماماً 100%' : '100% Free Download'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#122D4A]">
            {isAr
              ? 'مركز تحميل نماذج Excel لجميع التخصصات الـ 19 (/downloads)'
              : 'Downloadable Excel Templates Center (/downloads)'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5A6B7C] mt-1">
            {isAr
              ? 'ملفات .xlsx مجانية تماماً وجاهزة للاستخدام ومزودة بأوراق (ابدأ هنا، المدخلات، النموذج، الفحص) ومعادلات ديناميكية مرتبطة بكل اختصاص فرعي.'
              : '100% free, ready-to-use .xlsx workbooks with Start_Here, Inputs, dynamic formula Model, and Audit Checks sheets mapped to all 19 sub-specialties.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!standalone && (
            <Link
              to={localizedPath('/downloads')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isAr ? 'فتح صفحة /downloads المستقلة' : 'Open /downloads Page'}</span>
              <ForwardArrow className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Digital V&V Benchmark Audit Certificate Banner */}
      <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-[#0F5223]">
          <FileCheck2 className="w-4 h-4 text-[#137333] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-bold">
              {isAr
                ? 'شهادة التحقق والتدقيق الرقمي للنماذج (Verification & Validation — V&V)'
                : 'Digital Model Verification & Validation (V&V) Certificate'}
            </div>
            <p className="text-[11.5px] font-medium">
              {isAr ? GLOBAL_VV_STATEMENT_AR : GLOBAL_VV_STATEMENT_EN}
            </p>
          </div>
        </div>
        <span className="font-mono-num text-[11px] font-bold text-[#137333] bg-white px-2.5 py-1 border border-[#B7DFC3] whitespace-nowrap">
          CHK-VV · 100% Benchmark Parity
        </span>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'تصفية حسب المحور:' : 'Filter by Axis:'}
          </label>
          <select
            value={axisFilter}
            onChange={(e) => {
              setAxisFilter(e.target.value);
              setSubFilter('all');
            }}
            className="w-full bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2 text-xs font-medium text-[#122D4A] focus:outline-none focus:border-[#122D4A]"
          >
            <option value="all">
              {isAr ? 'جميع المحاور السبعة (01 – 07)' : 'All Seven Axes (01 – 07)'}
            </option>
            {IE_AXES.map((ax) => (
              <option key={ax.id} value={ax.id}>
                {isAr ? ax.titleAr : ax.titleEn}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-[#5A6B7C] mb-1">
            {isAr ? 'التخصص الفرعي:' : 'Sub-Specialty:'}
          </label>
          <select
            value={subFilter}
            onChange={(e) => setSubFilter(e.target.value)}
            className="w-full bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2 text-xs font-medium text-[#122D4A] focus:outline-none focus:border-[#122D4A]"
          >
            <option value="all">
              {isAr ? 'كل التخصصات الفرعية' : 'All Sub-Specialties'}
            </option>
            {availableSubFields.map((sf) => (
              <option key={sf.code} value={sf.code}>
                {sf.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 relative">
          <Search className="w-3.5 h-3.5 text-[#5A6B7C] absolute bottom-2.5 start-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAr ? 'ابحث باسم النموذج أو المعادلة...' : 'Search template or formula...'
            }
            className="w-full bg-white border border-[#E3E0D8] ps-9 pe-8 py-2 text-xs text-[#122D4A] focus:outline-none focus:border-[#122D4A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={isAr ? 'مسح' : 'Clear'}
              className="absolute bottom-2 end-2 text-[#5A6B7C] hover:text-[#122D4A]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B7C]">
        <span className="font-mono-num font-semibold text-[#122D4A]">
          {isAr
            ? `القوالب المتاحة للتحميل: ${filteredTemplates.length} قالب .xlsx`
            : `Available Workbooks: ${filteredTemplates.length} .xlsx templates`}
        </span>
        <span>
          {isAr
            ? 'الخلايا الزرقاء للمدخلات · المعادلات مقفلة ومزودة بأوراق الفحص الذاتي'
            : 'Blue editable inputs · Formula-driven models with automated Audit Checks'}
        </span>
      </div>

      {/* Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="p-8 text-center bg-[#FAF9F6] border border-[#E3E0D8]">
          <p className="text-sm text-[#4A5E73] mb-3">
            {isAr ? 'لا توجد قوالب مطابقة للتصفية الحالية.' : 'No templates match your current filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setAxisFilter('all');
              setSubFilter('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#122D4A] text-white"
          >
            {isAr ? 'إعادة ضبط الفلتر' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTemplates.map((tpl) => {
            const isBusy = downloadingId === tpl.id;
            const isDone = Boolean(downloadedIds[tpl.id]);
            return (
              <article
                key={tpl.id}
                className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-num font-bold text-[#9E7823]">
                      {tpl.subFieldCode} · {axisNameMap.get(tpl.axisId) ?? tpl.axisId}
                    </span>
                    <span className="font-mono-num text-[#137333] font-semibold">.XLSX</span>
                  </div>

                  <h3 className="text-sm font-bold text-[#122D4A] leading-snug">
                    {isAr ? tpl.titleAr : tpl.titleEn}
                  </h3>

                  <p className="text-xs text-[#4A5E73] leading-relaxed">
                    {isAr ? tpl.descriptionAr : tpl.descriptionEn}
                  </p>

                  <div className="bg-white border border-[#E3E0D8] p-2.5 text-[11px] space-y-1">
                    <div className="text-[#5A6B7C]">
                      <span className="font-semibold text-[#122D4A]">
                        {isAr ? 'الأوراق:' : 'Sheets:'}{' '}
                      </span>
                      {(isAr ? tpl.sheetsAr : tpl.sheetsEn).join(' · ')}
                    </div>
                    <code
                      dir="ltr"
                      className="block font-mono-num text-[10.5px] text-[#0B5394] break-all"
                    >
                      {tpl.formulasSummary}
                    </code>
                  </div>
                </div>

                  <div className="pt-3 border-t border-[#E3E0D8] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-mono-num text-[#5A6B7C] truncate" dir="ltr">
                      /downloads/{tpl.fileName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#137333] font-semibold whitespace-nowrap shrink-0">
                      <FileCheck2 className="w-3 h-3" />
                      <span>{isAr ? 'مدقق 100%' : 'V&V 100%'}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDownload(tpl)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isDone
                          ? 'bg-[#E6F4EA] text-[#137333] border border-[#B7DFC3]'
                          : 'bg-[#122D4A] text-white hover:bg-[#0D2136]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isBusy
                          ? isAr
                            ? 'جارٍ التوليد...'
                            : 'Generating...'
                          : isDone
                          ? isAr
                            ? 'تم التحميل (.xlsx)'
                            : 'Downloaded (.xlsx)'
                          : isAr
                          ? 'تحميل ملف Excel'
                          : 'Download .xlsx'}
                      </span>
                    </button>

                    {tpl.interactivePath && (
                      <Link
                        to={localizedPath(tpl.interactivePath)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] whitespace-nowrap"
                        title={isAr ? 'فتح الأداة التفاعلية' : 'Open Interactive Tool'}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#9E7823]" />
                        <span>{isAr ? 'تفاعلي' : 'Live'}</span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  if (!standalone) return content;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-mono-num font-semibold text-[#122D4A]">/downloads</span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى الهندسة الصناعية' : 'Back to Industrial Engineering'}</span>
        </Link>
      </div>

      {content}
    </div>
  );
};

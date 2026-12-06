import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, PlayCircle, Video, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_AXES } from '../data/industrialEngineering';
import { IE_VIDEOS, type IEVideoLesson } from '../data/ieExtras';

export const IEVideoLibrary: React.FC<{ initialAxisId?: string }> = ({
  initialAxisId = 'all',
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [selectedAxis, setSelectedAxis] = useState<string>(initialAxisId);
  const [activeVideo, setActiveVideo] = useState<IEVideoLesson | null>(null);

  useEffect(() => {
    setSelectedAxis(initialAxisId);
  }, [initialAxisId]);

  const filteredVideos = useMemo(() => {
    if (selectedAxis === 'all') return IE_VIDEOS;
    return IE_VIDEOS.filter((v) => v.axisId === selectedAxis);
  }, [selectedAxis]);

  const axisTitleMap = useMemo(() => {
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

  return (
    <section
      id="ie-videos"
      className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <Video className="w-3.5 h-3.5" />
            <span>{isAr ? 'مكتبة الشروحات المرئية' : 'Video Lecture Library'}</span>
          </div>
          <h2 className="text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'فيديوهات تعليمية متخصصة لكل محور من المحاور السبعة'
              : 'Educational Videos & Lectures for All 7 Core Axes'}
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'محاضرات عملية ونظرية مرتبطة مباشرة بالمحاور السبعة والتخصصات الفرعية الـ 19.'
              : 'Curated theoretical and applied lectures mapped directly to all 7 axes and 19 sub-specialties.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedAxis('all')}
            className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap ${
              selectedAxis === 'all'
                ? 'bg-[#122D4A] text-white border-[#122D4A]'
                : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
            }`}
          >
            {isAr ? 'كل المحاور (7)' : 'All Axes (7)'}
          </button>
          {IE_AXES.map((ax) => (
            <button
              key={ax.id}
              type="button"
              onClick={() => setSelectedAxis(ax.id)}
              className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap font-mono-num ${
                selectedAxis === ax.id
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              {ax.number}
            </button>
          ))}
        </div>
      </div>

      {/* Expanded Inline Lecture Preview Panel */}
      {activeVideo && (
        <div className="bg-[#FAF9F6] border border-[#122D4A] p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#E3E0D8]">
            <div>
              <span className="font-mono-num text-xs font-semibold text-[#9E7823]">
                {axisTitleMap.get(activeVideo.axisId)} · {activeVideo.provider} · {activeVideo.duration}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#122D4A] mt-0.5">
                {isAr ? activeVideo.titleAr : activeVideo.titleEn}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label={isAr ? 'إغلاق المشغل' : 'Close Player'}
              className="p-1.5 bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              {activeVideo.youtubeId ? (
                <div className="aspect-video bg-[#122D4A] border border-[#E3E0D8]">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}`}
                    title={isAr ? activeVideo.titleAr : activeVideo.titleEn}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video bg-[#122D4A] text-white p-6 flex flex-col justify-between border border-[#E3E0D8]">
                  <div className="space-y-2">
                    <span className="font-mono-num text-xs text-[#E6C770]">
                      {activeVideo.provider} · {activeVideo.duration}
                    </span>
                    <h4 className="text-lg font-bold leading-snug">
                      {isAr ? activeVideo.titleAr : activeVideo.titleEn}
                    </h4>
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      {isAr ? activeVideo.summaryAr : activeVideo.summaryEn}
                    </p>
                  </div>
                  <a
                    href={activeVideo.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 self-start px-4 py-2 text-xs font-semibold bg-[#C89B3C] text-[#122D4A] hover:bg-[#E6C770] transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>
                      {isAr
                        ? 'مشاهدة المحاضرة الكاملة على المنصة الرسمية'
                        : 'Watch Full Lecture on Official Platform'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E3E0D8] p-5 space-y-4">
              <h4 className="text-xs font-bold text-[#9E7823]">
                {isAr ? 'أبرز المحاور والنقاط التطبيقية في الفيديو:' : 'Key Engineering Takeaways:'}
              </h4>
              <ul className="space-y-2 text-xs text-[#3B4E62] leading-relaxed">
                {(isAr ? activeVideo.keyTakeawaysAr : activeVideo.keyTakeawaysEn).map(
                  (pt, idx) => (
                    <li key={pt} className="flex items-baseline gap-2">
                      <span className="font-mono-num font-bold text-[#9E7823] shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{pt}</span>
                    </li>
                  )
                )}
              </ul>
              <div className="pt-3 border-t border-[#EFECE4] flex items-center justify-between text-xs">
                <span className="font-mono-num text-[#5A6B7C]">
                  {isAr ? 'التخصصات:' : 'Sub-fields:'} {activeVideo.subFieldCodes.join(' · ')}
                </span>
                <a
                  href={activeVideo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0B5394] hover:underline"
                >
                  <span>{isAr ? 'المصدر الرسمي' : 'Source Link'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredVideos.map((vid) => (
          <article
            key={vid.id}
            className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A6B7C]">
                <span className="font-bold text-[#9E7823] font-latin">{vid.provider}</span>
                <span className="font-mono-num">{vid.duration}</span>
              </div>

              <h3 className="text-sm font-bold text-[#122D4A] leading-snug">
                {isAr ? vid.titleAr : vid.titleEn}
              </h3>

              <p className="text-xs text-[#4A5E73] leading-relaxed">
                {isAr ? vid.summaryAr : vid.summaryEn}
              </p>

              <div className="text-[11px] font-mono-num text-[#5A6B7C]">
                {axisTitleMap.get(vid.axisId)} · {vid.subFieldCodes.join(' · ')}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E3E0D8] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveVideo(vid)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>{isAr ? 'عرض الدرس والنقاط' : 'Watch & Notes'}</span>
              </button>

              <a
                href={vid.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5394] hover:underline"
              >
                <span>{isAr ? 'فتح المصدر' : 'Open'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

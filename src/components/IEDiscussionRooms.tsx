import React, { useEffect, useMemo, useState } from 'react';
import { GraduationCap, HardHat, MessageSquare, Send, ThumbsUp } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_AXES } from '../data/industrialEngineering';
import {
  IE_STARTER_DISCUSSIONS,
  type DiscussionRole,
  type IEDiscussionMessage,
} from '../data/ieExtras';

const STORAGE_KEY = 'muhkamware_ie_discussion_rooms_v1';

interface RoomOption {
  id: string;
  axisId: string;
  labelAr: string;
  labelEn: string;
  isSubField: boolean;
}

export const IEDiscussionRooms: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const rooms = useMemo<RoomOption[]>(() => {
    const list: RoomOption[] = [];
    IE_AXES.forEach((ax) => {
      const shortAr = ax.titleAr.replace(/^المحور [^:]+:\s*/, '');
      const shortEn = ax.titleEn.replace(/^Axis \d+:\s*/, '');
      list.push({
        id: `axis:${ax.id}`,
        axisId: ax.id,
        labelAr: `${ax.number}. غرفة المحور العام — ${shortAr}`,
        labelEn: `${ax.number}. General Axis Room — ${shortEn}`,
        isSubField: false,
      });
      ax.subFields.forEach((sf) => {
        list.push({
          id: sf.code,
          axisId: ax.id,
          labelAr: `   ${sf.code} — ${sf.titleAr}`,
          labelEn: `   ${sf.code} — ${sf.titleEn}`,
          isSubField: true,
        });
      });
    });
    return list;
  }, []);

  const [selectedRoomId, setSelectedRoomId] = useState<string>('axis:operations-research');
  const [roleFilter, setRoleFilter] = useState<'all' | DiscussionRole>('all');
  const [messages, setMessages] = useState<IEDiscussionMessage[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as IEDiscussionMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return IE_STARTER_DISCUSSIONS;
  });

  const [authorName, setAuthorName] = useState<string>('');
  const [authorRole, setAuthorRole] = useState<DiscussionRole>('student');
  const [draftText, setDraftText] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];

  const roomMessages = useMemo(() => {
    return messages.filter((m) => {
      if (m.roomId !== selectedRoomId) return false;
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      return true;
    });
  }, [messages, selectedRoomId, roleFilter]);

  const roomCountMap = useMemo(() => {
    const map = new Map<string, number>();
    messages.forEach((m) => {
      map.set(m.roomId, (map.get(m.roomId) ?? 0) + 1);
    });
    return map;
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) return;

    const cleanAuthor =
      authorName.trim() ||
      (authorRole === 'student'
        ? isAr
          ? 'طالب هندسة صناعية'
          : 'IE Student'
        : isAr
        ? 'مهندس صناعي'
        : 'Industrial Engineer');

    const newMsg: IEDiscussionMessage = {
      id: `msg-${Date.now()}`,
      roomId: selectedRoomId,
      authorName: cleanAuthor,
      role: authorRole,
      createdAt: new Date().toISOString().slice(0, 10),
      bodyAr: trimmed,
      bodyEn: trimmed,
      helpfulCount: 0,
    };

    setMessages((prev) => [...prev, newMsg]);
    setDraftText('');
  };

  const incrementHelpful = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, helpfulCount: m.helpfulCount + 1 } : m))
    );
  };

  return (
    <section
      id="ie-discussions"
      className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'غرف نقاش منفصلة لكل محور واختصاص (26 قناة)'
                : 'Dedicated Discussion Rooms per Axis & Sub-Specialty (26 Channels)'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'غرف النقاش الهندسية (للطلاب والمهندسين)'
              : 'Engineering Discussion Rooms (Students & Practitioners)'}
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'اختر غرفة أي محور أو تخصص فرعي مستقل لطرح الأسئلة وتبادل الخبرات الميدانية مع حفظ المشاركات محلياً.'
              : 'Select any axis or sub-specialty room to post questions, compare field solutions, and filter student vs. engineer insights.'}
          </p>
        </div>

        {/* Role filter */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: isAr ? 'الجميع' : 'All Roles' },
              { id: 'student', label: isAr ? 'الطلاب' : 'Students' },
              { id: 'engineer', label: isAr ? 'المهندسون' : 'Engineers' },
            ] as const
          ).map((rf) => (
            <button
              key={rf.id}
              type="button"
              onClick={() => setRoleFilter(rf.id)}
              className={`px-3 py-1.5 text-xs font-semibold border whitespace-nowrap ${
                roleFilter === rf.id
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              {rf.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Channel Sidebar (7 Axes + 19 Sub-Specialties) */}
        <aside className="lg:col-span-4 bg-[#FAF9F6] border border-[#E3E0D8] p-3 max-h-[540px] overflow-y-auto space-y-1">
          <p className="px-2 py-1 text-[11px] font-bold text-[#9E7823]">
            {isAr ? 'اختر غرفة المحور أو التخصص:' : 'Select Axis or Sub-Specialty Room:'}
          </p>
          {rooms.map((room) => {
            const active = room.id === selectedRoomId;
            const count = roomCountMap.get(room.id) ?? 0;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelectedRoomId(room.id)}
                className={`w-full text-start px-3 py-2 text-xs border transition-colors flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#122D4A] text-white border-[#122D4A] font-semibold'
                    : room.isSubField
                    ? 'bg-white text-[#4A5E73] border-[#EFECE4] hover:border-[#122D4A]'
                    : 'bg-[#F4F2EC] text-[#122D4A] border-[#E3E0D8] font-bold hover:border-[#122D4A]'
                }`}
              >
                <span className="truncate">{isAr ? room.labelAr : room.labelEn}</span>
                {count > 0 && (
                  <span
                    className={`font-mono-num text-[10px] shrink-0 px-1.5 py-0.5 border ${
                      active
                        ? 'border-[#C89B3C] text-[#E6C770]'
                        : 'border-[#D5D0C5] text-[#5A6B7C]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Active Room Messages + Composer */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold text-[#9E7823] block">
                {isAr ? 'الغرفة النشطة' : 'Active Discussion Room'}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-[#122D4A]">
                {isAr ? activeRoom.labelAr.trim() : activeRoom.labelEn.trim()}
              </h3>
            </div>
            <span className="font-mono-num text-xs text-[#5A6B7C]">
              {roomMessages.length} {isAr ? 'مشاركة' : 'messages'}
            </span>
          </div>

          <div className="space-y-3 min-h-[200px]">
            {roomMessages.length === 0 ? (
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-8 text-center text-xs text-[#5A6B7C]">
                {isAr
                  ? 'لا توجد مشاركات بعد في هذه الغرفة. كن أول طالب أو مهندس يبدأ النقاش أدناه!'
                  : 'No messages in this room yet. Start the discussion as a student or engineer below!'}
              </div>
            ) : (
              roomMessages.map((msg) => {
                const isStudent = msg.role === 'student';
                return (
                  <article
                    key={msg.id}
                    className="bg-white border border-[#E3E0D8] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold border ${
                            isStudent
                              ? 'bg-[#EEF4FB] text-[#0B5394] border-[#C7DCF0]'
                              : 'bg-[#FFF8E1] text-[#7A5B11] border-[#E6C770]'
                          }`}
                        >
                          {isStudent ? (
                            <GraduationCap className="w-3 h-3" />
                          ) : (
                            <HardHat className="w-3 h-3" />
                          )}
                          <span>
                            {isStudent
                              ? isAr
                                ? 'طالب'
                                : 'Student'
                              : isAr
                              ? 'مهندس'
                              : 'Engineer'}
                          </span>
                        </span>
                        <span className="font-bold text-[#122D4A]">{msg.authorName}</span>
                      </div>

                      <span className="font-mono-num text-[11px] text-[#5A6B7C]">
                        {msg.createdAt}
                      </span>
                    </div>

                    <p className="text-sm text-[#3B4E62] leading-relaxed">
                      {isAr ? msg.bodyAr : msg.bodyEn}
                    </p>

                    <div className="pt-2 border-t border-[#EFECE4] flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => incrementHelpful(msg.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] border border-[#E3E0D8] text-[#4A5E73] hover:border-[#122D4A] hover:text-[#122D4A]"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>{isAr ? 'مفيد' : 'Helpful'}</span>
                        <span className="font-mono-num font-bold">{msg.helpfulCount}</span>
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-3"
          >
            <h4 className="text-xs font-bold text-[#122D4A]">
              {isAr ? 'أضف مشاركة أو سؤالاً في هذه الغرفة:' : 'Post a Question or Engineering Insight:'}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={
                  isAr ? 'الاسم (اختياري، مثلاً: م. أحمد / سارة)' : 'Name (optional, e.g., Eng. Omar / Sara)'
                }
                className="bg-white border border-[#E3E0D8] px-3 py-2 text-xs text-[#122D4A] focus:outline-none focus:border-[#122D4A]"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAuthorRole('student')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold border ${
                    authorRole === 'student'
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-white text-[#4A5E73] border-[#E3E0D8]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{isAr ? 'طالب' : 'Student'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthorRole('engineer')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold border ${
                    authorRole === 'engineer'
                      ? 'bg-[#122D4A] text-white border-[#122D4A]'
                      : 'bg-white text-[#4A5E73] border-[#E3E0D8]'
                  }`}
                >
                  <HardHat className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مهندس' : 'Engineer'}</span>
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={
                isAr
                  ? 'اكتب سؤالك الأكاديمي أو تجربتك العملية في هذا التخصص...'
                  : 'Write your engineering question or field practice tip for this room...'
              }
              className="w-full bg-white border border-[#E3E0D8] p-3 text-sm text-[#122D4A] focus:outline-none focus:border-[#122D4A]"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!draftText.trim()}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-50 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isAr ? 'نشر في الغرفة' : 'Post to Room'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

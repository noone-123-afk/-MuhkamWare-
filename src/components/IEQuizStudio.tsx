import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, RotateCcw, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_AXES } from '../data/industrialEngineering';
import { IE_QUIZ_QUESTIONS } from '../data/ieExtras';

const QUIZ_STORAGE_KEY = 'muhkamware_ie_quiz_answers_v1';

export const IEQuizStudio: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [selectedAxisId, setSelectedAxisId] = useState<string>('all');
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // ignore
    }
  }, [answers]);

  const filteredQuestions = useMemo(() => {
    if (selectedAxisId === 'all') return IE_QUIZ_QUESTIONS;
    return IE_QUIZ_QUESTIONS.filter((q) => q.axisId === selectedAxisId);
  }, [selectedAxisId]);

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    filteredQuestions.forEach((q) => {
      if (answers[q.id] !== undefined) {
        answered += 1;
        if (answers[q.id] === q.correctIndex) correct += 1;
      }
    });
    const pct =
      filteredQuestions.length > 0
        ? Math.round((correct / filteredQuestions.length) * 100)
        : 0;
    return { total: filteredQuestions.length, answered, correct, pct };
  }, [filteredQuestions, answers]);

  const axisMastery = useMemo(() => {
    return IE_AXES.map((ax) => {
      const qs = IE_QUIZ_QUESTIONS.filter((q) => q.axisId === ax.id);
      const correct = qs.filter((q) => answers[q.id] === q.correctIndex).length;
      const pct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
      return {
        id: ax.id,
        number: ax.number,
        shortTitle: isAr
          ? ax.titleAr.replace(/^المحور [^:]+:\s*/, '')
          : ax.titleEn.replace(/^Axis \d+:\s*/, ''),
        total: qs.length,
        correct,
        pct,
      };
    });
  }, [answers, isAr]);

  const resetCurrentScope = () => {
    setAnswers((prev) => {
      if (selectedAxisId === 'all') return {};
      const next = { ...prev };
      filteredQuestions.forEach((q) => {
        delete next[q.id];
      });
      return next;
    });
  };

  return (
    <section
      id="ie-quizzes"
      className="bg-white border border-[#E3E0D8] p-7 sm:p-9 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'اختبارات قياس الفهم والإتقان (24 سؤالاً تطبيقياً)'
                : 'Self-Assessment Mastery Quizzes (24 Applied Questions)'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'الاختبارات الذاتية لجميع المحاور السبعة'
              : 'Interactive Self-Assessment Quizzes Across All 7 Axes'}
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'اختر الإجابة لظهور التصحيح الفوري والتفسير العلمي والمعادلات الحاكمة مع تتبع نسبة الإتقان.'
              : 'Select an option for instant grading, engineering formula explanations, and per-axis mastery tracking.'}
          </p>
        </div>

        <button
          type="button"
          onClick={resetCurrentScope}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] self-start lg:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isAr ? 'إعادة الاختبار' : 'Reset Quiz'}</span>
        </button>
      </div>

      {/* Axis Mastery Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        <button
          type="button"
          onClick={() => setSelectedAxisId('all')}
          className={`p-3 border text-start transition-colors ${
            selectedAxisId === 'all'
              ? 'bg-[#122D4A] text-white border-[#122D4A]'
              : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
          }`}
        >
          <span className="block text-[10.5px] font-semibold opacity-80">
            {isAr ? 'الاختبار الشامل' : 'Full Exam'}
          </span>
          <span className="font-mono-num text-sm font-bold block mt-0.5">
            {stats.correct}/{stats.total} ({stats.pct}%)
          </span>
        </button>

        {axisMastery.map((am) => {
          const active = selectedAxisId === am.id;
          return (
            <button
              key={am.id}
              type="button"
              onClick={() => setSelectedAxisId(am.id)}
              className={`p-3 border text-start transition-colors ${
                active
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              <span className="block text-[10.5px] font-semibold truncate">
                {am.number}. {am.shortTitle}
              </span>
              <span
                className={`font-mono-num text-xs font-bold block mt-1 ${
                  active
                    ? 'text-[#E6C770]'
                    : am.pct === 100
                    ? 'text-[#137333]'
                    : 'text-[#5A6B7C]'
                }`}
              >
                {am.correct}/{am.total} · {am.pct}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Score Progress Banner */}
      <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs font-semibold text-[#122D4A] font-mono-num">
          {isAr
            ? `الإجابات الصحيحة: ${stats.correct} من ${stats.total} · تم حل ${stats.answered} سؤال`
            : `Score: ${stats.correct} / ${stats.total} correct · ${stats.answered} answered`}
        </div>
        <div className="w-full sm:w-64 h-2.5 bg-[#E3E0D8] overflow-hidden">
          <div
            className="h-full bg-[#137333] transition-all duration-300"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {filteredQuestions.map((q, qIdx) => {
          const picked = answers[q.id];
          const hasPicked = picked !== undefined;
          const isCorrect = hasPicked && picked === q.correctIndex;
          const options = isAr ? q.optionsAr : q.optionsEn;

          return (
            <article
              key={q.id}
              className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono-num font-bold text-[#9E7823]">
                  Q{String(qIdx + 1).padStart(2, '0')} · {isAr ? 'التخصص' : 'Topic'} {q.subFieldCode}
                </span>
                {hasPicked && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-[#137333]' : 'text-[#C5221F]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isCorrect
                        ? isAr
                          ? 'إجابة صحيحة'
                          : 'Correct'
                        : isAr
                        ? 'راجع الشرح العلمي'
                        : 'Review Explanation'}
                    </span>
                  </span>
                )}
              </div>

              <h3 className="text-sm sm:text-base font-bold text-[#122D4A] leading-relaxed">
                {isAr ? q.questionAr : q.questionEn}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options.map((opt, optIdx) => {
                  const chosen = picked === optIdx;
                  const rightOption = optIdx === q.correctIndex;
                  let styleClass =
                    'bg-white border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A]';
                  if (hasPicked) {
                    if (rightOption) {
                      styleClass = 'bg-[#E6F4EA] border-[#137333] text-[#137333] font-semibold';
                    } else if (chosen && !rightOption) {
                      styleClass = 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]';
                    } else {
                      styleClass = 'bg-white border-[#E3E0D8] text-[#5A6B7C] opacity-75';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: optIdx,
                        }))
                      }
                      className={`text-start px-3.5 py-2.5 text-xs sm:text-sm border transition-colors ${styleClass}`}
                    >
                      <span className="font-mono-num font-bold me-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {hasPicked && (
                <div className="bg-white border border-[#E3E0D8] p-3.5 text-xs text-[#3B4E62] leading-relaxed">
                  <span className="font-bold text-[#122D4A]">
                    {isAr ? 'التفسير الهندسي: ' : 'Engineering Explanation: '}
                  </span>
                  {isAr ? q.explanationAr : q.explanationEn}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

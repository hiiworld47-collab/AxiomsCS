import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Shuffle, Star } from 'lucide-react';
import { getChapterQuiz } from '../data/chapterQuizzes';
import { SUBJECTS, getAllFlashcards } from '../data/curriculum';
import type { UiStrings } from '../data/i18n';
import type { Subject } from '../types/curriculum';
import { ChapterQuiz } from './ChapterQuiz';

type PracticeTab = 'quizzes' | 'flashcards' | 'interview';

export function PracticeView({
  starredQuestions,
  onToggleStarQuestion,
  onQuizComplete,
  ui,
}: {
  starredQuestions: Set<string>;
  onToggleStarQuestion: (id: string) => void;
  onQuizComplete: (subject: Subject, topicId: string, topicTitle: string, score: number, total: number) => void;
  ui: UiStrings;
}) {
  const [tab, setTab] = useState<PracticeTab>('quizzes');
  const [subjectId, setSubjectId] = useState(SUBJECTS[0].id);
  const [topicId, setTopicId] = useState(SUBJECTS[0].topics[0].id);

  // Flashcards state
  const allCards = useMemo(() => getAllFlashcards(), []);
  const [cardOrder, setCardOrder] = useState(() => allCards.map((_, i) => i));
  const [cardPos, setCardPos] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Interview mode state
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const activeSubject = SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];
  const activeTopic = activeSubject.topics.find((t) => t.id === topicId) ?? activeSubject.topics[0];
  const chapterQuestions = useMemo(
    () => getChapterQuiz(activeSubject, activeTopic),
    [activeSubject, activeTopic]
  );

  const interviewBank = useMemo(() => {
    const rows = SUBJECTS.flatMap((s) =>
      s.topics.flatMap((t) =>
        getChapterQuiz(s, t).slice(0, 2).map((q) => ({
          ...q,
          subjectTitle: s.shortTitle,
          topicTitle: t.title,
        }))
      )
    );
    return onlyStarred ? rows.filter((r) => starredQuestions.has(r.id)) : rows;
  }, [onlyStarred, starredQuestions]);

  const currentCard = allCards[cardOrder[cardPos] ?? 0] ?? allCards[0];

  const handleSubjectChange = (nextSubId: string) => {
    const sub = SUBJECTS.find((s) => s.id === nextSubId) ?? SUBJECTS[0];
    setSubjectId(sub.id);
    setTopicId(sub.topics[0].id);
  };

  const handleShuffle = () => {
    const next = [...cardOrder];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setCardOrder(next);
    setCardPos(0);
    setFlipped(false);
  };

  return (
    <div className="animate-page-enter mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            {ui.practiceTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {ui.practiceSubtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-2xl bg-slate-200/60 p-1 dark:bg-slate-900/80" role="tablist">
          {([
            { id: 'quizzes', label: '10Q Chapter Tests' },
            { id: 'flashcards', label: '3D Flashcards' },
            { id: 'interview', label: 'Interview Prep' },
          ] as Array<{ id: PracticeTab; label: string }>).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                tab === t.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-sky-500/25 dark:text-sky-200'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode 1: 10-Question Practice Test Selector */}
      {tab === 'quizzes' && (
        <div className="mt-8 space-y-6">
          <div className="glass-surface flex flex-wrap gap-3 rounded-2xl p-4">
            <select
              value={activeSubject.id}
              onChange={(e) => handleSubjectChange(e.target.value)}
              aria-label="Choose subject"
              className="rounded-xl bg-slate-100/90 px-4 py-2 text-sm text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-white"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                  {s.order}. {s.title}
                </option>
              ))}
            </select>

            <select
              value={activeTopic.id}
              onChange={(e) => setTopicId(e.target.value)}
              aria-label="Choose chapter"
              className="min-w-[240px] flex-1 rounded-xl bg-slate-100/90 px-4 py-2 text-sm text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-white"
            >
              {activeSubject.topics.map((t, i) => (
                <option key={t.id} value={t.id} className="bg-slate-900 text-white">
                  Chapter {i + 1}: {t.title} ({t.level})
                </option>
              ))}
            </select>
          </div>

          <ChapterQuiz
            title={`${activeSubject.shortTitle} · ${activeTopic.title}`}
            questions={chapterQuestions}
            starredQuestions={starredQuestions}
            onToggleStar={onToggleStarQuestion}
            onComplete={(score, total) =>
              onQuizComplete(activeSubject, activeTopic.id, activeTopic.title, score, total)
            }
          />
        </div>
      )}

      {/* Mode 2: 3D Flip Flashcards */}
      {tab === 'flashcards' && currentCard && (
        <div className="mt-10 flex flex-col items-center">
          <div className="mb-4 flex w-full max-w-xl items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Card {cardPos + 1} / {allCards.length}
            </span>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1200 w-full max-w-xl cursor-pointer"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            aria-label="Flip flashcard"
          >
            <div
              className={`preserve-3d relative min-h-[290px] w-full transition-transform duration-500 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="glass-surface backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-8 text-center">
                <span className="text-xs text-sky-600 dark:text-cyan-400">
                  {currentCard.subjectTitle} · {currentCard.level}
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {currentCard.front}
                </h2>
                <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
                  Click card to reveal explanation and analogy
                </p>
              </div>

              {/* Back */}
              <div className="glass-surface backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-center rounded-3xl p-8 ring-1 ring-cyan-400/30">
                <span className="text-xs font-medium text-teal-600 dark:text-teal-300">
                  Core Revision Summary
                </span>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {currentCard.back}
                </p>
                <p className="mt-4 text-xs text-sky-600 dark:text-cyan-400">
                  Tip: {currentCard.hint}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardPos((p) => (p - 1 + allCards.length) % allCards.length);
              }}
              className="glass-surface inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Flip Card</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardPos((p) => (p + 1) % allCards.length);
              }}
              className="glass-surface inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mode 3: Rapid-Fire Interview Prep */}
      {tab === 'interview' && (
        <div className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Practice aloud before revealing each explanation. Star high-priority questions to drill later.
            </p>
            <button
              type="button"
              onClick={() => setOnlyStarred((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium ${
                onlyStarred
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                  : 'glass-surface text-slate-700 dark:text-slate-200'
              }`}
            >
              <Star className="h-3.5 w-3.5" fill={onlyStarred ? 'currentColor' : 'none'} />
              <span>{onlyStarred ? 'Showing Starred Only' : 'Filter Starred'}</span>
            </button>
          </div>

          {interviewBank.length === 0 ? (
            <div className="glass-surface rounded-3xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No starred questions yet. Tap the star icon next to any quiz or interview question to save it here.
            </div>
          ) : (
            interviewBank.map((item) => {
              const revealed = revealedIds.has(item.id);
              const starred = starredQuestions.has(item.id);
              return (
                <div key={item.id} className="glass-surface rounded-3xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.subjectTitle} · {item.topicTitle}
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                        {item.question}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleStarQuestion(item.id)}
                      className={`shrink-0 rounded-lg p-1.5 ${starred ? 'text-amber-400' : 'text-slate-400 hover:text-amber-400'}`}
                      aria-label="Star interview question"
                    >
                      <Star className="h-4 w-4" fill={starred ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {revealed ? (
                    <div className="mt-4 rounded-2xl bg-teal-500/10 px-4 py-3 text-xs leading-relaxed text-teal-900 dark:text-teal-200">
                      <span className="font-semibold">Answer: {item.options[item.correctIndex]}. </span>
                      {item.explanation}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => new Set(prev).add(item.id))
                      }
                      className="mt-4 rounded-xl bg-sky-500/15 px-4 py-2 text-xs font-medium text-blue-700 hover:bg-sky-500/25 dark:text-sky-300"
                    >
                      Reveal Answer & Explanation
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

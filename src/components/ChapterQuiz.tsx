import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/curriculum';
import { ProgressRing } from './ProgressRing';

export function ChapterQuiz({
  title,
  questions,
  starredQuestions,
  onToggleStar,
  onComplete,
}: {
  title: string;
  questions: QuizQuestion[];
  starredQuestions: Set<string>;
  onToggleStar: (questionId: string) => void;
  onComplete: (score: number, total: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [title]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePercent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (answers[qIdx] !== undefined) return; // Instant feedback lock per question
    const next = { ...answers, [qIdx]: optIdx };
    setAnswers(next);
    if (Object.keys(next).length === questions.length && !submitted) {
      const totalRight = questions.reduce(
        (acc, q, i) => acc + (next[i] === q.correctIndex ? 1 : 0),
        0
      );
      setSubmitted(true);
      onComplete(totalRight, questions.length);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="glass-surface rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/50 pb-5 dark:border-sky-400/15">
        <div>
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            10-Question Practice Test
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {title} · {answeredCount}/{questions.length} answered
            {answeredCount > 0 ? ` · ${correctCount} correct` : ''}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <ProgressRing
            percent={questions.length > 0 ? (answeredCount / questions.length) * 100 : 0}
            size={48}
            stroke={4}
            label={`${correctCount}/${questions.length}`}
          />
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-200/70 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-300/70 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Progress Bar */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
          style={{ width: `${questions.length > 0 ? (answeredCount / questions.length) * 100 : 0}%` }}
        />
      </div>

      {submitted && (
        <div className="mt-6 rounded-2xl bg-gradient-to-r from-blue-600/15 via-cyan-500/10 to-teal-500/15 p-5 ring-1 ring-sky-400/25">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Test Complete: {correctCount} / {questions.length} ({scorePercent}%)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {scorePercent >= 80
                  ? 'Strong mastery! This score has been saved to your Dashboard.'
                  : 'Review the explanations below, star tricky questions, and retry anytime.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="btn-glow rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white"
            >
              Retake Test
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-6">
        {questions.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isAnswered = picked !== undefined;
          const isRight = picked === q.correctIndex;
          const starred = starredQuestions.has(q.id);

          return (
            <div
              key={q.id}
              className="border-b border-slate-200/40 pb-6 last:border-b-0 last:pb-0 dark:border-white/5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                  <span className="mr-2 font-mono text-xs text-sky-600 dark:text-cyan-400">
                    {String(qIdx + 1).padStart(2, '0')}.
                  </span>
                  {q.question}
                </p>
                <button
                  type="button"
                  onClick={() => onToggleStar(q.id)}
                  className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                    starred
                      ? 'text-amber-400'
                      : 'text-slate-400 hover:bg-slate-200/50 hover:text-amber-400 dark:hover:bg-slate-800'
                  }`}
                  aria-label={starred ? 'Unstar important question' : 'Star important question'}
                  title="Mark as important question"
                >
                  <Star className="h-4 w-4" fill={starred ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = picked === optIdx;
                  const correctOpt = optIdx === q.correctIndex;

                  let styleClass =
                    'bg-slate-100/75 text-slate-700 hover:bg-sky-500/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-sky-500/15';

                  if (isAnswered) {
                    if (correctOpt) {
                      styleClass =
                        'bg-teal-500/15 text-teal-900 ring-1 ring-teal-400/50 dark:text-teal-200';
                    } else if (chosen && !correctOpt) {
                      styleClass =
                        'bg-rose-500/15 text-rose-900 ring-1 ring-rose-400/50 dark:text-rose-200';
                    } else {
                      styleClass = 'bg-slate-100/40 text-slate-400 dark:bg-slate-900/40 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`flex items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-left text-xs transition-all ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && correctOpt && <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />}
                      {isAnswered && chosen && !correctOpt && <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 rounded-xl px-4 py-3 text-xs leading-relaxed ${
                    isRight
                      ? 'bg-teal-500/10 text-teal-900 dark:text-teal-200'
                      : 'bg-rose-500/10 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <span className="font-semibold">
                    {isRight ? 'Correct! ' : `Incorrect (Right answer: ${q.options[q.correctIndex]}). `}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Award, Bookmark, Flame, History, Star, Trophy } from 'lucide-react';
import { SUBJECTS, countTotalTopics } from '../data/curriculum';
import { exportCompletionCertificate } from '../utils/pdfExport';
import { ProgressRing } from './ProgressRing';
import { SubjectIcon3D } from './SubjectIcon3D';

export interface QuizHistoryEntry {
  id: string;
  subjectId: string;
  subjectTitle: string;
  topicId: string;
  topicTitle: string;
  score: number;
  total: number;
  dateIso: string;
}

export function DashboardView({
  completedIds,
  bookmarkedIds,
  starredQuestions,
  notesCount,
  streakDays,
  todayCompleted,
  dailyGoal,
  onSetDailyGoal,
  quizHistory,
  onSelectTopic,
}: {
  completedIds: Set<string>;
  bookmarkedIds: Set<string>;
  starredQuestions: Set<string>;
  notesCount: number;
  streakDays: number;
  todayCompleted: number;
  dailyGoal: number;
  onSetDailyGoal: (n: number) => void;
  quizHistory: QuizHistoryEntry[];
  onSelectTopic: (subjectId: string, topicId: string) => void;
}) {
  const [certName, setCertName] = useState('');
  const totalTopics = useMemo(() => countTotalTopics(), []);
  const overallPercent = totalTopics > 0 ? Math.round((completedIds.size / totalTopics) * 100) : 0;
  const dailyPercent = dailyGoal > 0 ? Math.min(100, Math.round((todayCompleted / dailyGoal) * 100)) : 0;

  const bookmarkedItems = useMemo(() => {
    const out: Array<{ subjectId: string; subjectTitle: string; topicId: string; topicTitle: string; level: string }> = [];
    for (const s of SUBJECTS) {
      for (const t of s.topics) {
        if (bookmarkedIds.has(`${s.id}:${t.id}`)) {
          out.push({
            subjectId: s.id,
            subjectTitle: s.shortTitle,
            topicId: t.id,
            topicTitle: t.title,
            level: t.level,
          });
        }
      }
    }
    return out;
  }, [bookmarkedIds]);

  const masteredSubjects = useMemo(
    () =>
      SUBJECTS.filter((s) =>
        s.topics.every((t) => completedIds.has(`${s.id}:${t.id}`))
      ),
    [completedIds]
  );

  const bestQuizPercent = useMemo(() => {
    if (quizHistory.length === 0) return 0;
    return Math.max(...quizHistory.map((q) => Math.round((q.score / Math.max(q.total, 1)) * 100)));
  }, [quizHistory]);

  const badges = [
    { id: 'first', title: 'First Step', desc: 'Complete 1 lesson', unlocked: completedIds.size >= 1 },
    { id: 'streak', title: 'Consistent', desc: 'Reach a 2-day streak', unlocked: streakDays >= 2 },
    { id: 'quiz-ace', title: 'Quiz Ace', desc: 'Score 80%+ on a 10Q test', unlocked: bestQuizPercent >= 80 },
    { id: 'scribe', title: 'Active Scribe', desc: 'Write personal study notes', unlocked: notesCount >= 1 },
    { id: 'collector', title: 'Curator', desc: 'Bookmark 3 favorite topics', unlocked: bookmarkedIds.size >= 3 },
    { id: 'master', title: 'Subject Master', desc: 'Finish 100% of any subject', unlocked: masteredSubjects.length >= 1 },
  ];

  return (
    <div className="animate-page-enter mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Student Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Track your daily streak, subject mastery, bookmarked lessons, and past 10-question test scores.
          </p>
        </div>
        <label className="glass-surface inline-flex items-center gap-2.5 rounded-2xl px-4 py-2 text-xs text-slate-700 dark:text-slate-200">
          <span>Daily goal</span>
          <select
            value={dailyGoal}
            onChange={(e) => onSetDailyGoal(Number(e.target.value))}
            className="bg-transparent font-mono font-semibold text-blue-600 focus:outline-none dark:text-cyan-300"
          >
            {[1, 2, 3, 5].map((n) => (
              <option key={n} value={n} className="bg-slate-900 text-white">
                {n} {n === 1 ? 'lesson' : 'lessons'} / day
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Top KPI Row */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-surface flex items-center gap-4 rounded-3xl p-5">
          <ProgressRing percent={overallPercent} size={58} stroke={5} />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Overall Mastery</div>
            <div className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {completedIds.size} / {totalTopics}
            </div>
          </div>
        </div>

        <div className="glass-surface flex items-center gap-4 rounded-3xl p-5">
          <ProgressRing percent={dailyPercent} size={58} stroke={5} label={`${todayCompleted}/${dailyGoal}`} />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Today’s Goal</div>
            <div className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {dailyPercent >= 100 ? 'Goal Met' : `${todayCompleted} Done`}
            </div>
          </div>
        </div>

        <div className="glass-surface flex items-center gap-4 rounded-3xl p-5">
          <div className="icon-3d inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Study Streak</div>
            <div className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
            </div>
          </div>
        </div>

        <div className="glass-surface flex items-center gap-4 rounded-3xl p-5">
          <div className="icon-3d inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-white">
            <Star className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Saved Items</div>
            <div className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {bookmarkedIds.size} · {starredQuestions.size} Qs
            </div>
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <section className="mt-10">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-cyan-500" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Achievement Badges
          </h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`glass-surface flex items-center gap-4 rounded-2xl p-4 transition-opacity ${
                b.unlocked ? 'opacity-100' : 'opacity-50'
              }`}
            >
              <div
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  b.unlocked
                    ? 'icon-3d bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-white'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">
                  {b.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Certificates if unlocked */}
      {masteredSubjects.length > 0 && (
        <section className="glass-surface mt-10 rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Completion Certificates Unlocked
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Enter your name and download your official PDF certificate.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={certName}
              onChange={(e) => setCertName(e.target.value)}
              placeholder="Your full name"
              className="w-64 rounded-xl bg-slate-100/90 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:bg-slate-900 dark:text-white"
            />
            {masteredSubjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => exportCompletionCertificate(certName, sub)}
                className="btn-glow rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white"
              >
                Download {sub.shortTitle} Certificate
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Subject Progress Grid */}
      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Progress Across All 12 Subjects
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECTS.map((sub) => {
            const done = sub.topics.filter((t) => completedIds.has(`${sub.id}:${t.id}`)).length;
            const pct = sub.topics.length > 0 ? Math.round((done / sub.topics.length) * 100) : 0;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectTopic(sub.id, sub.topics[0].id)}
                className="glass-surface card-3d flex items-center justify-between gap-4 rounded-2xl p-4 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <SubjectIcon3D subjectId={sub.id} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {sub.shortTitle}
                    </div>
                    <div className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {done} / {sub.topics.length} chapters
                    </div>
                  </div>
                </div>
                <ProgressRing percent={pct} size={44} stroke={3.5} />
              </button>
            );
          })}
        </div>
      </section>

      {/* Bookmarks & Past Quiz Scores Split */}
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section className="glass-surface rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-sky-500" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Bookmarked Topics ({bookmarkedItems.length})
            </h2>
          </div>
          {bookmarkedItems.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Save favorite lessons while reading and they’ll appear right here for quick revision.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {bookmarkedItems.map((item) => (
                <button
                  key={`${item.subjectId}:${item.topicId}`}
                  type="button"
                  onClick={() => onSelectTopic(item.subjectId, item.topicId)}
                  className="rounded-xl bg-slate-100/75 px-4 py-3 text-left transition-colors hover:bg-sky-500/15 dark:bg-slate-900/70"
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.subjectTitle} · {item.level}
                  </div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {item.topicTitle}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="glass-surface rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-cyan-500" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Past Quiz Scores ({quizHistory.length})
            </h2>
          </div>
          {quizHistory.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Take any 10-question chapter practice test to record your scores and track improvement.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {quizHistory.slice(0, 8).map((entry) => {
                const pct = Math.round((entry.score / Math.max(entry.total, 1)) * 100);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectTopic(entry.subjectId, entry.topicId)}
                    className="flex items-center justify-between gap-4 rounded-xl bg-slate-100/75 px-4 py-3 text-left transition-colors hover:bg-sky-500/15 dark:bg-slate-900/70"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {entry.topicTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.subjectTitle} · {new Date(entry.dateIso).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="text-sm font-semibold text-blue-600 dark:text-cyan-300">
                        {entry.score}/{entry.total}
                      </div>
                      <div className="text-[10px] text-slate-500">{pct}%</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Moon,
  Search,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { LEARNING_ROADMAP, SUBJECTS, countTotalTopics } from '../data/curriculum';
import { LANGUAGES, type UiStrings } from '../data/i18n';
import type { LanguageCode, Subject, SubjectTrack } from '../types/curriculum';
import { smartMatchSubject } from '../utils/smartSearch';
import { ProgressRing } from './ProgressRing';
import { SubjectIcon3D } from './SubjectIcon3D';

export type ThemeMode = 'dark' | 'light' | 'night';

export function HomeView({
  completedIds,
  streakDays,
  theme,
  onSetTheme,
  language,
  onSetLanguage,
  ambientOn,
  onToggleAmbient,
  isOnline,
  onOpenSearch,
  onSelectSubject,
  onOpenPlayground,
  ui,
}: {
  completedIds: Set<string>;
  streakDays: number;
  theme: ThemeMode;
  onSetTheme: (mode: ThemeMode) => void;
  language: LanguageCode;
  onSetLanguage: (code: LanguageCode) => void;
  ambientOn: boolean;
  onToggleAmbient: () => void;
  isOnline: boolean;
  onOpenSearch: () => void;
  onSelectSubject: (subjectId: string, topicId?: string) => void;
  onOpenPlayground: () => void;
  ui: UiStrings;
}) {
  const [track, setTrack] = useState<'all' | SubjectTrack>('all');
  const [inlineQuery, setInlineQuery] = useState('');

  const totalTopics = useMemo(() => countTotalTopics(), []);
  const overallPercent = totalTopics > 0 ? Math.round((completedIds.size / totalTopics) * 100) : 0;

  const filteredSubjects = useMemo(() => {
    return SUBJECTS.filter((s) => {
      const trackOk = track === 'all' || s.track === track;
      const queryOk = smartMatchSubject(s, inlineQuery);
      return trackOk && queryOk;
    });
  }, [track, inlineQuery]);

  const subjectPercent = (subject: Subject) => {
    const done = subject.topics.filter((t) => completedIds.has(`${subject.id}:${t.id}`)).length;
    return {
      done,
      total: subject.topics.length,
      percent: subject.topics.length > 0 ? Math.round((done / subject.topics.length) * 100) : 0,
    };
  };

  const trackTabs: Array<{ id: 'all' | SubjectTrack; label: string }> = [
    { id: 'all', label: ui.trackAll },
    { id: 'systems', label: ui.trackSystems },
    { id: 'code', label: ui.trackCode },
    { id: 'engineering', label: ui.trackEngineering },
    { id: 'career', label: ui.trackCareer },
  ];

  return (
    <div className="animate-page-enter mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      {/* Compact Workspace Utility Bar */}
      <div className="glass-surface mb-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2.5">
          <Search className="h-4 w-4 shrink-0 text-sky-500" />
          <input
            type="text"
            value={inlineQuery}
            onChange={(e) => setInlineQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden rounded-lg bg-slate-200/70 px-2 py-1 font-mono text-[11px] text-slate-600 transition-colors hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-white sm:inline-block whitespace-nowrap shrink-0"
          >
            ⌘K
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 px-2 text-xs text-amber-600 dark:text-amber-300">
              <WifiOff className="h-3.5 w-3.5" />
              <span>Offline</span>
            </span>
          )}

          {/* Language Switcher */}
          <label className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100/80 px-2.5 py-1.5 text-xs text-slate-700 dark:bg-slate-900/80 dark:text-slate-200">
            <Globe2 className="h-3.5 w-3.5 text-sky-500" />
            <select
              value={language}
              onChange={(e) => onSetLanguage(e.target.value as LanguageCode)}
              aria-label="Select language"
              className="bg-transparent text-xs font-medium focus:outline-none dark:text-slate-100"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.nativeName}
                </option>
              ))}
            </select>
          </label>

          {/* Ambient Study Audio */}
          <button
            type="button"
            onClick={onToggleAmbient}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
              ambientOn
                ? 'bg-sky-500/20 text-sky-600 dark:text-cyan-300'
                : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:text-white'
            }`}
            title={ambientOn ? 'Mute ambient study audio' : 'Play soft ambient study audio'}
            aria-label={ambientOn ? 'Mute ambient study audio' : 'Play soft ambient study audio'}
          >
            {ambientOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* 3-Way Theme Switch: Dark / Light / Night */}
          <div className="inline-flex items-center gap-0.5 rounded-xl bg-slate-100/80 p-1 dark:bg-slate-900/80" role="group" aria-label="Color theme">
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              title="Dark mode"
              aria-label="Dark mode"
              className={`rounded-lg p-1.5 transition-colors ${
                theme === 'dark'
                  ? 'bg-sky-500/25 text-sky-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              title="Light mode"
              aria-label="Light mode"
              className={`rounded-lg p-1.5 transition-colors ${
                theme === 'light'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('night')}
              title="Night study mode (warm)"
              aria-label="Night study mode"
              className={`rounded-lg p-1.5 transition-colors ${
                theme === 'night'
                  ? 'bg-amber-500/25 text-amber-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sunset className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Split */}
      <section className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <h1
            className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]"
            style={{ textWrap: 'balance' }}
          >
            {ui.heroTitle}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {ui.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#curriculum"
              className="btn-glow inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_-12px_rgba(34,211,238,0.65)] whitespace-nowrap shrink-0"
            >
              <span>{ui.exploreCurriculum}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onOpenPlayground}
              className="glass-surface inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-medium text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-sky-300 whitespace-nowrap shrink-0"
            >
              {ui.openPlayground}
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <ProgressRing percent={overallPercent} size={46} stroke={4} />
              <div>
                <div className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {completedIds.size} / {totalTopics}
                </div>
                <div className="text-xs">{ui.completedLabel}</div>
              </div>
            </div>
            <span className="h-7 w-px bg-slate-300/60 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {streakDays} {streakDays === 1 ? 'day' : 'days'}
              </div>
              <div className="text-xs">Study streak</div>
            </div>
            <span className="h-7 w-px bg-slate-300/60 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="font-semibold tabular-nums text-slate-900 dark:text-white">5 languages</div>
              <div className="text-xs">C · C++ · Java · Py · JS</div>
            </div>
          </div>
        </div>

        {/* Hero 3D Architectural Glass Visual */}
        <div className="lg:col-span-6">
          <div className="glass-surface animate-float-gentle relative h-full min-h-[300px] overflow-hidden rounded-[2rem] p-2">
            <div className="relative h-full min-h-[284px] w-full overflow-hidden rounded-[1.55rem] bg-slate-950">
              <img
                src="/src/assets/images/hero_cs_architecture_1798049518956.jpg"
                alt="Layered 3D frosted glass computer science architecture visualization"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040711]/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <p className="font-display text-lg font-semibold">12 Subjects · Basic to Advanced</p>
                  <p className="text-xs text-sky-200/85">
                    3D Concept Maps · 10-Question Chapter Tests · PDF Notes
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Grid */}
      <section id="curriculum" className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {ui.curriculumHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {filteredSubjects.length} of {SUBJECTS.length} subjects shown
              {inlineQuery.trim() ? ` matching “${inlineQuery.trim()}”` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-slate-200/60 p-1 dark:bg-slate-900/75" role="tablist">
            {trackTabs.map((tab) => {
              const active = track === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTrack(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-sky-500/25 dark:text-sky-200'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject) => {
            const prog = subjectPercent(subject);
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onSelectSubject(subject.id)}
                className="glass-surface card-3d glow-cyan-hover group flex h-full flex-col justify-between rounded-3xl p-6 text-left"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <SubjectIcon3D subjectId={subject.id} size="md" />
                    <ProgressRing percent={prog.percent} size={46} stroke={3.5} />
                  </div>

                  {subject.image && (
                    <div className="mt-5 h-32 w-full overflow-hidden rounded-2xl bg-slate-900/40">
                      <img
                        src={subject.image}
                        alt={subject.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="mt-5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{subject.order}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {prog.total} {ui.lessonsLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{prog.total * 10} quiz Qs</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-slate-900 dark:text-white">
                    {subject.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {subject.tagline}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200/50 pt-4 text-xs font-medium text-blue-600 dark:border-white/5 dark:text-sky-400">
                  <span>
                    {prog.percent === 100
                      ? 'Mastered'
                      : prog.done > 0
                      ? 'Continue Learning'
                      : ui.openSubject}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>

        {filteredSubjects.length === 0 && (
          <div className="glass-surface mt-8 rounded-3xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No subjects matched “{inlineQuery}”. Clear the search box to view all 12 subjects.
          </div>
        )}
      </section>

      {/* Visual Learning Roadmap */}
      <section className="mt-24">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Guided Study Roadmap
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Not sure what to study first? Follow this recommended order from hardware fundamentals to interviews.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {LEARNING_ROADMAP.map((phase) => {
            const phaseSubjects = phase.subjectIds
              .map((id) => SUBJECTS.find((s) => s.id === id))
              .filter(Boolean) as Subject[];

            return (
              <div key={phase.stage} className="glass-surface flex flex-col rounded-3xl p-6">
                <span className="font-mono text-xs font-medium text-blue-600 dark:text-cyan-400">
                  {phase.stage}
                </span>
                <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {phase.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {phase.subtitle}
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  {phaseSubjects.map((sub) => {
                    const p = subjectPercent(sub);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onSelectSubject(sub.id)}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-100/75 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:bg-sky-500/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:text-sky-300"
                      >
                        <span className="truncate">{sub.shortTitle}</span>
                        {p.percent === 100 ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                        ) : (
                          <span className="font-mono text-[10px] tabular-nums text-slate-500">
                            {p.percent}%
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

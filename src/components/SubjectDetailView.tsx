import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Download,
  Globe2,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Network,
  NotebookPen,
  Play,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { getChapterQuiz } from '../data/chapterQuizzes';
import type { UiStrings } from '../data/i18n';
import type { LanguageCode, Subject, TranslatedTopicContent } from '../types/curriculum';
import { exportCompletionCertificate, exportSubjectPdf } from '../utils/pdfExport';
import { ChapterQuiz } from './ChapterQuiz';
import { CodeBlock } from './CodeBlock';
import { DiagramVisual } from './DiagramVisual';
import { MindMap3D } from './MindMap3D';
import { ProgressRing } from './ProgressRing';
import { SubjectIcon3D } from './SubjectIcon3D';

export type FontSizeOption = 'sm' | 'md' | 'lg';

export function SubjectDetailView({
  subject,
  topicId,
  onSelectTopic,
  onBack,
  completedIds,
  onToggleComplete,
  bookmarkedIds,
  onToggleBookmark,
  starredQuestions,
  onToggleStarQuestion,
  personalNotes,
  onSaveNote,
  onQuizComplete,
  fontSize,
  onSetFontSize,
  focusMode,
  onToggleFocusMode,
  language,
  languageName,
  onAskAi,
  onRunInPlayground,
  ui,
}: {
  subject: Subject;
  topicId: string;
  onSelectTopic: (topicId: string) => void;
  onBack: () => void;
  completedIds: Set<string>;
  onToggleComplete: (subjectId: string, topicId: string) => void;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (subjectId: string, topicId: string) => void;
  starredQuestions: Set<string>;
  onToggleStarQuestion: (questionId: string) => void;
  personalNotes: Record<string, string>;
  onSaveNote: (noteKey: string, text: string) => void;
  onQuizComplete: (subject: Subject, topicId: string, topicTitle: string, score: number, total: number) => void;
  fontSize: FontSizeOption;
  onSetFontSize: (size: FontSizeOption) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  language: LanguageCode;
  languageName: string;
  onAskAi: (prompt: string) => void;
  onRunInPlayground: (lang: 'python' | 'javascript', code: string) => void;
  ui: UiStrings;
}) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [showMindMap, setShowMindMap] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [translating, setTranslating] = useState(false);
  const [translated, setTranslated] = useState<TranslatedTopicContent | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [certName, setCertName] = useState('');

  const topicIndex = Math.max(0, subject.topics.findIndex((t) => t.id === topicId));
  const topic = subject.topics[topicIndex] ?? subject.topics[0];
  const fullKey = `${subject.id}:${topic.id}`;
  const isCompleted = completedIds.has(fullKey);
  const isBookmarked = bookmarkedIds.has(fullKey);

  const chapterQuestions = useMemo(() => getChapterQuiz(subject, topic), [subject, topic]);

  const subjectDone = subject.topics.filter((t) => completedIds.has(`${subject.id}:${t.id}`)).length;
  const subjectPct =
    subject.topics.length > 0 ? Math.round((subjectDone / subject.topics.length) * 100) : 0;

  useEffect(() => {
    setTranslated(null);
    setTranslateError(null);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [subject.id, topic.id, language]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const content = translated ?? {
      title: topic.title,
      summary: topic.summary,
      analogy: topic.analogy,
      sections: topic.sections.map((s) => ({
        heading: s.heading,
        body: s.body ?? '',
        bullets: s.bullets ?? [],
      })),
      keyPoints: topic.keyPoints,
    };

    const text = [
      content.title,
      content.summary,
      `Analogy: ${content.analogy}`,
      ...content.sections.map((s) => `${s.heading}. ${s.body} ${s.bullets.join('. ')}`),
      `Key takeaways: ${content.keyPoints.join('. ')}`,
    ].join('. ');

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speechRate;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  const handleTranslate = async () => {
    if (language === 'en') {
      setTranslateError('Choose another language in the Home toolbar first to translate this lesson.');
      return;
    }
    if (translated) {
      setTranslated(null);
      return;
    }

    const cacheKey = `axiomcs-tr-${language}-${subject.id}-${topic.id}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        setTranslated(JSON.parse(cached) as TranslatedTopicContent);
        return;
      } catch {
        localStorage.removeItem(cacheKey);
      }
    }

    setTranslating(true);
    setTranslateError(null);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetLanguage: languageName, topic }),
      });
      const data = (await res.json()) as { translated?: TranslatedTopicContent; error?: string };
      if (!res.ok || !data.translated) {
        throw new Error(data.error || 'Translation unavailable.');
      }
      setTranslated(data.translated);
      localStorage.setItem(cacheKey, JSON.stringify(data.translated));
    } catch (err) {
      setTranslateError(err instanceof Error ? err.message : 'Unable to translate lesson.');
    } finally {
      setTranslating(false);
    }
  };

  const handleDownloadPdf = () => {
    setExportingPdf(true);
    try {
      const noteMap: Record<string, string> = {};
      for (const t of subject.topics) {
        const val = personalNotes[`${subject.id}:${t.id}`];
        if (val) noteMap[t.id] = val;
      }
      exportSubjectPdf(subject, noteMap);
    } finally {
      window.setTimeout(() => setExportingPdf(false), 400);
    }
  };

  const displayTitle = translated?.title ?? topic.title;
  const displaySummary = translated?.summary ?? topic.summary;
  const displayAnalogy = translated?.analogy ?? topic.analogy;
  const displayKeyPoints = translated?.keyPoints ?? topic.keyPoints;

  const readerSizeClass =
    fontSize === 'sm' ? 'reader-sm' : fontSize === 'lg' ? 'reader-lg' : 'reader-md';

  const prevTopic = topicIndex > 0 ? subject.topics[topicIndex - 1] : null;
  const nextTopic = topicIndex < subject.topics.length - 1 ? subject.topics[topicIndex + 1] : null;

  return (
    <div
      className={`animate-page-enter mx-auto px-4 pb-24 pt-8 sm:px-6 lg:px-8 ${
        focusMode ? 'max-w-3xl' : 'max-w-7xl'
      }`}
    >
      {/* Top Subject Breadcrumb & Minimal Action Controls */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {!focusMode && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{ui.backToSubjects}</span>
            </button>
          )}
          <div className="flex items-center gap-3">
            <SubjectIcon3D subjectId={subject.id} size="sm" />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {subject.order} · {subjectPct}% complete
              </div>
              <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {subject.shortTitle}
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleBookmark(subject.id, topic.id)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
              isBookmarked
                ? 'bg-sky-500/20 text-sky-500'
                : 'glass-surface text-slate-600 hover:text-sky-500 dark:text-slate-300'
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
            title="Bookmark lesson"
          >
            <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={onToggleFocusMode}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
              focusMode
                ? 'bg-sky-500/20 text-sky-400'
                : 'glass-surface text-slate-700 hover:text-slate-900 dark:text-slate-200'
            }`}
          >
            {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
          </button>

          {/* Secondary Actions tucked into an elegant Tools Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((o) => !o)}
              className="glass-surface inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 dark:text-slate-200"
              aria-label="Lesson tools menu"
              title="Study tools"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {toolsOpen && (
              <div className="glass-surface animate-modal-in absolute right-0 top-11 z-30 w-64 rounded-2xl p-3 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    handleToggleSpeech();
                    setToolsOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-sky-500/15 dark:text-slate-200"
                >
                  <span className="inline-flex items-center gap-2">
                    {speaking ? <Square className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-sky-400" />}
                    <span>{speaking ? 'Stop Reading' : 'Read Aloud'}</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">{speechRate}x</span>
                </button>

                <div className="flex items-center justify-between rounded-xl px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>Voice speed</span>
                  <div className="flex gap-1">
                    {[0.8, 1, 1.25, 1.5].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSpeechRate(r)}
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                          speechRate === r ? 'bg-sky-500/20 text-sky-400' : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>Font size</span>
                  <div className="flex gap-1">
                    {(['sm', 'md', 'lg'] as FontSizeOption[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onSetFontSize(sz)}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                          fontSize === sz ? 'bg-sky-500/20 text-sky-400' : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowMindMap((m) => !m);
                    setToolsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-sky-500/15 dark:text-slate-200"
                >
                  <Network className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{showMindMap ? 'Hide 3D Mind-Map' : 'Show 3D Mind-Map'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void handleTranslate();
                    setToolsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-sky-500/15 dark:text-slate-200"
                >
                  <Globe2 className="h-3.5 w-3.5 text-blue-400" />
                  <span>
                    {translating
                      ? ui.translating
                      : translated
                      ? ui.showEnglish
                      : `${ui.translateLesson} (${languageName})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleDownloadPdf();
                    setToolsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-sky-500/15 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5 text-teal-400" />
                  <span>{exportingPdf ? ui.generatingPdf : ui.downloadPdf}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className={`grid gap-8 ${focusMode ? '' : 'lg:grid-cols-12'}`}>
        {/* Sidebar Syllabus (Hidden in Focus Mode) */}
        {!focusMode && (
          <aside className="lg:col-span-3">
            <div className="glass-surface sticky top-24 rounded-3xl p-5">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Chapters
                </span>
                <ProgressRing percent={subjectPct} size={40} stroke={3.5} />
              </div>

              <div className="space-y-1.5">
                {subject.topics.map((t, i) => {
                  const active = t.id === topic.id;
                  const done = completedIds.has(`${subject.id}:${t.id}`);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTopic(t.id)}
                      className={`flex w-full items-start gap-2.5 rounded-2xl px-3 py-2.5 text-left transition-all ${
                        active
                          ? 'bg-sky-500/15 text-blue-700 dark:text-sky-200'
                          : 'text-slate-600 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-900/60 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-[11px] tabular-nums opacity-70">
                        {done ? <CheckCircle2 className="h-3.5 w-3.5 text-teal-400" /> : `${String(i + 1).padStart(2, '0')}`}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-medium leading-snug">{t.title}</span>
                        <span className="block text-[10px] opacity-70">
                          {t.level} · {t.readTime}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-sky-500/15 hover:text-blue-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-sky-300"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{exportingPdf ? ui.generatingPdf : ui.downloadPdf}</span>
              </button>
            </div>
          </aside>
        )}

        {/* Lesson Content Column */}
        <article className={`${focusMode ? '' : 'lg:col-span-9'} space-y-8`}>
          {showMindMap && (
            <MindMap3D
              subject={subject}
              completedIds={completedIds}
              activeTopicId={topic.id}
              onSelectTopic={onSelectTopic}
            />
          )}

          {translateError && (
            <div className="rounded-2xl bg-amber-500/10 px-4 py-3 text-xs text-amber-700 ring-1 ring-amber-400/30 dark:text-amber-200">
              {translateError}
            </div>
          )}

          <header className="glass-surface rounded-3xl p-7 sm:p-10">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{subject.title}</span>
              <span aria-hidden="true">·</span>
              <span>{topic.level}</span>
              <span aria-hidden="true">·</span>
              <span>{topic.readTime} read</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {displayTitle}
            </h1>

            <p className={`mt-4 text-slate-600 dark:text-slate-300 ${readerSizeClass}`}>
              {displaySummary}
            </p>

            {/* Primary Lesson Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleComplete(subject.id, topic.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                  isCompleted
                    ? 'bg-teal-500/20 text-teal-800 ring-1 ring-teal-400/40 dark:text-teal-200'
                    : 'btn-glow bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isCompleted ? ui.completed : ui.markComplete}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskAi(`Explain "${topic.title}" from ${subject.title} in very simple step-by-step language with an example.`)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100/90 px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-sky-500/15 hover:text-blue-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-sky-300"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>{ui.askAboutTopic}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSpeech}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100/90 px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-sky-500/15 dark:bg-slate-900/80 dark:text-slate-200"
              >
                {speaking ? <Square className="h-3.5 w-3.5 text-rose-400" /> : <Play className="h-3.5 w-3.5 text-sky-400" />}
                <span>{speaking ? 'Stop' : 'Listen'}</span>
              </button>
            </div>
          </header>

          {/* Simple Real-World Analogy */}
          <section className="glass-surface rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-sm font-semibold text-blue-600 dark:text-cyan-400">
              {ui.analogyTitle}
            </h2>
            <p className={`mt-2 text-slate-700 dark:text-slate-200 ${readerSizeClass}`}>
              {displayAnalogy}
            </p>
          </section>

          {/* Visual Flow Diagram */}
          <DiagramVisual diagramId={subject.diagramId} />

          {/* Detailed Sections */}
          {topic.sections.map((section, idx) => {
            const trSec = translated?.sections?.[idx];
            const secHeading = trSec?.heading ?? section.heading;
            const secBody = trSec?.body ?? section.body;
            const secBullets = trSec?.bullets?.length ? trSec.bullets : section.bullets;

            return (
              <section key={section.heading} className="glass-surface rounded-3xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {secHeading}
                </h2>
                {secBody && (
                  <p className={`mt-3 text-slate-600 dark:text-slate-300 ${readerSizeClass}`}>
                    {secBody}
                  </p>
                )}

                {secBullets && secBullets.length > 0 && (
                  <ul className={`mt-4 space-y-2.5 text-slate-700 dark:text-slate-200 ${readerSizeClass}`}>
                    {secBullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="mt-6 overflow-x-auto rounded-2xl bg-slate-100/60 dark:bg-slate-950/60">
                    <table className="w-full text-left text-xs sm:text-sm">
                      {section.table.caption && (
                        <caption className="px-4 py-3 text-left font-medium text-slate-500 dark:text-slate-400">
                          {section.table.caption}
                        </caption>
                      )}
                      <thead className="border-b border-slate-200/70 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                        <tr>
                          {section.table.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                        {section.table.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`px-4 py-3 text-slate-700 dark:text-slate-200 ${
                                  ci === 0 ? 'font-mono text-xs font-medium text-blue-700 dark:text-sky-300' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}

          {/* Multi-Language Code Examples */}
          {topic.codeExamples && topic.codeExamples.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                {ui.codeExamples}
              </h2>
              <CodeBlock
                snippets={topic.codeExamples}
                onRunInPlayground={onRunInPlayground}
                ui={ui}
              />
            </section>
          )}

          {/* Key Takeaways */}
          <section className="glass-surface rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {ui.keyTakeaways}
            </h2>
            <ul className={`mt-3 space-y-2 text-slate-700 dark:text-slate-200 ${readerSizeClass}`}>
              {displayKeyPoints.map((kp) => (
                <li key={kp} className="flex gap-3">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-teal-500" />
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Personal Notes Scratchpad */}
          <section className="glass-surface rounded-3xl p-6 sm:p-8">
            <div className="mb-3 flex items-center gap-2">
              <NotebookPen className="h-4 w-4 text-sky-500" />
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                My Study Notes
              </h2>
              <span className="ml-auto text-[11px] text-slate-400">Auto-saved locally</span>
            </div>
            <textarea
              value={personalNotes[fullKey] ?? ''}
              onChange={(e) => onSaveNote(fullKey, e.target.value)}
              rows={4}
              placeholder="Write your own summary, formulas, or exam reminders here. These are automatically included when you download the PDF handbook..."
              className="w-full rounded-2xl bg-slate-100/75 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </section>

          {/* Full 10-Question Chapter Practice Test */}
          <ChapterQuiz
            title={topic.title}
            questions={chapterQuestions}
            starredQuestions={starredQuestions}
            onToggleStar={onToggleStarQuestion}
            onComplete={(score, total) => onQuizComplete(subject, topic.id, topic.title, score, total)}
          />

          {/* Unlock Certificate Banner at 100% */}
          {subjectPct === 100 && (
            <section className="glass-surface rounded-3xl p-6 ring-1 ring-cyan-400/30 sm:p-8">
              <div className="flex items-center gap-3">
                <Award className="h-6 w-6 text-cyan-400" />
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  You Completed {subject.title}!
                </h3>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Enter your name to generate and download your official Completion Certificate PDF.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <input
                  type="text"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="Your full name"
                  className="w-64 rounded-xl bg-slate-100/90 px-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-400 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => exportCompletionCertificate(certName, subject)}
                  className="btn-glow rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-semibold text-white"
                >
                  Download Certificate PDF
                </button>
              </div>
            </section>
          )}

          {/* Previous / Next Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {prevTopic ? (
              <button
                type="button"
                onClick={() => onSelectTopic(prevTopic.id)}
                className="glass-surface inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-medium text-slate-700 hover:text-blue-600 dark:text-slate-200 dark:hover:text-sky-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{prevTopic.title}</span>
              </button>
            ) : (
              <span />
            )}

            {nextTopic && (
              <button
                type="button"
                onClick={() => onSelectTopic(nextTopic.id)}
                className="glass-surface inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-medium text-slate-700 hover:text-blue-600 dark:text-slate-200 dark:hover:text-sky-300"
              >
                <span>{nextTopic.title}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

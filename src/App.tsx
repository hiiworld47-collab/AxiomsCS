/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { SUBJECTS } from './data/curriculum';
import { UI_STRINGS, getLanguageOption } from './data/i18n';
import type { LanguageCode, Subject } from './types/curriculum';
import { ambientEngine } from './utils/ambientAudio';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { DashboardView, type QuizHistoryEntry } from './components/DashboardView';
import { HomeView, type ThemeMode } from './components/HomeView';
import { Navbar, type ActiveView } from './components/Navbar';
import { ParticleMesh } from './components/ParticleMesh';
import { PlaygroundView } from './components/PlaygroundView';
import { PracticeView } from './components/PracticeView';
import { SearchModal } from './components/SearchModal';
import { SubjectDetailView, type FontSizeOption } from './components/SubjectDetailView';

function loadSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [view, setView] = useState<ActiveView>('home');
  const [activeSubjectId, setActiveSubjectId] = useState<string>(SUBJECTS[0].id);
  const [activeTopicId, setActiveTopicId] = useState<string>(SUBJECTS[0].topics[0].id);

  // Dark Mode as futuristic default, plus Light and warm Night Study mode
  const [theme, setTheme] = useState<ThemeMode>(() =>
    loadJson<ThemeMode>('axiomcs-theme', 'dark')
  );
  const [language, setLanguage] = useState<LanguageCode>(() =>
    loadJson<LanguageCode>('axiomcs-lang', 'en')
  );
  const [fontSize, setFontSize] = useState<FontSizeOption>(() =>
    loadJson<FontSizeOption>('axiomcs-fontsize', 'md')
  );
  const [focusMode, setFocusMode] = useState(false);

  // Learning state persisted in localStorage
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => loadSet('axiomcs-completed'));
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => loadSet('axiomcs-bookmarks'));
  const [starredQuestions, setStarredQuestions] = useState<Set<string>>(() => loadSet('axiomcs-starred-q'));
  const [personalNotes, setPersonalNotes] = useState<Record<string, string>>(() =>
    loadJson<Record<string, string>>('axiomcs-notes', {})
  );
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>(() =>
    loadJson<QuizHistoryEntry[]>('axiomcs-quiz-history', [])
  );
  const [dailyGoal, setDailyGoal] = useState<number>(() =>
    loadJson<number>('axiomcs-daily-goal', 2)
  );
  const [studyLog, setStudyLog] = useState<Record<string, number>>(() =>
    loadJson<Record<string, number>>('axiomcs-study-log', {})
  );

  // Overlays & Playground transfer
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrefill, setAiPrefill] = useState<string | undefined>(undefined);
  const [pgInit, setPgInit] = useState<{ lang?: 'python' | 'javascript'; code?: string }>({});
  const [ambientOn, setAmbientOn] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Sync theme classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'night');
    if (theme === 'dark') root.classList.add('dark');
    if (theme === 'night') {
      root.classList.add('dark', 'night');
    }
    localStorage.setItem('axiomcs-theme', JSON.stringify(theme));
  }, [theme]);

  // Sync language direction (RTL for Arabic)
  const langOption = useMemo(() => getLanguageOption(language), [language]);
  const ui = UI_STRINGS[language] ?? UI_STRINGS.en;

  useEffect(() => {
    document.documentElement.lang = langOption.code;
    document.documentElement.dir = langOption.dir;
    localStorage.setItem('axiomcs-lang', JSON.stringify(language));
  }, [language, langOption]);

  useEffect(() => {
    localStorage.setItem('axiomcs-fontsize', JSON.stringify(fontSize));
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('axiomcs-completed', JSON.stringify(Array.from(completedIds)));
  }, [completedIds]);

  useEffect(() => {
    localStorage.setItem('axiomcs-bookmarks', JSON.stringify(Array.from(bookmarkedIds)));
  }, [bookmarkedIds]);

  useEffect(() => {
    localStorage.setItem('axiomcs-starred-q', JSON.stringify(Array.from(starredQuestions)));
  }, [starredQuestions]);

  useEffect(() => {
    localStorage.setItem('axiomcs-notes', JSON.stringify(personalNotes));
  }, [personalNotes]);

  useEffect(() => {
    localStorage.setItem('axiomcs-quiz-history', JSON.stringify(quizHistory));
  }, [quizHistory]);

  useEffect(() => {
    localStorage.setItem('axiomcs-daily-goal', JSON.stringify(dailyGoal));
  }, [dailyGoal]);

  useEffect(() => {
    localStorage.setItem('axiomcs-study-log', JSON.stringify(studyLog));
  }, [studyLog]);

  // Cmd/Ctrl+K Smart Search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Offline / Online real network status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cleanup ambient audio on unmount
  useEffect(() => {
    return () => ambientEngine.stop();
  }, []);

  const toggleAmbient = () => {
    if (ambientOn) {
      ambientEngine.stop();
      setAmbientOn(false);
    } else {
      ambientEngine.start(0.05);
      setAmbientOn(true);
    }
  };

  // Real consecutive daily streak from studyLog
  const todayCompleted = studyLog[todayKey()] ?? 0;
  const streakDays = useMemo(() => {
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const k = cursor.toISOString().slice(0, 10);
      if ((studyLog[k] ?? 0) > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [studyLog]);

  const activeSubject = SUBJECTS.find((s) => s.id === activeSubjectId) ?? SUBJECTS[0];
  const activeTopic = activeSubject.topics.find((t) => t.id === activeTopicId) ?? activeSubject.topics[0];

  const handleOpenSubject = (subjectId: string, topicId?: string) => {
    const sub = SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];
    setActiveSubjectId(sub.id);
    setActiveTopicId(topicId ?? sub.topics[0].id);
    setFocusMode(false);
    setView('subject');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleComplete = (subjectId: string, topicId: string) => {
    const key = `${subjectId}:${topicId}`;
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        const tk = todayKey();
        setStudyLog((log) => ({ ...log, [tk]: (log[tk] ?? 0) + 1 }));
      }
      return next;
    });
  };

  const handleToggleBookmark = (subjectId: string, topicId: string) => {
    const key = `${subjectId}:${topicId}`;
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleStarQuestion = (qId: string) => {
    setStarredQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleSaveNote = (noteKey: string, text: string) => {
    setPersonalNotes((prev) => ({ ...prev, [noteKey]: text }));
  };

  const handleQuizComplete = (
    subject: Subject,
    topicId: string,
    topicTitle: string,
    score: number,
    total: number
  ) => {
    const entry: QuizHistoryEntry = {
      id: `qh-${Date.now()}`,
      subjectId: subject.id,
      subjectTitle: subject.shortTitle,
      topicId,
      topicTitle,
      score,
      total,
      dateIso: new Date().toISOString(),
    };
    setQuizHistory((prev) => [entry, ...prev].slice(0, 50));
    const tk = todayKey();
    setStudyLog((log) => ({ ...log, [tk]: (log[tk] ?? 0) + 1 }));
  };

  const openAiWithPrompt = (prompt: string) => {
    setAiPrefill(prompt);
    setAiOpen(true);
  };

  const notesCount = Object.values(personalNotes).filter((v) => v.trim().length > 0).length;

  return (
    <div className="spatial-grid relative min-h-screen transition-colors duration-300">
      <ParticleMesh dark={theme !== 'light'} />

      <div className="relative z-10 flex min-h-screen flex-col">
        {!focusMode && (
          <Navbar
            view={view}
            onNavigate={(next) => {
              setFocusMode(false);
              setView(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAi={() => setAiOpen(true)}
            ui={ui}
          />
        )}

        <main className="flex-1">
          {view === 'home' && (
            <HomeView
              completedIds={completedIds}
              streakDays={streakDays}
              theme={theme}
              onSetTheme={setTheme}
              language={language}
              onSetLanguage={setLanguage}
              ambientOn={ambientOn}
              onToggleAmbient={toggleAmbient}
              isOnline={isOnline}
              onOpenSearch={() => setSearchOpen(true)}
              onSelectSubject={handleOpenSubject}
              onOpenPlayground={() => setView('playground')}
              ui={ui}
            />
          )}

          {view === 'subject' && (
            <SubjectDetailView
              subject={activeSubject}
              topicId={activeTopic.id}
              onSelectTopic={(tId) => {
                setActiveTopicId(tId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBack={() => {
                setFocusMode(false);
                setView('home');
              }}
              completedIds={completedIds}
              onToggleComplete={handleToggleComplete}
              bookmarkedIds={bookmarkedIds}
              onToggleBookmark={handleToggleBookmark}
              starredQuestions={starredQuestions}
              onToggleStarQuestion={handleToggleStarQuestion}
              personalNotes={personalNotes}
              onSaveNote={handleSaveNote}
              onQuizComplete={handleQuizComplete}
              fontSize={fontSize}
              onSetFontSize={setFontSize}
              focusMode={focusMode}
              onToggleFocusMode={() => setFocusMode((f) => !f)}
              language={language}
              languageName={langOption.name}
              onAskAi={openAiWithPrompt}
              onRunInPlayground={(lang, code) => {
                setPgInit({ lang, code });
                setFocusMode(false);
                setView('playground');
              }}
              ui={ui}
            />
          )}

          {view === 'playground' && (
            <PlaygroundView
              initialLang={pgInit.lang}
              initialCode={pgInit.code}
              onAskAiWithCode={openAiWithPrompt}
              ui={ui}
            />
          )}

          {view === 'practice' && (
            <PracticeView
              starredQuestions={starredQuestions}
              onToggleStarQuestion={handleToggleStarQuestion}
              onQuizComplete={handleQuizComplete}
              ui={ui}
            />
          )}

          {view === 'dashboard' && (
            <DashboardView
              completedIds={completedIds}
              bookmarkedIds={bookmarkedIds}
              starredQuestions={starredQuestions}
              notesCount={notesCount}
              streakDays={streakDays}
              todayCompleted={todayCompleted}
              dailyGoal={dailyGoal}
              onSetDailyGoal={setDailyGoal}
              quizHistory={quizHistory}
              onSelectTopic={handleOpenSubject}
            />
          )}
        </main>

        {!focusMode && (
          <footer className="border-t border-slate-200/40 py-8 text-center text-xs text-slate-500 dark:border-white/5 dark:text-slate-400">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <span className="font-display font-semibold text-slate-700 dark:text-slate-200">
                AxiomCS
              </span>
              <span>
                12 Computer Science Subjects · Multilingual · Interactive 10-Question Tests
              </span>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hover:text-sky-500"
              >
                Smart Search (⌘K)
              </button>
            </div>
          </footer>
        )}
      </div>

      {/* Glowing Floating AI Orb */}
      <button
        type="button"
        onClick={() => setAiOpen(true)}
        className="ai-orb fixed bottom-6 right-6 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 text-white transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        aria-label="Open AI Study Tutor"
        title="Ask AI Tutor (Voice & Text)"
      >
        <Sparkles className="h-6 w-6" />
      </button>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectTopic={handleOpenSubject}
        ui={ui}
      />

      <AiAssistantDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        languageName={langOption.name}
        subjectTitle={view === 'subject' ? activeSubject.title : undefined}
        topicTitle={view === 'subject' ? activeTopic.title : undefined}
        prefillPrompt={aiPrefill}
        onClearPrefill={() => setAiPrefill(undefined)}
        ui={ui}
      />
    </div>
  );
}

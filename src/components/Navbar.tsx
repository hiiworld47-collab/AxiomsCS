import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { UiStrings } from '../data/i18n';

export type ActiveView = 'home' | 'subject' | 'playground' | 'practice' | 'dashboard';

export function Navbar({
  view,
  onNavigate,
  onOpenAi,
  ui,
}: {
  view: ActiveView;
  onNavigate: (next: ActiveView) => void;
  onOpenAi: () => void;
  ui: UiStrings;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'home', label: ui.navSubjects },
    { id: 'playground', label: ui.navPlayground },
    { id: 'practice', label: ui.navPractice },
    { id: 'dashboard', label: 'Dashboard' },
  ];

  const handleSelect = (id: ActiveView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 dark:text-white"
        >
          AxiomCS
        </button>

        {/* Zone 2: 4 clean single-line nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = view === item.id || (item.id === 'home' && view === 'subject');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAi}
            className="btn-glow rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_8px_24px_-8px_rgba(34,211,238,0.55)]"
          >
            {ui.askAi}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-slate-800/70 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200/60 px-4 py-3 dark:border-slate-800/70 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = view === item.id || (item.id === 'home' && view === 'subject');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                    active
                      ? 'bg-sky-500/15 text-blue-700 dark:text-sky-300'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { smartSearchCurriculum } from '../utils/smartSearch';
import type { UiStrings } from '../data/i18n';

function highlightText(text: string, query: string) {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (tokens.length === 0) return text;
  const regex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark
        key={i}
        className="rounded bg-cyan-400/25 px-0.5 text-sky-900 dark:bg-cyan-400/25 dark:text-cyan-200"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

const QUICK_CHIPS = ['binary search', 'deadlock', 'sql', 'tcp', 'k8s', 'xss', 'dp'];

export function SearchModal({
  open,
  onClose,
  onSelectTopic,
  ui,
}: {
  open: boolean;
  onClose: () => void;
  onSelectTopic: (subjectId: string, topicId: string) => void;
  ui: UiStrings;
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

  const results = useMemo(() => smartSearchCurriculum(query), [query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown' && results.length > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % results.length);
      }
      if (e.key === 'ArrowUp' && results.length > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + results.length) % results.length);
      }
      if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        const hit = results[activeIdx];
        onSelectTopic(hit.subject.id, hit.topic.id);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, results, activeIdx, onSelectTopic]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 px-4 pt-20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-surface animate-modal-in w-full max-w-2xl overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/50 px-5 py-4 dark:border-sky-400/15">
          <Search className="h-5 w-5 shrink-0 text-sky-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[440px] overflow-y-auto p-3">
          {!query.trim() ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Smart Search understands synonyms and typos—try <span className="font-mono text-sky-400">algo</span>,{' '}
                <span className="font-mono text-sky-400">db</span>, or{' '}
                <span className="font-mono text-sky-400">binry serch</span>.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className="rounded-xl bg-slate-100/80 px-3 py-1.5 font-mono text-xs text-slate-700 transition-colors hover:bg-sky-500/15 hover:text-sky-600 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:text-sky-300"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No lessons matched “{query}”. Try a shorter keyword or shortcut like <span className="font-mono text-sky-400">os</span>,{' '}
              <span className="font-mono text-sky-400">dsa</span>, or{' '}
              <span className="font-mono text-sky-400">web</span>.
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {results.map((hit, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={`${hit.subject.id}:${hit.topic.id}`}
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      onSelectTopic(hit.subject.id, hit.topic.id);
                      onClose();
                    }}
                    className={`group flex items-center justify-between gap-4 rounded-2xl px-4 py-3 text-left transition-colors ${
                      selected ? 'bg-sky-500/15' : 'hover:bg-sky-500/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{hit.subject.shortTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>{hit.topic.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-600 dark:text-sky-400">{hit.matchReason}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{hit.matchPercent}% match</span>
                      </div>
                      <div className="mt-0.5 truncate font-medium text-slate-900 dark:text-white">
                        {highlightText(hit.topic.title, query)}
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {highlightText(hit.snippet, query)}
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        selected ? 'translate-x-1 text-sky-400' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

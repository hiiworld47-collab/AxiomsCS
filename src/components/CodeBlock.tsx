import { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import type { CodeSnippet } from '../types/curriculum';
import type { UiStrings } from '../data/i18n';

export function CodeBlock({
  snippets,
  onRunInPlayground,
  ui,
}: {
  snippets: CodeSnippet[];
  onRunInPlayground?: (lang: 'python' | 'javascript', code: string) => void;
  ui: UiStrings;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const current = snippets[Math.min(activeIdx, snippets.length - 1)];
  if (!current) return null;

  const canRun =
    onRunInPlayground && (current.language === 'python' || current.language === 'javascript');

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-[#070d1b] text-slate-100 shadow-[0_24px_56px_-26px_rgba(0,0,0,0.75)] ring-1 ring-sky-400/15">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b1326]/90 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Code language">
          {snippets.map((snip, idx) => (
            <button
              key={`${snip.language}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              onClick={() => setActiveIdx(idx)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                idx === activeIdx
                  ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {snip.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canRun && (
            <button
              type="button"
              onClick={() =>
                onRunInPlayground(current.language as 'python' | 'javascript', current.code)
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-300 ring-1 ring-cyan-400/30 transition-colors hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{ui.runInPlayground}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-teal-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? ui.copied : ui.copyCode}</span>
          </button>
        </div>
      </div>

      {current.explanation && (
        <p className="border-b border-white/5 bg-[#091121] px-5 py-2.5 text-xs text-slate-400">
          {current.explanation}
        </p>
      )}

      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-sky-100/95">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}

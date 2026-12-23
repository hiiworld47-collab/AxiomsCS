import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function renderInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded-md bg-slate-200/75 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-900 dark:bg-slate-800 dark:text-blue-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function AiCodeFence({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 dark:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
        <span className="font-mono">{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">{code}</pre>
    </div>
  );
}

export function MarkdownLite({ content }: { content: string }) {
  const blocks = content.split(/```(\w*)\n([\s\S]*?)```/g);
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < blocks.length; i++) {
    if (i % 3 === 0) {
      const text = blocks[i];
      if (!text.trim()) continue;
      const lines = text.split('\n');
      lines.forEach((line, li) => {
        const trimmed = line.trim();
        if (!trimmed) {
          elements.push(<div key={`${i}-${li}-sp`} className="h-2" />);
          return;
        }
        if (trimmed.startsWith('### ')) {
          elements.push(
            <h4 key={`${i}-${li}`} className="mt-3 mb-1 font-display text-sm font-semibold text-slate-900 dark:text-white">
              {renderInline(trimmed.slice(4))}
            </h4>
          );
        } else if (trimmed.startsWith('## ')) {
          elements.push(
            <h3 key={`${i}-${li}`} className="mt-3 mb-1 font-display text-base font-semibold text-slate-900 dark:text-white">
              {renderInline(trimmed.slice(3))}
            </h3>
          );
        } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          elements.push(
            <div key={`${i}-${li}`} className="flex gap-2 pl-1 text-sm leading-relaxed">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        } else if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s(.*)$/);
          elements.push(
            <div key={`${i}-${li}`} className="flex gap-2 pl-1 text-sm leading-relaxed">
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                {match?.[1]}
              </span>
              <span>{renderInline(match?.[2] ?? trimmed)}</span>
            </div>
          );
        } else {
          elements.push(
            <p key={`${i}-${li}`} className="text-sm leading-relaxed">
              {renderInline(trimmed)}
            </p>
          );
        }
      });
    } else if (i % 3 === 1) {
      const lang = blocks[i];
      const code = blocks[i + 1] ?? '';
      elements.push(<AiCodeFence key={`code-${i}`} lang={lang} code={code.trimEnd()} />);
      i += 1;
    }
  }

  return <div className="space-y-1 text-slate-700 dark:text-slate-200">{elements}</div>;
}

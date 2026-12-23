import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Sparkles, Terminal } from 'lucide-react';
import { PLAYGROUND_TEMPLATES } from '../data/curriculum';
import type { UiStrings } from '../data/i18n';

interface PyodideLike {
  setStdout: (opts: { batched: (line: string) => void }) => void;
  setStderr: (opts: { batched: (line: string) => void }) => void;
  runPythonAsync: (code: string) => Promise<unknown>;
}

// Simple safe React syntax highlighter for live terminal overlay (no dangerouslySetInnerHTML)
function highlightCodeLines(code: string, lang: 'python' | 'javascript') {
  const pyKeywords = new Set([
    'def', 'return', 'for', 'in', 'while', 'if', 'elif', 'else', 'from', 'import', 'as', 'class', 'and', 'or', 'not', 'None', 'True', 'False', 'range', 'len', 'min', 'max', 'sum', 'print',
  ]);
  const jsKeywords = new Set([
    'function', 'return', 'const', 'let', 'var', 'for', 'of', 'in', 'while', 'if', 'else', 'new', 'class', 'constructor', 'true', 'false', 'null', 'Math', 'Array', 'Set', 'console',
  ]);
  const kw = lang === 'python' ? pyKeywords : jsKeywords;

  return code.split('\n').map((line, li) => {
    const commentIdx = lang === 'python' ? line.indexOf('#') : line.indexOf('//');
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

    const tokens = codePart.split(/("[^"]*"|'[^']*'|`[^`]*`|\b\d+\b|\b[a-zA-Z_]\w*\b)/g);

    return (
      <div key={li} className="min-h-[1.5rem]">
        {tokens.map((tok, ti) => {
          if (!tok) return null;
          if (/^["'`]/.test(tok)) {
            return (
              <span key={ti} className="text-emerald-300">
                {tok}
              </span>
            );
          }
          if (/^\d+$/.test(tok)) {
            return (
              <span key={ti} className="text-amber-300">
                {tok}
              </span>
            );
          }
          if (kw.has(tok)) {
            return (
              <span key={ti} className="text-cyan-300">
                {tok}
              </span>
            );
          }
          return (
            <span key={ti} className="text-slate-100">
              {tok}
            </span>
          );
        })}
        {commentPart && <span className="text-slate-500">{commentPart}</span>}
        {line === '' ? '\u00A0' : null}
      </div>
    );
  });
}

function runJsInWorker(code: string): Promise<{ output: string; error: string | null; ms: number }> {
  return new Promise((resolve) => {
    const started = performance.now();
    const workerSource = `
      self.onmessage = function(ev) {
        const logs = [];
        const fmt = (v) => {
          if (typeof v === 'object' && v !== null) {
            try { return JSON.stringify(v); } catch { return String(v); }
          }
          return String(v);
        };
        const fakeConsole = {
          log: (...args) => logs.push(args.map(fmt).join(' ')),
          warn: (...args) => logs.push('Warning: ' + args.map(fmt).join(' ')),
          error: (...args) => logs.push('Error: ' + args.map(fmt).join(' ')),
        };
        try {
          const fn = new Function('console', ev.data);
          const result = fn(fakeConsole);
          if (result !== undefined) logs.push(fmt(result));
          self.postMessage({ output: logs.join('\\n'), error: null });
        } catch (err) {
          self.postMessage({ output: logs.join('\\n'), error: err && err.message ? err.message : String(err) });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ output: '', error: 'Execution timed out (3s limit). Check for infinite loops.', ms: Math.round(performance.now() - started) });
    }, 3000);

    worker.onmessage = (ev: MessageEvent<{ output: string; error: string | null }>) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ output: ev.data.output, error: ev.data.error, ms: Math.round(performance.now() - started) });
    };

    worker.postMessage(code);
  });
}

let cachedPyodidePromise: Promise<PyodideLike> | null = null;

function loadPyodideEngine(): Promise<PyodideLike> {
  if (cachedPyodidePromise) return cachedPyodidePromise;

  cachedPyodidePromise = new Promise((resolve, reject) => {
    const win = window as unknown as {
      loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideLike>;
    };

    const boot = () => {
      if (!win.loadPyodide) {
        reject(new Error('Python WebAssembly runtime could not initialize.'));
        return;
      }
      win
        .loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/' })
        .then(resolve)
        .catch(reject);
    };

    if (win.loadPyodide) {
      boot();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js';
    script.async = true;
    script.onload = boot;
    script.onerror = () => {
      cachedPyodidePromise = null;
      reject(new Error('Unable to download Python runtime (check internet connection). You can switch to JavaScript to run instantly offline!'));
    };
    document.head.appendChild(script);
  });

  return cachedPyodidePromise;
}

export function PlaygroundView({
  initialLang,
  initialCode,
  onAskAiWithCode,
  ui,
}: {
  initialLang?: 'python' | 'javascript';
  initialCode?: string;
  onAskAiWithCode: (prompt: string) => void;
  ui: UiStrings;
}) {
  const [lang, setLang] = useState<'python' | 'javascript'>(initialLang ?? 'javascript');
  const [templateId, setTemplateId] = useState(PLAYGROUND_TEMPLATES[0].id);
  const [code, setCode] = useState(
    initialCode ?? PLAYGROUND_TEMPLATES[0][initialLang ?? 'javascript']
  );
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    if (initialLang && initialCode) {
      setLang(initialLang);
      setCode(initialCode);
      setOutput('');
      setError(null);
    }
  }, [initialLang, initialCode]);

  const handleTemplateSelect = (id: string) => {
    const tpl = PLAYGROUND_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setTemplateId(id);
    setCode(tpl[lang]);
    setOutput('');
    setError(null);
    setElapsedMs(null);
  };

  const handleLangSwitch = (next: 'python' | 'javascript') => {
    setLang(next);
    const tpl = PLAYGROUND_TEMPLATES.find((t) => t.id === templateId);
    if (tpl) setCode(tpl[next]);
    setOutput('');
    setError(null);
    setElapsedMs(null);
  };

  const handleRun = async () => {
    setRunning(true);
    setOutput('');
    setError(null);
    setElapsedMs(null);

    try {
      if (lang === 'javascript') {
        const res = await runJsInWorker(code);
        setOutput(res.output);
        setError(res.error);
        setElapsedMs(res.ms);
      } else {
        setOutput('Loading Python 3 runtime (first run only)...');
        const pyodide = await loadPyodideEngine();
        const started = performance.now();
        const stdoutLines: string[] = [];
        const stderrLines: string[] = [];
        pyodide.setStdout({ batched: (line) => stdoutLines.push(line) });
        pyodide.setStderr({ batched: (line) => stderrLines.push(line) });
        await pyodide.runPythonAsync(code);
        setOutput(stdoutLines.join('\n') || '(Finished with no printed output)');
        setError(stderrLines.length ? stderrLines.join('\n') : null);
        setElapsedMs(Math.round(performance.now() - started));
      }
    } catch (err) {
      setOutput('');
      setError(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="animate-page-enter mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            {ui.playgroundTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {ui.playgroundSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-2xl bg-slate-200/60 p-1 dark:bg-slate-900/80" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={lang === 'javascript'}
            onClick={() => handleLangSwitch('javascript')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              lang === 'javascript'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500/20 dark:text-cyan-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            JavaScript
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === 'python'}
            onClick={() => handleLangSwitch('python')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              lang === 'python'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500/20 dark:text-cyan-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Python 3
          </button>
        </div>
      </div>

      {/* Starter Template Strip */}
      <div className="mt-6 flex flex-wrap gap-2">
        {PLAYGROUND_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => handleTemplateSelect(tpl.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              templateId === tpl.id
                ? 'bg-sky-500/20 text-blue-700 ring-1 ring-sky-400/40 dark:text-sky-200'
                : 'glass-surface text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {tpl.title}
          </button>
        ))}
      </div>

      {/* Split Futuristic Coding Terminal */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl bg-[#050a16] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.85)] ring-1 ring-sky-400/20 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a1224] px-5 py-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-sky-300">
              <Terminal className="h-4 w-4" />
              <span>{lang === 'python' ? 'main.py' : 'main.js'}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onAskAiWithCode(
                    `Explain this ${lang} code step by step and suggest its time/space complexity:\n\n\`\`\`${lang}\n${code}\n\`\`\``
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>Explain</span>
              </button>
              <button
                type="button"
                onClick={() => void handleRun()}
                disabled={running}
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{running ? ui.running : ui.runCode}</span>
              </button>
            </div>
          </div>

          <div className="relative h-[400px] overflow-hidden font-mono text-[13px] leading-[1.5rem]">
            <pre
              ref={preRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden p-5 whitespace-pre-wrap break-words"
            >
              {highlightCodeLines(code, lang)}
            </pre>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onScroll={(e) => {
                if (preRef.current) {
                  preRef.current.scrollTop = e.currentTarget.scrollTop;
                  preRef.current.scrollLeft = e.currentTarget.scrollLeft;
                }
              }}
              spellCheck={false}
              aria-label={`${lang} code editor`}
              className="absolute inset-0 h-full w-full resize-none bg-transparent p-5 font-mono text-[13px] leading-[1.5rem] text-transparent caret-cyan-300 focus:outline-none whitespace-pre-wrap break-words"
            />
          </div>
        </div>

        {/* Output Terminal */}
        <div className="flex flex-col overflow-hidden rounded-3xl bg-[#040812] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.85)] ring-1 ring-sky-400/20 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0a1224] px-5 py-3">
            <span className="font-mono text-xs text-slate-300">
              {ui.outputLabel}
              {elapsedMs !== null ? ` · ${elapsedMs} ms` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                setOutput('');
                setError(null);
                setElapsedMs(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{ui.clearOutput}</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 font-mono text-[13px] leading-relaxed">
            {!output && !error ? (
              <p className="text-slate-500">Click “{ui.runCode}” to execute your code.</p>
            ) : (
              <>
                {output && (
                  <pre className="whitespace-pre-wrap text-emerald-300">{output}</pre>
                )}
                {error && (
                  <pre className="mt-3 whitespace-pre-wrap text-rose-300">{error}</pre>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Trash2, X } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import { MarkdownLite } from './MarkdownLite';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function AiAssistantDrawer({
  open,
  onClose,
  languageName,
  subjectTitle,
  topicTitle,
  prefillPrompt,
  onClearPrefill,
  ui,
}: {
  open: boolean;
  onClose: () => void;
  languageName: string;
  subjectTitle?: string;
  topicTitle?: string;
  prefillPrompt?: string;
  onClearPrefill: () => void;
  ui: UiStrings;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open && prefillPrompt) {
      setInput(prefillPrompt);
      onClearPrefill();
    }
  }, [open, prefillPrompt, onClearPrefill]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    const assistantId = `a-${Date.now()}`;

    setMessages([...nextHistory, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          language: languageName,
          subjectTitle,
          topicTitle,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({ error: 'Request failed.' }));
        throw new Error(errBody.error || `Error ${res.status}`);
      }

      if (!res.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let acc = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const chunk of events) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload) as { text?: string; error?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              acc += parsed.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m))
              );
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && innerErr.message) {
              setError(innerErr.message);
            }
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI tutor right now.';
      setError(msg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.trim().length > 0));
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceCommand = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Voice commands are not supported in this browser. Try Chrome or Edge.');
      return;
    }

    setError(null);
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        const lower = transcript.toLowerCase();
        if (lower.includes('explain this topic') && topicTitle) {
          void sendMessage(`Explain "${topicTitle}" in very simple step-by-step language.`);
        } else {
          void sendMessage(transcript);
        }
      }
    };
    rec.onerror = () => {
      setListening(false);
      setError('Could not capture voice input. Please check microphone permissions.');
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const starters = topicTitle
    ? [
        `Explain "${topicTitle}" simply step by step`,
        `Give me a real-world analogy for ${topicTitle}`,
        `Common interview questions about ${topicTitle}`,
      ]
    : [
        'Explain virtual memory like I am a beginner',
        'Compare TCP vs UDP with examples',
        'How does Dynamic Programming work step by step?',
      ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="glass-surface animate-drawer-in flex h-full w-full max-w-lg flex-col rounded-none sm:rounded-l-3xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="AI Study Tutor"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/60 px-6 py-5 dark:border-sky-400/15">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {ui.aiTutorTitle}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {ui.aiTutorSubtitle} · {languageName}
              {topicTitle ? ` · ${topicTitle}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                aria-label="Clear chat"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              aria-label="Close AI tutor"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Ask anything about Computer Science—or tap the microphone and say{' '}
                <span className="font-medium text-sky-600 dark:text-sky-400">
                  “Explain this topic”
                </span>
                .
              </p>
              <div className="flex flex-col gap-2">
                {starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void sendMessage(s)}
                    className="rounded-2xl bg-slate-100/80 px-4 py-3 text-left text-xs font-medium text-slate-700 transition-all hover:bg-sky-500/15 hover:text-blue-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-sky-500/15 dark:hover:text-sky-300"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? 'ml-auto max-w-[85%] rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm text-white shadow-[0_10px_28px_-12px_rgba(34,211,238,0.55)]'
                      : 'rounded-2xl bg-slate-100/80 px-4 py-3.5 dark:bg-slate-900/80'
                  }
                >
                  {msg.role === 'user' ? (
                    msg.content
                  ) : msg.content ? (
                    <MarkdownLite content={msg.content} />
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-sky-300">Thinking step by step...</span>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-2xl bg-rose-500/10 px-4 py-3 text-xs text-rose-700 ring-1 ring-rose-400/30 dark:text-rose-200">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="border-t border-slate-200/60 p-4 dark:border-sky-400/15"
        >
          <div className="flex items-center gap-2 rounded-2xl bg-slate-100/90 p-2 dark:bg-slate-900/90">
            <button
              type="button"
              onClick={toggleVoiceCommand}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                listening
                  ? 'bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.6)]'
                  : 'text-slate-600 hover:bg-slate-200/80 dark:text-sky-300 dark:hover:bg-slate-800'
              }`}
              aria-label={listening ? 'Stop voice listening' : 'Speak voice command'}
              title="Voice command"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Listening...' : ui.aiPlaceholder}
              className="w-full bg-transparent px-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-glow inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 text-xs font-semibold text-white disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ui.send}</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}

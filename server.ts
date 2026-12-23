import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/assistant', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const { messages, language, subjectTitle, topicTitle } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please provide a question to ask the AI tutor.' });
      return;
    }

    const lastMessage = String(messages[messages.length - 1]?.content ?? '').trim();
    if (!lastMessage) {
      res.status(400).json({ error: 'Question cannot be empty.' });
      return;
    }

    const langLabel = typeof language === 'string' && language.trim() ? language.trim() : 'English';
    const contextLines: string[] = [];
    if (subjectTitle) contextLines.push(`Current subject: ${String(subjectTitle)}`);
    if (topicTitle) contextLines.push(`Current topic: ${String(topicTitle)}`);

    const systemInstruction = [
      `You are a friendly, clear, and deeply knowledgeable Computer Science tutor inside AxiomCS.`,
      `Always respond in ${langLabel}. Keep technical identifiers, syntax, and code snippets accurate in standard programming syntax while explaining every idea in very simple, beginner-friendly language.`,
      `Structure explanations step by step:`,
      `1. Give a simple 1-2 sentence intuition or real-world analogy.`,
      `2. Break the concept down into clear numbered steps.`,
      `3. Include a concise code snippet, formula, or worked example when helpful.`,
      `4. End with one quick tip or common interview/exam pitfall.`,
      `Use clean Markdown headings, bold key terms, bullet lists, and fenced code blocks with language tags.`,
      contextLines.length ? contextLines.join('\n') : '',
    ]
      .filter(Boolean)
      .join('\n');

    const conversationTranscript = messages
      .slice(-10)
      .map((m: { role?: string; content?: string }) => {
        const speaker = m?.role === 'assistant' ? 'Tutor' : 'Student';
        return `${speaker}: ${String(m?.content ?? '').slice(0, 4000)}`;
      })
      .join('\n\n');

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    try {
      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: conversationTranscript,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
        }
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach the AI tutor right now.';
      console.error('AI assistant error:', message);
      if (!res.headersSent) {
        res.status(500).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
      }
    }
  });

  app.post('/api/translate', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for live lesson translation.',
      });
      return;
    }

    const { targetLanguage, topic } = req.body ?? {};
    if (!targetLanguage || !topic || typeof topic !== 'object') {
      res.status(400).json({ error: 'Missing targetLanguage or topic payload.' });
      return;
    }

    const payload = {
      title: String(topic.title ?? ''),
      summary: String(topic.summary ?? ''),
      analogy: String(topic.analogy ?? ''),
      sections: Array.isArray(topic.sections)
        ? topic.sections.map((s: { heading?: string; body?: string; bullets?: string[] }) => ({
            heading: String(s.heading ?? ''),
            body: String(s.body ?? ''),
            bullets: Array.isArray(s.bullets) ? s.bullets.map((b) => String(b)) : [],
          }))
        : [],
      keyPoints: Array.isArray(topic.keyPoints) ? topic.keyPoints.map((k: string) => String(k)) : [],
    };

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Translate the following Computer Science lesson JSON accurately into ${String(targetLanguage)}. Keep explanations very simple and natural for students. Keep standard English technical acronyms (like CPU, SQL, TCP/IP, DFS, O(log n)) alongside the translated prose where natural. Return strictly valid JSON with the exact same structure.\n\n${JSON.stringify(payload)}`,
        system_instruction:
          'You are an expert multilingual Computer Science educator. Translate accurately and simply while preserving JSON structure.',
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              summary: { type: 'string' },
              analogy: { type: 'string' },
              sections: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    heading: { type: 'string' },
                    body: { type: 'string' },
                    bullets: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                  },
                  required: ['heading', 'body', 'bullets'],
                },
              },
              keyPoints: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['title', 'summary', 'analogy', 'sections', 'keyPoints'],
          },
        },
        store: false,
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Empty translation response from Gemini.' });
        return;
      }

      const translated = JSON.parse(raw);
      res.json({ translated });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Translation request failed.';
      console.error('Translation error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AxiomCS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

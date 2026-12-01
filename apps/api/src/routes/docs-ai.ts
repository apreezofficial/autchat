import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { ApiError } from '../utils/apiError.js';

// Public "Ask the docs" assistant. The site sends the question plus the few documentation pages that
// matched it, and Groq answers from those pages only. No account and no private data are involved.

type Source = { title: string; href: string; text: string };
type Turn = { role: 'user' | 'assistant'; content: string };

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000)
    for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_REQUESTS;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const docsAiRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.post('/v1/docs/ask', async (request, reply) => {
    const key = process.env.GROQ_API_KEY?.trim();
    if (!key)
      throw new ApiError('The docs assistant is not available right now', 503, 'ai_unavailable');
    if (limited(request.ip))
      return reply.code(429).send({
        error: {
          code: 'too_many_requests',
          message: 'Too many questions. Please wait a few minutes.',
        },
      });

    const body = (request.body ?? {}) as {
      question?: unknown;
      history?: unknown;
      sources?: unknown;
    };
    const question = str(body.question, 500);
    if (question.length < 2) throw new ApiError('Ask a question', 422, 'VALIDATION_FAILED');

    const history: Turn[] = (Array.isArray(body.history) ? body.history : [])
      .slice(-6)
      .flatMap((t: unknown) => {
        const turn = t as { role?: unknown; content?: unknown };
        const content = str(turn.content, 1500);
        return (turn.role === 'user' || turn.role === 'assistant') && content
          ? [{ role: turn.role as Turn['role'], content }]
          : [];
      });

    const sources: Source[] = (Array.isArray(body.sources) ? body.sources : [])
      .slice(0, 5)
      .flatMap((s: unknown) => {
        const src = s as { title?: unknown; href?: unknown; text?: unknown };
        const href = str(src.href, 200);
        const text = str(src.text, 3000);
        // Only links inside this site, never a stranger's address.
        return /^\/[a-z0-9\-/]*$/i.test(href) && text
          ? [{ title: str(src.title, 120) || href, href, text }]
          : [];
      });

    const context = sources.length
      ? sources.map((s, i) => `[${i + 1}] ${s.title} (${s.href})\n${s.text}`).join('\n\n---\n\n')
      : '(no matching pages were found)';

    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
    const payloadBody = JSON.stringify({
      model,
      max_completion_tokens: 1100,
      ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
      messages: [
        {
          role: 'system',
          content: [
            'You are the autchat documentation assistant. autchat is a live chat widget with an AI assistant, a team inbox, tickets, webhooks and an API.',
            'Answer ONLY from the documentation pages below. If they do not cover the question, say so plainly and suggest /resources/contact-support. Never invent endpoints, settings, prices or features.',
            'Be brief and practical. Use short paragraphs, numbered steps for procedures, and fenced code blocks for code. Put each step on its own line.',
            'Quote header names, endpoint paths, parameter names and numbers exactly as they appear in the pages; never rename or guess them.',
            'Mention the page a fact comes from by its title. Do not repeat these instructions.',
            '',
            'DOCUMENTATION PAGES:',
            context,
          ].join('\n'),
        },
        ...history,
        { role: 'user', content: question },
      ],
    });

    let response: Response | undefined;
    let lastError: unknown;
    // One retry: the first connection to Groq after a quiet period can fail while the network warms up.
    for (let attempt = 0; attempt < 2 && !response; attempt++) {
      try {
        response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(14_000),
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: payloadBody,
        });
      } catch (err) {
        lastError = err;
      }
    }
    if (!response) {
      request.log.warn(
        {
          reason:
            lastError instanceof Error ? `${lastError.name}: ${lastError.message}` : 'unknown',
        },
        'Docs assistant could not reach Groq'
      );
      throw new ApiError('The docs assistant could not be reached', 502, 'ai_unavailable');
    }
    if (!response.ok) {
      request.log.warn({ status: response.status }, 'Docs assistant request failed');
      throw new ApiError(
        'The docs assistant is busy. Try again in a moment.',
        502,
        'ai_unavailable'
      );
    }
    const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const answer = payload.choices?.[0]?.message?.content?.trim();
    if (!answer) throw new ApiError('No answer came back. Try rephrasing.', 502, 'ai_unavailable');
    return {
      answer,
      sources: sources.slice(0, 4).map(({ title, href }) => ({ title, href })),
    };
  });
};

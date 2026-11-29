import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { chatMessages, chatRecords } from '../db/schema.js';
import { addMessage } from '../routes/chat/messages.js';

export async function replyWithGroq(
  tenantId: string,
  conversation: typeof chatRecords.$inferSelect,
  messageId: string
) {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key || conversation.data.mode !== 'ai' || conversation.data.status !== 'open') return null;
  const assistants = await db
    .select()
    .from(chatRecords)
    .where(and(eq(chatRecords.kind, 'ai-assistants'), eq(chatRecords.tenantId, tenantId)))
    .orderBy(desc(chatRecords.updatedAt));
  const assistant = assistants.find(
    ({ id, data }) =>
      data.status === 'active' && (!conversation.data.agent_id || conversation.data.agent_id === id)
  );
  if (!assistant) return null;
  const replyId = `assistant:${messageId}`;
  const existing = await db.query.chatMessages.findFirst({
    where: and(
      eq(chatMessages.conversationId, conversation.id),
      eq(chatMessages.clientMsgId, replyId)
    ),
  });
  if (existing) return { id: existing.id, text: existing.text };
  const history = await db
    .select()
    .from(chatMessages)
    .where(
      and(eq(chatMessages.conversationId, conversation.id), eq(chatMessages.tenantId, tenantId))
    )
    .orderBy(desc(chatMessages.seq))
    .limit(16);

  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
  const result = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(8_000),
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      // Reasoning models spend part of this budget thinking, so leave room for the answer.
      max_completion_tokens: 800,
      ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
      messages: [
        {
          role: 'system',
          content: [
            'You are a customer support assistant. Do not claim to have performed actions or accessed account information. If unsure, say so.',
            'Keep answers concise. Follow these workspace instructions when applicable:',
            String(assistant.data.instructions ?? '').slice(0, 10000),
          ].join('\n'),
        },
        ...history
          .reverse()
          .filter((row) => row.contentType === 'text' && ['ai', 'visitor'].includes(row.senderType))
          .map((row) => ({
            role: row.senderType === 'ai' ? 'assistant' : 'user',
            content: row.text.slice(0, 3000),
          })),
      ],
    }),
  });
  if (!result.ok) throw new Error(`Groq returned HTTP ${result.status}`);
  const payload = (await result.json()) as { choices?: { message?: { content?: string } }[] };
  const answer = payload.choices?.[0]?.message?.content?.trim();
  if (!answer) return null;
  return addMessage(
    tenantId,
    conversation.id,
    { text: answer, client_msg_id: replyId },
    'ai',
    assistant.id
  );
}

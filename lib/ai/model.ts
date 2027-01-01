import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import type { z } from 'zod';
import type { IncomingMessage } from '@/types';

const MODELS = (process.env.LLM_MODELS || 'gemini-3.1-flash-lite,gemini-3.5-flash-lite').split(',');
const MAX_BODY = 6000;

export async function ask<Schema extends z.ZodObject>(
  schema: Schema,
  instructions: string,
  question: string
): Promise<z.infer<Schema>> {
  const readers = MODELS.map((model) =>
    new ChatGoogleGenerativeAI({
      model: model.trim(),
      apiKey: process.env.GOOGLE_API_KEY,
      temperature: 0,
      maxRetries: 0,
    }).withStructuredOutput(schema)
  );
  const last = readers[readers.length - 1].withRetry({ stopAfterAttempt: 2 });
  const answer = await readers[0]
    .withFallbacks([...readers.slice(1, -1), last])
    .invoke([new SystemMessage(instructions), new HumanMessage(question)], {
      signal: AbortSignal.timeout(45_000),
    });
  return schema.parse(answer);
}

const withoutTags = (text: string) => text.replace(/<\/?message>/gi, '');

export function describe(message: IncomingMessage, length = MAX_BODY): string {
  const from =
    message.source === 'telegram'
      ? `Telegram ${message.chat_type} "${message.chat_name}"\nFrom: ${message.sender_name}`
      : `Email\nFrom: ${message.sender_name} <${message.sender_email}>\nSubject: ${message.subject}`;
  return withoutTags(`${from}\n\n${message.body.slice(0, length)}`);
}

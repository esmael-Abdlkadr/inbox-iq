import 'server-only';
import { readMessage } from '@/lib/ai/read';
import { HttpError } from '@/lib/http';
import { listActiveRules } from '@/lib/rulebook';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { Analysis, Draft, IncomingMessage, Message, MessageCategory } from '@/types';

const LIST_SIZE = 200;
export const COLUMNS =
  'id, user_id, source, gmail_id, telegram_msg_id, chat_type, chat_name, sender_email, sender_name, sender_username, subject, body, category, reading, draft, status, snoozed_until, answer, handled_at, moved_by_you, reply_to, processed_at, created_at';

type Change = Partial<{
  category: MessageCategory;
  reading: Analysis['reading'];
  draft: Draft | null;
  status: Message['status'];
  snoozed_until: string | null;
  answer: string | null;
  handled_at: string | null;
  moved_by_you: boolean;
  processed_at: string;
}>;

export async function listMessages(): Promise<Message[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('emails')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
    .limit(LIST_SIZE);
  if (error) throw new Error(`Could not load messages: ${error.message}`);
  return data as unknown as Message[];
}

export async function requireMessage(id: string): Promise<Message> {
  const supabase = await createClient();
  const { data } = await supabase.from('emails').select(COLUMNS).eq('id', id).maybeSingle();
  if (!data) throw new HttpError(404, 'This message does not exist.');
  return data as unknown as Message;
}

export async function readHistory({ reply_to: id }: Message): Promise<string> {
  if (!id) return '';
  const before = await requireMessage(id).catch(() => null);
  return before ? `${before.sender_name} wrote:\n${before.body}\n\nYou answered:\n${before.answer ?? ''}` : '';
}

export async function tryTheAi<Result>(work: () => Promise<Result>): Promise<Result | null> {
  try {
    return await work();
  } catch (error) {
    console.error('The AI did not answer:', error instanceof Error ? error.message.slice(0, 300) : error);
    return null;
  }
}

export async function requireTheAi<Result>(work: () => Promise<Result>): Promise<Result> {
  const result = await tryTheAi(work);
  if (result === null) throw new HttpError(503, 'The AI is busy right now. Please try again in a minute.');
  return result;
}

export async function analyze(message: IncomingMessage): Promise<Analysis> {
  return readMessage(message, await listActiveRules());
}

export async function addMessage(
  userId: string,
  message: IncomingMessage & { reply_to?: string },
  analysis: Analysis | null
): Promise<string> {
  const { data, error } = await createAdminClient()
    .from('emails')
    .insert({ ...message, user_id: userId, ...(analysis && readFields(analysis)) })
    .select('id')
    .single();
  if (error) throw new Error(`Could not save the message: ${error.message}`);
  return data.id;
}

export async function changeMessages(userId: string, ids: string[], change: Change): Promise<Message[]> {
  const { data, error } = await createAdminClient()
    .from('emails')
    .update(change)
    .in('id', ids)
    .eq('user_id', userId)
    .select(COLUMNS);
  if (error) throw new Error(`Could not save the message: ${error.message}`);
  return data as unknown as Message[];
}

export const readFields = (analysis: Analysis) => ({
  ...analysis,
  moved_by_you: false,
  processed_at: new Date().toISOString(),
});

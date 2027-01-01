import 'server-only';
import { takeOne } from '@/lib/limits';
import { addMessage, analyze, tryTheAi } from '@/lib/messages';
import { createAdminClient } from '@/lib/supabase/admin';
import type { IncomingMessage } from '@/types';

export interface SyncResult {
  added: number;
  skipped: number;
  unsorted: number;
}

async function knownIds(userId: string, column: 'gmail_id' | 'telegram_msg_id', ids: string[]) {
  const { data, error } = await createAdminClient()
    .from('emails')
    .select(column)
    .eq('user_id', userId)
    .in(column, ids);
  if (error) throw new Error(`Could not check old messages: ${error.message}`);
  return new Set(data.map((row) => (row as Record<string, string>)[column]));
}

export async function addNewMessages(
  userId: string,
  column: 'gmail_id' | 'telegram_msg_id',
  messages: IncomingMessage[],
  request: Request
): Promise<SyncResult> {
  const known = await knownIds(userId, column, messages.map((message) => message[column] ?? ''));
  const fresh = messages.filter((message) => !known.has(message[column] ?? ''));
  let unsorted = 0;

  for (const message of fresh) {
    await takeOne('sort', request);
    const analysis = await tryTheAi(() => analyze(message));
    if (!analysis) unsorted += 1;
    await addMessage(userId, message, analysis);
  }
  return { added: fresh.length, skipped: known.size, unsorted };
}

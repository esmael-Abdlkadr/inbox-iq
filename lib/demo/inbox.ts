import 'server-only';
import { COLUMNS } from '@/lib/messages';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Analysis, Draft, IncomingMessage, Message } from '@/types';
import arrivals from './arrivals.json';
import { fillDates } from './dates.ts';
import inbox from './inbox.json';
import notes from './notes.json';
import results from './results.json';

const HOUR = 60 * 60 * 1000;
const ARRIVE_AT_ONCE = 3;

type Result = Analysis & { draft: Draft | null };

const EMPTY = {
  chat_type: null,
  chat_name: null,
  sender_username: null,
  category: null,
  reading: null,
  draft: null,
  processed_at: null,
};

export async function fillDemoInbox(userId: string): Promise<void> {
  const now = Date.now();
  const answers = fillDates(results as unknown as Record<string, Result>, now);
  const rows = fillDates(inbox, now).map(({ hoursAgo, sorted, ...message }) => {
    const received = new Date(now - hoursAgo * HOUR).toISOString();
    const result = sorted === false ? null : answers[message.subject];
    return {
      ...EMPTY,
      ...(message as IncomingMessage),
      ...result,
      user_id: userId,
      created_at: received,
      processed_at: result ? received : null,
    };
  });

  const admin = createAdminClient();
  const saved = await Promise.all([
    admin.from('emails').insert(rows),
    admin.from('notes').insert(notes.map((text, index) => ({ user_id: userId, text, created_at: new Date(now + index).toISOString() }))),
  ]);
  const error = saved.find((answer) => answer.error)?.error;
  if (error) throw new Error(`Could not fill the demo inbox: ${error.message}`);
}

export async function letMessagesArrive(userId: string, known: string[]): Promise<Message[]> {
  const fresh = fillDates(arrivals, Date.now())
    .filter(({ sender_email }) => !known.includes(sender_email))
    .slice(0, ARRIVE_AT_ONCE)
    .map((message) => ({ ...EMPTY, ...(message as IncomingMessage), user_id: userId }));
  if (fresh.length === 0) return [];
  const { data, error } = await createAdminClient().from('emails').insert(fresh).select(COLUMNS);
  if (error) throw new Error(`Could not add messages: ${error.message}`);
  return data as unknown as Message[];
}

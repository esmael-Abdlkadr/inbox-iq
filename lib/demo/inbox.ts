import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Analysis, IncomingMessage } from '@/types';
import messages from './messages.json';
import results from './results.json';

const HOUR = 60 * 60 * 1000;

export async function fillDemoInbox(userId: string): Promise<void> {
  const analyses = results as Record<string, Analysis>;
  const rows = messages.map(({ hoursAgo, sorted, ...message }) => {
    const received = new Date(Date.now() - hoursAgo * HOUR).toISOString();
    const analysis = sorted === false ? null : analyses[message.subject];
    return {
      user_id: userId,
      created_at: received,
      processed_at: analysis ? received : null,
      ...emptyFields,
      ...(message as IncomingMessage),
      ...analysis,
    };
  });

  const { error } = await createAdminClient().from('emails').insert(rows);
  if (error) throw new Error(`Could not fill the demo inbox: ${error.message}`);
}

const emptyFields = {
  chat_type: null,
  chat_name: null,
  sender_username: null,
  category: null,
  confidence: null,
  reasoning: null,
  entities: null,
};

import 'server-only';
import { analyzeMessage } from '@/lib/ai/analyze';
import { HttpError } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { Analysis, IncomingMessage, Message } from '@/types';

const LIST_SIZE = 200;

export async function listMessages(): Promise<Message[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('emails')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(LIST_SIZE);
  if (error) throw new Error(`Could not load messages: ${error.message}`);
  return data;
}

export async function findMessage(id: string): Promise<Message | null> {
  const supabase = await createClient();
  const { data } = await supabase.from('emails').select('*').eq('id', id).maybeSingle();
  return data;
}

export async function requireMessage(id: string): Promise<Message> {
  const message = await findMessage(id);
  if (!message) throw new HttpError(404, 'This message does not exist.');
  return message;
}

export async function tryToAnalyze(message: IncomingMessage): Promise<Analysis | null> {
  try {
    return await analyzeMessage(message);
  } catch (error) {
    console.error('The AI did not answer:', error instanceof Error ? error.message : error);
    return null;
  }
}

export async function addMessage(
  userId: string,
  message: IncomingMessage,
  analysis: Analysis | null
): Promise<string> {
  const { data, error } = await createAdminClient()
    .from('emails')
    .insert({ ...message, user_id: userId, ...sortedFields(analysis) })
    .select('id')
    .single();
  if (error) throw new Error(`Could not save the message: ${error.message}`);
  return data.id;
}

export async function saveAnalysis(userId: string, id: string, analysis: Analysis): Promise<void> {
  const { error } = await createAdminClient()
    .from('emails')
    .update(sortedFields(analysis))
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new Error(`Could not save the result: ${error.message}`);
}

function sortedFields(analysis: Analysis | null) {
  return analysis ? { ...analysis, processed_at: new Date().toISOString() } : {};
}

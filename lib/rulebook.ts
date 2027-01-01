import 'server-only';
import { HttpError } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { Note, Rule } from '@/types';

const MOST = { notes: 30, rules: 20 };

export async function listNotes(): Promise<Note[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('notes').select('id, text').order('created_at').order('id');
  if (error) throw new Error(`Could not load the notes: ${error.message}`);
  return data;
}

export async function listRules(): Promise<Rule[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('rules')
    .select('id, text, category, active')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Could not load the rules: ${error.message}`);
  return data;
}

export const listActiveRules = async () => (await listRules()).filter(({ active }) => active);

async function add(table: 'notes' | 'rules', userId: string, row: Partial<Rule>, known: number): Promise<void> {
  if (known >= MOST[table]) throw new HttpError(422, `You can have up to ${MOST[table]} ${table}. Remove one first.`);
  const { error } = await createAdminClient().from(table).insert({ ...row, user_id: userId });
  if (error) throw new Error(`Could not save: ${error.message}`);
}

export const addNote = async (userId: string, text: string) =>
  add('notes', userId, { text }, (await listNotes()).length);

export const addRule = async (userId: string, rule: Pick<Rule, 'text' | 'category'>) =>
  add('rules', userId, rule, (await listRules()).length);

export async function switchRule(userId: string, id: string, active: boolean): Promise<void> {
  const { error } = await createAdminClient().from('rules').update({ active }).eq('id', id).eq('user_id', userId);
  if (error) throw new Error(`Could not change the rule: ${error.message}`);
}

export async function remove(table: 'notes' | 'rules', userId: string, id: string): Promise<void> {
  const { error } = await createAdminClient().from(table).delete().eq('id', id).eq('user_id', userId);
  if (error) throw new Error(`Could not remove it: ${error.message}`);
}

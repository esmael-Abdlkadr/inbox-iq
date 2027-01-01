import 'server-only';
import { createHmac } from 'node:crypto';
import { required } from '@/lib/env';
import { HttpError } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';

const LIMITS = {
  demo: { visitor: 6, everyone: 150, label: 'demo inboxes' },
  sort: { visitor: 20, everyone: 200, label: 'AI readings' },
  reply: { visitor: 15, everyone: 120, label: 'AI replies' },
  rule: { visitor: 8, everyone: 50, label: 'AI rule checks' },
  ask: { visitor: 12, everyone: 100, label: 'questions' },
  talk: { visitor: 8, everyone: 60, label: 'answers from customers' },
  safe: { visitor: 15, everyone: 130, label: 'letters to the safe' },
  guess: { visitor: 60, everyone: 3000, label: 'tries at the safe' },
};

export type Limited = keyof typeof LIMITS;

export function visitorKey(request: Request): string {
  const address = request.headers.get('x-real-ip') ?? 'local';
  return createHmac('sha256', required('SUPABASE_SECRET_KEY')).update(address).digest('hex').slice(0, 24);
}

export async function count(key: string): Promise<number> {
  const { data, error } = await createAdminClient().rpc('count_use', { use_key: key });
  if (error) throw new Error(`Could not count use: ${error.message}`);
  return data;
}

export async function takeOne(kind: Limited, request: Request): Promise<void> {
  const limit = LIMITS[kind];
  if ((await count(`${kind}:${visitorKey(request)}`)) > limit.visitor) {
    throw new HttpError(429, `You used your ${limit.visitor} free ${limit.label} for today. Please come back tomorrow.`);
  }
  if ((await count(`${kind}:everyone`)) > limit.everyone) {
    throw new HttpError(429, `All free ${limit.label} for today are used. Please come back tomorrow.`);
  }
}

export async function readCounts(keys: string[]): Promise<number[]> {
  const { data } = await createAdminClient()
    .from('usage_counters')
    .select('key, count')
    .eq('day', new Date().toISOString().slice(0, 10))
    .in('key', keys);
  return keys.map((key) => data?.find((row) => row.key === key)?.count ?? 0);
}

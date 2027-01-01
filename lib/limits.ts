import 'server-only';
import { createHmac } from 'node:crypto';
import { required } from '@/lib/env';
import { HttpError } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';

const LIMITS = {
  demo: { visitor: 6, everyone: 150, label: 'demo inboxes' },
  sort: { visitor: 20, everyone: 250, label: 'AI readings' },
  reply: { visitor: 12, everyone: 150, label: 'AI replies' },
  rule: { visitor: 10, everyone: 100, label: 'AI rule checks' },
};

function visitorKey(request: Request): string {
  const address = request.headers.get('x-real-ip') ?? 'local';
  return createHmac('sha256', required('SUPABASE_SECRET_KEY')).update(address).digest('hex').slice(0, 24);
}

async function count(key: string): Promise<number> {
  const { data, error } = await createAdminClient().rpc('count_use', { use_key: key });
  if (error) throw new Error(`Could not count use: ${error.message}`);
  return data;
}

export async function takeOne(kind: keyof typeof LIMITS, request: Request): Promise<void> {
  const limit = LIMITS[kind];
  if ((await count(`${kind}:${visitorKey(request)}`)) > limit.visitor) {
    throw new HttpError(429, `You used your ${limit.visitor} free ${limit.label} for today. Please come back tomorrow.`);
  }
  if ((await count(`${kind}:everyone`)) > limit.everyone) {
    throw new HttpError(429, `All free ${limit.label} for today are used. Please come back tomorrow.`);
  }
}

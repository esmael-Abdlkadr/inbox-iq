import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser, route } from '@/lib/http';
import { category, readInput } from '@/lib/input';
import { changeMessages, requireMessage } from '@/lib/messages';
import { createClient } from '@/lib/supabase/server';

type Context = RouteContext<'/api/messages/[id]'>;

const change = z.union(
  [
    z.object({ status: z.enum(['open', 'done']) }),
    z.object({ snoozed_until: z.iso.datetime() }),
    z.object({ category }),
  ],
  'This change is not possible.'
);

export const PATCH = route(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const wanted = await readInput(request, change);
  const { id } = await requireMessage((await params).id);
  const [message] = await changeMessages(user.id, [id], toChange(wanted));
  return NextResponse.json({ message });
});

function toChange(wanted: z.infer<typeof change>) {
  if ('category' in wanted) return { ...wanted, moved_by_you: true };
  if ('snoozed_until' in wanted) return wanted;
  const done = wanted.status === 'done';
  return {
    status: wanted.status,
    snoozed_until: null,
    handled_at: done ? new Date().toISOString() : null,
    ...(!done && { answer: null }),
  };
}

export const DELETE = route(async (_: Request, { params }: Context) => {
  await requireUser();
  const { id } = await requireMessage((await params).id);
  const supabase = await createClient();
  const { error } = await supabase.from('emails').delete().eq('id', id);
  if (error) throw new Error(`Could not delete the message: ${error.message}`);
  return NextResponse.json({ deleted: true });
});

import { NextResponse } from 'next/server';
import { requireUser, route } from '@/lib/http';
import { requireMessage } from '@/lib/messages';
import { createClient } from '@/lib/supabase/server';

export const DELETE = route(async (_: Request, { params }: RouteContext<'/api/messages/[id]'>) => {
  await requireUser();
  const { id } = await requireMessage((await params).id);
  const supabase = await createClient();
  const { error } = await supabase.from('emails').delete().eq('id', id);
  if (error) throw new Error(`Could not delete the message: ${error.message}`);
  return NextResponse.json({ deleted: true });
});

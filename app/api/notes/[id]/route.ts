import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser, route } from '@/lib/http';
import { remove } from '@/lib/rulebook';

export const DELETE = route(async (_: Request, { params }: RouteContext<'/api/notes/[id]'>) => {
  const user = await requireUser();
  await remove('notes', user.id, z.uuid().parse((await params).id));
  return NextResponse.json({ removed: true });
});

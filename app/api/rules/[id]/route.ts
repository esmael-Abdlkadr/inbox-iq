import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser, route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { remove, switchRule } from '@/lib/rulebook';

type Context = RouteContext<'/api/rules/[id]'>;

const params = z.object({ id: z.uuid() });

export const PATCH = route(async (request: Request, context: Context) => {
  const user = await requireUser();
  const { active } = await readInput(request, z.object({ active: z.boolean() }));
  await switchRule(user.id, params.parse(await context.params).id, active);
  return NextResponse.json({ changed: true });
});

export const DELETE = route(async (_: Request, context: Context) => {
  const user = await requireUser();
  await remove('rules', user.id, params.parse(await context.params).id);
  return NextResponse.json({ removed: true });
});

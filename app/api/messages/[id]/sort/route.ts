import { NextResponse } from 'next/server';
import { HttpError, requireUser, route } from '@/lib/http';
import { takeOne } from '@/lib/limits';
import { requireMessage, saveAnalysis, tryToAnalyze } from '@/lib/messages';

export const maxDuration = 60;

export const POST = route(async (request: Request, { params }: RouteContext<'/api/messages/[id]/sort'>) => {
  const user = await requireUser();
  const message = await requireMessage((await params).id);
  await takeOne('sort', request);
  const analysis = await tryToAnalyze(message);
  if (!analysis) throw new HttpError(503, 'The AI is busy right now. Please try again in a minute.');
  await saveAnalysis(user.id, message.id, analysis);
  return NextResponse.json({ sorted: true });
});

import { readFile, writeFile } from 'node:fs/promises';
import { readMessage } from '../lib/ai/read.ts';
import { writeReply } from '../lib/ai/reply.ts';
import { emptyDates, fillDates } from '../lib/demo/dates.ts';
import type { Analysis, Draft, IncomingMessage } from '../types/index.ts';

type Sample = IncomingMessage & { hoursAgo: number; sorted?: boolean };
type Result = Analysis & { draft: Draft | null };

const PAUSE = 9000;
const LEFTOVER = /\b(January|February|March|April|June|July|August|September|October|November|December|20\d\d)\b/;

const wait = (time: number) => new Promise((done) => setTimeout(done, time));
const folder = new URL('../lib/demo/', import.meta.url);
const read = async <T,>(name: string): Promise<T> => JSON.parse(await readFile(new URL(name, folder), 'utf8'));

const now = Date.now();
const notes = await read<string[]>('notes.json');
const samples = await read<Sample[]>('inbox.json');
const results = await read<Record<string, Result>>('results.json').catch(() => ({}) as Record<string, Result>);

for (const sample of samples) {
  const source = JSON.stringify(sample);
  if (sample.sorted === false || results[sample.subject]) continue;
  const message = { ...fillDates(sample, now), created_at: new Date(now).toISOString() };
  const analysis = await readMessage(message);
  const draft = analysis.category === 'Spam' ? null : await writeReply(message, notes);
  results[sample.subject] = emptyDates({ ...analysis, draft }, source, now);
  await writeFile(new URL('results.json', folder), `${JSON.stringify(results, null, 2)}\n`);
  const leftover = JSON.stringify(results[sample.subject]).match(LEFTOVER)?.[0];
  console.log(sample.subject, '=>', analysis.category, leftover ? `(fixed date left: ${leftover})` : '');
  await wait(PAUSE);
}

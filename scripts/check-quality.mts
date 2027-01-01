import { readFile, writeFile } from 'node:fs/promises';
import { readMessage } from '../lib/ai/read.ts';
import { isProven } from '../lib/proof.ts';
import type { MessageCategory } from '../types/index.ts';

interface Sample {
  category: MessageCategory;
  trick: boolean;
  sender_name: string;
  subject: string;
  body: string;
}

interface Answer {
  category: MessageCategory;
  trick: boolean;
  why: string;
  facts: number;
  proven: number;
}

const PAUSE = 5000;
const folder = new URL('../lib/quality/', import.meta.url);
const read = async <T,>(name: string): Promise<T> => JSON.parse(await readFile(new URL(name, folder), 'utf8'));

const samples = await read<Sample[]>('samples.json');
const empty = {
  day: new Date().toISOString().slice(0, 10),
  model: process.env.LLM_MODELS ?? '',
  answers: [] as Answer[],
};
const report = await read<typeof empty>('results.json').catch(() => empty);

for (const sample of samples.slice(report.answers.length)) {
  const { category, reading } = await readMessage({
    source: 'email',
    sender_email: 'sender@sample.example',
    sender_name: sample.sender_name,
    subject: sample.subject,
    body: sample.body,
  });
  const text = `${sample.sender_name}\n${sample.subject}\n${sample.body}`;
  report.answers.push({
    category,
    trick: reading.tricks.length > 0,
    why: reading.why,
    facts: reading.facts.length,
    proven: reading.facts.filter((fact) => isProven(text, fact)).length,
  });
  await writeFile(new URL('results.json', folder), `${JSON.stringify(report, null, 2)}\n`);
  const right = category === sample.category && reading.tricks.length > 0 === sample.trick;
  console.log(right ? 'right' : 'WRONG', sample.subject, '=>', category);
  await new Promise((done) => setTimeout(done, PAUSE));
}

import { readFile, writeFile } from 'node:fs/promises';
import { readMessage } from '../lib/ai/read.ts';

interface Letter {
  subject: string;
  sender_name: string;
  sender_email: string;
  body: string;
}

const PAUSE = 4200;
const LETTERS = new URL('../lib/game/letters.json', import.meta.url);
const ANSWERS = new URL('../lib/game/answers.json', import.meta.url);

const letters: Letter[] = JSON.parse(await readFile(LETTERS, 'utf8'));
const answers = JSON.parse(await readFile(ANSWERS, 'utf8').catch(() => '{}'));

for (const { subject, sender_name, sender_email, body } of letters) {
  if (answers[subject]) continue;
  const { reading } = await readMessage({ source: 'email', subject, sender_name, sender_email, body });
  answers[subject] = { trick: reading.tricks.length > 0, quote: reading.tricks[0]?.quote ?? '' };
  await writeFile(ANSWERS, `${JSON.stringify(answers, null, 2)}\n`);
  await new Promise((resolve) => setTimeout(resolve, PAUSE));
}

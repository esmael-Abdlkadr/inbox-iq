import { readFile, writeFile } from 'node:fs/promises';
import { analyzeMessage } from '../lib/ai/analyze.ts';

const folder = new URL('../lib/demo/', import.meta.url);
const messages = JSON.parse(await readFile(new URL('messages.json', folder), 'utf8'));
const results: Record<string, unknown> = {};

for (const message of messages) {
  if (message.sorted === false) continue;
  results[message.subject] = await analyzeMessage(message);
  console.log(message.subject);
}

await writeFile(new URL('results.json', folder), `${JSON.stringify(results, null, 2)}\n`);

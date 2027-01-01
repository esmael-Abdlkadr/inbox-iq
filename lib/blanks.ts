export interface Words {
  type: 'words';
  text: string;
}

export interface Blank {
  type: 'blank';
  hint: string;
  value: string;
}

export type ReplyPart = Words | Blank;

export const CHECK = 'Check this';

const BLANK = /\[\[(=?)([^\]]+)\]\]/g;
const NUMBER = /[$€£]?\d[\d.,:/-]*\d|[$€£]?\d/g;

const digits = (text: string) => text.replace(/[^\d]/g, '');

const knownNumbers = (sources: string[]) =>
  new Set(sources.flatMap((source) => source.match(NUMBER) ?? []).map(digits));

export function readReply(text: string): ReplyPart[] {
  const parts: ReplyPart[] = [];
  let at = 0;
  for (const found of text.matchAll(BLANK)) {
    if (found.index > at) parts.push({ type: 'words', text: text.slice(at, found.index) });
    const check = found[1] === '=';
    parts.push({ type: 'blank', hint: check ? CHECK : found[2], value: check ? found[2] : '' });
    at = found.index + found[0].length;
  }
  if (at < text.length) parts.push({ type: 'words', text: text.slice(at) });
  return parts;
}

export function questionNumbers(text: string, sources: string[]): string {
  const known = knownNumbers(sources);
  return readReply(text)
    .map((part) => {
      if (part.type === 'blank') return part.value ? `[[=${part.value}]]` : `[[${part.hint}]]`;
      return part.text.replace(NUMBER, (number) => (known.has(digits(number)) ? number : `[[=${number}]]`));
    })
    .join('');
}

export const hasBlanks = (text: string) => text.includes('[[');

export function sentenceAround(before: string, value: string, after: string): string {
  const start = Math.max(...[...before.matchAll(/[.!?]\s+|\n/g)].map((end) => end.index + end[0].length), 0);
  const end = after.search(/[.!?](\s|$)|\n/);
  const rest = end < 0 ? after : after.slice(0, end + 1);
  return `${before.slice(start)}${value}${rest}`.trim();
}

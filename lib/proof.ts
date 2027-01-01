import type { Fact, Reading, Trick } from '@/types';

export interface Mark {
  start: number;
  end: number;
  kind: 'fact' | 'trick';
  index: number;
}

export interface Piece {
  text: string;
  mark: Mark | null;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const loose = (quote: string) =>
  quote
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((word) => escape(word).replace(/['’‘]/g, "['’‘]").replace(/["“”]/g, '["“”]'))
    .join('[\\s,;]+');

export function locate(text: string, quote: string): { start: number; end: number } | null {
  if (!quote.trim()) return null;
  const found = new RegExp(loose(quote), 'i').exec(text);
  return found && { start: found.index, end: found.index + found[0].length };
}

function locateFact(text: string, { quote, value }: Pick<Fact, 'quote' | 'value'>) {
  const whole = locate(text, quote);
  if (whole) return whole;
  const parts = value.split(',').map((part) => locate(text, part));
  return parts.every((part) => part !== null) ? parts[0] : null;
}

export const isProven = (text: string, fact: Pick<Fact, 'quote' | 'value'>) => locateFact(text, fact) !== null;

export function findMarks(text: string, { facts, tricks }: Pick<Reading, 'facts' | 'tricks'>): Mark[] {
  const place = (kind: Mark['kind']) => (item: Fact | Trick, index: number) => {
    const spot = 'value' in item ? locateFact(text, item) : locate(text, item.quote);
    return spot ? [{ ...spot, kind, index }] : [];
  };
  const wanted = [...tricks.flatMap(place('trick')), ...facts.flatMap(place('fact'))];
  const kept: Mark[] = [];
  for (const mark of wanted) {
    if (kept.every(({ start, end }) => mark.end <= start || mark.start >= end)) kept.push(mark);
  }
  return kept.sort((a, b) => a.start - b.start);
}

export function cutIntoPieces(text: string, marks: Mark[]): Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  for (const mark of marks) {
    if (mark.start > at) pieces.push({ text: text.slice(at, mark.start), mark: null });
    pieces.push({ text: text.slice(mark.start, mark.end), mark });
    at = mark.end;
  }
  if (at < text.length) pieces.push({ text: text.slice(at), mark: null });
  return pieces;
}

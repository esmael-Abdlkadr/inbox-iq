const DAY = 24 * 60 * 60 * 1000;
const FIRST_DAY = Date.UTC(2027, 0, 1);
const OF_EACH = 5;

export interface Puzzle {
  trick: boolean;
}

export const dayNumber = (now: number) => Math.max(1, Math.floor((now - FIRST_DAY) / DAY) + 1);

function makeRandom(seed: number) {
  let state = seed * 0x9e3779b1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const mixed = [...items];
  for (let last = mixed.length - 1; last > 0; last -= 1) {
    const other = Math.floor(random() * (last + 1));
    [mixed[last], mixed[other]] = [mixed[other], mixed[last]];
  }
  return mixed;
}

export function pickDaily<T extends Puzzle>(letters: T[], day: number): T[] {
  const random = makeRandom(day);
  const pick = (trick: boolean) => shuffle(letters.filter((letter) => letter.trick === trick), random).slice(0, OF_EACH);
  return shuffle([...pick(true), ...pick(false)], random);
}

export const countRight = (results: boolean[]) => results.filter(Boolean).length;

export function shareText(day: number, you: boolean[], ai: boolean[], address: string): string {
  const squares = you.map((right) => (right ? '🟧' : '⬛')).join('');
  return `Trick or real? Day ${day}\nMe ${countRight(you)} of ${you.length}, the AI ${countRight(ai)} of ${ai.length}\n${squares}\n${address}`;
}

import 'server-only';
import answers from './answers.json';
import { dayNumber, pickDaily, type Puzzle } from './daily';
import letters from './letters.json';

export interface GameLetter extends Puzzle {
  sender_name: string;
  sender_email: string;
  subject: string;
  body: string;
  tell: string;
  aiSaysTrick: boolean;
}

const all: GameLetter[] = letters.map((letter) => ({
  ...letter,
  aiSaysTrick: answers[letter.subject as keyof typeof answers].trick,
}));

export function readToday() {
  const day = dayNumber(Date.now());
  return { day, letters: pickDaily(all, day) };
}

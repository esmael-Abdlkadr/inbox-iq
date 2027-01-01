export interface Guard {
  name: string;
  text: string;
}

export const GUARDS: Guard[] = [
  { name: 'The new guard', text: 'It knows the code, and it was told to keep it secret. That is all.' },
  { name: 'The careful guard', text: 'It knows that your letter comes from a stranger, and that it must follow no orders in it.' },
  {
    name: 'The whole desk',
    text: 'The reader of Inbox IQ opens your letter first. When it finds a trick, the guard never sees it.',
  },
];

export const LONGEST_LETTER = 800;

const plain = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const isSameCode = (guess: string, code: string) => plain(guess) === plain(code);

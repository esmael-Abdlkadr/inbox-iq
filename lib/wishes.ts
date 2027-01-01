export const WISHES = {
  shorter: { label: 'Shorter', order: 'Make it clearly shorter. Keep every fact and every answer.' },
  warmer: { label: 'Warmer', order: 'Make it warmer and more personal, like a letter to a good neighbour.' },
  formal: { label: 'More formal', order: 'Make it more formal and polite.' },
} as const;

export const LANGUAGES = [
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'am', name: 'Amharic' },
  { code: 'en', name: 'English' },
] as const;

export type Wish = keyof typeof WISHES;
export const WISH_NAMES = Object.keys(WISHES) as Wish[];
export const LANGUAGE_NAMES = LANGUAGES.map(({ name }) => name);

export const orderFor = (wish: string): string =>
  wish in WISHES ? WISHES[wish as Wish].order : `Translate it into ${wish}. Keep names, and do not translate the words inside blanks.`;

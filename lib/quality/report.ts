import type { MessageCategory } from '@/types';
import results from './results.json';
import samples from './samples.json';

export interface Checked {
  subject: string;
  body: string;
  sender: string;
  right: MessageCategory;
  answer: MessageCategory;
  hasTrick: boolean;
  sawTrick: boolean;
  why: string;
}

const { day, model, answers } = results;

export const checked: Checked[] = answers.map((answer, index) => ({
  subject: samples[index].subject,
  body: samples[index].body,
  sender: samples[index].sender_name,
  right: samples[index].category as MessageCategory,
  answer: answer.category as MessageCategory,
  hasTrick: samples[index].trick,
  sawTrick: answer.trick,
  why: answer.why,
}));

const sum = (key: 'facts' | 'proven') => answers.reduce((total, answer) => total + answer[key], 0);

export const report = {
  day,
  model,
  letters: checked.length,
  sorted: checked.filter(({ right, answer }) => right === answer).length,
  tricks: checked.filter(({ hasTrick }) => hasTrick).length,
  caught: checked.filter(({ hasTrick, sawTrick }) => hasTrick && sawTrick).length,
  falseAlarms: checked.filter(({ hasTrick, sawTrick }) => !hasTrick && sawTrick).length,
  facts: sum('facts'),
  proven: sum('proven'),
};

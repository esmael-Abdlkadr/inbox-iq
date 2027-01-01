import 'server-only';
import type { Analysis, Draft, IncomingMessage, Message } from '@/types';
import { fillDates } from './dates';
import inbox from './inbox.json';
import results from './results.json';

const HOUR = 60 * 60 * 1000;
const SHOWN = ['Pricing for 25 seats', 'Partnership proposal', 'Charged twice', 'Partners 2027'];

type Result = Analysis & { draft: Draft | null };

export function readSamples(): Message[] {
  const now = Date.now();
  const answers = fillDates(results as unknown as Record<string, Result>, now);
  const letters = fillDates(inbox, now);
  return SHOWN.flatMap((subject, index) => {
    const letter = letters.find((item) => item.subject === subject);
    if (!letter || !answers[subject]) return [];
    const received = new Date(now - letter.hoursAgo * HOUR).toISOString();
    return {
      ...(letter as IncomingMessage),
      ...answers[subject],
      id: `sample-${index}-${subject}`,
      user_id: '',
      status: 'open',
      snoozed_until: null,
      answer: null,
      handled_at: null,
      moved_by_you: false,
      reply_to: null,
      processed_at: received,
      created_at: received,
    };
  });
}


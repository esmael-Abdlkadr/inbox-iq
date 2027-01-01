const DAY = 24 * 60 * 60 * 1000;
const TOKEN = /\{(day|iso)([+-]\d+)\}|\{next(\d)\}/g;
const ISO_DATE = /\b\d{4}-\d{2}-\d{2}\b/g;
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const LONG_DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);
const longDate = (time: number) => LONG_DATE.format(time);

function nextWeekday(weekday: number, now: number): number {
  const ahead = (weekday - new Date(now).getUTCDay() + 7) % 7;
  return now + (ahead || 7) * DAY;
}

export function fillDates<T>(value: T, now: number): T {
  const text = JSON.stringify(value).replace(TOKEN, (_, kind, offset, weekday) => {
    if (weekday) return isoDate(nextWeekday(Number(weekday), now));
    const time = now + Number(offset) * DAY;
    return kind === 'iso' ? isoDate(time) : longDate(time);
  });
  return JSON.parse(text);
}

function emptyDay(day: string, quote: string, now: number): string {
  const weekday = WEEKDAYS.findIndex((name) => quote.toLowerCase().includes(name));
  if (weekday >= 0) return `{next${weekday}}`;
  const offset = Math.round((Date.parse(day) - Date.parse(isoDate(now))) / DAY);
  return `{iso${offset < 0 ? offset : `+${offset}`}}`;
}

export function emptyDates<T extends { reading: { facts: { day: string; quote: string }[] } }>(
  result: T,
  source: string,
  now: number
): T {
  const facts = result.reading.facts.map((fact) => ({
    ...fact,
    day: fact.day && emptyDay(fact.day, fact.quote, now),
  }));
  let text = JSON.stringify({ ...result, reading: { ...result.reading, facts } });
  for (const [token, kind, offset] of source.matchAll(TOKEN)) {
    if (kind === 'day') text = text.replaceAll(longDate(now + Number(offset) * DAY), token);
  }
  return JSON.parse(text.replace(ISO_DATE, (day) => emptyDay(day, '', now)));
}

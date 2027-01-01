const DAY = 24 * 60 * 60 * 1000;
const PAST_DAYS = 90;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const NAME = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
const WRITTEN_DAY = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${NAME}\\b|\\b${NAME}\\s+(\\d{1,2})\\b`, 'i');

export function findDay(text: string, arrived: number): string {
  const found = WRITTEN_DAY.exec(text);
  if (!found) return '';
  const number = Number(found[1] ?? found[4]);
  const month = MONTHS.indexOf((found[2] ?? found[3]).toLowerCase());
  const year = new Date(arrived).getUTCFullYear();
  const days = [year - 1, year, year + 1].map((each) => new Date(Date.UTC(each, month, number)));
  const next = days.find((day) => day.getUTCDate() === number && day.getTime() > arrived - PAST_DAYS * DAY);
  return next?.toISOString().slice(0, 10) ?? '';
}

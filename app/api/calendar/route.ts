import { findDeadlines, toCalendarFile } from '@/lib/calendar';
import { requireUser, route } from '@/lib/http';
import { listMessages } from '@/lib/messages';

export const GET = route(async () => {
  await requireUser();
  const now = new Date();
  const deadlines = findDeadlines(await listMessages(), now.toISOString().slice(0, 10));
  return new Response(toCalendarFile(deadlines, now), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="inbox-iq-dates.ics"',
    },
  });
});

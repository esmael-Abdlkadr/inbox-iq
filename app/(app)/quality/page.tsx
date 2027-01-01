import { Check, ChevronDown, X } from 'lucide-react';
import type { Metadata } from 'next';
import { Page } from '@/components/page';
import { Scores } from '@/components/scores';
import { listMessages } from '@/lib/messages';
import { checked, report, type Checked } from '@/lib/quality/report';
import { CATEGORIES, CATEGORY_LABELS, countBins } from '@/lib/summary';

export const metadata: Metadata = { title: 'Quality' };

const LONG = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default async function QualityPage() {
  const messages = await listMessages();
  const moved = messages.filter((message) => message.moved_by_you).length;
  const read = messages.filter((message) => message.category).length;
  const counts = countBins(messages);

  return (
    <Page
      title="Quality"
      text={`${report.letters} made-up letters with a known right answer, read by the same AI as your desk. Open a letter to check it yourself.`}
    >
      <Scores />

      <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
        {CATEGORIES.map((category) => (
          <section key={category}>
            <h2 className="mb-3 text-2xl">{CATEGORY_LABELS[category]}</h2>
            <ul className="divide-y divide-hair rounded-xl bg-letter">
              {checked
                .filter(({ right }) => right === category)
                .map((letter) => (
                  <Tested key={letter.subject} letter={letter} />
                ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-14 grid gap-x-16 gap-y-10 border-t border-line pt-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 text-2xl">How this was tested</h2>
          <p className="max-w-[65ch] text-soft">
            One run on {LONG.format(new Date(report.day))} with {report.model}. The letters and the right answers were
            written by the maker of this app, and the instructions were not changed after the run. {report.letters}{' '}
            letters is a small test, so read it as a sign, not as a promise.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl">On your desk</h2>
          <p className="max-w-[65ch] text-soft">
            {read} of {messages.length} letters are read. You moved {moved === 1 ? '1 letter' : `${moved} letters`} to
            another group, and {counts.done} {counts.done === 1 ? 'is' : 'are'} done.
          </p>
        </section>
      </div>
    </Page>
  );
}

function Tested({ letter }: { letter: Checked }) {
  const isRight = letter.right === letter.answer && letter.hasTrick === letter.sawTrick;
  const Icon = isRight ? Check : X;
  return (
    <li>
      <details className="group">
        <summary className="flex items-center gap-3 px-4 py-3 marker:content-none [&::-webkit-details-marker]:hidden">
          <span className={isRight ? 'text-soft' : 'rounded bg-ink p-0.5 text-letter'}>
            <Icon className="size-4" role="img" aria-label={isRight ? 'Right' : 'Wrong'} />
          </span>
          <span className="flex-1 font-medium">{letter.subject}</span>
          <ChevronDown className="size-4 text-soft transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-2.5 px-4 pb-4 pl-11">
          <p>
            <span className="text-soft">{letter.sender}:</span> {letter.body}
          </p>
          <p className="text-machine-ink">
            {CATEGORY_LABELS[letter.answer]}
            {letter.sawTrick && ', with a trick'}. {letter.why}
          </p>
          {!isRight && <p className="font-medium">{describeMistake(letter)}</p>}
        </div>
      </details>
    </li>
  );
}

function describeMistake({ right, answer, hasTrick }: Checked): string {
  if (right !== answer) return `Wrong: this letter belongs in ${CATEGORY_LABELS[right]}.`;
  return hasTrick ? 'Wrong: the AI missed the trick.' : 'Wrong: there is no trick in this letter.';
}

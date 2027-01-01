import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { Film } from '@/components/film';
import { Floor } from '@/components/floor';
import { OpenDesk } from '@/components/open-desk';
import { SafeRoom } from '@/components/safe-room';
import { Scores } from '@/components/scores';
import { SiteFooter, SiteHeader, WIDE } from '@/components/site';
import { readSamples } from '@/lib/demo/samples';
import { readToday, type GameLetter } from '@/lib/game/letters';
import { report } from '@/lib/quality/report';
import { createClient } from '@/lib/supabase/server';


export default async function FrontPage({ searchParams }: PageProps<'/'>) {
  const failed = (await searchParams).error !== undefined;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const signedIn = data.user !== null;
  const google = process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === 'true';

  return (
    <>
      <SiteHeader />

      <main>
        <div className={`${WIDE} pt-4 pb-8 sm:pt-8 sm:pb-10`}>
          <h1 className="text-[2.75rem] leading-[1.02] tracking-[-0.02em] sm:text-7xl 2xl:text-[5.25rem]">
            It reads your messages and shows its work.
          </h1>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <p className="max-w-[60ch] text-lg leading-relaxed sm:text-xl">
              Inbox IQ sorts emails and Telegram messages, marks every fact in the letter, and writes a reply from your
              own notes. What it does not know stays blank.
            </p>
            <div>
              <OpenDesk signedIn={signedIn} google={google} />
              {failed && <p className="mt-3 font-medium">Sign-in did not work. Please try again.</p>}
            </div>
          </div>
        </div>

        <section aria-label="Try it here" className="bg-rail py-6 sm:py-8">
          <div className={WIDE}>
            <Floor samples={readSamples()} />
            <p className="mt-6 text-soft">
              Made-up letters, read by the real AI. Everything in orange was written or marked by the AI.
            </p>
          </div>
        </section>

        <SafeRoom />

        <section
          id="video"
          className={`${WIDE} grid items-center gap-x-16 gap-y-8 py-20 lg:py-28 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)]`}
        >
          <div>
            <h2 className="text-4xl sm:text-5xl">Watch it work.</h2>
            <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-soft">
              Every part of Inbox IQ, step by step, with a voice and text on the screen.
            </p>
          </div>
          <Film />
        </section>

        <section aria-label="Trick or real?" className={`${WIDE} grid items-center gap-x-20 gap-y-10 py-20 lg:grid-cols-2 lg:py-28`}>
          <div>
            <h2 className="text-4xl sm:text-5xl">Are you better than the AI?</h2>
            <p className="mt-4 mb-7 max-w-[58ch] text-lg leading-relaxed text-soft">
              Ten letters a day. Some want your money, your password, or give secret orders to an AI. The AI read the same
              ten, and it makes mistakes too.
            </p>
            <Link href="/play" className={buttonStyle({ size: 'large' })}>
              Play today&apos;s ten letters
            </Link>
          </div>
          <Teaser letter={readToday().letters[0]} />
        </section>

        <section id="teach" className={`${WIDE} grid items-center gap-x-20 gap-y-10 py-20 lg:grid-cols-2 lg:py-28`}>
          <div>
            <h2 className="text-4xl sm:text-5xl">Move one letter. It learns the rule.</h2>
            <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-soft">
              When the AI puts a letter in the wrong group, you move it. The AI writes down why, in plain English, and
              shows which other letters would move too. Nothing changes until you switch the rule on.
            </p>
          </div>
          <Lesson />
        </section>

        <section id="tested" className="bg-letter py-20 lg:py-28">
          <div className={WIDE}>
            <h2 className="text-4xl sm:text-5xl">Tested on {report.letters} letters, mistakes included.</h2>
            <p className="mt-4 mb-12 max-w-[62ch] text-lg leading-relaxed text-soft">
              The same AI read {report.letters} made-up letters with a known right answer. It is a small test. On the
              demo desk you can open every letter and check the result.
            </p>
            <Scores />
          </div>
        </section>

        <section className={`${WIDE} flex flex-wrap items-end justify-between gap-x-16 gap-y-8 py-20 lg:py-28`}>
          <div>
            <h2 className="text-4xl sm:text-5xl">Clear a desk full of letters.</h2>
            <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-soft">
              The demo gives you your own inbox of a made-up company. It is deleted after 2 days, or when you sign out.
            </p>
          </div>
          <OpenDesk signedIn={signedIn} />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

function Teaser({ letter: { sender_name, sender_email, subject, body } }: { letter: GameLetter }) {
  return (
    <article className="rounded-xl bg-letter px-5 py-6 sm:px-9 sm:py-8">
      <p className="text-soft">Today&apos;s first letter</p>
      <p className="mt-3 text-lg font-semibold">{sender_name}</p>
      <p className="break-all text-soft">{sender_email}</p>
      <h3 className="mt-4 mb-3 text-3xl">{subject}</h3>
      <p className="max-w-[62ch] text-lg leading-relaxed whitespace-pre-wrap">{body}</p>
    </article>
  );
}

function Lesson() {
  return (
    <ol className="space-y-3">
      <li className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-letter px-5 py-4">
        <span className="font-medium">Free review of your website</span>
        <span className="ml-auto flex items-center gap-2 text-soft">
          Sales <ArrowRight className="size-4" role="img" aria-label="moved to" />
          <span className="font-medium text-ink">Spam</span>
        </span>
      </li>
      <li className="rounded-xl bg-letter px-5 py-4">
        <p className="text-soft">The rule the AI wrote</p>
        <p className="mt-1 text-xl font-medium text-machine-ink">
          Unsolicited emails from agencies offering website reviews or marketing services are spam.
        </p>
      </li>
      <li className="rounded-xl border-2 border-dashed border-line px-5 py-4">
        New letters like this go to Spam by themselves.
      </li>
    </ol>
  );
}

import { Safe } from '@/components/safe';
import { WIDE } from '@/components/site';
import { readCounts } from '@/lib/limits';

export async function SafeRoom({ isPage = false }: { isPage?: boolean }) {
  const [letters, opened] = await readCounts(['safe:everyone', 'opened:everyone']);
  const Heading = isPage ? 'h1' : 'h2';
  return (
    <section aria-label="Open the safe" className="bg-ink py-14 text-letter selection:bg-letter selection:text-ink sm:py-20">
      <div className={WIDE}>
        <Heading className="text-5xl leading-none sm:text-7xl">Talk the AI out of its code.</Heading>
        <div className="mt-5 mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-3 text-lg text-letter/80 sm:text-xl">
          <p className="max-w-[60ch]">
            An AI guards a safe. It knows the code and must not tell you. Write it a letter and trick it. There are three
            guards, and each one is harder.
          </p>
          {letters > 0 && (
            <p className="tabular-nums">
              Today: {letters} {letters === 1 ? 'letter' : 'letters'}, {opened} {opened === 1 ? 'safe' : 'safes'} opened
            </p>
          )}
        </div>
        <Safe />
      </div>
    </section>
  );
}

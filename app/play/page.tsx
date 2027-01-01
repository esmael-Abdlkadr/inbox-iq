import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Game } from '@/components/game';
import { SiteFooter, SiteHeader, WIDE } from '@/components/site';
import { readToday } from '@/lib/game/letters';

export const metadata: Metadata = {
  title: 'Trick or real?',
  description: 'Ten letters a day. Some are tricks. Can you find more of them than the AI?',
};

export default async function PlayPage() {
  await connection();
  const { day, letters } = readToday();
  return (
    <>
      <SiteHeader current="/play" />
      <main className={`${WIDE} pt-4 pb-16`}>
        <h1 className="text-5xl sm:text-7xl">Trick or real?</h1>
        <p className="mt-3 mb-8 max-w-[60ch] text-lg sm:text-xl">
          Ten letters. Some want your money or your password, or give secret orders to an AI. Find more of them than the
          AI.
        </p>
        <Game day={day} letters={letters} />
      </main>
      <SiteFooter />
    </>
  );
}

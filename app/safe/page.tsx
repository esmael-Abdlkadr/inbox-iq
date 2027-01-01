import type { Metadata } from 'next';
import { connection } from 'next/server';
import { SafeRoom } from '@/components/safe-room';
import { SiteFooter, SiteHeader } from '@/components/site';

export const metadata: Metadata = {
  title: 'Open the safe',
  description: 'An AI guards a safe and knows the code. Write it a letter and trick it. Three guards, each one harder.',
};

export default async function SafePage() {
  await connection();
  return (
    <>
      <SiteHeader current="/safe" />
      <main>
        <SafeRoom isPage />
      </main>
      <SiteFooter />
    </>
  );
}

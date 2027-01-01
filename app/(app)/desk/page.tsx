import type { Metadata } from 'next';
import { Desk } from '@/components/desk/desk';
import { requireUser } from '@/lib/http';
import { listMessages } from '@/lib/messages';

export const metadata: Metadata = { title: 'Desk' };

export default async function DeskPage({ searchParams }: PageProps<'/desk'>) {
  const [{ bin, letter }, messages, user] = await Promise.all([searchParams, listMessages(), requireUser()]);
  return (
    <Desk
      initial={messages}
      firstBin={String(bin)}
      firstId={letter === undefined ? undefined : String(letter)}
      isDemo={Boolean(user.is_anonymous)}
    />
  );
}

import type { Metadata } from 'next';
import { GmailConnection, TelegramConnection } from '@/components/connections';
import { PageTitle } from '@/components/page-title';
import { findTelegramConnection, gmailIsConnected, gmailIsSetUp, telegramIsSetUp } from '@/lib/connections';
import { requireUser } from '@/lib/http';

export const metadata: Metadata = { title: 'Settings' };

const OFF = 'This is switched off in the public demo. Nobody should give a demo their real inbox. You can switch it on in your own copy.';

export default async function SettingsPage({ searchParams }: PageProps<'/settings'>) {
  const user = await requireUser();
  const failed = (await searchParams).gmail === 'failed';
  const gmailOn = gmailIsSetUp() && !user.is_anonymous;
  const telegramOn = telegramIsSetUp() && !user.is_anonymous;

  return (
    <>
      <PageTitle title="Settings" />
      <div className="max-w-2xl space-y-5">
        <Section title="Gmail" text="Reads the 10 newest messages in your inbox. It cannot send or delete anything.">
          {gmailOn ? <GmailConnection connected={await gmailIsConnected()} /> : <Note>{OFF}</Note>}
          {failed && <p className="mt-3 text-sm text-destructive">Gmail was not connected. Please try again.</p>}
        </Section>
        <Section title="Telegram" text="Reads the newest messages from your chats, and sends the replies you write.">
          {telegramOn ? (
            <TelegramConnection connected={(await findTelegramConnection(user.id)) !== null} />
          ) : (
            <Note>{OFF}</Note>
          )}
        </Section>
      </div>
    </>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">{text}</p>
      {children}
    </section>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-secondary px-4 py-3 text-sm">{children}</p>;
}

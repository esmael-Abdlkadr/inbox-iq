import { CategoryBadge } from '@/components/category-badge';
import { LoginButtons } from '@/components/login-buttons';
import { Logo } from '@/components/logo';
import messages from '@/lib/demo/messages.json';
import results from '@/lib/demo/results.json';
import type { Analysis } from '@/types';

const SAMPLE = 'Pricing for 25 seats';
const CODE = 'https://github.com/esmael-Abdlkadr/inbox-iq';

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const failed = (await searchParams).error !== undefined;
  const message = messages.find(({ subject }) => subject === SAMPLE)!;
  const { category, entities } = (results as Record<string, Analysis>)[SAMPLE];

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <Logo />
        <a href={CODE} className="text-sm text-muted-foreground hover:text-foreground">
          Code
        </a>
      </header>
      <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">
            Know what every message wants before you open it.
          </h1>
          <p className="mt-5 mb-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            Inbox IQ reads emails and Telegram messages, sorts them into sales, support and spam, and writes down
            who, what and when.
          </p>
          <LoginButtons google={process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === 'true'} />
          <p className="mt-4 text-sm text-muted-foreground">
            You get an inbox with made-up messages. It is deleted after 2 days.
          </p>
          {failed && <p className="mt-4 text-sm text-destructive">Sign-in did not work. Please try again.</p>}
        </div>

        <figure className="overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-30px_rgba(21,26,36,0.35)]">
          <div className="p-6 sm:p-7">
            <p className="text-sm text-muted-foreground">{message.sender_name}</p>
            <p className="mt-0.5 font-semibold">{message.subject}</p>
            <p className="mt-3 line-clamp-6 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {message.body}
            </p>
          </div>
          <figcaption className="border-t bg-background p-6 text-sm sm:p-7">
            <CategoryBadge category={category} />
            <dl className="mt-4 grid grid-cols-[5rem_1fr] gap-x-4 gap-y-2">
              <dt className="text-muted-foreground">To do</dt>
              <dd>{entities.action_items.join('. ')}</dd>
              <dt className="text-muted-foreground">People</dt>
              <dd>{entities.contacts.map(({ name }) => name).join(', ')}</dd>
              <dt className="text-muted-foreground">Date</dt>
              <dd>{entities.key_dates.join(', ')}</dd>
              <dt className="text-muted-foreground">Budget</dt>
              <dd>{entities.monetary_values.join(', ')}</dd>
            </dl>
          </figcaption>
        </figure>
      </main>
    </div>
  );
}

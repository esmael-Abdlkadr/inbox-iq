import Link from 'next/link';
import { Logo } from '@/components/logo';

export const CODE = 'https://github.com/esmael-Abdlkadr/inbox-iq';
export const WIDE = 'mx-auto w-full max-w-[128rem] px-4 sm:px-8 2xl:px-12';

const LINKS = [
  { name: 'Trick or real?', href: '/play' },
  { name: 'Open the safe', href: '/safe' },
];

const LINK = 'underline-offset-4 hover:underline aria-[current]:underline aria-[current]:decoration-2';

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className={`${WIDE} flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3`}>
      <Link href="/" aria-label="Inbox IQ, front page">
        <Logo />
      </Link>
      <nav className="flex items-center gap-4 font-medium sm:gap-6" aria-label="Page">
        {LINKS.map(({ name, href }) => (
          <Link key={href} href={href} aria-current={href === current ? 'page' : undefined} className={LINK}>
            {name}
          </Link>
        ))}
        <a href={CODE} className={`hidden sm:block ${LINK}`}>
          Code
        </a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className={`${WIDE} flex flex-wrap justify-between gap-x-12 gap-y-3 py-8 text-soft`}>
        <p>Next.js, TypeScript, Supabase, LangChain and Google Gemini.</p>
        <a href={CODE} className="underline underline-offset-4 hover:text-ink">
          Read the code
        </a>
      </div>
    </footer>
  );
}

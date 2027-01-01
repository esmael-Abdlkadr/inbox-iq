'use client';

import { CalendarDays, Gauge, GraduationCap, Inbox, LogOut, Settings, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

const PAGES = [
  { name: 'Desk', href: '/desk', icon: Inbox },
  { name: 'Dates', href: '/dates', icon: CalendarDays },
  { name: 'People', href: '/people', icon: Users },
  { name: 'Teach', href: '/teach', icon: GraduationCap },
  { name: 'Quality', href: '/quality', icon: Gauge },
];

export function TopBar({ name, note }: { name: string; note: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useAction(async () => {
    await request('/api/session', 'DELETE');
    router.push('/');
    router.refresh();
  });
  const currentOf = (href: string) => (pathname.startsWith(href) ? 'page' : undefined);

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-8 border-b border-line px-4 lg:px-6">
        <Link href="/" aria-label="Inbox IQ, front page">
          <Logo />
        </Link>
        <nav aria-label="Pages" className="hidden h-full gap-6 sm:flex">
          {PAGES.map(({ name: label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={currentOf(href)}
              className="flex items-center border-y-[3px] border-transparent text-[1.0625rem] font-medium text-soft transition-colors hover:text-ink aria-[current]:border-b-ink aria-[current]:text-ink"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <p className="mr-3 hidden text-right text-[0.9375rem] leading-tight text-soft md:block">
            <span className="block max-w-48 truncate font-medium text-ink">{name}</span>
            {note}
          </p>
          <Link href="/settings" aria-label="Settings" title="Settings" className={ICON_BUTTON}>
            <Settings className="size-5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={signOut.run}
            disabled={signOut.busy}
            aria-label="Sign out"
            title="Sign out"
            className={cn(ICON_BUTTON, 'disabled:opacity-50')}
          >
            <LogOut className="size-5" aria-hidden />
          </button>
        </div>
      </header>

      <nav aria-label="Pages" className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-5 border-t border-line bg-floor sm:hidden">
        {PAGES.map(({ name: label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={currentOf(href)}
            className="flex flex-col items-center justify-center gap-0.5 text-sm font-medium text-soft aria-[current]:text-ink"
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

const ICON_BUTTON = 'grid size-11 place-items-center rounded-lg text-soft transition-colors hover:bg-rail hover:text-ink';

'use client';

import { ChartNoAxesColumn, Inbox, LayoutDashboard, LogOut, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

const PAGES = [
  { name: 'Overview', href: '/', icon: LayoutDashboard },
  { name: 'Messages', href: '/emails', icon: Inbox },
  { name: 'Analytics', href: '/analytics', icon: ChartNoAxesColumn },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Nav({ name, note }: { name: string; note: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useAction(async () => {
    await request('/api/session', 'DELETE');
    router.push('/login');
    router.refresh();
  });

  return (
    <aside className="border-b bg-card lg:fixed lg:inset-y-0 lg:flex lg:w-56 lg:flex-col lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 lg:px-5 lg:pt-6 lg:pb-6">
        <Logo />
        <SignOut {...signOut} className="lg:hidden" />
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col">
        {PAGES.map(({ name: label, href, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors',
                active ? 'bg-sales-soft font-medium text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon className="hidden size-4 sm:block" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden items-center justify-between gap-2 border-t p-4 lg:flex">
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium">{name}</p>
          <p className="text-xs text-muted-foreground">{note}</p>
        </div>
        <SignOut {...signOut} />
      </div>
    </aside>
  );
}

function SignOut({ busy, run, className }: { busy: boolean; run: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={run}
      disabled={busy}
      aria-label="Sign out"
      title="Sign out"
      className={cn('rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50', className)}
    >
      <LogOut className="size-4" />
    </button>
  );
}

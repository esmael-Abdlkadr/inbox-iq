import { redirect } from 'next/navigation';
import { TopBar } from '@/components/top-bar';
import { createClient } from '@/lib/supabase/server';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/');

  const guest = data.user.is_anonymous;
  return (
    <div className="flex min-h-dvh flex-col max-sm:pb-16 lg:h-dvh">
      <TopBar
        name={guest ? 'You work at' : (data.user.user_metadata.full_name ?? data.user.email ?? 'You')}
        note={guest ? 'Fernhill, a made-up company' : 'Signed in'}
      />
      <main className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">{children}</main>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { Nav } from '@/components/nav';
import { createClient } from '@/lib/supabase/server';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login');

  const guest = data.user.is_anonymous;
  return (
    <div className="min-h-screen">
      <Nav
        name={guest ? 'Guest' : (data.user.user_metadata.full_name ?? data.user.email ?? 'You')}
        note={guest ? 'Deleted after 2 days' : 'Signed in'}
      />
      <main className="lg:pl-56">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-9">{children}</div>
      </main>
    </div>
  );
}

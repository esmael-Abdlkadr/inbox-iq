'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { request } from '@/lib/request';
import { createClient } from '@/lib/supabase/client';
import { useAction } from '@/lib/use-action';

export function LoginButtons({ google }: { google: boolean }) {
  const router = useRouter();
  const guest = useAction(async () => {
    const { error } = await createClient().auth.signInAnonymously();
    if (error) throw new Error('The demo is busy right now. Please try again in a few minutes.');
    await request('/api/demo', 'POST');
    router.push('/');
    router.refresh();
  });
  const member = useAction(async () => {
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) throw error;
  });

  return (
    <div className="flex flex-wrap gap-3">
      <Button size="lg" onClick={guest.run} disabled={guest.busy}>
        {guest.busy && <Loader2 className="animate-spin" />}
        {guest.busy ? 'Filling your inbox' : 'Try it without an account'}
      </Button>
      {google && (
        <Button size="lg" variant="outline" onClick={member.run} disabled={member.busy}>
          Continue with Google
        </Button>
      )}
    </div>
  );
}

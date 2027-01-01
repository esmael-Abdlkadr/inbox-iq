'use client';

import { useRouter } from 'next/navigation';
import { Button, buttonStyle } from '@/components/button';
import { request } from '@/lib/request';
import { createClient } from '@/lib/supabase/client';
import { useAction } from '@/lib/use-action';

interface Props {
  signedIn: boolean;
  google?: boolean;
  size?: 'normal' | 'large';
}

export function OpenDesk({ signedIn, google = false, size = 'large' }: Props) {
  const router = useRouter();
  const guest = useAction(async () => {
    const { error } = await createClient().auth.signInAnonymously();
    if (error) throw new Error('The demo is busy right now. Please try again in a few minutes.');
    await request('/api/demo', 'POST');
    router.push('/desk');
  });
  const member = useAction(async () => {
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) throw error;
  });

  if (signedIn) {
    return (
      <a href="/desk" className={buttonStyle({ size })}>
        Back to my desk
      </a>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Button size={size} onClick={guest.run} busy={guest.busy}>
        {guest.busy ? 'Filling the desk' : 'Try it without an account'}
      </Button>
      {google && (
        <Button size={size} look="plain" onClick={member.run} busy={member.busy}>
          Continue with Google
        </Button>
      )}
    </div>
  );
}

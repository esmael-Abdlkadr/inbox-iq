import { NextResponse } from 'next/server';
import { requireUser, route } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const DELETE = route(async () => {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.auth.signOut();
  if (user.is_anonymous) await createAdminClient().auth.admin.deleteUser(user.id);
  return NextResponse.json({ signedOut: true });
});

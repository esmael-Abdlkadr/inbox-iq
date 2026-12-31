import { NextResponse } from 'next/server';
import { safePath } from '@/lib/safe-path';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safePath(searchParams.get('next'))}`);
  }
  return NextResponse.redirect(`${origin}/login?error=sign_in_failed`);
}

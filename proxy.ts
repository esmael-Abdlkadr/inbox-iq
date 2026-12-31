import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(updated) {
          updated.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          updated.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data } = await supabase.auth.getUser();
  const onLogin = request.nextUrl.pathname === '/login';

  if (!data.user && !onLogin) return NextResponse.redirect(new URL('/login', request.url));
  if (data.user && onLogin) return NextResponse.redirect(new URL('/', request.url));
  return response;
}

export const config = {
  matcher: ['/((?!api|auth|_next/static|_next/image|.*\\.(?:svg|png|ico)$).*)'],
};

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email', '/auth/callback'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rewrite /@username → /u/username
  if (pathname.startsWith('/@')) {
    const username = pathname.slice(2).split('/')[0];
    if (username) {
      const rest = pathname.slice(2 + username.length) || '';
      return NextResponse.rewrite(new URL(`/u/${username}${rest}`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/@:path*', '/dashboard/:path*'],
};

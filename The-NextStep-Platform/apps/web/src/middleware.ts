import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/verify-email',
  '/jobs',
  '/consultants',
  '/freelance',
  '/events',
  '/terms',
  '/privacy',
];

const ROLE_REDIRECTS: Record<string, string> = {
  student: '/student',
  company: '/company',
  consultant: '/consultant',
  admin: '/admin',
};

const ROLE_PREFIXES: Record<string, string> = {
  student: '/student',
  company: '/company',
  consultant: '/consultant',
  admin: '/admin',
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes and static assets
  if (
    PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`)) ||
    pathname === '/icon.svg' ||
    pathname.startsWith('/brand/') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/uploads')
  ) {
    return NextResponse.next();
  }

  // Use first-party web cookies for route protection on the web domain.
  const isAuthenticated = request.cookies.get('nextstep_auth')?.value === '1';

  if (!isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based route enforcement
  const userRole = request.cookies.get('nextstep_role')?.value;
  if (userRole && pathname.startsWith('/dashboard')) {
    const redirect = ROLE_REDIRECTS[userRole];
    if (redirect) return NextResponse.redirect(new URL(redirect, request.url));
  }

  // Block cross-role dashboard routes (e.g. student visiting /admin/*).
  if (userRole) {
    const matchedRolePrefix = Object.entries(ROLE_PREFIXES).find(
      ([, prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (matchedRolePrefix) {
      const [routeRole] = matchedRolePrefix;
      if (routeRole !== userRole) {
        const redirect = ROLE_REDIRECTS[userRole] || '/';
        return NextResponse.redirect(new URL(redirect, request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const RULES = [
  { prefix: '/app', role: 'patient' },
  { prefix: '/admin', role: 'admin' },
  { prefix: '/doctor', role: 'doctor' },
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rule = RULES.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));
  if (!rule) return NextResponse.next();

  if (request.cookies.get('medibook_role')?.value === rule.role) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/app/:path*', '/admin/:path*', '/doctor/:path*'],
};
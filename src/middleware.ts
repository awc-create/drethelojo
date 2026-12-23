// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { DEVICE_COOKIE, deviceLockEnabled, verifyToken } from '@/lib/deviceLock';
import { lockedPageHtml } from '@/lib/lockedPage';

// ─────────────────────────────────────────
// Hosts
// ─────────────────────────────────────────
function parseSiteDomain(): string {
  const raw = process.env.SITE_DOMAIN ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'drethelojo.com';
  try {
    return new URL(raw.startsWith('http') ? raw : `https://${raw}`).hostname.replace(/^www\./, '');
  } catch {
    return 'drethelojo.com';
  }
}

const SITE_DOMAIN = parseSiteDomain();
const MAIN_HOSTS = new Set([SITE_DOMAIN, `www.${SITE_DOMAIN}`]);
const ADMIN_HOST = `admin.${SITE_DOMAIN}`;
const ADMIN_HOSTS = new Set([ADMIN_HOST, 'admin.localhost']);

const PUBLIC_PATHS = new Set(['/coming-soon', '/api/gate/unlock', '/favicon.ico']);

function getHost(req: NextRequest) {
  const raw = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '';
  return raw.split(',')[0]!.trim().toLowerCase().replace(/:\d+$/, '');
}

function isPublicAsset(pathname: string) {
  return (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/assets') ||
    pathname.startsWith('/fonts') ||
    pathname.startsWith('/images') ||
    /\.(png|jpe?g|webp|svg|ico|gif|avif)$/i.test(pathname)
  );
}

const isAdminArea = (p: string) => p === '/admin' || p.startsWith('/admin/');
const isLogin = (p: string) => p === '/login' || p === '/login/';
// Admin APIs guard themselves with requireAdmin(); auth routes must stay open.
const isAuthApi = (p: string) => p.startsWith('/api/auth') || p.startsWith('/api/admin');

async function isAdminToken(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  });
  return token?.role === 'admin';
}

function toLogin(req: NextRequest) {
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('callbackUrl', `${req.nextUrl.pathname}${req.nextUrl.search}`);
  return NextResponse.redirect(url);
}

// ─────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = getHost(req);

  // recipes.drethelojo.com serves the Solene Kitchen app
  if (host.startsWith('recipes.')) {
    if (!pathname.startsWith('/recipes') && !isPublicAsset(pathname)) {
      const url = req.nextUrl.clone();
      url.pathname = '/recipes';
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // ── Private preview: only unlocked devices can see the site ──
  // Unlock link and the deploy health check bypass the lock and the gate
  if (
    pathname === '/api/device/unlock' ||
    pathname === '/api/healthz' ||
    pathname === '/api/health'
  )
    return NextResponse.next();
  if (deviceLockEnabled()) {
    if (!(await verifyToken(req.cookies.get(DEVICE_COOKIE)?.value))) {
      return new NextResponse(lockedPageHtml(host), {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'no-store',
        },
      });
    }
  }

  // ── admin.drethelojo.com ──────────────────────────────
  if (ADMIN_HOSTS.has(host)) {
    if (isPublicAsset(pathname) || isAuthApi(pathname) || isLogin(pathname)) {
      return NextResponse.next();
    }
    if (!isAdminArea(pathname)) {
      const url = req.nextUrl.clone();
      url.pathname = '/admin';
      url.search = '';
      return NextResponse.redirect(url);
    }
    return (await isAdminToken(req)) ? NextResponse.next() : toLogin(req);
  }

  // ── drethelojo.com: admin lives on its own subdomain ──
  if (MAIN_HOSTS.has(host) && (isAdminArea(pathname) || isLogin(pathname))) {
    return NextResponse.redirect(new URL(pathname, `https://${ADMIN_HOST}`));
  }

  // ── localhost / previews: admin on the same host ──────
  if (isAuthApi(pathname) || isLogin(pathname)) return NextResponse.next();
  if (isAdminArea(pathname)) {
    return (await isAdminToken(req)) ? NextResponse.next() : toLogin(req);
  }

  // Solene Kitchen is public (not behind the coming-soon gate)
  if (pathname.startsWith('/recipes')) return NextResponse.next();

  if (PUBLIC_PATHS.has(pathname) || isPublicAsset(pathname)) return NextResponse.next();

  const unlocked = req.cookies.get('ethel_gate')?.value === '1';
  if (unlocked) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = '/coming-soon';
  url.searchParams.set('from', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // Uploads skip middleware so large PDFs aren't capped by the middleware body limit
  // (the route checks admin itself).
  matcher: ['/((?!_next/static|_next/image|api/admin/upload).*)'],
};

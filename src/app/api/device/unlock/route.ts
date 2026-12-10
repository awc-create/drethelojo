// src/app/api/device/unlock/route.ts
// Open https://drethelojo.com/api/device/unlock?key=<key> to let a browser see the site.
//   SITE_DEVICE_KEY → unlocked for a year (your own devices)
//   SITE_GUEST_KEY  → unlocked for SITE_GUEST_HOURS, default 3 (people you share it with)
// Add ?forget=1 to lock that browser again.
import { NextResponse, type NextRequest } from 'next/server';
import { DEVICE_COOKIE, deviceLockEnabled, issueToken, matchKey } from '@/lib/deviceLock';
import { lockedPageHtml } from '@/lib/lockedPage';

export const dynamic = 'force-dynamic';

function cookieDomain(host: string): string | undefined {
  // Share the cookie with admin.drethelojo.com
  const h = host.toLowerCase().replace(/:\d+$/, '');
  if (h === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(h)) return undefined;
  const parts = h.split('.');
  return parts.length >= 2 ? `.${parts.slice(-2).join('.')}` : undefined;
}

export async function GET(req: NextRequest) {
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '')
    .split(',')[0]
    .trim();
  // Build the redirect from the public host: req.nextUrl is the container's
  // internal address (0.0.0.0:3000) behind Traefik/Cloudflare.
  const proto = (req.headers.get('x-forwarded-proto') ?? 'https').split(',')[0].trim();
  const home = host ? new URL('/', `${proto}://${host}`) : new URL('/', req.nextUrl);
  const domain = cookieDomain(host);

  if (req.nextUrl.searchParams.get('forget')) {
    const res = NextResponse.redirect(home);
    res.cookies.set(DEVICE_COOKIE, '', { path: '/', domain, maxAge: 0 });
    return res;
  }

  const kind = deviceLockEnabled() ? matchKey(req.nextUrl.searchParams.get('key') ?? '') : null;
  if (!kind) {
    // A wrong key looks exactly like the site being offline
    return new NextResponse(lockedPageHtml(host.replace(/:\d+$/, '')), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const { value, maxAge } = await issueToken(kind);
  const res = NextResponse.redirect(home);
  res.cookies.set(DEVICE_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    domain,
    maxAge,
  });
  return res;
}

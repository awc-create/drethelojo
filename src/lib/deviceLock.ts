// src/lib/deviceLock.ts
// Private-preview lock. Edge-safe (used by middleware).
//
//  • SITE_DEVICE_KEY — your own devices. Unlock lasts a year.
//  • SITE_GUEST_KEY  — for sharing. Unlock expires after SITE_GUEST_HOURS (default 3).
//
// Open /api/device/unlock?key=<key> to unlock a browser. Cookies hold a signed
// token, never the key; guest tokens carry a signed expiry, so copying the
// cookie doesn't extend access. Remove both keys to open the site to everyone.

export const DEVICE_COOKIE = 'ethel_device';
export const DEVICE_MAX_AGE = 60 * 60 * 24 * 365;

const env = (name: string) => process.env[name]?.trim() ?? '';

export function guestMaxAge(): number {
  const hours = Number(env('SITE_GUEST_HOURS') || 3);
  return Math.round((Number.isFinite(hours) && hours > 0 ? hours : 3) * 3600);
}

export function deviceLockEnabled(): boolean {
  return Boolean(env('SITE_DEVICE_KEY') || env('SITE_GUEST_KEY'));
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

async function hmac(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export type KeyKind = 'device' | 'guest';

/** Which kind of key was supplied, or null if it matches neither. */
export function matchKey(supplied: string): KeyKind | null {
  const s = supplied.trim();
  if (!s) return null;
  const device = env('SITE_DEVICE_KEY');
  const guest = env('SITE_GUEST_KEY');
  if (device && safeEqual(s, device)) return 'device';
  if (guest && safeEqual(s, guest)) return 'guest';
  return null;
}

/** Cookie value + lifetime (seconds) for a successful unlock. */
export async function issueToken(kind: KeyKind): Promise<{ value: string; maxAge: number }> {
  if (kind === 'device') {
    return { value: `d.${await hmac(env('SITE_DEVICE_KEY'), 'device')}`, maxAge: DEVICE_MAX_AGE };
  }
  const maxAge = guestMaxAge();
  const exp = Math.floor(Date.now() / 1000) + maxAge;
  return { value: `g.${exp}.${await hmac(env('SITE_GUEST_KEY'), `guest:${exp}`)}`, maxAge };
}

/** True if the cookie is a valid, unexpired token for a key that's still configured. */
export async function verifyToken(value: string | undefined): Promise<boolean> {
  if (!value) return false;
  const [kind, a, b] = value.split('.');

  if (kind === 'd' && a && !b) {
    const key = env('SITE_DEVICE_KEY');
    return Boolean(key) && safeEqual(a, await hmac(key, 'device'));
  }

  if (kind === 'g' && a && b) {
    const key = env('SITE_GUEST_KEY');
    const exp = Number(a);
    if (!key || !Number.isInteger(exp) || exp * 1000 <= Date.now()) return false;
    return safeEqual(b, await hmac(key, `guest:${exp}`));
  }

  return false;
}

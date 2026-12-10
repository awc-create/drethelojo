// src/lib/adminAuth.ts
//
// One guard for every admin API route:
//   const denied = await requireAdmin();
//   if (denied) return denied;
import { NextResponse } from 'next/server';
import { getServerSession, type Session } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function getAdminSession(): Promise<Session | null> {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.email && session.user.role === 'admin') return session;
    return null;
  } catch (err) {
    console.error('[ADMIN_AUTH_SESSION_ERROR]', err);
    return null;
  }
}

export async function requireAdmin(): Promise<NextResponse | null> {
  if (await getAdminSession()) return null;
  return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
}

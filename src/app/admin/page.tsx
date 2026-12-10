// src/app/admin/page.tsx
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/adminAuth';
import AdminClient from './AdminClient';

export const metadata: Metadata = {
  title: 'Studio · Dr Ethel Ojo',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/** The public site's address, e.g. https://drethelojo.com */
async function publicSiteUrl(): Promise<string> {
  const raw = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\/$/, '');
  if (/^https?:\/\/[^\s"']+$/.test(raw)) return raw;

  // Fall back to the current host without the admin. prefix
  const h = await headers();
  const host = (h.get('x-forwarded-host') ?? h.get('host') ?? '').split(',')[0].trim();
  const proto = (h.get('x-forwarded-proto') ?? 'https').split(',')[0].trim();
  return host ? `${proto}://${host.replace(/^admin\./, '')}` : '/';
}

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session?.user?.email) redirect('/login?callbackUrl=/admin');

  return (
    <AdminClient
      user={{ name: session.user.name ?? null, email: session.user.email }}
      siteUrl={await publicSiteUrl()}
    />
  );
}

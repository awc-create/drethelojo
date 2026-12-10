// src/app/admin/page.tsx
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/adminAuth';
import AdminClient from './AdminClient';

export const metadata: Metadata = {
  title: 'Studio · Dr Ethel Ojo',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

function publicSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || '/';
  return raw.replace(/\/$/, '') || '/';
}

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session?.user?.email) redirect('/login?callbackUrl=/admin');

  return (
    <AdminClient
      user={{ name: session.user.name ?? null, email: session.user.email }}
      siteUrl={publicSiteUrl()}
    />
  );
}

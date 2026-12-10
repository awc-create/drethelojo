// src/app/login/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/adminAuth';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Sign in · Dr Ethel Ojo',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await getAdminSession()) redirect('/admin');

  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

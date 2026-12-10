// src/app/(site)/cv/page.tsx
// The CV is uploaded from the admin panel; this page simply opens it.
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'CV | Dr Ethel Ojo',
};

export default async function CvPage() {
  const cv = await getContent('cv');
  if (cv.url) redirect(cv.url);

  return (
    <section
      style={{
        minHeight: '60vh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: '120px 24px 80px',
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <p
          style={{
            fontSize: '0.75rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--color-olive)',
            marginBottom: 14,
          }}
        >
          Curriculum vitae
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-brand)',
            fontWeight: 300,
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            marginBottom: 14,
          }}
        >
          Coming soon
        </h1>
        <p style={{ color: 'var(--color-muted)', lineHeight: 1.6, marginBottom: 26 }}>
          An up-to-date CV will be available here shortly. In the meantime, feel free to get in
          touch.
        </p>
        <Link
          href="/contact"
          style={{
            display: 'inline-block',
            padding: '12px 22px',
            borderRadius: 999,
            background: 'var(--color-text)',
            color: '#fff',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Contact
        </Link>
      </div>
    </section>
  );
}

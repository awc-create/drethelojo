// src/app/(site)/layout.tsx
import Navbar from '@/components/navbar/Navbar';
import Footer from '@/components/footer/Footer';
import { ContentProvider } from '@/components/content/ContentProvider';
import { getSiteContent } from '@/lib/content';

// Content is edited live from the admin panel, so render per request.
export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();

  return (
    <ContentProvider value={content}>
      <div className="page-wrapper">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </div>
    </ContentProvider>
  );
}

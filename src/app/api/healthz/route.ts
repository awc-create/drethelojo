// src/app/api/healthz/route.ts
// Used by the deploy pipeline's health check. Stays reachable while the
// private-preview lock is on, and reveals nothing about the site.
export const dynamic = 'force-dynamic';

export function GET() {
  return new Response('ok', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

// src/lib/content.ts
// Server-side content loader. Reads saved blocks from Postgres and falls back to
// the defaults in src/content/* when the DB is empty or unreachable, so the
// public site never breaks because of the admin layer.
import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import {
  CONTENT_DEFAULTS,
  isContentKey,
  mergeContent,
  type ContentKey,
  type SiteContent,
} from '@/content';

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const content: SiteContent = { ...CONTENT_DEFAULTS };
  if (!process.env.DATABASE_URL) return content;

  try {
    const rows = await prisma.contentBlock.findMany();
    for (const row of rows) {
      if (!isContentKey(row.key)) continue;
      const merged = mergeContent(row.key, row.data);
      if (merged !== null) (content as Record<ContentKey, unknown>)[row.key] = merged;
    }
  } catch (err) {
    console.error('[CONTENT] falling back to defaults:', err);
  }

  return content;
});

export async function getContent<K extends ContentKey>(key: K): Promise<SiteContent[K]> {
  const all = await getSiteContent();
  return all[key];
}

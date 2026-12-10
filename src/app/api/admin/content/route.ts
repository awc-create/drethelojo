// src/app/api/admin/content/route.ts
// Overview: what's been edited and how many items each list has.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { isStorageConfigured } from '@/lib/storage';
import { CONTENT_DEFAULTS, CONTENT_KEYS, isContentKey, mergeContent } from '@/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const rows = await prisma.contentBlock.findMany();
  const byKey = new Map(rows.filter((r) => isContentKey(r.key)).map((r) => [r.key, r]));

  const blocks = CONTENT_KEYS.map((key) => {
    const row = byKey.get(key);
    const data = (row && mergeContent(key, row.data)) ?? CONTENT_DEFAULTS[key];
    return {
      key,
      count: Array.isArray(data) ? data.length : null,
      updatedAt: row?.updatedAt ?? null,
      updatedBy: row?.updatedBy ?? null,
      isDefault: !row,
    };
  });

  return NextResponse.json({
    ok: true,
    blocks,
    storageReady: isStorageConfigured(),
    gateEnabled: Boolean(process.env.GATE_A1_HASH),
  });
}

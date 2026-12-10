// src/app/api/admin/content/[key]/route.ts
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/adminAuth';
import { CONTENT_DEFAULTS, isContentKey, mergeContent } from '@/content';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 512 * 1024; // plenty for text content

type Ctx = { params: Promise<{ key: string }> };

const unauthorized = () => NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

export async function GET(_req: Request, { params }: Ctx) {
  if (!(await getAdminSession())) return unauthorized();

  const { key } = await params;
  if (!isContentKey(key)) {
    return NextResponse.json({ ok: false, error: 'Unknown content block' }, { status: 404 });
  }

  const row = await prisma.contentBlock.findUnique({ where: { key } });
  const merged = row ? mergeContent(key, row.data) : null;

  return NextResponse.json({
    ok: true,
    key,
    data: merged ?? CONTENT_DEFAULTS[key],
    defaults: CONTENT_DEFAULTS[key],
    updatedAt: row?.updatedAt ?? null,
    updatedBy: row?.updatedBy ?? null,
    isDefault: !merged,
  });
}

export async function PUT(req: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return unauthorized();

  const { key } = await params;
  if (!isContentKey(key)) {
    return NextResponse.json({ ok: false, error: 'Unknown content block' }, { status: 404 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: 'Content is too large' }, { status: 413 });
  }

  let body: { data?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const merged = mergeContent(key, body.data);
  if (merged === null) {
    return NextResponse.json({ ok: false, error: 'Content has the wrong shape' }, { status: 400 });
  }

  const data = merged as unknown as Prisma.InputJsonValue;
  const updatedBy = session.user?.email ?? null;

  const row = await prisma.contentBlock.upsert({
    where: { key },
    create: { key, data, updatedBy },
    update: { data, updatedBy },
  });

  // Push the change to every public page straight away
  revalidatePath('/', 'layout');

  return NextResponse.json({
    ok: true,
    key,
    data: merged,
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
    isDefault: false,
  });
}

// Restore the built-in defaults for a block
export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await getAdminSession())) return unauthorized();

  const { key } = await params;
  if (!isContentKey(key)) {
    return NextResponse.json({ ok: false, error: 'Unknown content block' }, { status: 404 });
  }

  await prisma.contentBlock.deleteMany({ where: { key } });
  revalidatePath('/', 'layout');

  return NextResponse.json({
    ok: true,
    key,
    data: CONTENT_DEFAULTS[key],
    updatedAt: null,
    updatedBy: null,
    isDefault: true,
  });
}

// src/app/api/admin/upload/route.ts
// GET    → list the media library
// POST   → upload one file (multipart: file, folder)
// DELETE → remove a file ({ objectKey } or { url })
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import {
  buildObjectKey,
  deleteObject,
  isStorageConfigured,
  listObjects,
  objectKeyFromUrl,
  slugify,
  STORAGE_ROOT,
  uploadBuffer,
} from '@/lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MB = 1024 * 1024;
const RULES: Record<string, { kind: 'image' | 'document'; max: number }> = {
  'image/jpeg': { kind: 'image', max: 8 * MB },
  'image/png': { kind: 'image', max: 8 * MB },
  'image/webp': { kind: 'image', max: 8 * MB },
  'image/avif': { kind: 'image', max: 8 * MB },
  'image/gif': { kind: 'image', max: 8 * MB },
  'application/pdf': { kind: 'document', max: 20 * MB },
};

function kindFromKey(key: string): 'image' | 'document' | 'other' {
  const k = key.toLowerCase();
  if (/\.(jpe?g|png|webp|avif|gif)$/.test(k)) return 'image';
  if (k.endsWith('.pdf')) return 'document';
  return 'other';
}

function notReady() {
  return NextResponse.json(
    {
      ok: false,
      error:
        "Uploads aren't switched on yet. You can still paste an image link, or ask Adnan to turn uploads on.",
    },
    { status: 503 }
  );
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!isStorageConfigured()) return NextResponse.json({ ok: true, ready: false, files: [] });

  try {
    const rootPrefix = `${slugify(STORAGE_ROOT)}/`;
    const files = (await listObjects()).map((f) => {
      const rest = f.objectKey.slice(rootPrefix.length);
      const [folder = 'general', ...name] = rest.split('/');
      return { ...f, folder, name: name.join('/') || rest, kind: kindFromKey(f.objectKey) };
    });
    return NextResponse.json({ ok: true, ready: true, files });
  } catch (err) {
    console.error('[MEDIA_LIST_FAILED]', err);
    return NextResponse.json(
      { ok: false, error: 'Could not load the media library' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!isStorageConfigured()) return notReady();

  try {
    const form = await req.formData();
    const file = form.get('file');
    const folder = String(form.get('folder') ?? 'general');

    if (!(file instanceof File) || file.size <= 0) {
      return NextResponse.json({ ok: false, error: 'No file received' }, { status: 400 });
    }

    const rule = RULES[file.type];
    if (!rule) {
      return NextResponse.json(
        { ok: false, error: 'Please upload a JPG, PNG, WEBP, AVIF, GIF or PDF.' },
        { status: 400 }
      );
    }
    if (file.size > rule.max) {
      return NextResponse.json(
        { ok: false, error: `That file is too big. The limit is ${rule.max / MB}MB.` },
        { status: 400 }
      );
    }

    const objectKey = buildObjectKey({ folder, filename: file.name });
    const uploaded = await uploadBuffer({
      buffer: Buffer.from(await file.arrayBuffer()),
      objectKey,
      contentType: file.type,
    });

    return NextResponse.json({
      ok: true,
      file: {
        name: file.name,
        size: file.size,
        type: file.type,
        kind: rule.kind,
        objectKey: uploaded.objectKey,
        url: uploaded.url,
      },
    });
  } catch (err) {
    console.error('[UPLOAD_FAILED]', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!isStorageConfigured()) return notReady();

  try {
    const body = (await req.json()) as { objectKey?: string; url?: string };
    const rootPrefix = `${slugify(STORAGE_ROOT)}/`;
    const objectKey =
      body.objectKey?.trim() && body.objectKey.startsWith(rootPrefix)
        ? body.objectKey.trim()
        : body.url
          ? objectKeyFromUrl(body.url.trim())
          : null;

    if (!objectKey) {
      return NextResponse.json(
        { ok: false, error: 'That file is not in the library' },
        { status: 400 }
      );
    }

    await deleteObject(objectKey);
    return NextResponse.json({ ok: true, deleted: objectKey });
  } catch (err) {
    console.error('[DELETE_FAILED]', err);
    return NextResponse.json({ ok: false, error: 'Delete failed' }, { status: 500 });
  }
}

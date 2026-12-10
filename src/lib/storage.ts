// src/lib/storage.ts
// Hetzner Object Storage (S3-compatible) — same setup as the other AWC sites.
import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import crypto from 'node:crypto';

const REQUIRED = [
  'HETZNER_S3_BUCKET',
  'HETZNER_S3_ENDPOINT',
  'HETZNER_S3_REGION',
  'HETZNER_S3_ACCESS_KEY_ID',
  'HETZNER_S3_SECRET_ACCESS_KEY',
  'HETZNER_S3_PUBLIC_BASE_URL',
] as const;

export const STORAGE_ROOT = process.env.STORAGE_ROOT || 'drethelojo';

export function isStorageConfigured(): boolean {
  return REQUIRED.every((k) => Boolean(process.env[k]?.trim()));
}

function env(name: (typeof REQUIRED)[number]): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Media storage isn't set up yet (missing ${name}).`);
  return v;
}

let client: S3Client | null = null;

function getConfig() {
  if (!client) {
    client = new S3Client({
      region: env('HETZNER_S3_REGION'),
      endpoint: env('HETZNER_S3_ENDPOINT'),
      credentials: {
        accessKeyId: env('HETZNER_S3_ACCESS_KEY_ID'),
        secretAccessKey: env('HETZNER_S3_SECRET_ACCESS_KEY'),
      },
    });
  }
  return {
    bucket: env('HETZNER_S3_BUCKET'),
    publicBaseUrl: env('HETZNER_S3_PUBLIC_BASE_URL').replace(/\/$/, ''),
    client,
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extensionOf(filename: string): string {
  const parts = filename.split('.');
  return parts.length < 2 ? 'bin' : (parts.pop() ?? 'bin').toLowerCase();
}

export function buildObjectKey(params: { folder: string; filename: string }) {
  const base = slugify(params.filename.replace(/\.[^.]+$/, '')).slice(0, 48) || 'file';
  const id = crypto.randomUUID().slice(0, 8);
  return [
    slugify(STORAGE_ROOT),
    slugify(params.folder) || 'general',
    `${base}-${id}.${extensionOf(params.filename)}`,
  ].join('/');
}

export function publicUrlFor(objectKey: string): string {
  return `${getConfig().publicBaseUrl}/${objectKey}`;
}

export function objectKeyFromUrl(url: string): string | null {
  const base = getConfig().publicBaseUrl;
  if (!url.startsWith(base)) return null;
  const key = url.slice(base.length).replace(/^\/+/, '').trim();
  // Never allow deleting outside this site's folder
  return key && key.startsWith(`${slugify(STORAGE_ROOT)}/`) ? key : null;
}

export async function uploadBuffer(params: {
  buffer: Buffer;
  objectKey: string;
  contentType: string;
}) {
  const { bucket, client } = getConfig();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: params.objectKey,
      Body: params.buffer,
      ContentType: params.contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
  return { objectKey: params.objectKey, url: publicUrlFor(params.objectKey) };
}

export async function deleteObject(objectKey: string) {
  const { bucket, client } = getConfig();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }));
}

export async function listObjects() {
  const { bucket, client } = getConfig();
  const prefix = `${slugify(STORAGE_ROOT)}/`;
  const out: { objectKey: string; url: string; size: number; lastModified: string | null }[] = [];
  let token: string | undefined;

  do {
    const res = await client.send(
      new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token })
    );
    for (const item of res.Contents ?? []) {
      if (!item.Key || item.Key.endsWith('/')) continue;
      out.push({
        objectKey: item.Key,
        url: publicUrlFor(item.Key),
        size: item.Size ?? 0,
        lastModified: item.LastModified?.toISOString() ?? null,
      });
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);

  return out.sort((a, b) => (b.lastModified ?? '').localeCompare(a.lastModified ?? ''));
}

// src/components/admin/media.ts
'use client';

export type MediaFile = {
  objectKey: string;
  url: string;
  size: number;
  lastModified: string | null;
  folder: string;
  name: string;
  kind: 'image' | 'document' | 'other';
};

export async function uploadFile(file: File, folder: string) {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.ok) throw new Error(json?.error ?? 'Upload failed');
  return json.file as { url: string; name: string; objectKey: string; kind: string };
}

export async function listMedia(): Promise<{ ready: boolean; files: MediaFile[] }> {
  const res = await fetch('/api/admin/upload', { cache: 'no-store' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.ok) throw new Error(json?.error ?? 'Could not load the library');
  return { ready: Boolean(json.ready), files: json.files ?? [] };
}

export async function deleteMedia(objectKey: string) {
  const res = await fetch('/api/admin/upload', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectKey }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.ok) throw new Error(json?.error ?? 'Delete failed');
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const isImageUrl = (url: string) =>
  /\.(jpe?g|png|webp|avif|gif|svg)(\?.*)?$/i.test(url) || url.startsWith('/assets/');

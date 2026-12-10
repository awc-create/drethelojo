// src/components/admin/sections/MediaSection.tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FiCopy, FiFileText, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { cx } from '../ui/fields';
import { useConfirm } from '../ui/confirm';
import { SectionHeader, timeAgo } from '../ui/Section';
import { deleteMedia, formatBytes, listMedia, uploadFile, type MediaFile } from '../media';
import ui from '../ui/ui.module.scss';
import m from './Media.module.scss';

/* eslint-disable @next/next/no-img-element -- media library thumbnails */

type Filter = 'all' | 'image' | 'document';

export default function MediaSection() {
  const confirm = useConfirm();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [ready, setReady] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await listMedia();
      setReady(r.ready);
      setFiles(r.files);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not load the library');
      setFiles([]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listMedia()
      .then((r) => {
        if (cancelled) return;
        setReady(r.ready);
        setFiles(r.files);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(err instanceof Error ? err.message : 'Could not load the library');
        setFiles([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const uploadMany = async (list: FileList | null) => {
    if (!list?.length) return;
    const all = Array.from(list);
    setUploading(all.length);
    let ok = 0;
    for (const f of all) {
      try {
        await uploadFile(f, f.type === 'application/pdf' ? 'documents' : 'images');
        ok += 1;
      } catch (err) {
        toast.error(`${f.name}: ${err instanceof Error ? err.message : 'upload failed'}`);
      }
      setUploading((n) => n - 1);
    }
    if (ok) toast.success(`${ok} file${ok > 1 ? 's' : ''} uploaded`);
    if (inputRef.current) inputRef.current.value = '';
    load();
  };

  const remove = async (f: MediaFile) => {
    const yes = await confirm({
      title: 'Delete this file?',
      message: `“${f.name}” will be removed permanently. Anywhere it's still used on the site will show a gap.`,
      confirmLabel: 'Delete file',
      tone: 'danger',
    });
    if (!yes) return;
    try {
      await deleteMedia(f.objectKey);
      setFiles((xs) => (xs ?? []).filter((x) => x.objectKey !== f.objectKey));
      toast.success('File deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const shown = (files ?? []).filter((f) => filter === 'all' || f.kind === filter);

  return (
    <>
      <SectionHeader
        eyebrow="Library"
        title="Media"
        lead="Every photo and PDF you've uploaded. Pick them from any image field, or copy a link."
      >
        <button
          type="button"
          className={cx(ui.btn, ui.olive)}
          onClick={() => inputRef.current?.click()}
          disabled={!ready || uploading > 0}
        >
          <FiUploadCloud /> {uploading ? `Uploading ${uploading}…` : 'Upload files'}
        </button>
      </SectionHeader>

      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif,application/pdf"
        onChange={(e) => uploadMany(e.target.files)}
      />

      {!ready ? (
        <div className={ui.notice}>
          Uploads aren&apos;t connected yet. Once storage is switched on, your files will appear
          here.
        </div>
      ) : (
        <div
          className={cx(m.drop, dragging && m.dragging)}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            uploadMany(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        >
          <FiUploadCloud />
          <span>
            <strong>Drop photos or PDFs here</strong> or click to choose · JPG, PNG, WEBP up to 8MB
            · PDF up to 20MB
          </span>
        </div>
      )}

      <div className={m.filters} role="tablist" aria-label="Filter files">
        {(['all', 'image', 'document'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={cx(m.chip, filter === f && m.chipOn)}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f === 'image' ? 'Photos' : 'PDFs'}
            <span>{(files ?? []).filter((x) => f === 'all' || x.kind === f).length}</span>
          </button>
        ))}
      </div>

      {!files ? (
        <div className={ui.mediaGrid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={ui.skeleton} style={{ aspectRatio: '0.85' }} />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className={ui.card}>
          <div className={ui.empty}>
            <strong>No files yet</strong>
            Uploads you make anywhere in the studio will collect here.
          </div>
        </div>
      ) : (
        <div className={ui.mediaGrid}>
          {shown.map((f) => (
            <div key={f.objectKey} className={cx(ui.tile, m.tile)}>
              <a className={ui.tileImg} href={f.url} target="_blank" rel="noreferrer">
                {f.kind === 'image' ? <img src={f.url} alt="" loading="lazy" /> : <FiFileText />}
              </a>
              <div className={ui.tileMeta}>
                <strong title={f.name}>{f.name}</strong>
                <span>
                  {formatBytes(f.size)} · {timeAgo(f.lastModified)}
                </span>
              </div>
              <div className={m.actions}>
                <button
                  type="button"
                  className={cx(ui.btn, ui.icon)}
                  aria-label="Copy link"
                  title="Copy link"
                  onClick={async () => {
                    await navigator.clipboard.writeText(f.url);
                    toast.success('Link copied');
                  }}
                >
                  <FiCopy />
                </button>
                <button
                  type="button"
                  className={cx(ui.btn, ui.icon)}
                  aria-label="Delete"
                  title="Delete"
                  onClick={() => remove(f)}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

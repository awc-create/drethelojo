// src/components/admin/ui/MediaField.tsx
'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FiFileText, FiFolder, FiUploadCloud, FiX } from 'react-icons/fi';
import s from './ui.module.scss';
import { cx, Field } from './fields';
import { formatBytes, isImageUrl, listMedia, uploadFile, type MediaFile } from '../media';

/* eslint-disable @next/next/no-img-element -- admin previews of arbitrary URLs */

type Kind = 'image' | 'document';

const ACCEPT: Record<Kind, string> = {
  image: 'image/jpeg,image/png,image/webp,image/avif,image/gif',
  document: 'application/pdf',
};

/** Upload, pick from library, or paste a link. */
export function MediaField({
  label,
  hint,
  value,
  onChange,
  folder,
  kind = 'image',
  full,
  onUploaded,
}: {
  label: string;
  hint?: string;
  value: string | undefined;
  onChange: (url: string) => void;
  folder: string;
  kind?: Kind;
  full?: boolean;
  onUploaded?: (file: { url: string; name: string }) => void;
}) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [picking, setPicking] = useState(false);
  const [brokenUrl, setBrokenUrl] = useState('');
  const url = value ?? '';
  const broken = brokenUrl === url;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadFile(file, folder);
      onChange(uploaded.url);
      onUploaded?.({ url: uploaded.url, name: file.name });
      toast.success('Uploaded', { description: 'Press Save & publish to put it on the site.' });
    } catch (err) {
      toast.error('Upload failed', { description: err instanceof Error ? err.message : undefined });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const showImage = kind === 'image' && url && !broken && isImageUrl(url);

  return (
    <Field label={label} hint={hint} full={full} htmlFor={id}>
      <div className={s.media}>
        <div
          className={cx(s.thumb, dragging && s.dragging)}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          {showImage ? (
            <img src={url} alt="" onError={() => setBrokenUrl(url)} />
          ) : kind === 'document' && url ? (
            <span className={s.docThumb}>
              <FiFileText />
              PDF
            </span>
          ) : (
            <span>{busy ? 'Uploading…' : 'Drop a file here'}</span>
          )}
        </div>

        <div className={s.mediaBody}>
          <input
            id={id}
            className={s.input}
            value={url}
            placeholder={kind === 'image' ? '/assets/… or https://…' : 'https://…'}
            onChange={(e) => onChange(e.target.value)}
          />
          {busy ? (
            <div className={s.progress}>
              <span />
            </div>
          ) : null}
          <div className={s.mediaButtons}>
            <button
              type="button"
              className={cx(s.btn, s.ghost, s.small)}
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              <FiUploadCloud /> Upload
            </button>
            <button
              type="button"
              className={cx(s.btn, s.ghost, s.small)}
              onClick={() => setPicking(true)}
              disabled={busy}
            >
              <FiFolder /> Library
            </button>
            {url ? (
              <button
                type="button"
                className={cx(s.btn, s.ghost, s.small)}
                onClick={() => onChange('')}
                disabled={busy}
              >
                <FiX /> Remove
              </button>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept={ACCEPT[kind]}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      </div>

      {picking ? (
        <MediaPicker
          kind={kind}
          onClose={() => setPicking(false)}
          onPick={(f) => {
            onChange(f.url);
            setPicking(false);
          }}
        />
      ) : null}
    </Field>
  );
}

export function MediaPicker({
  kind,
  onPick,
  onClose,
}: {
  kind?: Kind;
  onPick: (file: MediaFile) => void;
  onClose: () => void;
}) {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [ready, setReady] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMedia()
      .then((r) => {
        setReady(r.ready);
        setFiles(r.files.filter((f) => !kind || f.kind === kind));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load'));
  }, [kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={s.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className={cx(s.dialog, s.picker)}
        role="dialog"
        aria-modal="true"
        aria-label="Media library"
      >
        <div className={s.pickerHead}>
          <h3>Choose from library</h3>
          <button type="button" className={cx(s.btn, s.icon)} onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>
        <div className={s.pickerBody}>
          {error ? (
            <div className={s.empty}>{error}</div>
          ) : !files ? (
            <div className={s.mediaGrid}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={s.skeleton} style={{ aspectRatio: '1' }} />
              ))}
            </div>
          ) : !ready ? (
            <div className={s.empty}>
              <strong>Uploads aren&apos;t switched on yet</strong>
              You can paste an image link into the field for now.
            </div>
          ) : files.length === 0 ? (
            <div className={s.empty}>
              <strong>Nothing here yet</strong>
              Anything you upload will show up here.
            </div>
          ) : (
            <div className={s.mediaGrid}>
              {files.map((f) => (
                <button
                  key={f.objectKey}
                  type="button"
                  className={s.tile}
                  onClick={() => onPick(f)}
                >
                  <div className={s.tileImg}>
                    {f.kind === 'image' ? (
                      <img src={f.url} alt="" loading="lazy" />
                    ) : (
                      <FiFileText />
                    )}
                  </div>
                  <div className={s.tileMeta}>
                    <strong title={f.name}>{f.name}</strong>
                    <span>
                      {f.folder} · {formatBytes(f.size)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

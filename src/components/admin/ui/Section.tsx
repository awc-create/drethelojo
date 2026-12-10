// src/components/admin/ui/Section.tsx
'use client';

import { useEffect, type ReactNode } from 'react';
import { FiExternalLink, FiRotateCcw } from 'react-icons/fi';
import s from './ui.module.scss';
import { cx } from './fields';
import { useConfirm } from './confirm';
import { useAdmin } from '../AdminContext';

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 45) return 'just now';
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
  if (diff < 86400 * 7) return `${Math.round(diff / 86400)} d ago`;
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  viewPath,
  updatedAt,
  isDefault,
  onRestore,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  viewPath?: string;
  updatedAt?: string | null;
  isDefault?: boolean;
  onRestore?: () => void;
  children?: ReactNode;
}) {
  const { siteUrl } = useAdmin();
  const confirm = useConfirm();

  return (
    <header className={s.header}>
      <div>
        <p className={s.eyebrow}>{eyebrow}</p>
        <h1 className={s.title}>{title}</h1>
        {lead ? <p className={s.lead}>{lead}</p> : null}
        {updatedAt !== undefined ? (
          <p className={s.meta} style={{ marginTop: 10 }}>
            {isDefault || !updatedAt
              ? 'Showing the original site content'
              : `Last saved ${timeAgo(updatedAt)}`}
          </p>
        ) : null}
      </div>
      <div className={s.headerActions}>
        {children}
        {onRestore && !isDefault ? (
          <button
            type="button"
            className={cx(s.btn, s.ghost, s.small)}
            onClick={async () => {
              const ok = await confirm({
                title: 'Restore original content?',
                message:
                  'This replaces everything in this section with the content the site launched with. Your saved edits here will be lost.',
                confirmLabel: 'Restore',
                tone: 'danger',
              });
              if (ok) onRestore();
            }}
          >
            <FiRotateCcw /> Restore original
          </button>
        ) : null}
        {viewPath ? (
          <a
            className={cx(s.btn, s.ghost, s.small)}
            href={`${siteUrl.replace(/\/$/, '')}${viewPath}`}
            target="_blank"
            rel="noreferrer"
          >
            View on site <FiExternalLink />
          </a>
        ) : null}
      </div>
    </header>
  );
}

export function SaveBar({
  dirty,
  saving,
  onSave,
  onDiscard,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}) {
  // ⌘S / Ctrl+S to save
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (dirty && !saving) onSave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dirty, saving, onSave]);

  return (
    <div
      className={cx(s.saveBar, (dirty || saving) && s.visible)}
      role="region"
      aria-label="Unsaved changes"
    >
      <span className={s.saveText}>
        <span className={s.pulse} aria-hidden="true" />
        {saving ? (
          'Saving…'
        ) : (
          <>
            <span className={s.long}>You have unsaved changes</span>
            <span className={s.short}>Unsaved changes</span>
          </>
        )}
        <kbd>⌘S</kbd>
      </span>
      <span className={s.saveActions}>
        <button
          type="button"
          className={cx(s.btn, s.ghost, s.small)}
          onClick={onDiscard}
          disabled={saving}
        >
          Discard
        </button>
        <button
          type="button"
          className={cx(s.btn, s.olive, s.small)}
          onClick={onSave}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save & publish'}
        </button>
      </span>
    </div>
  );
}

export function LoadingState() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className={s.skeleton} style={{ height: 34, width: 220, marginBottom: 14 }} />
      <div className={s.skeleton} style={{ height: 16, width: 360, marginBottom: 28 }} />
      <div className={s.skeleton} style={{ height: 260, marginBottom: 16 }} />
      <div className={s.skeleton} style={{ height: 160 }} />
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className={s.card}>
      <div className={s.empty}>
        <strong>Something went wrong</strong>
        {message}. Try refreshing the page.
      </div>
    </div>
  );
}

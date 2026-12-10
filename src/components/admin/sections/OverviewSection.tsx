// src/components/admin/sections/OverviewSection.tsx
'use client';

import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiExternalLink } from 'react-icons/fi';
import type { ContentKey } from '@/content';
import { useAdmin, type SectionKey } from '../AdminContext';
import { cx } from '../ui/fields';
import { timeAgo } from '../ui/Section';
import ui from '../ui/ui.module.scss';
import o from './Overview.module.scss';

type Block = {
  key: ContentKey;
  count: number | null;
  updatedAt: string | null;
  isDefault: boolean;
};

const TILES: { key: ContentKey; section: SectionKey; label: string; noun?: string }[] = [
  { key: 'publications', section: 'research', label: 'Publications', noun: 'items' },
  { key: 'projects', section: 'projects', label: 'Projects', noun: 'projects' },
  { key: 'rotations', section: 'rotations', label: 'Rotations', noun: 'rotations' },
  { key: 'training', section: 'training', label: 'Training steps', noun: 'steps' },
  { key: 'milestones', section: 'milestones', label: 'Milestones', noun: 'milestones' },
  { key: 'faq', section: 'faq', label: 'FAQs', noun: 'questions' },
];

const PAGES: { key: ContentKey; section: SectionKey; label: string }[] = [
  { key: 'hero', section: 'hero', label: 'Home hero' },
  { key: 'about', section: 'about', label: 'About' },
  { key: 'contact', section: 'contact', label: 'Contact' },
  { key: 'footer', section: 'footer', label: 'Footer & socials' },
  { key: 'cv', section: 'cv', label: 'CV' },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function OverviewSection() {
  const { user, go, siteUrl } = useAdmin();
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [storageReady, setStorageReady] = useState(true);

  useEffect(() => {
    fetch('/api/admin/content', { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok) {
          setBlocks(j.blocks);
          setStorageReady(Boolean(j.storageReady));
        } else setBlocks([]);
      })
      .catch(() => setBlocks([]));
  }, []);

  const byKey = new Map((blocks ?? []).map((b) => [b.key, b]));
  const recent = (blocks ?? [])
    .filter((b) => b.updatedAt)
    .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))
    .slice(0, 5);
  const firstName = (user.name ?? 'Ethel').split(' ')[0];

  return (
    <>
      <section className={o.welcome}>
        <div>
          <p className={ui.eyebrow}>Studio</p>
          <h1 className={o.hello}>
            {greeting()}, <em>{firstName}</em>.
          </h1>
          <p className={ui.lead}>
            Everything on your site lives here. Edit a section, press{' '}
            <strong>Save &amp; publish</strong>, and it&apos;s live straight away.
          </p>
        </div>
        <a className={cx(ui.btn, ui.primary)} href={siteUrl} target="_blank" rel="noreferrer">
          Open your site <FiExternalLink />
        </a>
      </section>

      {!storageReady ? (
        <div className={ui.notice}>
          Photo and PDF uploads aren&apos;t connected yet — you can still paste image links anywhere
          you see an image field.
        </div>
      ) : null}

      <div className={o.tiles}>
        {TILES.map((t) => {
          const b = byKey.get(t.key);
          return (
            <button key={t.key} type="button" className={o.tile} onClick={() => go(t.section)}>
              <span className={o.tileLabel}>{t.label}</span>
              <span className={o.tileCount}>{blocks ? (b?.count ?? 0) : '–'}</span>
              <span className={o.tileFoot}>
                {b?.updatedAt ? `Edited ${timeAgo(b.updatedAt)}` : 'Original content'}
                <FiArrowUpRight />
              </span>
            </button>
          );
        })}
      </div>

      <div className={o.split}>
        <div className={ui.card}>
          <h3 className={ui.cardTitle}>Pages</h3>
          <p className={ui.cardHint}>Words and images on your main pages.</p>
          <ul className={o.rows}>
            {PAGES.map((pg) => {
              const b = byKey.get(pg.key);
              return (
                <li key={pg.key}>
                  <button type="button" onClick={() => go(pg.section)}>
                    <span>{pg.label}</span>
                    <small>{b?.updatedAt ? timeAgo(b.updatedAt) : 'Original'}</small>
                    <FiArrowUpRight />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={ui.card}>
          <h3 className={ui.cardTitle}>Recent edits</h3>
          <p className={ui.cardHint}>The last things you saved.</p>
          {recent.length ? (
            <ul className={o.timeline}>
              {recent.map((b) => (
                <li key={b.key}>
                  <span className={o.dot} />
                  <span className={o.tlText}>
                    <strong>
                      {[...TILES, ...PAGES].find((x) => x.key === b.key)?.label ?? b.key}
                    </strong>
                    <small>{timeAgo(b.updatedAt)}</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={ui.meta}>
              Nothing saved yet — your site is showing its original content.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

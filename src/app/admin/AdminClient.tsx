// src/app/admin/AdminClient.tsx
'use client';

import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { SessionProvider, signOut } from 'next-auth/react';
import { Toaster } from 'sonner';
import {
  FiBookOpen,
  FiBriefcase,
  FiCompass,
  FiExternalLink,
  FiFileText,
  FiFlag,
  FiGrid,
  FiHelpCircle,
  FiImage,
  FiLayout,
  FiLogOut,
  FiMail,
  FiMap,
  FiMenu,
  FiShare2,
  FiUser,
  FiX,
} from 'react-icons/fi';
import type { IconType } from 'react-icons';
import styles from './Admin.module.scss';
import { AdminContext, type AdminUser, type SectionKey } from '@/components/admin/AdminContext';
import { ConfirmProvider, useConfirm } from '@/components/admin/ui/confirm';
import OverviewSection from '@/components/admin/sections/OverviewSection';
import HeroSection from '@/components/admin/sections/HeroSection';
import {
  AboutSection,
  ContactSection,
  CvSection,
  FaqSection,
  FooterSection,
} from '@/components/admin/sections/PageSections';
import {
  MilestonesSection,
  ProjectsSection,
  PublicationsSection,
  RotationsSection,
  TrainingSection,
} from '@/components/admin/sections/PortfolioSections';
import MediaSection from '@/components/admin/sections/MediaSection';
import AccountSection from '@/components/admin/sections/AccountSection';

type NavItem = { key: SectionKey; label: string; icon: IconType; component: ComponentType };

const NAV: { group: string | null; items: NavItem[] }[] = [
  {
    group: null,
    items: [{ key: 'overview', label: 'Overview', icon: FiGrid, component: OverviewSection }],
  },
  {
    group: 'Pages',
    items: [
      { key: 'hero', label: 'Home hero', icon: FiLayout, component: HeroSection },
      { key: 'about', label: 'About', icon: FiUser, component: AboutSection },
      { key: 'contact', label: 'Contact', icon: FiMail, component: ContactSection },
      { key: 'faq', label: 'FAQs', icon: FiHelpCircle, component: FaqSection },
      { key: 'footer', label: 'Footer & socials', icon: FiShare2, component: FooterSection },
    ],
  },
  {
    group: 'Journey',
    items: [
      { key: 'milestones', label: 'Milestones', icon: FiFlag, component: MilestonesSection },
      { key: 'rotations', label: 'Rotations', icon: FiCompass, component: RotationsSection },
      { key: 'training', label: 'Training pathway', icon: FiMap, component: TrainingSection },
    ],
  },
  {
    group: 'Portfolio',
    items: [
      { key: 'research', label: 'Research', icon: FiBookOpen, component: PublicationsSection },
      { key: 'projects', label: 'Projects', icon: FiBriefcase, component: ProjectsSection },
      { key: 'cv', label: 'CV', icon: FiFileText, component: CvSection },
    ],
  },
  {
    group: 'Library',
    items: [{ key: 'media', label: 'Media', icon: FiImage, component: MediaSection }],
  },
];

const ALL_ITEMS: NavItem[] = [
  ...NAV.flatMap((g) => g.items),
  { key: 'account', label: 'Account', icon: FiUser, component: AccountSection },
];

const isSection = (v: string): v is SectionKey => ALL_ITEMS.some((i) => i.key === v);

function Shell({ user, siteUrl }: { user: AdminUser; siteUrl: string }) {
  const confirm = useConfirm();
  const [active, setActive] = useState<SectionKey>('overview');
  const [dirty, setDirtyState] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [displayUser, setDisplayUser] = useState(user);

  // Deep-linkable sections (#research) so refresh keeps your place
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (isSection(h)) setActive(h);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  // Warn before closing the tab with unsaved edits
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const go = useCallback(
    async (key: SectionKey) => {
      if (key === active) return setMenuOpen(false);
      if (dirty) {
        const leave = await confirm({
          title: 'Leave without saving?',
          message: 'You have changes in this section that haven’t been published yet.',
          confirmLabel: 'Discard changes',
          cancelLabel: 'Keep editing',
          tone: 'danger',
        });
        if (!leave) return;
      }
      setDirtyState(false);
      setActive(key);
      setMenuOpen(false);
      history.replaceState(null, '', `#${key}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [active, dirty, confirm]
  );

  const setDirty = useCallback((d: boolean) => setDirtyState(d), []);
  const setUserName = useCallback((name: string) => setDisplayUser((u) => ({ ...u, name })), []);

  const ctx = useMemo(
    () => ({ user: displayUser, siteUrl, setDirty, go, setUserName }),
    [displayUser, siteUrl, setDirty, go, setUserName]
  );

  const current = ALL_ITEMS.find((i) => i.key === active) ?? ALL_ITEMS[0];
  const Active = current.component;
  const initials =
    (displayUser.name ?? displayUser.email)
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0]?.toUpperCase())
      .join('') || 'E';

  const handleSignOut = async () => {
    if (dirty) {
      const ok = await confirm({
        title: 'Sign out without saving?',
        message: 'Your unsaved changes will be lost.',
        confirmLabel: 'Sign out',
        tone: 'danger',
      });
      if (!ok) return;
    }
    setDirtyState(false);
    signOut({ callbackUrl: '/login' });
  };

  return (
    <AdminContext.Provider value={ctx}>
      <div className={styles.studio}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
          <span className={styles.topTitle}>{current.label}</span>
          <span className={styles.monoSmall} aria-hidden="true">
            EO
          </span>
        </header>

        <aside className={`${styles.sidebar} ${menuOpen ? styles.open : ''}`}>
          <div className={styles.brand}>
            <span className={styles.mono} aria-hidden="true">
              EO
            </span>
            <span>
              <strong>Dr Ethel Ojo</strong>
              <small>Studio</small>
            </span>
          </div>

          <nav className={styles.nav} aria-label="Admin sections">
            {NAV.map(({ group, items }) => (
              <div key={group ?? 'main'} className={styles.navGroup}>
                {group ? <p className={styles.navLabel}>{group}</p> : null}
                <ul>
                  {items.map(({ key, label, icon: Icon }) => (
                    <li key={key}>
                      <button
                        type="button"
                        className={active === key ? styles.active : ''}
                        aria-current={active === key ? 'page' : undefined}
                        onClick={() => go(key)}
                      >
                        <Icon />
                        <span>{label}</span>
                        {active === key && dirty ? (
                          <i className={styles.dirtyDot} aria-label="Unsaved changes" />
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className={styles.sideFoot}>
            <a className={styles.viewSite} href={siteUrl} target="_blank" rel="noreferrer">
              <FiExternalLink /> View live site
            </a>
            <div className={styles.userRow}>
              <button
                type="button"
                className={`${styles.user} ${active === 'account' ? styles.userActive : ''}`}
                onClick={() => go('account')}
              >
                <span className={styles.avatar}>{initials}</span>
                <span className={styles.userText}>
                  <strong>{displayUser.name ?? 'Ethel'}</strong>
                  <small>{displayUser.email}</small>
                </span>
              </button>
              <button
                type="button"
                className={styles.signOut}
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
              >
                <FiLogOut />
              </button>
            </div>
          </div>
        </aside>

        {menuOpen ? (
          <div className={styles.scrim} onClick={() => setMenuOpen(false)} aria-hidden="true" />
        ) : null}

        <main className={styles.main}>
          <div className={styles.content} key={active}>
            <Active />
          </div>
        </main>
      </div>
    </AdminContext.Provider>
  );
}

export default function AdminClient({ user, siteUrl }: { user: AdminUser; siteUrl: string }) {
  return (
    <SessionProvider>
      <ConfirmProvider>
        <Shell user={user} siteUrl={siteUrl} />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-body)',
              borderRadius: 14,
              border: '1px solid rgba(22,22,22,0.08)',
            },
          }}
        />
      </ConfirmProvider>
    </SessionProvider>
  );
}

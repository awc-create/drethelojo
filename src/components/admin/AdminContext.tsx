// src/components/admin/AdminContext.tsx
'use client';

import { createContext, useContext } from 'react';

export type SectionKey =
  | 'overview'
  | 'hero'
  | 'about'
  | 'contact'
  | 'footer'
  | 'faq'
  | 'milestones'
  | 'rotations'
  | 'research'
  | 'projects'
  | 'training'
  | 'cv'
  | 'media'
  | 'account';

export type AdminUser = { name: string | null; email: string };

type AdminCtx = {
  user: AdminUser;
  siteUrl: string;
  /** Sections report unsaved edits so navigation can warn first */
  setDirty: (dirty: boolean) => void;
  go: (key: SectionKey) => void;
  setUserName: (name: string) => void;
};

export const AdminContext = createContext<AdminCtx>({
  user: { name: null, email: '' },
  siteUrl: '/',
  setDirty: () => {},
  go: () => {},
  setUserName: () => {},
});

export const useAdmin = () => useContext(AdminContext);

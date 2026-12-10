// src/components/content/ContentProvider.tsx
'use client';

import { createContext, useContext } from 'react';
import { CONTENT_DEFAULTS, type ContentKey, type SiteContent } from '@/content';

const ContentContext = createContext<SiteContent>(CONTENT_DEFAULTS);

export function ContentProvider({
  value,
  children,
}: {
  value: SiteContent;
  children: React.ReactNode;
}) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent<K extends ContentKey>(key: K): SiteContent[K] {
  return useContext(ContentContext)[key];
}

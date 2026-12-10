// src/components/admin/sections/BlockEditor.tsx
'use client';

import type { ReactNode } from 'react';
import type { ContentKey, SiteContent } from '@/content';
import { useContentBlock } from '../useContentBlock';
import { ErrorState, LoadingState, SaveBar, SectionHeader } from '../ui/Section';

/** Loads a content block and wires up the header, save bar and restore. */
export function BlockEditor<K extends ContentKey>({
  block,
  eyebrow,
  title,
  lead,
  viewPath,
  children,
}: {
  block: K;
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  viewPath?: string;
  children: (
    data: SiteContent[K],
    set: (next: SiteContent[K]) => void,
    patch: (p: Partial<SiteContent[K]>) => void
  ) => ReactNode;
}) {
  const b = useContentBlock(block);

  if (b.loading) return <LoadingState />;
  if (b.error || !b.data) return <ErrorState message={b.error ?? 'Could not load this section'} />;

  return (
    <>
      <SectionHeader
        eyebrow={eyebrow}
        title={title}
        lead={lead}
        viewPath={viewPath}
        updatedAt={b.updatedAt}
        isDefault={b.isDefault}
        onRestore={b.restoreDefaults}
      />
      {children(b.data, b.setData, b.patch)}
      <SaveBar dirty={b.dirty} saving={b.saving} onSave={b.save} onDiscard={b.discard} />
    </>
  );
}

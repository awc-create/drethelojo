// src/components/admin/useContentBlock.ts
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { ContentKey, SiteContent } from '@/content';
import { useAdmin } from './AdminContext';

type BlockResponse<K extends ContentKey> = {
  ok: boolean;
  error?: string;
  data: SiteContent[K];
  updatedAt: string | null;
  isDefault: boolean;
};

/**
 * Load, edit and save one content block.
 * Tracks unsaved changes and reports them to the admin shell.
 */
export function useContentBlock<K extends ContentKey>(key: K) {
  const { setDirty } = useAdmin();
  const [data, setData] = useState<SiteContent[K] | null>(null);
  const [saved, setSaved] = useState<string>('');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isDefault, setIsDefault] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback((res: BlockResponse<K>) => {
    setData(res.data);
    setSaved(JSON.stringify(res.data));
    setUpdatedAt(res.updatedAt);
    setIsDefault(res.isDefault);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/content/${key}`, { cache: 'no-store' });
        const json = (await res.json()) as BlockResponse<K>;
        if (!res.ok || !json.ok) throw new Error(json.error ?? 'Could not load');
        if (!cancelled) apply(json);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [key, apply]);

  const dirty = useMemo(() => data !== null && JSON.stringify(data) !== saved, [data, saved]);

  useEffect(() => {
    setDirty(dirty);
  }, [dirty, setDirty]);

  useEffect(() => () => setDirty(false), [setDirty]);

  const save = useCallback(async () => {
    if (!data) return false;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      const json = (await res.json()) as BlockResponse<K>;
      if (!res.ok || !json.ok) throw new Error(json.error ?? 'Save failed');
      apply(json);
      toast.success('Saved', { description: 'Your changes are live on the site.' });
      return true;
    } catch (err) {
      toast.error('Could not save', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
      return false;
    } finally {
      setSaving(false);
    }
  }, [key, apply, data]);

  const discard = useCallback(() => {
    if (saved) setData(JSON.parse(saved));
  }, [saved]);

  const restoreDefaults = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${key}`, { method: 'DELETE' });
      const json = (await res.json()) as BlockResponse<K>;
      if (!res.ok || !json.ok) throw new Error(json.error ?? 'Reset failed');
      apply(json);
      toast.success('Restored the original content');
    } catch (err) {
      toast.error('Could not restore', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  }, [key, apply]);

  /** Shallow-patch an object block */
  const patch = useCallback((p: Partial<SiteContent[K]>) => {
    setData((d) => (d ? ({ ...d, ...p } as SiteContent[K]) : d));
  }, []);

  return {
    data,
    setData: setData as (v: SiteContent[K]) => void,
    patch,
    loading,
    saving,
    error,
    dirty,
    save,
    discard,
    restoreDefaults,
    updatedAt,
    isDefault,
  };
}

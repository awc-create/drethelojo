// src/components/admin/ui/confirm.tsx
'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import s from './ui.module.scss';
import { cx } from './fields';

type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
};

type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn>(async () => false);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const confirmBtn = useRef<HTMLButtonElement>(null);

  const confirm = useCallback<ConfirmFn>((o) => {
    setOpts(o);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = null;
    setOpts(null);
  };

  useEffect(() => {
    if (!opts) return;
    confirmBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opts]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {opts ? (
        <div
          className={s.backdrop}
          onMouseDown={(e) => e.target === e.currentTarget && close(false)}
        >
          <div className={s.dialog} role="alertdialog" aria-modal="true" aria-label={opts.title}>
            <h3>{opts.title}</h3>
            {opts.message ? <p>{opts.message}</p> : null}
            <div className={s.dialogActions}>
              <button type="button" className={cx(s.btn, s.ghost)} onClick={() => close(false)}>
                {opts.cancelLabel ?? 'Cancel'}
              </button>
              <button
                ref={confirmBtn}
                type="button"
                className={cx(s.btn, opts.tone === 'danger' ? s.dangerSolid : s.primary)}
                onClick={() => close(true)}
              >
                {opts.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);

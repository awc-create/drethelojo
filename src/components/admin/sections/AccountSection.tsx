// src/components/admin/sections/AccountSection.tsx
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { useAdmin } from '../AdminContext';
import { Card, cx, Grid, TextField } from '../ui/fields';
import { SectionHeader } from '../ui/Section';
import ui from '../ui/ui.module.scss';

function PasswordInput({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  return (
    <div className={ui.field}>
      <label className={ui.label}>
        <span>{label}</span>
      </label>
      <input
        className={ui.input}
        type="password"
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function AccountSection() {
  const { user, setUserName } = useAdmin();
  const { update } = useSession();
  const [name, setName] = useState(user.name ?? '');
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);

  const call = async (body: object) => {
    const res = await fetch('/api/admin/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.ok) throw new Error(json.error ?? 'Something went wrong');
    return json;
  };

  const saveName = async () => {
    setSavingName(true);
    try {
      await call({ name });
      await update({ name });
      setUserName(name);
      toast.success('Name updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update');
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async () => {
    if (pw.next !== pw.confirm) return toast.error("The new passwords don't match.");
    if (pw.next.length < 10) return toast.error('Use at least 10 characters.');
    setSavingPw(true);
    try {
      await call({ currentPassword: pw.current, newPassword: pw.next });
      setPw({ current: '', next: '', confirm: '' });
      toast.success('Password changed', { description: 'Use it next time you sign in.' });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <SectionHeader eyebrow="Settings" title="Your account" lead={`Signed in as ${user.email}`} />

      <Card title="Display name" hint="This is the name the studio greets you with.">
        <Grid>
          <TextField label="Name" value={name} onChange={setName} />
          <div style={{ alignSelf: 'end' }}>
            <button
              type="button"
              className={cx(ui.btn, ui.primary)}
              onClick={saveName}
              disabled={savingName || !name.trim() || name === user.name}
            >
              {savingName ? 'Saving…' : 'Save name'}
            </button>
          </div>
        </Grid>
      </Card>

      <Card
        title="Password"
        hint="Use at least 10 characters. A short phrase is easier to remember than random letters."
      >
        <Grid>
          <PasswordInput
            label="Current password"
            autoComplete="current-password"
            value={pw.current}
            onChange={(current) => setPw((p) => ({ ...p, current }))}
          />
          <span />
          <PasswordInput
            label="New password"
            autoComplete="new-password"
            value={pw.next}
            onChange={(next) => setPw((p) => ({ ...p, next }))}
          />
          <PasswordInput
            label="Confirm new password"
            autoComplete="new-password"
            value={pw.confirm}
            onChange={(confirm) => setPw((p) => ({ ...p, confirm }))}
          />
          <div className={ui.full}>
            <button
              type="button"
              className={cx(ui.btn, ui.primary)}
              onClick={savePassword}
              disabled={savingPw || !pw.current || !pw.next}
            >
              {savingPw ? 'Updating…' : 'Change password'}
            </button>
          </div>
        </Grid>
      </Card>
    </>
  );
}

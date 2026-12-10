// src/app/login/LoginForm.tsx
'use client';

import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { FiArrowRight, FiEye, FiEyeOff } from 'react-icons/fi';
import styles from './Login.module.scss';

function safeCallback(raw: string | null) {
  // Only allow same-site paths
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/admin';
}

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get('error') ? 'That email and password didn’t match. Please try again.' : null
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await signIn('credentials', { redirect: false, email, password });
      if (!res || res.error) {
        setError('That email and password didn’t match. Please try again.');
        setBusy(false);
        return;
      }
      router.replace(safeCallback(params.get('callbackUrl')));
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.art} aria-hidden="true">
        <div className={styles.artInner}>
          <p className={styles.artKicker}>Dermatology · Research · AI · Education</p>
          <p className={styles.artQuote}>
            Your site,
            <br />
            <em>in your words.</em>
          </p>
        </div>
      </div>

      <main className={styles.panel}>
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <span className={styles.mono} aria-hidden="true">
            EO
          </span>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.sub}>Sign in to your studio to update drethelojo.com.</p>

          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}

          <label className={styles.field}>
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              autoFocus
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span>Password</span>
            <span className={styles.pw}>
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <FiEyeOff /> : <FiEye />}
              </button>
            </span>
          </label>

          <button className={styles.submit} type="submit" disabled={busy || !email || !password}>
            {busy ? 'Signing in…' : 'Sign in'}
            {!busy ? <FiArrowRight /> : null}
          </button>

          <p className={styles.help}>Forgotten your password? Ask Adnan to reset it.</p>
        </form>
      </main>
    </div>
  );
}

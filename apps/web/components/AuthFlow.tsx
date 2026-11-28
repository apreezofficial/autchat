'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, type AuthResult } from '@/lib/api';
import { getLastUsed, setLastUsed, type Method } from '@/lib/lastUsed';
import OAuthButtons from './OAuthButtons';

type Step = 'email' | 'code' | 'mfa';
export const MFA_KEY = 'autchat_mfa_challenge';

// Passwordless flow shared by /login and /register:
//   1) email (+ name/company on register)  2) 6-digit code (or click the emailed magic link)  3) optional MFA
export default function AuthFlow({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [lastUsed, setLast] = useState<Method | null>(null);
  const [form, setForm] = useState({ email: '', name: '', tenant_name: '' });
  const [accept, setAccept] = useState(false);
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState<string | null>(null);
  const [mfaMethod, setMfaMethod] = useState<'totp' | 'backup_code'>('totp');
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLast(getLastUsed());
    const c = sessionStorage.getItem(MFA_KEY); // set by the magic link page when MFA is needed
    if (c) {
      sessionStorage.removeItem(MFA_KEY);
      setChallenge(c);
      setStep('mfa');
    }
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const fail = (e: unknown) =>
    setError(e instanceof ApiError ? e.message : 'Something went wrong.');

  function finish(r: AuthResult) {
    if ('mfa_required' in r) {
      setChallenge(r.challenge_token);
      setStep('mfa');
      setCode('');
      return;
    }
    setLastUsed('email');
    router.push('/dashboard');
  }

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    setError('');
    if (mode === 'register' && !accept) return setError('Please accept the terms to continue.');
    setLoading(true);
    try {
      const r =
        mode === 'login'
          ? await api.requestOtp({ email: form.email, purpose: 'login' })
          : await api.requestOtp({
              email: form.email,
              purpose: 'register',
              name: form.name,
              tenant_name: form.tenant_name,
              accept_terms: true,
              locale: navigator.language.slice(0, 2),
            });
      setResendIn(r.resend_in);
      setStep('code');
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      finish(await api.verifyOtp({ email: form.email, code }));
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }

  async function verifyMfa(e: FormEvent) {
    e.preventDefault();
    if (!challenge) return;
    setError('');
    setLoading(true);
    try {
      await api.verifyMfa({ challenge_token: challenge, method: mfaMethod, code });
      setLastUsed('email');
      router.push('/dashboard');
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  if (step === 'mfa') {
    return (
      <main>
        <h1>Two-step verification</h1>
        <form onSubmit={verifyMfa}>
          <label>
            {mfaMethod === 'totp' ? 'Authenticator code' : 'Backup code'}
            <br />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
            />
          </label>
          <br />
          <button type="submit" disabled={loading}>
            Verify
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            setMfaMethod(mfaMethod === 'totp' ? 'backup_code' : 'totp');
            setCode('');
          }}
        >
          {mfaMethod === 'totp' ? 'Use a backup code' : 'Use authenticator app'}
        </button>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  }

  if (step === 'code') {
    return (
      <main>
        <h1>Check your email</h1>
        <p>
          We sent a 6-digit code to {form.email}. Enter it below, or click the link in the email.
        </p>
        <form onSubmit={verifyCode}>
          <label>
            Code
            <br />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              autoFocus
              required
            />
          </label>
          <br />
          <button type="submit" disabled={loading || code.length !== 6}>
            {loading ? 'Verifying…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
        <p>
          <button type="button" disabled={resendIn > 0 || loading} onClick={() => sendCode()}>
            {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
          </button>{' '}
          <button
            type="button"
            onClick={() => {
              setStep('email');
              setCode('');
              setError('');
            }}
          >
            Change email
          </button>
        </p>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  }

  return (
    <main>
      <h1>{mode === 'login' ? 'Log in' : 'Create your account'}</h1>
      <OAuthButtons lastUsed={lastUsed} />
      <p>or</p>
      <form onSubmit={sendCode}>
        {mode === 'register' && (
          <>
            <label>
              Full name
              <br />
              <input value={form.name} onChange={set('name')} autoComplete="name" required />
            </label>
            <br />
            <label>
              Company name
              <br />
              <input
                value={form.tenant_name}
                onChange={set('tenant_name')}
                autoComplete="organization"
                required
              />
            </label>
            <br />
          </>
        )}
        <label>
          Email
          <br />
          <input
            type="email"
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            required
          />
        </label>
        <br />
        {mode === 'register' && (
          <>
            <label>
              <input
                type="checkbox"
                checked={accept}
                onChange={(e) => setAccept(e.target.checked)}
              />{' '}
              I agree to the Terms and Privacy Policy
            </label>
            <br />
          </>
        )}
        <button type="submit" disabled={loading}>
          {loading ? 'Sending…' : 'Email me a code'}
        </button>
        {lastUsed === 'email' && <small> (Last used)</small>}
      </form>
      {error && <p role="alert">{error}</p>}
      {mode === 'login' ? (
        <p>
          No account? <Link href="/register">Create one</Link>
        </p>
      ) : (
        <p>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      )}
    </main>
  );
}

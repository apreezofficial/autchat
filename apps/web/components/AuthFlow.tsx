'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, type AuthResult } from '@/lib/api';
import { getLastUsed, setLastUsed, type Method } from '@/lib/lastUsed';
import { homeRoute } from '@/lib/session';
import { toast } from '@/lib/toast';
import AuthShell from './auth/AuthShell';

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
  // Errors are shown as toasts, so there is no inline error state.
  const setError = (message: string) => {
    if (message) toast.error(message);
  };
  const error = '';
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLast(getLastUsed());
    sessionStorage.setItem('autchat_intent', mode);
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
    router.push(homeRoute());
  }

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    setError('');
    if (mode === 'register' && form.name.trim().length < 2)
      return setError('Enter your full name.');
    if (mode === 'register' && form.tenant_name.trim().length < 2)
      return setError('Enter your company name.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Enter a valid email address.');
    if (mode === 'register' && !accept)
      return setError('Please accept the Terms and Privacy Policy to create your account.');
    if (mode === 'register') sessionStorage.setItem('autchat_company', form.tenant_name);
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
      router.push(homeRoute());
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const Err = () =>
    error ? (
      <p className="auth-error" role="alert">
        {error}
      </p>
    ) : null;

  if (step === 'mfa') {
    return (
      <AuthShell variant="verify">
        <h1>Two-step verification</h1>
        <p className="auth-sub">Enter the code from your authenticator app, or a backup code.</p>
        <form onSubmit={verifyMfa}>
          <label className="auth-field">
            <span>{mfaMethod === 'totp' ? 'Authenticator code' : 'Backup code'}</span>
            <input
              className="auth-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
            />
          </label>
          <div className="auth-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying…' : 'Verify'}
            </button>
            <button
              type="button"
              className="btn auth-alt"
              onClick={() => {
                setMfaMethod(mfaMethod === 'totp' ? 'backup_code' : 'totp');
                setCode('');
              }}
            >
              {mfaMethod === 'totp' ? 'Use a backup code' : 'Use authenticator app'}
            </button>
          </div>
        </form>
        <Err />
      </AuthShell>
    );
  }

  if (step === 'code') {
    return (
      <AuthShell variant="verify">
        <h1>Check your email</h1>
        <p className="auth-sub">
          We sent a 6-digit code to <strong style={{ color: 'var(--ink)' }}>{form.email}</strong>.
          Enter it below, or click the link in the email.
        </p>
        <form onSubmit={verifyCode}>
          <label className="auth-field">
            <span>Code</span>
            <input
              className="auth-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              placeholder="000000"
              autoFocus
              required
            />
          </label>
          <div className="auth-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || code.length !== 6}
            >
              {loading ? 'Verifying…' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
            <button
              type="button"
              className="btn auth-alt"
              disabled={resendIn > 0 || loading}
              onClick={() => sendCode()}
            >
              {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
            </button>
          </div>
        </form>
        <Err />
        <p className="auth-foot">
          <a
            href="#change"
            onClick={(e) => {
              e.preventDefault();
              setStep('email');
              setCode('');
              setError('');
            }}
          >
            Use a different email
          </a>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell variant={mode}>
      <h1>{mode === 'login' ? 'Welcome back.' : 'Create your account.'}</h1>
      <p className="auth-sub">
        {mode === 'login'
          ? 'Enter your email and we send a one-time code. New here? We create your account for you.'
          : 'No password needed. We email you a code to get started.'}
      </p>
      <form onSubmit={sendCode} noValidate>
        {mode === 'register' && (
          <>
            <label className="auth-field">
              <span>Full name</span>
              <input
                value={form.name}
                onChange={set('name')}
                placeholder="Ada Obi"
                autoComplete="name"
                required
              />
            </label>
            <label className="auth-field">
              <span>Company name</span>
              <input
                value={form.tenant_name}
                onChange={set('tenant_name')}
                placeholder="Acme Ltd"
                autoComplete="organization"
                required
              />
            </label>
          </>
        )}
        <label className="auth-field">
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="johndoe@gmail.com"
            autoComplete="email"
            required
          />
        </label>
        {mode === 'register' && (
          <label className="auth-check">
            <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
            <span>
              I agree to the{' '}
              <Link href="/company/terms" target="_blank" rel="noopener noreferrer">
                Terms
              </Link>{' '}
              and{' '}
              <Link href="/company/privacy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </Link>
            </span>
          </label>
        )}
        <div className="auth-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Sending…' : 'Email me a code'}
            {lastUsed === 'email' && <em className="auth-last">Last used</em>}
          </button>
        </div>
      </form>
      <Err />
      {mode === 'login' ? (
        <p className="auth-foot">
          No account yet? Just continue and we will make one. By continuing you agree to the{' '}
          <Link href="/company/terms" target="_blank" rel="noopener noreferrer">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/company/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </Link>
          . Want to set your name and company first? <Link href="/register">Create an account</Link>
        </p>
      ) : (
        <p className="auth-foot">
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      )}
    </AuthShell>
  );
}

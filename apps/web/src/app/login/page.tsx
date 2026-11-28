'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import OAuthButtons from '@/components/OAuthButtons';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [challenge, setChallenge] = useState<string | null>(null);
  const [method, setMethod] = useState<'totp' | 'backup_code'>('totp');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await api.login({ email, password });
      if ('mfa_required' in r) setChallenge(r.challenge_token);
      else router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function onMfa(e: FormEvent) {
    e.preventDefault();
    if (!challenge) return;
    setError('');
    setLoading(true);
    try {
      await api.verifyMfa({ challenge_token: challenge, method, code });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  if (challenge) {
    return (
      <main>
        <h1>Two-step verification</h1>
        <form onSubmit={onMfa}>
          <label>
            {method === 'totp' ? 'Authenticator code' : 'Backup code'}
            <br />
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required />
          </label>
          <br />
          <button type="submit" disabled={loading}>Verify</button>
        </form>
        <button type="button" onClick={() => { setMethod(method === 'totp' ? 'backup_code' : 'totp'); setCode(''); }}>
          {method === 'totp' ? 'Use a backup code' : 'Use authenticator app'}
        </button>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  }

  return (
    <main>
      <h1>Log in</h1>
      <OAuthButtons verb="Continue" />
      <p>or</p>
      <form onSubmit={onLogin}>
        <label>
          Email
          <br />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <br />
        <label>
          Password
          <br />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <br />
        <button type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <p><Link href="/forgot-password">Forgot password?</Link></p>
      <p>No account? <Link href="/register">Create one</Link></p>
    </main>
  );
}

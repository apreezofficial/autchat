'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import OAuthButtons from '@/components/OAuthButtons';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', tenant_name: '', password: '' });
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password.length < 12) return setError('Password must be at least 12 characters.');
    if (!accept) return setError('Please accept the terms to continue.');
    setLoading(true);
    try {
      const r = await api.signup({ ...form, accept_terms: true, locale: navigator.language.slice(0, 2) });
      setSent(r.verification_sent);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <main>
        <h1>Check your email</h1>
        <p>We sent a verification link to {form.email}. Verify your email to finish setting up.</p>
        <Link href="/login">Back to log in</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>Create your account</h1>
      <OAuthButtons verb="Sign up" />
      <p>or</p>
      <form onSubmit={onSubmit}>
        <label>Full name<br /><input value={form.name} onChange={set('name')} autoComplete="name" required /></label><br />
        <label>Work email<br /><input type="email" value={form.email} onChange={set('email')} autoComplete="email" required /></label><br />
        <label>Company name<br /><input value={form.tenant_name} onChange={set('tenant_name')} autoComplete="organization" required /></label><br />
        <label>Password (min 12 characters)<br /><input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" required /></label><br />
        <label>
          <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> I agree to the Terms and Privacy Policy
        </label><br />
        <button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <p>Already have an account? <Link href="/login">Log in</Link></p>
    </main>
  );
}

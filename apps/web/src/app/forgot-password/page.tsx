'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try { await api.forgotPassword({ email }); } catch { /* generic response either way */ }
    setDone(true);
  }

  return (
    <main>
      <h1>Reset password</h1>
      {done ? (
        <p>If an account exists for {email}, we sent a reset link.</p>
      ) : (
        <form onSubmit={onSubmit}>
          <label>Email<br /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label><br />
          <button type="submit">Send reset link</button>
        </form>
      )}
      <p><Link href="/login">Back to log in</Link></p>
    </main>
  );
}

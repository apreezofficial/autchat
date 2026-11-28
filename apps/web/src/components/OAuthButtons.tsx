'use client';

import { useState } from 'react';
import { api, ApiError, type OAuthProvider } from '@/lib/api';

const PROVIDERS: { id: OAuthProvider; label: string }[] = [
  { id: 'google', label: 'Google' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'apple', label: 'Apple' },
];

export default function OAuthButtons({ verb }: { verb: 'Continue' | 'Sign up' | 'Sign in' }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<OAuthProvider | null>(null);

  async function start(p: OAuthProvider) {
    setError('');
    setBusy(p);
    try {
      const redirectUri = `${window.location.origin}/auth/callback/${p}`;
      const r = await api.oauthAuthorize(p, redirectUri);
      if (r.code_verifier) sessionStorage.setItem(`oauth_verifier_${p}`, r.code_verifier);
      sessionStorage.setItem(`oauth_state_${p}`, r.state);
      window.location.href = r.authorization_url;
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.');
      setBusy(null);
    }
  }

  return (
    <div>
      {PROVIDERS.map((p) => (
        <div key={p.id}>
          <button type="button" disabled={busy !== null} onClick={() => start(p.id)}>
            {verb} with {p.label}
          </button>
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

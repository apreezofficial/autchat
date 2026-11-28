'use client';

import { useState } from 'react';
import { api, ApiError, type OAuthProvider } from '@/lib/api';
import type { Method } from '@/lib/lastUsed';

const GOOGLE =
  'M21.35 11.1H12v2.98h5.35c-.23 1.4-1.6 4.1-5.35 4.1a5.95 5.95 0 1 1 0-11.9c1.9 0 3.18.8 3.9 1.5l2.66-2.56C17.86 3.8 15.15 2.7 12 2.7a9.3 9.3 0 1 0 0 18.6c5.37 0 8.93-3.77 8.93-9.08 0-.6-.07-1.06-.15-1.52Z';
const GITHUB =
  'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.24 3.34.95.1-.74.4-1.24.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z';

const PROVIDERS: { id: OAuthProvider; label: string; path: string }[] = [
  { id: 'github', label: 'GitHub', path: GITHUB },
  { id: 'google', label: 'Google', path: GOOGLE },
];

export default function OAuthButtons({ lastUsed }: { lastUsed: Method | null }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<OAuthProvider | null>(null);

  async function start(p: OAuthProvider) {
    setError('');
    setBusy(p);
    try {
      const returnTo = new URLSearchParams(window.location.search).get('returnTo');
      if (returnTo?.startsWith('/') && !returnTo.startsWith('//')) {
        sessionStorage.setItem('autchat_oauth_return_to', returnTo);
      }
      // Better Auth owns state, PKCE and the provider callback. Its social
      // sign-in endpoint returns the provider authorization URL in `url`.
      const callbackURL = `${window.location.origin}/auth/callback?provider=${p}`;
      const r = await api.post<{ url: string }>('/auth/sign-in/social', {
        provider: p,
        callbackURL,
      });
      if (!r.url) throw new Error('No authorization URL returned.');
      window.location.href = r.url;
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.');
      setBusy(null);
    }
  }

  return (
    <>
      <div className="auth-social">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="auth-sbtn"
            disabled={busy !== null}
            onClick={() => start(p.id)}
            aria-label={`Continue with ${p.label}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={p.path} />
            </svg>
            {p.label}
            {lastUsed === p.id && <em className="auth-last">Last used</em>}
          </button>
        ))}
      </div>
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

'use client';

import { useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiError, type OAuthProvider } from '@/lib/api';
import { setLastUsed } from '@/lib/lastUsed';
import { homeRoute } from '@/lib/session';
import AuthShell from '@/components/auth/AuthShell';

export default function OAuthCallback({ params }: { params: Promise<{ provider: string }> }) {
  const { provider } = use(params);
  const search = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    if (provider !== 'google' && provider !== 'github')
      return setError('Unsupported sign-in provider.');
    const p = provider as OAuthProvider;
    const code = search.get('code');
    const state = search.get('state');
    if (!code || !state) return setError('Missing sign-in response.');
    if (state !== sessionStorage.getItem(`oauth_state_${p}`))
      return setError('Sign-in state did not match. Please try again.');
    api
      .oauthCallback(p, {
        code,
        state,
        redirect_uri: `${window.location.origin}/auth/callback/${p}`,
        code_verifier: sessionStorage.getItem(`oauth_verifier_${p}`) ?? undefined,
      })
      .then(() => {
        setLastUsed(p);
        router.replace(homeRoute());
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Sign-in failed.'));
  }, [provider, search, router]);

  return (
    <AuthShell variant="verify">
      {error ? (
        <>
          <h1>Sign-in problem</h1>
          <p className="auth-sub" role="alert">
            {error}
          </p>
          <p className="auth-foot">
            <a href="/login">Back to log in</a>
          </p>
        </>
      ) : (
        <>
          <h1>Signing you in…</h1>
          <p className="auth-sub">One moment.</p>
        </>
      )}
    </AuthShell>
  );
}

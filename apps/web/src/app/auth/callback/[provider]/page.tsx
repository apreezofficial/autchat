'use client';

import { useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiError, type OAuthProvider } from '@/lib/api';

export default function OAuthCallback({ params }: { params: Promise<{ provider: string }> }) {
  const { provider } = use(params);
  const search = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const p = provider as OAuthProvider;
    const code = search.get('code');
    const state = search.get('state');
    if (!code || !state) return setError('Missing sign-in response.');
    if (state !== sessionStorage.getItem(`oauth_state_${p}`)) return setError('Sign-in state did not match. Please try again.');
    api
      .oauthCallback(p, {
        code,
        state,
        redirect_uri: `${window.location.origin}/auth/callback/${p}`,
        code_verifier: sessionStorage.getItem(`oauth_verifier_${p}`) ?? undefined,
      })
      .then(() => router.replace('/dashboard'))
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Sign-in failed.'));
  }, [provider, search, router]);

  return <main>{error ? <p role="alert">{error}</p> : <p>Signing you in…</p>}</main>;
}

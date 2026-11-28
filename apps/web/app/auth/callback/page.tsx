'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError, type OAuthProvider, type User } from '@/lib/api';
import { setLastUsed } from '@/lib/lastUsed';
import { homeRoute, setSession } from '@/lib/session';
import AuthShell from '@/components/auth/AuthShell';

export default function OAuthCallback() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    // Better Auth has already exchanged the provider code and set the session
    // cookie by the time we land here. There is no code/state for us to handle.
    const provider = new URLSearchParams(window.location.search).get('provider');
    const method: OAuthProvider | null =
      provider === 'google' || provider === 'github' ? provider : null;

    const finish = async (retries = 3) => {
      try {
        const user = await api.get<User>('/me');
        if (cancelled) return;

        if (method) setLastUsed(method);
        setSession({
          accessToken: '', // cookie-based session; bearer not needed in the browser
          user: { id: user.id, email: user.email, name: user.name },
          tenantName: user.name,
          onboarded: true,
        });

        const returnTo = sessionStorage.getItem('autchat_oauth_return_to');
        sessionStorage.removeItem('autchat_oauth_return_to');
        router.replace(
          returnTo?.startsWith('/') && !returnTo.startsWith('//') ? returnTo : homeRoute()
        );
      } catch (e) {
        if (cancelled) return;
        if (retries > 0) {
          setTimeout(() => void finish(retries - 1), 500);
          return;
        }
        setError(e instanceof ApiError ? e.message : 'Sign-in failed. Please try again.');
      }
    };

    void finish();
    return () => {
      cancelled = true;
    };
  }, [router]);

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

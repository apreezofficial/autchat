'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { setLastUsed } from '@/lib/lastUsed';
import { homeRoute } from '@/lib/session';
import { MFA_KEY } from '@/components/AuthFlow';
import AuthShell from '@/components/auth/AuthShell';

// Landing page for the magic link in the OTP email: /auth/verify?token=...
function Verify() {
  const search = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = search.get('token');
    if (!token) return setError('This link is missing its token.');
    api
      .verifyMagicLink({ token })
      .then((r) => {
        if ('mfa_required' in r) {
          sessionStorage.setItem(MFA_KEY, r.challenge_token);
          router.replace('/login');
          return;
        }
        setLastUsed('email');
        router.replace(homeRoute());
      })
      .catch((e) =>
        setError(e instanceof ApiError ? e.message : 'This link is invalid or has expired.')
      );
  }, [search, router]);

  return error ? (
    <>
      <h1>Link problem</h1>
      <p className="auth-sub">{error}</p>
      <p className="auth-foot">
        <a href="/login">Back to log in</a>
      </p>
    </>
  ) : (
    <>
      <h1>Signing you in…</h1>
      <p className="auth-sub">One moment.</p>
    </>
  );
}

export default function VerifyPage() {
  return (
    <AuthShell variant="verify">
      <Suspense fallback={<h1>Signing you in…</h1>}>
        <Verify />
      </Suspense>
    </AuthShell>
  );
}

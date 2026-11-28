'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { setLastUsed } from '@/lib/lastUsed';
import { MFA_KEY } from '@/components/AuthFlow';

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
        router.replace('/dashboard');
      })
      .catch((e) =>
        setError(e instanceof ApiError ? e.message : 'This link is invalid or has expired.')
      );
  }, [search, router]);

  return error ? (
    <p role="alert">
      {error} <a href="/login">Back to log in</a>
    </p>
  ) : (
    <p>Signing you in…</p>
  );
}

export default function VerifyPage() {
  return (
    <main>
      <Suspense fallback={<p>Signing you in…</p>}>
        <Verify />
      </Suspense>
    </main>
  );
}

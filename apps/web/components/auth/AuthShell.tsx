import Link from 'next/link';
import type { ReactNode } from 'react';
import AuthArt from './AuthArt';
import './auth.css';

export type AuthVariant = 'login' | 'register' | 'verify';

export default function AuthShell({
  children,
  variant = 'login',
}: {
  children: ReactNode;
  variant?: AuthVariant;
}) {
  return (
    <div className="auth">
      <div className="auth-topline" aria-hidden="true" />
      <div className="auth-left">
        <Link href="/" className="auth-brand" aria-label="autchat home">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="1.9" fill="currentColor" />
          </svg>
          <span>autchat</span>
        </Link>
        <main className="auth-form">{children}</main>
      </div>
      <AuthArt variant={variant} />
    </div>
  );
}

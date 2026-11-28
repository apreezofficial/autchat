'use client';

import { useSyncExternalStore } from 'react';

export type SessionUser = { id: string; email: string; name: string };
export type Session = {
  accessToken: string;
  user: SessionUser;
  tenantName: string;
  onboarded?: boolean;
};

const KEY = 'autchat_session';
const EVENT = 'autchat:session';

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null;
  } catch {
    return null;
  }
}
export function setSession(s: Session) {
  sessionStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(EVENT));
}
/** Where to go after signing in: new accounts finish onboarding first. */
export function homeRoute(): string {
  return getSession()?.onboarded === false ? '/onboarding' : '/dashboard';
}
export function clearSession() {
  sessionStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

let cached: { raw: string | null; value: Session | null } = { raw: null, value: null };
function snapshot(): Session | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(KEY);
  if (raw !== cached.raw) cached = { raw, value: getSession() };
  return cached.value;
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
/** undefined until mounted; then the session or null. */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}

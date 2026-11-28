'use client';

import { useSyncExternalStore } from 'react';

export type SessionUser = { id: string; email: string; name: string };
export type Session = {
  accessToken: string;
  user: SessionUser;
  tenantName: string;
  onboarded?: boolean;
  /** Organisations this person belongs to. The active one is `orgId`. */
  orgs?: { id: string; name: string }[];
  orgId?: string;
};

const KEY = 'autchat_session';
const EVENT = 'autchat:session';

// Signed-in state lives in localStorage so people stay signed in across tabs and restarts.
// An older session kept in sessionStorage is moved over once.
function read(): string | null {
  let raw = localStorage.getItem(KEY);
  if (raw === null) {
    raw = sessionStorage.getItem(KEY);
    if (raw !== null) {
      localStorage.setItem(KEY, raw);
      sessionStorage.removeItem(KEY);
    }
  }
  return raw;
}

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(read() ?? 'null') as Session | null;
  } catch {
    return null;
  }
}
export function setSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(EVENT));
}
/** Where to go after signing in: new accounts finish onboarding first. */
export function homeRoute(): string {
  return getSession()?.onboarded === false ? '/onboarding' : '/dashboard';
}
export function clearSession() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

let cached: { raw: string | null; value: Session | null } = { raw: null, value: null };
function snapshot(): Session | null {
  if (typeof window === 'undefined') return null;
  const raw = read();
  if (raw !== cached.raw) cached = { raw, value: getSession() };
  return cached.value;
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}
/** undefined until mounted; then the session or null. */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}

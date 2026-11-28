export type Method = 'google' | 'github' | 'email';
const KEY = 'autchat_last_method';

export function getLastUsed(): Method | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'google' || v === 'github' || v === 'email' ? v : null;
  } catch {
    return null;
  }
}

export function setLastUsed(m: Method) {
  try {
    localStorage.setItem(KEY, m);
  } catch {
    /* ignore */
  }
}

// Records every request the web app makes, so the backend developer can see the intended flows in /dev/api-log.
export type ApiLogEntry = {
  id: string;
  at: number;
  method: string;
  path: string;
  query: string;
  body?: unknown;
  status: number | 'network';
  bypassed: boolean;
  ms: number;
  response?: unknown;
};

const KEY = 'autchat_api_log';
const MAX = 300;
export const API_LOG_EVENT = 'autchat:apilog';

export function readLog(): ApiLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as ApiLogEntry[];
  } catch {
    return [];
  }
}

export function recordCall(e: Omit<ApiLogEntry, 'id' | 'at'>) {
  if (typeof window === 'undefined') return;
  const entry: ApiLogEntry = {
    ...e,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: Date.now(),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify([entry, ...readLog()].slice(0, MAX)));
  } catch {
    /* storage full */
  }
  window.dispatchEvent(new Event(API_LOG_EVENT));
}

export function clearLog() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(API_LOG_EVENT));
}

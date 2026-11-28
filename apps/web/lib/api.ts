// The ONE place the web app talks to the autchat API (paths follow docs/API: /v1/...).
//
// While the backend is being built, set NEXT_PUBLIC_API_BYPASS=true (default): every request is still SENT to the
// real API and recorded in /dev/api-log, so the backend developer can see the intended flows. If the endpoint is
// missing (404) or the API is unreachable, the app continues with sample data from lib/fixtures.ts. As soon as an
// endpoint returns a real response, that response is used.
import { recordCall } from './apiLog';
import { mock } from './fixtures';
import { isPreviewWorkspacePath, localPreview } from './local-preview';
import { getSession, setSession } from './session';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const V1 = '/v1';
const BYPASS = process.env.NEXT_PUBLIC_API_BYPASS !== 'false';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export async function http<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const [clean, qs = ''] = path.split('?');
  const started = performance.now();
  const token = getSession()?.accessToken;
  const sampleOnly =
    localPreview &&
    !token &&
    typeof window !== 'undefined' &&
    isPreviewWorkspacePath(window.location.pathname);
  let status: number | 'network' = 'network';
  let data: unknown;
  let reached = false;

  if (!sampleOnly) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(`${BASE}${V1}${path}`, {
        method,
        credentials: 'include', // refresh token lives in an HttpOnly cookie
        headers: {
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      reached = true;
      status = res.status;
      data = await res.json().catch(() => ({}));
      if (res.ok) {
        recordCall({
          method,
          path: clean,
          query: qs,
          body,
          status,
          bypassed: false,
          ms: Math.round(performance.now() - started),
          response: data,
        });
        return data as T;
      }
    } catch {
      /* unreachable or timed out: handled below */
    }
  }

  const ms = Math.round(performance.now() - started);
  const missing = !reached || status === 404 || status === 501;
  if (sampleOnly || (BYPASS && missing)) {
    const m = mock(method, clean, new URLSearchParams(qs), body);
    recordCall({
      method,
      path: clean,
      query: qs,
      body,
      status: sampleOnly ? m.status : status,
      bypassed: true,
      ms,
      response: m.data,
    });
    if (m.status >= 400) {
      const e = (m.data as { error?: { code?: string; message?: string } }).error;
      throw new ApiError(e?.code ?? 'error', e?.message ?? 'Request failed', m.status);
    }
    return m.data as T;
  }

  recordCall({ method, path: clean, query: qs, body, status, bypassed: false, ms, response: data });
  if (!reached) throw new ApiError('network_error', 'Cannot reach the server.', 0);
  const e = (data as { error?: { code?: string; message?: string } })?.error;
  throw new ApiError(
    e?.code ?? 'error',
    e?.message ?? `Request failed (${status})`,
    Number(status)
  );
}

/** Fire-and-forget: sends the request so the backend can see the flow; never blocks or throws. */
export function track(method: Method, path: string, body?: unknown) {
  void http(method, path, body).catch(() => undefined);
}

export type OAuthProvider = 'google' | 'github';
export type User = { id: string; email: string; name: string };
export type Tokens = {
  access_token: string;
  expires_in: number;
  user: User;
  is_new_user?: boolean;
};
export type AuthResult =
  Tokens | { mfa_required: true; challenge_token: string; methods: string[]; expires_in: number };

export type OtpRequest =
  | { email: string; purpose: 'login' }
  | {
      email: string;
      purpose: 'register';
      name: string;
      tenant_name: string;
      accept_terms: true;
      locale?: string;
    };

// A successful sign-in stores the session so the dashboard can open.
function remember<T extends AuthResult>(r: T): T {
  if ('access_token' in r)
    setSession({
      accessToken: r.access_token,
      user: r.user,
      tenantName: 'My workspace',
      onboarded: !r.is_new_user,
    });
  return r;
}

export const api = {
  get: <T>(path: string) => http<T>('GET', path),
  post: <T>(path: string, body?: unknown) => http<T>('POST', path, body ?? {}),
  put: <T>(path: string, body: unknown) => http<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => http<T>('PATCH', path, body),
  del: <T>(path: string) => http<T>('DELETE', path),

  // POST /auth/otp/request: one email with a 6-digit code AND a magic link. Same response whether or not the
  // account exists (login). For `register`, the account is created when the code or link is verified.
  requestOtp: (b: OtpRequest) =>
    http<{ sent: true; expires_in: number; resend_in: number }>('POST', '/auth/otp/request', b),
  verifyOtp: (b: { email: string; code: string }) =>
    http<AuthResult>('POST', '/auth/otp/verify', b).then(remember),
  verifyMagicLink: (b: { token: string }) =>
    http<AuthResult>('POST', '/auth/magic-link/verify', b).then(remember),
  verifyMfa: (b: { challenge_token: string; method: 'totp' | 'backup_code'; code: string }) =>
    http<Tokens>('POST', '/auth/mfa/verify', b).then(remember),
  oauthAuthorize: (p: OAuthProvider, redirectUri: string) =>
    http<{ authorization_url: string; state: string; code_verifier?: string }>(
      'GET',
      `/auth/oauth/${p}/authorize?redirect_uri=${encodeURIComponent(redirectUri)}`
    ),
  oauthCallback: (
    p: OAuthProvider,
    b: { code: string; state: string; redirect_uri: string; code_verifier?: string }
  ) => http<Tokens>('POST', `/auth/oauth/${p}/callback`, b).then(remember),
  logout: () => http<{ ok: true }>('POST', '/auth/logout', {}),
};

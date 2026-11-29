// The ONE place the web app talks to the autchat API (paths follow docs/API: /v1/...).
// All requests go to the real API; errors are surfaced to the caller.
import { getSession, setSession } from './session';

const BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
export const apiBase = BASE ? (/\/v1(?:\/api)?$/.test(BASE) ? BASE : BASE + '/v1') : '/v1/api';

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
  const token = getSession()?.accessToken;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), path === '/auth/otp/request' ? 15_000 : 4_000);

  let res: Response;
  try {
    res = await fetch(`${apiBase}${path}`, {
      method,
      credentials: 'include', // session cookie lives in an HttpOnly cookie
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted)
      throw new ApiError('request_timeout', 'The request timed out. Please try again.', 408);
    throw new ApiError('network_error', 'Cannot reach the server.', 0);
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = (data as { error?: { code?: string; message?: string } })?.error;
    throw new ApiError(
      e?.code ?? 'error',
      e?.message ?? `Request failed (${res.status})`,
      res.status
    );
  }
  return data as T;
}

/** Fire-and-forget: sends the request but never throws. */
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

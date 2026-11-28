// Thin client for the autchat API. Auth is passwordless: email OTP code, magic link, or OAuth (Google, GitHub).
// The backend is not built yet, so these calls define the contract the API must meet.

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const V1 = '/v1';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function request<T>(path: string, body?: unknown, method = 'POST'): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${V1}${path}`, {
      method,
      credentials: 'include', // refresh token lives in an HttpOnly cookie
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('network_error', 'Cannot reach the server.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = (data as { error?: { code?: string; message?: string } }).error;
    throw new ApiError(
      e?.code ?? 'error',
      e?.message ?? `Request failed (${res.status})`,
      res.status
    );
  }
  return data as T;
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

export const api = {
  // POST /auth/otp/request
  // Sends one email containing a 6-digit code AND a magic link. Same response whether or not the account exists
  // (login) so accounts cannot be enumerated. For `register`, the account is created when the code or link is verified.
  requestOtp: (b: OtpRequest) =>
    request<{ sent: true; expires_in: number; resend_in: number }>('/auth/otp/request', b),

  // POST /auth/otp/verify -> tokens (is_new_user for register), or an MFA challenge
  verifyOtp: (b: { email: string; code: string }) => request<AuthResult>('/auth/otp/verify', b),

  // POST /auth/magic-link/verify (token from the emailed link)
  verifyMagicLink: (b: { token: string }) => request<AuthResult>('/auth/magic-link/verify', b),

  // POST /auth/mfa/verify
  verifyMfa: (b: { challenge_token: string; method: 'totp' | 'backup_code'; code: string }) =>
    request<Tokens>('/auth/mfa/verify', b),

  // GET /auth/oauth/{provider}/authorize -> provider URL (backend adds state + PKCE)
  oauthAuthorize: (p: OAuthProvider, redirectUri: string) =>
    request<{ authorization_url: string; state: string; code_verifier?: string }>(
      `/auth/oauth/${p}/authorize?redirect_uri=${encodeURIComponent(redirectUri)}`,
      undefined,
      'GET'
    ),

  // POST /auth/oauth/{provider}/callback
  oauthCallback: (
    p: OAuthProvider,
    b: { code: string; state: string; redirect_uri: string; code_verifier?: string }
  ) => request<Tokens>(`/auth/oauth/${p}/callback`, b),
};

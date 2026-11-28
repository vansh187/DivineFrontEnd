export type Role = 'customer' | 'broker';

export interface AuthProfile {
  id: string;
  username: string;
  email: string | null;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  created_by: string;
  created_date: string;
  last_updated_by: string | null;
  last_updated_date: string | null;
}

export interface SignupInput {
  email: string;
  password: string;
  // Optional in the type since the chat-based quick-signup fallback
  // (ChatWidget) doesn't collect one — but the AuthModal signup form makes
  // this required client-side, and the backend should enforce it too.
  phone?: string;
  first_name?: string;
  last_name?: string;
  /** Which township the channel partner works with — 'suraksha-enclave' or
   *  'ops-divine-greens'. Only meaningful (and required) for role 'broker'. */
  project?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  /** True after signing in with an emailed temporary password (offline buyers
   * imported by the team) - the app must make them set their own password
   * (changePassword) before anything else. */
  must_change_password?: boolean;
}

export interface JwtClaims {
  sub?: string;
  username?: string;
  role?: Role;
  exp?: number;
  /** Set on a token issued for a temporary password - the API refuses it
   * everywhere except change-password and the profile read. */
  pwd_change?: boolean;
}

// The API's login field is literally "username" — signup() below sets it to
// the email the person types, so "log in with email" holds end to end.
// Exported so other service modules (e.g. documentsApi) hit the same host.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '')
  ?? 'https://divinevisioninfrabackend-301k.onrender.com';

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, detail: unknown, message: string) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

function firstValidationMessage(detail: unknown): string | null {
  if (Array.isArray(detail) && detail.length > 0 && typeof detail[0]?.msg === 'string') {
    return detail[0].msg as string;
  }
  return null;
}

type RequestKind = 'signup' | 'login' | 'forgot' | 'reset' | 'change';

function messageForError(status: number, detail: unknown, kind: RequestKind): string {
  if (status === 429) return 'Too many attempts. Please wait a minute and try again.';
  if (status === 500) return "Something went wrong on our end. Please try again shortly.";

  if (kind === 'signup') {
    if (status === 400 && detail === 'username_taken') return 'That email is already registered.';
    if (status === 409) return 'That account could not be created. Please try again.';
    if (status === 422) return firstValidationMessage(detail) ?? 'Please check the details you entered.';
  } else if (kind === 'login') {
    if (status === 401 && detail === 'temp_password_expired') {
      return 'Your temporary password has expired. Use "Forgot password" to set a new one.';
    }
    if (status === 401) return 'Incorrect email or password.';
    if (status === 422) return firstValidationMessage(detail) ?? 'Please check the details you entered.';
  } else if (kind === 'change') {
    if (status === 400 && detail === 'invalid_current_password') return 'Your current password is incorrect.';
    if (status === 401) return 'Your session has expired. Please sign in again.';
    if (status === 400 && detail === 'password_unchanged') return 'Choose a password different from the current one.';
    if (status === 400 && detail === 'password_too_short') return 'Your new password must be at least 8 characters.';
    if (status === 422) return firstValidationMessage(detail) ?? 'Your new password must be at least 8 characters.';
  } else if (kind === 'forgot') {
    if (status === 422) return firstValidationMessage(detail) ?? 'Please check the details you entered.';
  } else {
    if (status === 400 && detail === 'otp_not_requested') return 'Send yourself an OTP first.';
    if (status === 400 && detail === 'invalid_otp') return 'That code is incorrect. Please check and try again.';
    if (status === 400 && detail === 'otp_expired') return 'That code has expired. Send a new one and try again.';
    if (status === 422) return firstValidationMessage(detail) ?? 'Please check the details you entered.';
  }

  return 'Something went wrong. Please try again.';
}

async function postJson<T>(path: string, body: unknown, kind: RequestKind, token?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, null, 'Could not reach the server. Check your connection and try again.');
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new ApiError(res.status, detail, messageForError(res.status, detail, kind));
  }

  return data as T;
}

export function signup(role: Role, input: SignupInput): Promise<AuthProfile> {
  return postJson<AuthProfile>(`/${role}/signup`, {
    username: input.email,
    email: input.email,
    password: input.password,
    phone: input.phone,
    first_name: input.first_name || undefined,
    last_name: input.last_name || undefined,
    project: role === 'broker' ? input.project : undefined,
  }, 'signup');
}

export function login(role: Role, input: LoginInput): Promise<AuthTokenResponse> {
  return postJson<AuthTokenResponse>(`/${role}/login`, {
    username: input.email,
    password: input.password,
  }, 'login');
}

/** Logged-in password change; also how an offline buyer replaces the emailed
 * temporary password. Returns a fresh token without the change restriction. */
export function changePassword(token: string, currentPassword: string, newPassword: string): Promise<AuthTokenResponse> {
  return postJson<AuthTokenResponse>('/customer/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  }, 'change', token);
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  email: string;
  otp: string;
  newPassword: string;
}

export function requestPasswordReset(role: Role, input: ForgotPasswordInput): Promise<void> {
  return postJson<void>(`/${role}/forgot-password`, { email: input.email }, 'forgot');
}

export function resetPassword(role: Role, input: ResetPasswordInput): Promise<void> {
  return postJson<void>(`/${role}/reset-password`, {
    email: input.email,
    otp: input.otp,
    new_password: input.newPassword,
  }, 'reset');
}

// Shared by the other service modules (documentsApi, commissionsApi, paymentsApi,
// visitsApi) for bearer-authed calls — each supplies its own status/detail -> message
// mapping since the meaning of a given status code differs per endpoint family.
export async function authedRequest<T>(
  path: string,
  token: string,
  messageForError: (status: number, detail: unknown) => string,
  init?: RequestInit,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, null, messageForError(0, null));
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new ApiError(res.status, detail, messageForError(res.status, detail));
  }

  return data as T;
}

/** Tells the API a customer is signing out, so it appears in their activity log
 * (POST /customer/logout). Best effort and never throws: tokens can't be revoked
 * on the server, so the caller deletes its own token straight away, whatever this
 * returns. `keepalive` lets the request finish even if the page navigates away. */
export function recordCustomerLogout(token: string): void {
  try {
    fetch(`${API_BASE_URL}/customer/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      keepalive: true,
    }).catch(() => {});
  } catch {
    // fetch unavailable or refused synchronously - signing out still goes ahead.
  }
}

export function decodeJwtClaims(token: string): JwtClaims | null {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    return JSON.parse(json) as JwtClaims;
  } catch {
    return null;
  }
}

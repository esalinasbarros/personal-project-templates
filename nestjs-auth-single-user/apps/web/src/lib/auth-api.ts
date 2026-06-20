import {
  CLIENT_TYPE_HEADER,
  CSRF_HEADER,
  ClientType,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
  type WebAuthResponse,
} from '@nestjs-auth/shared-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

// CSRF token handed back by login/register; echoed as a header on mutations.
let csrfToken: string | null = null;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  // Declare ourselves a web client so the API uses cookie-based auth.
  headers.set(CLIENT_TYPE_HEADER, ClientType.Web);

  const method = (init.method ?? 'GET').toUpperCase();
  if (csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers.set(CSRF_HEADER, csrfToken);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? `Request failed (${res.status})`);
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export async function register(input: RegisterInput): Promise<AuthUser> {
  const data = await request<WebAuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  csrfToken = data.csrfToken;
  return data.user;
}

export async function login(input: LoginInput): Promise<AuthUser> {
  const data = await request<WebAuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  csrfToken = data.csrfToken;
  return data.user;
}

export async function getProfile(): Promise<AuthUser> {
  return request<AuthUser>('/auth/profile');
}

export async function logout(): Promise<void> {
  await request('/auth/logout', { method: 'POST' });
  csrfToken = null;
}

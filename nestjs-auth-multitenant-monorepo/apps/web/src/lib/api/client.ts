// Low-level HTTP infra for talking to the NestJS API as a *web client*:
// httpOnly cookie auth, CSRF double-submit, tenant hint, and a one-shot
// token-refresh retry on 401. Feature modules build on `request`.

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Tenant slug sent as the `x-tenant` hint (login / register). */
  tenant?: string;
  /** Attempt a silent token refresh + retry once on a 401. */
  retryOnAuth?: boolean;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
  isRetry = false,
): Promise<T> {
  const { method = 'GET', body, tenant, retryOnAuth } = options;

  const headers: Record<string, string> = { 'x-client-type': 'web' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (tenant) headers['x-tenant'] = tenant;
  if (method !== 'GET') {
    const csrf = readCookie('csrf_token');
    if (csrf) headers['x-csrf-token'] = csrf;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && retryOnAuth && !isRetry) {
    const refreshed = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'x-client-type': 'web' },
      credentials: 'include',
    });
    if (refreshed.ok) return request<T>(path, options, true);
  }

  if (!res.ok) {
    const message = await res
      .json()
      .then((data: { message?: string | string[] }) =>
        Array.isArray(data.message) ? data.message.join(', ') : data.message,
      )
      .catch(() => undefined);
    throw new ApiError(res.status, message ?? res.statusText);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

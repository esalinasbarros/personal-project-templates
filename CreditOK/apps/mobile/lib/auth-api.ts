import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import {
  CLIENT_TYPE_HEADER,
  ClientType,
  type AuthResponse,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
} from '@nestjs-auth/shared-types';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'http://localhost:3000';

const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';

async function setTokens(access: string, refresh?: string): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_KEY, access);
  if (refresh) await SecureStore.setItemAsync(REFRESH_KEY, refresh);
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

async function call<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  // Declare ourselves a mobile client so the API returns tokens in the body.
  headers.set(CLIENT_TYPE_HEADER, ClientType.Mobile);
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export async function register(input: RegisterInput): Promise<AuthUser> {
  const data = await call<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  await setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function login(input: LoginInput): Promise<AuthUser> {
  const data = await call<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  await setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

async function refresh(): Promise<string | null> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
  if (!refreshToken) return null;
  try {
    const data = await call<AuthResponse>(
      '/auth/refresh',
      { method: 'POST' },
      refreshToken,
    );
    await setTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch {
    return null;
  }
}

export async function getProfile(): Promise<AuthUser | null> {
  let access = await SecureStore.getItemAsync(ACCESS_KEY);
  if (!access) return null;
  try {
    return await call<AuthUser>('/auth/profile', {}, access);
  } catch {
    // Access token likely expired — try a single refresh.
    access = await refresh();
    if (!access) return null;
    return call<AuthUser>('/auth/profile', {}, access);
  }
}

export async function logout(): Promise<void> {
  const access = await SecureStore.getItemAsync(ACCESS_KEY);
  await call('/auth/logout', { method: 'POST' }, access ?? undefined).catch(
    () => undefined,
  );
  await clearTokens();
}

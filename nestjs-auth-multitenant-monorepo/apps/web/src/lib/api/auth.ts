import type {
  AuthUser,
  WebAuthResult,
  LoginInput,
  SignupInput,
  AcceptInvitationInput,
  ChangePasswordInput,
} from '@app/shared-types';
import { API_URL, request } from './client';

export const authApi = {
  login: (input: LoginInput, tenant?: string) =>
    request<WebAuthResult>('/auth/login', {
      method: 'POST',
      body: input,
      tenant,
    }),

  signup: (input: SignupInput) =>
    request<WebAuthResult>('/auth/signup', { method: 'POST', body: input }),

  acceptInvitation: (input: AcceptInvitationInput) =>
    request<WebAuthResult>('/auth/accept-invitation', {
      method: 'POST',
      body: input,
    }),

  refresh: () => request<WebAuthResult>('/auth/refresh', { method: 'POST' }),

  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  changePassword: (input: ChangePasswordInput) =>
    request<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: input,
    }),

  profile: () => request<AuthUser>('/auth/profile', { retryOnAuth: true }),

  adminOnly: () =>
    request<{ message: string; user: AuthUser }>('/auth/admin', {
      retryOnAuth: true,
    }),

  ownerOnly: () =>
    request<{ message: string; user: AuthUser }>('/auth/owner', {
      retryOnAuth: true,
    }),

  // Pass an invitation token to accept-via-Google; omit it for a plain login.
  googleUrl: (invitation?: string) =>
    invitation
      ? `${API_URL}/auth/google?invitation=${encodeURIComponent(invitation)}`
      : `${API_URL}/auth/google`,

  // Create a new org via Google — the name/slug ride along as OAuth state.
  googleSignupUrl: (name: string, slug: string) =>
    `${API_URL}/auth/google?name=${encodeURIComponent(name)}&slug=${encodeURIComponent(slug)}`,

  // Log in via Google into a specific tenant (slug rides along as OAuth state).
  googleLoginUrl: (tenant?: string) =>
    tenant
      ? `${API_URL}/auth/google?tenant=${encodeURIComponent(tenant)}`
      : `${API_URL}/auth/google`,
};

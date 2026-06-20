// Contracts shared between the NestJS API and the Next.js web app. Keep this
// free of runtime dependencies so both a CommonJS (Nest) and a bundled (Next)
// consumer can use it.

export interface AuthUser {
  id: string;
  email: string;
  tenantId: string;
  firstName: string | null;
  lastName: string | null;
  roles: string[];
  permissions: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

// Web clients receive the user (tokens are set as httpOnly cookies) plus a CSRF
// token for the double-submit pattern.
export interface WebAuthResult {
  user: AuthUser;
  csrfToken: string;
}

// ----- request payloads (shared by the API DTOs' shape and the web client) -----

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  tenantName: string;
  tenantSlug: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface AcceptInvitationInput {
  token: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface TenantDto {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REVOKED';

export interface InvitationDto {
  id: string;
  tenantId: string;
  email: string;
  roles: string[];
  status: InvitationStatus;
  expiresAt: string;
}

export interface CreateInvitationInput {
  email: string;
  roles?: string[];
}

export interface RoleDto {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  permissions: string[];
  isSystem: boolean;
}

export interface CreateRoleInput {
  name: string;
  description?: string;
  permissions?: string[];
}

export interface UpdateRoleInput {
  description?: string;
  permissions?: string[];
}

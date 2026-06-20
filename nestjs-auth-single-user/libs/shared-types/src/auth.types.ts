export enum ClientType {
  Web = 'web',
  Mobile = 'mobile',
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  roles: string[];
  permissions: string[];
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Shape returned to mobile (bearer-token) clients: tokens live in the body.
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

/**
 * Shape returned to web (cookie) clients: tokens are set as httpOnly cookies,
 * so the body only carries the user and the CSRF token to echo back as a header.
 */
export interface WebAuthResponse {
  user: AuthUser;
  csrfToken: string;
}

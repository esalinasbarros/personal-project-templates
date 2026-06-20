// AuthResponse / AuthUser are the cross-app contract — defined once in
// @app/shared-types and consumed by both this API and the web frontend.
export type { AuthResponse, AuthUser } from '@app/shared-types';

// Internal-only: the raw signed token pair (never leaves the service layer).
export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

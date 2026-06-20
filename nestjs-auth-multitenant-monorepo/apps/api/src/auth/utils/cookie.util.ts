import { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';
export const CSRF_TOKEN_COOKIE = 'csrf_token';
export const CSRF_HEADER = 'x-csrf-token';

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
  csrfToken: string,
  configService: ConfigService,
): void {
  const isSecure = configService.get('COOKIE_SECURE') === 'true';
  const domain = configService.get('COOKIE_DOMAIN');
  const sameSite = configService.get('COOKIE_SAMESITE', 'lax');

  const commonOpts = {
    domain,
    path: '/',
    sameSite,
    secure: isSecure,
  };

  // Access token — httpOnly, not accessible by JS
  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...commonOpts,
    httpOnly: true,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  // Refresh token — httpOnly, restricted path
  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...commonOpts,
    httpOnly: true,
    path: '/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // CSRF token — readable by JS for double-submit pattern
  res.cookie(CSRF_TOKEN_COOKIE, csrfToken, {
    ...commonOpts,
    httpOnly: false,
    maxAge: 15 * 60 * 1000,
  });
}

export function clearAuthCookies(
  res: Response,
  configService: ConfigService,
): void {
  const domain = configService.get('COOKIE_DOMAIN');

  res.clearCookie(ACCESS_TOKEN_COOKIE, { domain, path: '/' });
  res.clearCookie(REFRESH_TOKEN_COOKIE, { domain, path: '/auth/refresh' });
  res.clearCookie(CSRF_TOKEN_COOKIE, { domain, path: '/' });
}

export function isWebClient(req: Request): boolean {
  const clientType = req.headers['x-client-type'];
  if (clientType === 'mobile') return false;
  if (clientType === 'web') return true;
  // Auto-detect: if cookies are present, treat as web
  return !!(
    req.cookies?.[ACCESS_TOKEN_COOKIE] || req.cookies?.[REFRESH_TOKEN_COOKIE]
  );
}

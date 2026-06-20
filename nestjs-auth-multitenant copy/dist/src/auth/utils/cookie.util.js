"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CSRF_HEADER = exports.CSRF_TOKEN_COOKIE = exports.REFRESH_TOKEN_COOKIE = exports.ACCESS_TOKEN_COOKIE = void 0;
exports.setAuthCookies = setAuthCookies;
exports.clearAuthCookies = clearAuthCookies;
exports.isWebClient = isWebClient;
exports.ACCESS_TOKEN_COOKIE = 'access_token';
exports.REFRESH_TOKEN_COOKIE = 'refresh_token';
exports.CSRF_TOKEN_COOKIE = 'csrf_token';
exports.CSRF_HEADER = 'x-csrf-token';
function setAuthCookies(res, accessToken, refreshToken, csrfToken, configService) {
    const isSecure = configService.get('COOKIE_SECURE') === 'true';
    const domain = configService.get('COOKIE_DOMAIN');
    const sameSite = configService.get('COOKIE_SAMESITE', 'lax');
    const commonOpts = {
        domain,
        path: '/',
        sameSite,
        secure: isSecure,
    };
    res.cookie(exports.ACCESS_TOKEN_COOKIE, accessToken, {
        ...commonOpts,
        httpOnly: true,
        maxAge: 15 * 60 * 1000,
    });
    res.cookie(exports.REFRESH_TOKEN_COOKIE, refreshToken, {
        ...commonOpts,
        httpOnly: true,
        path: '/auth/refresh',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.cookie(exports.CSRF_TOKEN_COOKIE, csrfToken, {
        ...commonOpts,
        httpOnly: false,
        maxAge: 15 * 60 * 1000,
    });
}
function clearAuthCookies(res, configService) {
    const domain = configService.get('COOKIE_DOMAIN');
    res.clearCookie(exports.ACCESS_TOKEN_COOKIE, { domain, path: '/' });
    res.clearCookie(exports.REFRESH_TOKEN_COOKIE, { domain, path: '/auth/refresh' });
    res.clearCookie(exports.CSRF_TOKEN_COOKIE, { domain, path: '/' });
}
function isWebClient(req) {
    const clientType = req.headers['x-client-type'];
    if (clientType === 'mobile')
        return false;
    if (clientType === 'web')
        return true;
    return !!(req.cookies?.[exports.ACCESS_TOKEN_COOKIE] || req.cookies?.[exports.REFRESH_TOKEN_COOKIE]);
}
//# sourceMappingURL=cookie.util.js.map
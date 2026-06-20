import { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';
export declare const ACCESS_TOKEN_COOKIE = "access_token";
export declare const REFRESH_TOKEN_COOKIE = "refresh_token";
export declare const CSRF_TOKEN_COOKIE = "csrf_token";
export declare const CSRF_HEADER = "x-csrf-token";
export declare function setAuthCookies(res: Response, accessToken: string, refreshToken: string, csrfToken: string, configService: ConfigService): void;
export declare function clearAuthCookies(res: Response, configService: ConfigService): void;
export declare function isWebClient(req: Request): boolean;

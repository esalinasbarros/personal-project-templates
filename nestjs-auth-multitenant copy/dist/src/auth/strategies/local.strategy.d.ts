import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service.js';
import { TenantContextService } from '../../common/tenant/tenant-context.service.js';
declare const LocalStrategy_base: new (...args: [] | [options: import("passport-local").IStrategyOptionsWithRequest] | [options: import("passport-local").IStrategyOptions]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class LocalStrategy extends LocalStrategy_base {
    private readonly authService;
    private readonly tenantContext;
    constructor(authService: AuthService, tenantContext: TenantContextService);
    validate(email: string, password: string): Promise<any>;
}
export {};

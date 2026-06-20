import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service.js';
import { RolesService } from '../../roles/roles.service.js';
import { TenantContextService } from '../../common/tenant/tenant-context.service.js';
import { JwtPayload } from '../interfaces/jwt-payload.interface.js';
declare const JwtAccessStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtAccessStrategy extends JwtAccessStrategy_base {
    private readonly usersService;
    private readonly rolesService;
    private readonly tenantContext;
    constructor(configService: ConfigService, usersService: UsersService, rolesService: RolesService, tenantContext: TenantContextService);
    validate(payload: JwtPayload): Promise<{
        id: string;
        email: string;
        tenantId: string;
        roles: string[];
        permissions: string[];
    }>;
}
export {};

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { UsersService } from '../../users/users.service.js';
import { RolesService } from '../../roles/roles.service.js';
import { TenantContextService } from '../../common/tenant/tenant-context.service.js';
import { JwtPayload } from '../interfaces/jwt-payload.interface.js';
import { ACCESS_TOKEN_COOKIE } from '../utils/cookie.util.js';

function extractJwtFromCookieOrBearer(req: Request): string | null {
  // Try cookie first, then Bearer header
  const fromCookie = req.cookies?.[ACCESS_TOKEN_COOKIE];
  if (fromCookie) return fromCookie;
  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
}

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly tenantContext: TenantContextService,
  ) {
    super({
      jwtFromRequest: extractJwtFromCookieOrBearer,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findByIdWithTenant(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or deactivated');
    }

    // The token's tenant is authoritative: reject mismatches (e.g. a token
    // replayed against another tenant) and inactive tenants.
    if (user.tenantId !== payload.tenantId || !user.tenant.isActive) {
      throw new UnauthorizedException('Invalid tenant');
    }

    // Pin the request to the authenticated user's tenant, overriding any hint
    // the tenant middleware resolved from the host/header.
    this.tenantContext.tenantId = user.tenantId;

    // Resolve effective permissions from the user's roles (always fresh, so
    // role/permission edits take effect on the next request).
    const permissions = await this.rolesService.getPermissionsForRoleNames(
      user.roles,
      user.tenantId,
    );

    return {
      id: user.id,
      email: user.email,
      tenantId: user.tenantId,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles,
      permissions,
    };
  }
}

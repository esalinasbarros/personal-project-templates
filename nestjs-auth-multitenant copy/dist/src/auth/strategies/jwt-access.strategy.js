"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtAccessStrategy = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const users_service_js_1 = require("../../users/users.service.js");
const roles_service_js_1 = require("../../roles/roles.service.js");
const tenant_context_service_js_1 = require("../../common/tenant/tenant-context.service.js");
const cookie_util_js_1 = require("../utils/cookie.util.js");
function extractJwtFromCookieOrBearer(req) {
    const fromCookie = req.cookies?.[cookie_util_js_1.ACCESS_TOKEN_COOKIE];
    if (fromCookie)
        return fromCookie;
    return passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken()(req);
}
let JwtAccessStrategy = class JwtAccessStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy, 'jwt') {
    usersService;
    rolesService;
    tenantContext;
    constructor(configService, usersService, rolesService, tenantContext) {
        super({
            jwtFromRequest: extractJwtFromCookieOrBearer,
            secretOrKey: configService.getOrThrow('JWT_ACCESS_SECRET'),
            ignoreExpiration: false,
        });
        this.usersService = usersService;
        this.rolesService = rolesService;
        this.tenantContext = tenantContext;
    }
    async validate(payload) {
        const user = await this.usersService.findByIdWithTenant(payload.sub);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('User not found or deactivated');
        }
        if (user.tenantId !== payload.tenantId || !user.tenant.isActive) {
            throw new common_1.UnauthorizedException('Invalid tenant');
        }
        this.tenantContext.tenantId = user.tenantId;
        const permissions = await this.rolesService.getPermissionsForRoleNames(user.roles, user.tenantId);
        return {
            id: user.id,
            email: user.email,
            tenantId: user.tenantId,
            roles: user.roles,
            permissions,
        };
    }
};
exports.JwtAccessStrategy = JwtAccessStrategy;
exports.JwtAccessStrategy = JwtAccessStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        users_service_js_1.UsersService,
        roles_service_js_1.RolesService,
        tenant_context_service_js_1.TenantContextService])
], JwtAccessStrategy);
//# sourceMappingURL=jwt-access.strategy.js.map
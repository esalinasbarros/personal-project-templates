"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcrypt"));
const crypto_1 = require("crypto");
const users_service_js_1 = require("../users/users.service.js");
const roles_service_js_1 = require("../roles/roles.service.js");
const tenants_service_js_1 = require("../tenants/tenants.service.js");
const tenant_context_service_js_1 = require("../common/tenant/tenant-context.service.js");
const invitations_service_js_1 = require("../invitations/invitations.service.js");
const role_enum_js_1 = require("../common/enums/role.enum.js");
let AuthService = class AuthService {
    usersService;
    rolesService;
    tenantsService;
    tenantContext;
    invitationsService;
    jwtService;
    configService;
    maxLoginAttempts;
    lockoutDurationMs;
    constructor(usersService, rolesService, tenantsService, tenantContext, invitationsService, jwtService, configService) {
        this.usersService = usersService;
        this.rolesService = rolesService;
        this.tenantsService = tenantsService;
        this.tenantContext = tenantContext;
        this.invitationsService = invitationsService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.maxLoginAttempts = Number(this.configService.get('MAX_LOGIN_ATTEMPTS', 5));
        this.lockoutDurationMs =
            Number(this.configService.get('LOCKOUT_DURATION_MINUTES', 15)) *
                60 *
                1000;
    }
    async signup(dto) {
        const tenant = await this.tenantsService.create({
            name: dto.tenantName,
            slug: dto.tenantSlug,
        });
        const user = await this.usersService.create({
            email: dto.email,
            password: dto.password,
            firstName: dto.firstName,
            lastName: dto.lastName,
        }, tenant.id, [role_enum_js_1.Role.Owner]);
        return this.issueTokens(user);
    }
    async register(dto) {
        const tenantId = this.tenantContext.getRequiredTenantId();
        const user = await this.usersService.create(dto, tenantId);
        return this.issueTokens(user);
    }
    async acceptInvitation(dto) {
        const user = await this.invitationsService.consume({
            token: dto.token,
            password: dto.password,
            firstName: dto.firstName,
            lastName: dto.lastName,
        });
        return this.issueTokens(user);
    }
    async validateUser(email, password, tenantId) {
        const user = await this.usersService.findByEmail(email, tenantId);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (user.lockedUntil) {
            const lockedUntil = new Date(user.lockedUntil);
            if (lockedUntil > new Date()) {
                const minutesLeft = Math.ceil((lockedUntil.getTime() - Date.now()) / 60000);
                throw new common_1.ForbiddenException(`Account locked. Try again in ${minutesLeft} minute(s)`);
            }
            await this.usersService.resetFailedAttempts(user.id);
        }
        if (!user.password) {
            throw new common_1.UnauthorizedException('This account uses Google sign-in. Please log in with Google.');
        }
        const passwordValid = await bcrypt.compare(password, user.password);
        if (!passwordValid) {
            await this.usersService.incrementFailedAttempts(user.id);
            const updatedUser = await this.usersService.findById(user.id);
            if (updatedUser &&
                updatedUser.failedLoginAttempts >= this.maxLoginAttempts) {
                const lockUntil = new Date(Date.now() + this.lockoutDurationMs);
                await this.usersService.lockAccount(user.id, lockUntil);
                throw new common_1.ForbiddenException(`Too many failed attempts. Account locked for ${this.configService.get('LOCKOUT_DURATION_MINUTES', 15)} minutes`);
            }
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (user.failedLoginAttempts > 0) {
            await this.usersService.resetFailedAttempts(user.id);
        }
        return user;
    }
    async login(user) {
        return this.issueTokens(user);
    }
    async googleLogin(googleProfile) {
        const tenantId = this.tenantContext.getRequiredTenantId();
        const user = await this.usersService.findOrCreateGoogleUser(googleProfile, tenantId);
        return this.issueTokens(user);
    }
    async refreshTokens(userId) {
        const user = await this.usersService.findById(userId);
        if (!user || !user.isActive) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return this.issueTokens(user);
    }
    async changePassword(userId, dto) {
        const user = await this.usersService.findById(userId);
        if (!user)
            throw new common_1.UnauthorizedException();
        if (!user.password) {
            throw new common_1.BadRequestException('Cannot change password for a Google-only account. Set a password first.');
        }
        const valid = await bcrypt.compare(dto.currentPassword, user.password);
        if (!valid) {
            throw new common_1.BadRequestException('Current password is incorrect');
        }
        const hashed = await bcrypt.hash(dto.newPassword, 12);
        await this.usersService.updatePassword(userId, hashed);
    }
    generateCsrfToken() {
        return (0, crypto_1.randomBytes)(32).toString('hex');
    }
    async issueTokens(user) {
        const [tokens, permissions] = await Promise.all([
            this.generateTokens(user),
            this.rolesService.getPermissionsForRoleNames(user.roles, user.tenantId),
        ]);
        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            user: {
                id: user.id,
                email: user.email,
                tenantId: user.tenantId,
                firstName: user.firstName,
                lastName: user.lastName,
                roles: user.roles,
                permissions,
            },
        };
    }
    async generateTokens(user) {
        const accessPayload = {
            sub: user.id,
            email: user.email,
            tenantId: user.tenantId,
            roles: user.roles,
            jti: (0, crypto_1.randomUUID)(),
        };
        const refreshPayload = {
            sub: user.id,
            email: user.email,
            tenantId: user.tenantId,
            roles: user.roles,
            jti: (0, crypto_1.randomUUID)(),
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(accessPayload, {
                secret: this.configService.getOrThrow('JWT_ACCESS_SECRET'),
                expiresIn: this.configService.getOrThrow('JWT_ACCESS_EXPIRATION'),
            }),
            this.jwtService.signAsync(refreshPayload, {
                secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRATION'),
            }),
        ]);
        return { accessToken, refreshToken };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_js_1.UsersService,
        roles_service_js_1.RolesService,
        tenants_service_js_1.TenantsService,
        tenant_context_service_js_1.TenantContextService,
        invitations_service_js_1.InvitationsService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
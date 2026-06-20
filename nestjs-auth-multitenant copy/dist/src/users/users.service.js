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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const tenant_context_service_js_1 = require("../common/tenant/tenant-context.service.js");
const role_enum_js_1 = require("../common/enums/role.enum.js");
let UsersService = class UsersService {
    prisma;
    tenantContext;
    constructor(prisma, tenantContext) {
        this.prisma = prisma;
        this.tenantContext = tenantContext;
    }
    async create(dto, tenantId, roles = [role_enum_js_1.Role.User]) {
        const existing = await this.findByEmail(dto.email, tenantId);
        if (existing) {
            throw new common_1.ConflictException('Email already registered');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 12);
        return this.prisma.user.create({
            data: {
                tenantId,
                email: dto.email,
                password: hashedPassword,
                firstName: dto.firstName,
                lastName: dto.lastName,
                roles,
            },
        });
    }
    findByEmail(email, tenantId) {
        return this.prisma.user.findUnique({
            where: { tenantId_email: { tenantId, email } },
        });
    }
    findById(id) {
        return this.prisma.user.findUnique({ where: { id } });
    }
    findByIdWithTenant(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: { tenant: true },
        });
    }
    findByGoogleId(googleId, tenantId) {
        return this.prisma.user.findUnique({
            where: { tenantId_googleId: { tenantId, googleId } },
        });
    }
    async incrementFailedAttempts(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { failedLoginAttempts: { increment: 1 } },
        });
    }
    async resetFailedAttempts(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { failedLoginAttempts: 0, lockedUntil: null },
        });
    }
    async lockAccount(userId, until) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { lockedUntil: until },
        });
    }
    async updatePassword(userId, hashedPassword) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });
    }
    async setActiveStatus(userId, isActive) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { isActive },
        });
    }
    async addRole(userId, roleName) {
        const user = await this.getTenantUser(userId);
        if (user.roles.includes(roleName))
            return user;
        return this.prisma.user.update({
            where: { id: userId },
            data: { roles: { push: roleName } },
        });
    }
    async removeRole(userId, roleName) {
        const user = await this.getTenantUser(userId);
        return this.prisma.user.update({
            where: { id: userId },
            data: { roles: { set: user.roles.filter((r) => r !== roleName) } },
        });
    }
    async findOrCreateGoogleUser(profile, tenantId) {
        const linked = await this.findByGoogleId(profile.googleId, tenantId);
        if (linked)
            return linked;
        const existing = await this.findByEmail(profile.email, tenantId);
        if (existing) {
            return this.prisma.user.update({
                where: { id: existing.id },
                data: { googleId: profile.googleId },
            });
        }
        return this.prisma.user.create({
            data: {
                tenantId,
                email: profile.email,
                googleId: profile.googleId,
                firstName: profile.firstName,
                lastName: profile.lastName,
                roles: [role_enum_js_1.Role.User],
            },
        });
    }
    async getTenantUser(userId) {
        const tenantId = this.tenantContext.getRequiredTenantId();
        const user = await this.prisma.user.findFirst({
            where: { id: userId, tenantId },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        tenant_context_service_js_1.TenantContextService])
], UsersService);
//# sourceMappingURL=users.service.js.map
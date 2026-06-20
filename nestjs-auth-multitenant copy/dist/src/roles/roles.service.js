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
exports.RolesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const users_service_js_1 = require("../users/users.service.js");
const tenant_context_service_js_1 = require("../common/tenant/tenant-context.service.js");
const permissions_js_1 = require("../common/authorization/permissions.js");
const default_roles_js_1 = require("../common/authorization/default-roles.js");
let RolesService = class RolesService {
    prisma;
    users;
    tenantContext;
    constructor(prisma, users, tenantContext) {
        this.prisma = prisma;
        this.users = users;
        this.tenantContext = tenantContext;
    }
    async seedDefaultRoles(tenantId, client = this.prisma) {
        for (const def of default_roles_js_1.DEFAULT_ROLES) {
            await client.role.upsert({
                where: { tenantId_name: { tenantId, name: def.name } },
                update: { isSystem: true },
                create: {
                    tenantId,
                    name: def.name,
                    description: def.description,
                    permissions: def.permissions,
                    isSystem: true,
                },
            });
        }
    }
    list() {
        return this.prisma.role.findMany({
            where: { tenantId: this.tenantId },
            orderBy: { name: 'asc' },
        });
    }
    availablePermissions() {
        return permissions_js_1.ALL_PERMISSIONS;
    }
    async getByName(name) {
        const role = await this.prisma.role.findUnique({
            where: { tenantId_name: { tenantId: this.tenantId, name } },
        });
        if (!role) {
            throw new common_1.NotFoundException(`Role '${name}' not found`);
        }
        return role;
    }
    async create(dto) {
        this.validatePermissions(dto.permissions ?? []);
        const tenantId = this.tenantId;
        const existing = await this.prisma.role.findUnique({
            where: { tenantId_name: { tenantId, name: dto.name } },
        });
        if (existing) {
            throw new common_1.ConflictException(`Role '${dto.name}' already exists`);
        }
        return this.prisma.role.create({
            data: {
                tenantId,
                name: dto.name,
                description: dto.description,
                permissions: dto.permissions ?? [],
            },
        });
    }
    async update(name, dto) {
        if (dto.permissions) {
            this.validatePermissions(dto.permissions);
        }
        await this.getByName(name);
        return this.prisma.role.update({
            where: { tenantId_name: { tenantId: this.tenantId, name } },
            data: {
                description: dto.description,
                permissions: dto.permissions,
            },
        });
    }
    async remove(name) {
        const role = await this.getByName(name);
        if (role.isSystem) {
            throw new common_1.ForbiddenException(`Cannot delete built-in role '${name}'`);
        }
        const tenantId = this.tenantId;
        await this.prisma.role.delete({
            where: { tenantId_name: { tenantId, name } },
        });
        await this.prisma
            .$executeRaw `UPDATE users SET roles = array_remove(roles, ${name}) WHERE "tenantId" = ${tenantId}`;
        return { message: `Role '${name}' deleted` };
    }
    async assignToUser(name, userId) {
        await this.getByName(name);
        return this.users.addRole(userId, name);
    }
    async removeFromUser(name, userId) {
        return this.users.removeRole(userId, name);
    }
    async getPermissionsForRoleNames(names, tenantId) {
        if (!names || names.length === 0)
            return [];
        const roles = await this.prisma.role.findMany({
            where: { tenantId, name: { in: names } },
            select: { permissions: true },
        });
        return [...new Set(roles.flatMap((r) => r.permissions))];
    }
    get tenantId() {
        return this.tenantContext.getRequiredTenantId();
    }
    validatePermissions(permissions) {
        const invalid = permissions.filter((p) => !(0, permissions_js_1.isPermission)(p));
        if (invalid.length > 0) {
            throw new common_1.BadRequestException(`Unknown permission(s): ${invalid.join(', ')}. ` +
                `Valid permissions: ${permissions_js_1.ALL_PERMISSIONS.join(', ')}`);
        }
    }
};
exports.RolesService = RolesService;
exports.RolesService = RolesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        users_service_js_1.UsersService,
        tenant_context_service_js_1.TenantContextService])
], RolesService);
//# sourceMappingURL=roles.service.js.map
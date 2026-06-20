import type { Prisma, Role as RoleRecord } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from '../users/users.service.js';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
export declare class RolesService {
    private readonly prisma;
    private readonly users;
    private readonly tenantContext;
    constructor(prisma: PrismaService, users: UsersService, tenantContext: TenantContextService);
    seedDefaultRoles(tenantId: string, client?: Prisma.TransactionClient): Promise<void>;
    list(): Promise<RoleRecord[]>;
    availablePermissions(): string[];
    getByName(name: string): Promise<RoleRecord>;
    create(dto: CreateRoleDto): Promise<RoleRecord>;
    update(name: string, dto: UpdateRoleDto): Promise<RoleRecord>;
    remove(name: string): Promise<{
        message: string;
    }>;
    assignToUser(name: string, userId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        roles: string[];
        password: string | null;
        googleId: string | null;
        firstName: string | null;
        lastName: string | null;
        failedLoginAttempts: number;
        lockedUntil: Date | null;
    }>;
    removeFromUser(name: string, userId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        roles: string[];
        password: string | null;
        googleId: string | null;
        firstName: string | null;
        lastName: string | null;
        failedLoginAttempts: number;
        lockedUntil: Date | null;
    }>;
    getPermissionsForRoleNames(names: string[], tenantId: string): Promise<string[]>;
    private get tenantId();
    private validatePermissions;
}

import type { Tenant, User } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
export type UserWithTenant = User & {
    tenant: Tenant;
};
export declare class UsersService {
    private readonly prisma;
    private readonly tenantContext;
    constructor(prisma: PrismaService, tenantContext: TenantContextService);
    create(dto: CreateUserDto, tenantId: string, roles?: string[]): Promise<User>;
    findByEmail(email: string, tenantId: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    findByIdWithTenant(id: string): Promise<UserWithTenant | null>;
    findByGoogleId(googleId: string, tenantId: string): Promise<User | null>;
    incrementFailedAttempts(userId: string): Promise<void>;
    resetFailedAttempts(userId: string): Promise<void>;
    lockAccount(userId: string, until: Date): Promise<void>;
    updatePassword(userId: string, hashedPassword: string): Promise<void>;
    setActiveStatus(userId: string, isActive: boolean): Promise<void>;
    addRole(userId: string, roleName: string): Promise<User>;
    removeRole(userId: string, roleName: string): Promise<User>;
    findOrCreateGoogleUser(profile: {
        googleId: string;
        email: string;
        firstName?: string;
        lastName?: string;
    }, tenantId: string): Promise<User>;
    private getTenantUser;
}

import { RolesService } from './roles.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
export declare class RolesController {
    private readonly rolesService;
    constructor(rolesService: RolesService);
    list(): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        description: string | null;
        permissions: string[];
        isSystem: boolean;
    }[]>;
    availablePermissions(): string[];
    getOne(name: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        description: string | null;
        permissions: string[];
        isSystem: boolean;
    }>;
    create(dto: CreateRoleDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        description: string | null;
        permissions: string[];
        isSystem: boolean;
    }>;
    update(name: string, dto: UpdateRoleDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        description: string | null;
        permissions: string[];
        isSystem: boolean;
    }>;
    remove(name: string): Promise<{
        message: string;
    }>;
    assign(name: string, userId: string): Promise<{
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
    unassign(name: string, userId: string): Promise<{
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
}

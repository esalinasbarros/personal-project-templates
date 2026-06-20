import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Tenant } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';
import { RolesService } from '../roles/roles.service.js';
import { CreateTenantDto } from './dto/create-tenant.dto.js';
import { UpdateTenantDto } from './dto/update-tenant.dto.js';
export interface TenantResolution {
    id: string;
    isActive: boolean;
}
export declare class TenantsService implements OnModuleInit {
    private readonly prisma;
    private readonly redis;
    private readonly roles;
    private readonly config;
    private readonly logger;
    constructor(prisma: PrismaService, redis: RedisService, roles: RolesService, config: ConfigService);
    onModuleInit(): Promise<void>;
    get defaultSlug(): string;
    list(): Promise<Tenant[]>;
    getById(id: string): Promise<Tenant>;
    create(dto: CreateTenantDto): Promise<Tenant>;
    update(id: string, dto: UpdateTenantDto): Promise<Tenant>;
    remove(id: string): Promise<{
        message: string;
    }>;
    resolveBySlug(slug: string): Promise<TenantResolution | null>;
    private provision;
    private invalidateCache;
}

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
var TenantsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const redis_service_js_1 = require("../redis/redis.service.js");
const roles_service_js_1 = require("../roles/roles.service.js");
const SLUG_CACHE_PREFIX = 'tenant:slug:';
const SLUG_CACHE_TTL_SECONDS = 60;
let TenantsService = TenantsService_1 = class TenantsService {
    prisma;
    redis;
    roles;
    config;
    logger = new common_1.Logger(TenantsService_1.name);
    constructor(prisma, redis, roles, config) {
        this.prisma = prisma;
        this.redis = redis;
        this.roles = roles;
        this.config = config;
    }
    async onModuleInit() {
        const slug = this.defaultSlug;
        const existing = await this.prisma.tenant.findUnique({ where: { slug } });
        if (existing)
            return;
        await this.provision({ name: 'Default', slug });
        this.logger.log(`Seeded default tenant '${slug}'`);
    }
    get defaultSlug() {
        return this.config.get('DEFAULT_TENANT_SLUG', 'default');
    }
    list() {
        return this.prisma.tenant.findMany({ orderBy: { createdAt: 'asc' } });
    }
    async getById(id) {
        const tenant = await this.prisma.tenant.findUnique({ where: { id } });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant '${id}' not found`);
        return tenant;
    }
    async create(dto) {
        return this.provision(dto);
    }
    async update(id, dto) {
        const tenant = await this.getById(id);
        const updated = await this.prisma.tenant.update({
            where: { id },
            data: { name: dto.name, isActive: dto.isActive },
        });
        await this.invalidateCache(tenant.slug);
        return updated;
    }
    async remove(id) {
        const tenant = await this.getById(id);
        await this.prisma.tenant.delete({ where: { id } });
        await this.invalidateCache(tenant.slug);
        return { message: `Tenant '${tenant.slug}' deleted` };
    }
    async resolveBySlug(slug) {
        const cacheKey = SLUG_CACHE_PREFIX + slug;
        const cached = await this.redis.get(cacheKey);
        if (cached)
            return JSON.parse(cached);
        const tenant = await this.prisma.tenant.findUnique({
            where: { slug },
            select: { id: true, isActive: true },
        });
        if (!tenant)
            return null;
        await this.redis.set(cacheKey, JSON.stringify(tenant), 'EX', SLUG_CACHE_TTL_SECONDS);
        return tenant;
    }
    async provision(dto) {
        const existing = await this.prisma.tenant.findUnique({
            where: { slug: dto.slug },
        });
        if (existing) {
            throw new common_1.ConflictException(`Tenant '${dto.slug}' already exists`);
        }
        return this.prisma.$transaction(async (tx) => {
            const tenant = await tx.tenant.create({
                data: { name: dto.name, slug: dto.slug },
            });
            await this.roles.seedDefaultRoles(tenant.id, tx);
            return tenant;
        });
    }
    async invalidateCache(slug) {
        await this.redis.del(SLUG_CACHE_PREFIX + slug);
    }
};
exports.TenantsService = TenantsService;
exports.TenantsService = TenantsService = TenantsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        redis_service_js_1.RedisService,
        roles_service_js_1.RolesService,
        config_1.ConfigService])
], TenantsService);
//# sourceMappingURL=tenants.service.js.map
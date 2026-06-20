import {
  Injectable,
  Logger,
  ConflictException,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Tenant } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';
import { RolesService } from '../roles/roles.service.js';
import { CreateTenantDto } from './dto/create-tenant.dto.js';
import { UpdateTenantDto } from './dto/update-tenant.dto.js';

const SLUG_CACHE_PREFIX = 'tenant:slug:';
const SLUG_CACHE_TTL_SECONDS = 60;

/** Minimal tenant projection cached for the hot slug-resolution path. */
export interface TenantResolution {
  id: string;
  isActive: boolean;
}

@Injectable()
export class TenantsService implements OnModuleInit {
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly roles: RolesService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Ensure a default tenant exists so single-tenant deployments and requests
   * without an explicit tenant hint work out of the box.
   */
  async onModuleInit(): Promise<void> {
    const slug = this.defaultSlug;
    const existing = await this.prisma.tenant.findUnique({ where: { slug } });
    if (existing) return;

    await this.provision({ name: 'Default', slug });
    this.logger.log(`Seeded default tenant '${slug}'`);
  }

  get defaultSlug(): string {
    return this.config.get<string>('DEFAULT_TENANT_SLUG', 'default');
  }

  list(): Promise<Tenant[]> {
    return this.prisma.tenant.findMany({ orderBy: { createdAt: 'asc' } });
  }

  async getById(id: string): Promise<Tenant> {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) throw new NotFoundException(`Tenant '${id}' not found`);
    return tenant;
  }

  async create(dto: CreateTenantDto): Promise<Tenant> {
    return this.provision(dto);
  }

  async update(id: string, dto: UpdateTenantDto): Promise<Tenant> {
    const tenant = await this.getById(id);
    const updated = await this.prisma.tenant.update({
      where: { id },
      data: { name: dto.name, isActive: dto.isActive },
    });
    await this.invalidateCache(tenant.slug);
    return updated;
  }

  async remove(id: string): Promise<{ message: string }> {
    const tenant = await this.getById(id);
    // Cascades to the tenant's users and roles (see schema relations).
    await this.prisma.tenant.delete({ where: { id } });
    await this.invalidateCache(tenant.slug);
    return { message: `Tenant '${tenant.slug}' deleted` };
  }

  /**
   * Resolve a tenant by slug for request routing. Cached in Redis (short TTL)
   * because it runs on every tenant-scoped request.
   */
  async resolveBySlug(slug: string): Promise<TenantResolution | null> {
    const cacheKey = SLUG_CACHE_PREFIX + slug;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as TenantResolution;

    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
      select: { id: true, isActive: true },
    });
    if (!tenant) return null;

    await this.redis.set(
      cacheKey,
      JSON.stringify(tenant),
      'EX',
      SLUG_CACHE_TTL_SECONDS,
    );
    return tenant;
  }

  /** Creates a tenant and seeds its built-in roles in a single transaction. */
  private async provision(dto: CreateTenantDto): Promise<Tenant> {
    const existing = await this.prisma.tenant.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException(`Tenant '${dto.slug}' already exists`);
    }

    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: { name: dto.name, slug: dto.slug },
      });
      await this.roles.seedDefaultRoles(tenant.id, tx);
      return tenant;
    });
  }

  private async invalidateCache(slug: string): Promise<void> {
    await this.redis.del(SLUG_CACHE_PREFIX + slug);
  }
}

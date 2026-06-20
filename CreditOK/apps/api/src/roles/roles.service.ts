import {
  Injectable,
  OnModuleInit,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { Role as RoleRecord } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from '../users/users.service.js';
import {
  ALL_PERMISSIONS,
  isPermission,
} from '../common/authorization/permissions.js';
import { DEFAULT_ROLES } from '../common/authorization/default-roles.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
  ) {}

  /**
   * Seed built-in roles. Idempotent: it ensures each default role exists and
   * is flagged as a system role, but never overwrites permissions that an
   * admin may have customised after the first boot.
   */
  async onModuleInit(): Promise<void> {
    for (const def of DEFAULT_ROLES) {
      await this.prisma.role.upsert({
        where: { name: def.name },
        update: { isSystem: true },
        create: {
          name: def.name,
          description: def.description,
          permissions: def.permissions,
          isSystem: true,
        },
      });
    }
  }

  list(): Promise<RoleRecord[]> {
    return this.prisma.role.findMany({ orderBy: { name: 'asc' } });
  }

  /** The catalog of permissions that can be assigned to roles. */
  availablePermissions(): string[] {
    return ALL_PERMISSIONS;
  }

  async getByName(name: string): Promise<RoleRecord> {
    const role = await this.prisma.role.findUnique({ where: { name } });
    if (!role) {
      throw new NotFoundException(`Role '${name}' not found`);
    }
    return role;
  }

  async create(dto: CreateRoleDto): Promise<RoleRecord> {
    this.validatePermissions(dto.permissions ?? []);

    const existing = await this.prisma.role.findUnique({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException(`Role '${dto.name}' already exists`);
    }

    return this.prisma.role.create({
      data: {
        name: dto.name,
        description: dto.description,
        permissions: dto.permissions ?? [],
      },
    });
  }

  async update(name: string, dto: UpdateRoleDto): Promise<RoleRecord> {
    if (dto.permissions) {
      this.validatePermissions(dto.permissions);
    }
    await this.getByName(name);

    return this.prisma.role.update({
      where: { name },
      data: {
        description: dto.description,
        permissions: dto.permissions,
      },
    });
  }

  async remove(name: string): Promise<{ message: string }> {
    const role = await this.getByName(name);
    if (role.isSystem) {
      throw new ForbiddenException(`Cannot delete built-in role '${name}'`);
    }

    await this.prisma.role.delete({ where: { name } });
    // Detach the deleted role from every user that still references it.
    await this.prisma
      .$executeRaw`UPDATE users SET roles = array_remove(roles, ${name})`;

    return { message: `Role '${name}' deleted` };
  }

  async assignToUser(name: string, userId: string) {
    await this.getByName(name);
    return this.users.addRole(userId, name);
  }

  async removeFromUser(name: string, userId: string) {
    return this.users.removeRole(userId, name);
  }

  /** Union of permissions across the given role names (deduplicated). */
  async getPermissionsForRoleNames(names: string[]): Promise<string[]> {
    if (!names || names.length === 0) return [];
    const roles = await this.prisma.role.findMany({
      where: { name: { in: names } },
      select: { permissions: true },
    });
    return [...new Set(roles.flatMap((r) => r.permissions))];
  }

  private validatePermissions(permissions: string[]): void {
    const invalid = permissions.filter((p) => !isPermission(p));
    if (invalid.length > 0) {
      throw new BadRequestException(
        `Unknown permission(s): ${invalid.join(', ')}. ` +
          `Valid permissions: ${ALL_PERMISSIONS.join(', ')}`,
      );
    }
  }
}

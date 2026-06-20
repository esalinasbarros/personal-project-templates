import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { Tenant, User } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { Role } from '../common/enums/role.enum.js';

export type UserWithTenant = User & { tenant: Tenant };

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
  ) {}

  /**
   * Create a user inside a tenant. `tenantId` is explicit (rather than read
   * from context) so it also works during signup, where the tenant is created
   * in the same flow and is not yet the request's ambient tenant.
   */
  async create(
    dto: CreateUserDto,
    tenantId: string,
    roles: string[] = [Role.User],
  ): Promise<User> {
    const existing = await this.findByEmail(dto.email, tenantId);
    if (existing) {
      throw new ConflictException('Email already registered');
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

  /**
   * Creates a member with either a password or a linked OAuth identity (or
   * both). Used when redeeming an invitation.
   */
  async createMember(params: {
    tenantId: string;
    email: string;
    roles: string[];
    password?: string;
    googleId?: string;
    firstName?: string;
    lastName?: string;
  }): Promise<User> {
    const existing = await this.findByEmail(params.email, params.tenantId);
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    return this.prisma.user.create({
      data: {
        tenantId: params.tenantId,
        email: params.email,
        password: params.password
          ? await bcrypt.hash(params.password, 12)
          : null,
        googleId: params.googleId ?? null,
        firstName: params.firstName,
        lastName: params.lastName,
        roles: params.roles,
      },
    });
  }

  linkGoogle(userId: string, googleId: string): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { googleId },
    });
  }

  findByEmail(email: string, tenantId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { tenantId_email: { tenantId, email } },
    });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  /** Loads the user together with its tenant in a single query. */
  findByIdWithTenant(id: string): Promise<UserWithTenant | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: { tenant: true },
    });
  }

  findByGoogleId(googleId: string, tenantId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { tenantId_googleId: { tenantId, googleId } },
    });
  }

  async incrementFailedAttempts(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: { increment: 1 } },
    });
  }

  async resetFailedAttempts(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
  }

  async lockAccount(userId: string, until: Date): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lockedUntil: until },
    });
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }

  async setActiveStatus(userId: string, isActive: boolean): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
    });
  }

  async addRole(userId: string, roleName: string): Promise<User> {
    const user = await this.getTenantUser(userId);
    if (user.roles.includes(roleName)) return user;

    return this.prisma.user.update({
      where: { id: userId },
      data: { roles: { push: roleName } },
    });
  }

  async removeRole(userId: string, roleName: string): Promise<User> {
    const user = await this.getTenantUser(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: { roles: { set: user.roles.filter((r) => r !== roleName) } },
    });
  }

  async findOrCreateGoogleUser(
    profile: {
      googleId: string;
      email: string;
      firstName?: string;
      lastName?: string;
    },
    tenantId: string,
  ): Promise<User> {
    // Already linked their Google account within this tenant.
    const linked = await this.findByGoogleId(profile.googleId, tenantId);
    if (linked) return linked;

    // A user with this email exists in the tenant — link the accounts.
    const existing = await this.findByEmail(profile.email, tenantId);
    if (existing) {
      return this.prisma.user.update({
        where: { id: existing.id },
        data: { googleId: profile.googleId },
      });
    }

    // New Google-only user (no password).
    return this.prisma.user.create({
      data: {
        tenantId,
        email: profile.email,
        googleId: profile.googleId,
        firstName: profile.firstName,
        lastName: profile.lastName,
        roles: [Role.User],
      },
    });
  }

  /** Loads a user and asserts it belongs to the current request's tenant. */
  private async getTenantUser(userId: string): Promise<User> {
    const tenantId = this.tenantContext.getRequiredTenantId();
    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}

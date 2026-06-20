import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  GoneException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'crypto';
import type { Invitation, User } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { UsersService } from '../users/users.service.js';
import { RolesService } from '../roles/roles.service.js';
import { EmailQueue } from '../queue/email/email.queue.js';
import { Role } from '../common/enums/role.enum.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';

// Fields safe to return to clients (never the token hash).
const PUBLIC_FIELDS = {
  id: true,
  tenantId: true,
  email: true,
  roles: true,
  status: true,
  invitedById: true,
  expiresAt: true,
  acceptedAt: true,
  createdAt: true,
} as const;

export interface ConsumeInvitationInput {
  token: string;
  // One of password (set-your-own) or google (OAuth identity) must be present.
  password?: string;
  google?: { googleId: string; email: string };
  firstName?: string;
  lastName?: string;
}

@Injectable()
export class InvitationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
    private readonly users: UsersService,
    private readonly roles: RolesService,
    private readonly emailQueue: EmailQueue,
    private readonly config: ConfigService,
  ) {}

  /** Creates an invitation for the current tenant and queues the email. */
  async create(dto: CreateInvitationDto, invitedById: string) {
    const tenantId = this.tenantContext.getRequiredTenantId();
    const roles = dto.roles ?? [Role.User];

    // Only roles that exist in this tenant may be granted.
    await Promise.all(roles.map((name) => this.roles.getByName(name)));

    if (await this.users.findByEmail(dto.email, tenantId)) {
      throw new BadRequestException('A user with this email already exists');
    }

    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + this.expiryMs);

    const invitation = await this.prisma.invitation.create({
      data: {
        tenantId,
        email: dto.email,
        roles,
        tokenHash: this.hash(token),
        invitedById,
        expiresAt,
      },
      select: PUBLIC_FIELDS,
    });

    await this.queueEmail(tenantId, dto.email, token, expiresAt);
    return invitation;
  }

  /** Pending invitations for the current tenant. */
  list() {
    return this.prisma.invitation.findMany({
      where: {
        tenantId: this.tenantContext.getRequiredTenantId(),
        status: 'PENDING',
      },
      orderBy: { createdAt: 'desc' },
      select: PUBLIC_FIELDS,
    });
  }

  async revoke(id: string): Promise<{ message: string }> {
    const tenantId = this.tenantContext.getRequiredTenantId();
    const { count } = await this.prisma.invitation.updateMany({
      where: { id, tenantId, status: 'PENDING' },
      data: { status: 'REVOKED' },
    });
    if (count === 0) {
      throw new NotFoundException('Pending invitation not found');
    }
    return { message: 'Invitation revoked' };
  }

  /**
   * Redeems an invitation token and creates the member. Tenant-agnostic: the
   * tenant comes from the invitation itself, not the request, so it works on an
   * unauthenticated accept request. Returns the new user for token issuance.
   */
  async consume(input: ConsumeInvitationInput): Promise<User> {
    const invitation = await this.prisma.invitation.findUnique({
      where: { tokenHash: this.hash(input.token) },
      include: { tenant: true },
    });

    this.assertRedeemable(invitation);

    // A Google-based accept must be for the same address the invite was sent to.
    if (
      input.google &&
      input.google.email.toLowerCase() !== invitation!.email.toLowerCase()
    ) {
      throw new ForbiddenException(
        'Your Google account email does not match the invitation',
      );
    }

    // Atomically claim the invitation to prevent concurrent double-accepts.
    const { count } = await this.prisma.invitation.updateMany({
      where: { id: invitation!.id, status: 'PENDING' },
      data: { status: 'ACCEPTED', acceptedAt: new Date() },
    });
    if (count === 0) {
      throw new GoneException('Invitation is no longer valid');
    }

    return this.users.createMember({
      tenantId: invitation!.tenantId,
      email: invitation!.email,
      roles: invitation!.roles,
      password: input.password,
      googleId: input.google?.googleId,
      firstName: input.firstName,
      lastName: input.lastName,
    });
  }

  private assertRedeemable(
    invitation: (Invitation & { tenant: { isActive: boolean } }) | null,
  ): void {
    if (!invitation || invitation.status !== 'PENDING') {
      throw new NotFoundException('Invalid invitation');
    }
    if (!invitation.tenant.isActive) {
      throw new GoneException('This tenant is no longer active');
    }
    if (invitation.expiresAt.getTime() < Date.now()) {
      throw new GoneException('Invitation has expired');
    }
  }

  private async queueEmail(
    tenantId: string,
    email: string,
    token: string,
    expiresAt: Date,
  ): Promise<void> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { name: true },
    });
    const baseUrl = this.config.get<string>(
      'APP_BASE_URL',
      'http://localhost:3001',
    );
    await this.emailQueue.enqueueInvitation({
      email,
      tenantName: tenant?.name ?? 'your team',
      inviteUrl: `${baseUrl}/accept-invitation?token=${token}`,
      expiresAt: expiresAt.toISOString(),
    });
  }

  private get expiryMs(): number {
    const days = Number(this.config.get('INVITATION_EXPIRY_DAYS', 7));
    return days * 24 * 60 * 60 * 1000;
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}

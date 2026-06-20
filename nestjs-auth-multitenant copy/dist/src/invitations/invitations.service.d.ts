import { ConfigService } from '@nestjs/config';
import type { User } from '../prisma/prisma-client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { UsersService } from '../users/users.service.js';
import { RolesService } from '../roles/roles.service.js';
import { EmailQueue } from '../queue/email/email.queue.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
export interface AcceptInvitationInput {
    token: string;
    password: string;
    firstName?: string;
    lastName?: string;
}
export declare class InvitationsService {
    private readonly prisma;
    private readonly tenantContext;
    private readonly users;
    private readonly roles;
    private readonly emailQueue;
    private readonly config;
    constructor(prisma: PrismaService, tenantContext: TenantContextService, users: UsersService, roles: RolesService, emailQueue: EmailQueue, config: ConfigService);
    create(dto: CreateInvitationDto, invitedById: string): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        email: string;
        roles: string[];
        status: import("../prisma/prisma-client.js").InvitationStatus;
        invitedById: string | null;
        expiresAt: Date;
        acceptedAt: Date | null;
    }>;
    list(): import("../../prisma/generated/internal/prismaNamespace.js").PrismaPromise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        email: string;
        roles: string[];
        status: import("../prisma/prisma-client.js").InvitationStatus;
        invitedById: string | null;
        expiresAt: Date;
        acceptedAt: Date | null;
    }[]>;
    revoke(id: string): Promise<{
        message: string;
    }>;
    consume(input: AcceptInvitationInput): Promise<User>;
    private assertRedeemable;
    private queueEmail;
    private get expiryMs();
    private hash;
}

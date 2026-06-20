import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
export declare class InvitationsController {
    private readonly invitations;
    constructor(invitations: InvitationsService);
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
    revoke(id: string): Promise<{
        message: string;
    }>;
}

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
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvitationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const tenant_context_service_js_1 = require("../common/tenant/tenant-context.service.js");
const users_service_js_1 = require("../users/users.service.js");
const roles_service_js_1 = require("../roles/roles.service.js");
const email_queue_js_1 = require("../queue/email/email.queue.js");
const role_enum_js_1 = require("../common/enums/role.enum.js");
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
};
let InvitationsService = class InvitationsService {
    prisma;
    tenantContext;
    users;
    roles;
    emailQueue;
    config;
    constructor(prisma, tenantContext, users, roles, emailQueue, config) {
        this.prisma = prisma;
        this.tenantContext = tenantContext;
        this.users = users;
        this.roles = roles;
        this.emailQueue = emailQueue;
        this.config = config;
    }
    async create(dto, invitedById) {
        const tenantId = this.tenantContext.getRequiredTenantId();
        const roles = dto.roles ?? [role_enum_js_1.Role.User];
        await Promise.all(roles.map((name) => this.roles.getByName(name)));
        if (await this.users.findByEmail(dto.email, tenantId)) {
            throw new common_1.BadRequestException('A user with this email already exists');
        }
        const token = (0, crypto_1.randomBytes)(32).toString('base64url');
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
    async revoke(id) {
        const tenantId = this.tenantContext.getRequiredTenantId();
        const { count } = await this.prisma.invitation.updateMany({
            where: { id, tenantId, status: 'PENDING' },
            data: { status: 'REVOKED' },
        });
        if (count === 0) {
            throw new common_1.NotFoundException('Pending invitation not found');
        }
        return { message: 'Invitation revoked' };
    }
    async consume(input) {
        const invitation = await this.prisma.invitation.findUnique({
            where: { tokenHash: this.hash(input.token) },
            include: { tenant: true },
        });
        this.assertRedeemable(invitation);
        const { count } = await this.prisma.invitation.updateMany({
            where: { id: invitation.id, status: 'PENDING' },
            data: { status: 'ACCEPTED', acceptedAt: new Date() },
        });
        if (count === 0) {
            throw new common_1.GoneException('Invitation is no longer valid');
        }
        return this.users.create({
            email: invitation.email,
            password: input.password,
            firstName: input.firstName,
            lastName: input.lastName,
        }, invitation.tenantId, invitation.roles);
    }
    assertRedeemable(invitation) {
        if (!invitation || invitation.status !== 'PENDING') {
            throw new common_1.NotFoundException('Invalid invitation');
        }
        if (!invitation.tenant.isActive) {
            throw new common_1.GoneException('This tenant is no longer active');
        }
        if (invitation.expiresAt.getTime() < Date.now()) {
            throw new common_1.GoneException('Invitation has expired');
        }
    }
    async queueEmail(tenantId, email, token, expiresAt) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { name: true },
        });
        const baseUrl = this.config.get('APP_BASE_URL', 'http://localhost:3001');
        await this.emailQueue.enqueueInvitation({
            email,
            tenantName: tenant?.name ?? 'your team',
            inviteUrl: `${baseUrl}/accept-invitation?token=${token}`,
            expiresAt: expiresAt.toISOString(),
        });
    }
    get expiryMs() {
        const days = Number(this.config.get('INVITATION_EXPIRY_DAYS', 7));
        return days * 24 * 60 * 60 * 1000;
    }
    hash(token) {
        return (0, crypto_1.createHash)('sha256').update(token).digest('hex');
    }
};
exports.InvitationsService = InvitationsService;
exports.InvitationsService = InvitationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        tenant_context_service_js_1.TenantContextService,
        users_service_js_1.UsersService,
        roles_service_js_1.RolesService,
        email_queue_js_1.EmailQueue,
        config_1.ConfigService])
], InvitationsService);
//# sourceMappingURL=invitations.service.js.map
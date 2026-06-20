import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { randomUUID, randomBytes } from 'crypto';
import { UsersService } from '../users/users.service.js';
import { RolesService } from '../roles/roles.service.js';
import { TenantsService } from '../tenants/tenants.service.js';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { InvitationsService } from '../invitations/invitations.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { tenantSlugSchema } from '../tenants/dto/create-tenant.dto.js';
import { AcceptInvitationDto } from '../invitations/dto/accept-invitation.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { Tokens, AuthResponse } from './interfaces/tokens.interface.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../common/enums/role.enum.js';

export interface GoogleProfile {
  googleId: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

@Injectable()
export class AuthService {
  private readonly maxLoginAttempts: number;
  private readonly lockoutDurationMs: number;

  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly tenantsService: TenantsService,
    private readonly tenantContext: TenantContextService,
    private readonly invitationsService: InvitationsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.maxLoginAttempts = Number(
      this.configService.get('MAX_LOGIN_ATTEMPTS', 5),
    );
    this.lockoutDurationMs =
      Number(this.configService.get('LOCKOUT_DURATION_MINUTES', 15)) *
      60 *
      1000;
  }

  /**
   * Self-service signup: provisions a new tenant (with its built-in roles) and
   * its first user as the tenant owner.
   */
  async signup(dto: SignupDto): Promise<AuthResponse> {
    const tenant = await this.tenantsService.create({
      name: dto.tenantName,
      slug: dto.tenantSlug,
    });
    const user = await this.usersService.create(
      {
        email: dto.email,
        password: dto.password,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
      tenant.id,
      [Role.Owner],
    );
    return this.issueTokens(user);
  }

  /** Self-service org signup using a Google identity (no password). */
  async signupWithGoogle(
    tenantName: string,
    tenantSlug: string,
    profile: GoogleProfile,
  ): Promise<AuthResponse> {
    const slug = tenantSlugSchema.parse(tenantSlug);
    const tenant = await this.tenantsService.create({
      name: tenantName,
      slug,
    });
    const user = await this.usersService.createMember({
      tenantId: tenant.id,
      email: profile.email,
      roles: [Role.Owner],
      googleId: profile.googleId,
      firstName: profile.firstName,
      lastName: profile.lastName,
    });
    return this.issueTokens(user);
  }

  /** Redeems an invitation with a chosen password, logging the member in. */
  async acceptInvitation(dto: AcceptInvitationDto): Promise<AuthResponse> {
    const user = await this.invitationsService.consume({
      token: dto.token,
      password: dto.password,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });
    return this.issueTokens(user);
  }

  /** Redeems an invitation using a verified Google identity. */
  async acceptInvitationWithGoogle(
    token: string,
    profile: GoogleProfile,
  ): Promise<AuthResponse> {
    const user = await this.invitationsService.consume({
      token,
      google: { googleId: profile.googleId, email: profile.email },
      firstName: profile.firstName,
      lastName: profile.lastName,
    });
    return this.issueTokens(user);
  }

  async validateUser(
    email: string,
    password: string,
    tenantId: string,
  ): Promise<User> {
    const user = await this.usersService.findByEmail(email, tenantId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check account lockout
    if (user.lockedUntil) {
      const lockedUntil = new Date(user.lockedUntil);
      if (lockedUntil > new Date()) {
        const minutesLeft = Math.ceil(
          (lockedUntil.getTime() - Date.now()) / 60000,
        );
        throw new ForbiddenException(
          `Account locked. Try again in ${minutesLeft} minute(s)`,
        );
      }
      // Lock expired — reset
      await this.usersService.resetFailedAttempts(user.id);
    }

    if (!user.password) {
      throw new UnauthorizedException(
        'This account uses Google sign-in. Please log in with Google.',
      );
    }

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      await this.usersService.incrementFailedAttempts(user.id);
      const updatedUser = await this.usersService.findById(user.id);

      if (
        updatedUser &&
        updatedUser.failedLoginAttempts >= this.maxLoginAttempts
      ) {
        const lockUntil = new Date(Date.now() + this.lockoutDurationMs);
        await this.usersService.lockAccount(user.id, lockUntil);
        throw new ForbiddenException(
          `Too many failed attempts. Account locked for ${this.configService.get('LOCKOUT_DURATION_MINUTES', 15)} minutes`,
        );
      }

      throw new UnauthorizedException('Invalid credentials');
    }

    // Successful login — reset failed attempts
    if (user.failedLoginAttempts > 0) {
      await this.usersService.resetFailedAttempts(user.id);
    }

    return user;
  }

  async login(user: User): Promise<AuthResponse> {
    return this.issueTokens(user);
  }

  /**
   * Logs in an existing user via Google. Does NOT create accounts — joining a
   * tenant is invitation-only — but it will link Google to an existing
   * password account with the same email in the resolved tenant.
   */
  async googleLogin(
    profile: GoogleProfile,
    tenantSlug?: string,
  ): Promise<AuthResponse> {
    let tenantId: string;
    if (tenantSlug) {
      const tenant = await this.tenantsService.resolveBySlug(tenantSlug);
      if (!tenant || !tenant.isActive) {
        throw new UnauthorizedException('Unknown or inactive tenant');
      }
      tenantId = tenant.id;
    } else {
      tenantId = this.tenantContext.getRequiredTenantId();
    }

    let user = await this.usersService.findByGoogleId(profile.googleId, tenantId);
    if (!user) {
      const byEmail = await this.usersService.findByEmail(
        profile.email,
        tenantId,
      );
      if (!byEmail) {
        throw new UnauthorizedException(
          'No account for this Google identity. Ask an admin to invite you.',
        );
      }
      user = await this.usersService.linkGoogle(byEmail.id, profile.googleId);
    }
    if (!user.isActive) {
      throw new ForbiddenException('Account is deactivated');
    }
    return this.issueTokens(user);
  }

  /**
   * Stateless refresh: the refresh JWT signature + expiry are the only source
   * of truth. A valid, unexpired refresh token yields a fresh token pair.
   */
  async refreshTokens(userId: string): Promise<AuthResponse> {
    const user = await this.usersService.findById(userId);
    if (!user || !user.isActive) {
      throw new ForbiddenException('Access denied');
    }
    return this.issueTokens(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();

    if (!user.password) {
      throw new BadRequestException(
        'Cannot change password for a Google-only account. Set a password first.',
      );
    }

    const valid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!valid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 12);
    await this.usersService.updatePassword(userId, hashed);
  }

  generateCsrfToken(): string {
    return randomBytes(32).toString('hex');
  }

  // ----- private helpers -----

  private async issueTokens(user: User): Promise<AuthResponse> {
    const [tokens, permissions] = await Promise.all([
      this.generateTokens(user),
      this.rolesService.getPermissionsForRoleNames(user.roles, user.tenantId),
    ]);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        tenantId: user.tenantId,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
        permissions,
      },
    };
  }

  private async generateTokens(user: User): Promise<Tokens> {
    const accessPayload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles,
      jti: randomUUID(),
    };

    const refreshPayload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles,
      jti: randomUUID(),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.configService.getOrThrow('JWT_ACCESS_EXPIRATION'),
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRATION'),
      }),
    ]);

    return { accessToken, refreshToken };
  }
}

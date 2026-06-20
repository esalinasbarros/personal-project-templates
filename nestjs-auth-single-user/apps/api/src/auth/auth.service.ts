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
import { RegisterDto } from './dto/register.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { Tokens, AuthResponse } from './interfaces/tokens.interface.js';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class AuthService {
  private readonly maxLoginAttempts: number;
  private readonly lockoutDurationMs: number;

  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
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

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const user = await this.usersService.create(dto);
    return this.issueTokens(user);
  }

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);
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

  async googleLogin(googleProfile: {
    googleId: string;
    email: string;
    firstName?: string;
    lastName?: string;
  }): Promise<AuthResponse> {
    const user = await this.usersService.findOrCreateGoogleUser(googleProfile);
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
      this.rolesService.getPermissionsForRoleNames(user.roles),
    ]);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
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
      roles: user.roles,
      jti: randomUUID(),
    };

    const refreshPayload = {
      sub: user.id,
      email: user.email,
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

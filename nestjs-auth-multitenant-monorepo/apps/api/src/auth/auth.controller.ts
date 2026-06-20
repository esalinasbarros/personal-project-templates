import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Get,
  Req,
  Res,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { AcceptInvitationDto } from '../invitations/dto/accept-invitation.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard.js';
import { GoogleAuthGuard } from './guards/google-auth.guard.js';
import { Public } from './decorators/public.decorator.js';
import { Roles } from './decorators/roles.decorator.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import {
  isWebClient,
  setAuthCookies,
  clearAuthCookies,
} from './utils/cookie.util.js';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  // Self-service org signup: creates a new tenant and its owner account.
  @Public()
  @Post('signup')
  async signup(
    @Body() dto: SignupDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signup(dto);
    return this.sendTokenResponse(req, res, result);
  }

  // Accepts an invitation token, creating the member and logging them in. The
  // tenant is taken from the invitation, so no tenant hint is required.
  @Public()
  @Post('accept-invitation')
  async acceptInvitation(
    @Body() dto: AcceptInvitationDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.acceptInvitation(dto);
    return this.sendTokenResponse(req, res, result);
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() _dto: LoginDto,
    @CurrentUser() user,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(user);
    return this.sendTokenResponse(req, res, result);
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @CurrentUser() user,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.refreshTokens(user.sub);
    return this.sendTokenResponse(req, res, result);
  }

  /**
   * Stateless logout: there is no server-side session to revoke. For web
   * clients we clear the auth cookies; API clients simply discard their tokens.
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (isWebClient(req)) {
      clearAuthCookies(res, this.configService);
    }
    return { message: 'Logged out successfully' };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    await this.authService.changePassword(userId, dto);
    return { message: 'Password changed successfully' };
  }

  @Get('profile')
  getProfile(@CurrentUser() user) {
    return user;
  }

  // Admin, SuperAdmin and Owner all pass — the latter two inherit Admin.
  @Roles(Role.Admin)
  @Get('admin')
  adminOnly(@CurrentUser() user) {
    return { message: 'Admin access granted', user };
  }

  @Roles(Role.Owner)
  @Get('owner')
  ownerOnly(@CurrentUser() user) {
    return { message: 'Owner access granted', user };
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google')
  googleAuth() {
    // Guard redirects to Google
  }

  // Google is a browser redirect flow, so it always uses cookies and redirects
  // back to the frontend. `state` carries an optional invitation token.
  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleCallback(
    @CurrentUser() googleUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const webUrl = this.configService.get<string>(
      'APP_BASE_URL',
      'http://localhost:3001',
    );
    const state = this.parseOAuthState(req.query.state);
    const failRedirect = state?.signup
      ? `${webUrl}/signup?error=google`
      : `${webUrl}/login?error=google`;

    try {
      let result;
      if (state?.invitation) {
        result = await this.authService.acceptInvitationWithGoogle(
          state.invitation,
          googleUser,
        );
      } else if (state?.signup) {
        result = await this.authService.signupWithGoogle(
          state.signup.name,
          state.signup.slug,
          googleUser,
        );
      } else {
        result = await this.authService.googleLogin(googleUser, state?.tenant);
      }

      const csrfToken = this.authService.generateCsrfToken();
      setAuthCookies(
        res,
        result.accessToken,
        result.refreshToken as string,
        csrfToken,
        this.configService,
      );
      return res.redirect(webUrl);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google sign-in failed';
      this.logger.error(
        `Google callback failed: ${message}`,
        err instanceof Error ? err.stack : undefined,
      );
      const sep = failRedirect.includes('?') ? '&' : '?';
      return res.redirect(
        `${failRedirect}${sep}message=${encodeURIComponent(message)}`,
      );
    }
  }

  // --- helpers ---

  private parseOAuthState(state: unknown): {
    invitation?: string;
    signup?: { name: string; slug: string };
    tenant?: string;
  } | null {
    if (typeof state !== 'string' || !state) return null;
    try {
      return JSON.parse(Buffer.from(state, 'base64url').toString()) as {
        invitation?: string;
        signup?: { name: string; slug: string };
        tenant?: string;
      };
    } catch {
      return null;
    }
  }

  private sendTokenResponse(req: Request, res: Response, result: any) {
    if (isWebClient(req)) {
      const csrfToken = this.authService.generateCsrfToken();
      setAuthCookies(
        res,
        result.accessToken,
        result.refreshToken,
        csrfToken,
        this.configService,
      );
      // Web clients: don't send tokens in body (they're in cookies)
      return {
        user: result.user,
        csrfToken,
      };
    }
    // Mobile clients: tokens in response body
    return result;
  }
}

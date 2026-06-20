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
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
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

  // Registers a user into the tenant resolved from the request (header/subdomain).
  @Public()
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(dto);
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

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleCallback(
    @CurrentUser() googleUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.googleLogin(googleUser);
    return this.sendTokenResponse(req, res, result);
  }

  // --- helper ---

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

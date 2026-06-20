import type { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import { AcceptInvitationDto } from '../invitations/dto/accept-invitation.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
export declare class AuthController {
    private readonly authService;
    private readonly configService;
    constructor(authService: AuthService, configService: ConfigService);
    signup(dto: SignupDto, req: Request, res: Response): Promise<any>;
    acceptInvitation(dto: AcceptInvitationDto, req: Request, res: Response): Promise<any>;
    register(dto: RegisterDto, req: Request, res: Response): Promise<any>;
    login(_dto: LoginDto, user: any, req: Request, res: Response): Promise<any>;
    refresh(user: any, req: Request, res: Response): Promise<any>;
    logout(req: Request, res: Response): {
        message: string;
    };
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    getProfile(user: any): any;
    adminOnly(user: any): {
        message: string;
        user: any;
    };
    ownerOnly(user: any): {
        message: string;
        user: any;
    };
    googleAuth(): void;
    googleCallback(googleUser: any, req: Request, res: Response): Promise<any>;
    private sendTokenResponse;
}

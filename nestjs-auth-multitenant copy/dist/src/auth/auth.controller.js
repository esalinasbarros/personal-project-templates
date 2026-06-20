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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const auth_service_js_1 = require("./auth.service.js");
const register_dto_js_1 = require("./dto/register.dto.js");
const signup_dto_js_1 = require("./dto/signup.dto.js");
const accept_invitation_dto_js_1 = require("../invitations/dto/accept-invitation.dto.js");
const login_dto_js_1 = require("./dto/login.dto.js");
const change_password_dto_js_1 = require("./dto/change-password.dto.js");
const local_auth_guard_js_1 = require("./guards/local-auth.guard.js");
const jwt_refresh_guard_js_1 = require("./guards/jwt-refresh.guard.js");
const google_auth_guard_js_1 = require("./guards/google-auth.guard.js");
const public_decorator_js_1 = require("./decorators/public.decorator.js");
const roles_decorator_js_1 = require("./decorators/roles.decorator.js");
const current_user_decorator_js_1 = require("./decorators/current-user.decorator.js");
const role_enum_js_1 = require("../common/enums/role.enum.js");
const cookie_util_js_1 = require("./utils/cookie.util.js");
let AuthController = class AuthController {
    authService;
    configService;
    constructor(authService, configService) {
        this.authService = authService;
        this.configService = configService;
    }
    async signup(dto, req, res) {
        const result = await this.authService.signup(dto);
        return this.sendTokenResponse(req, res, result);
    }
    async acceptInvitation(dto, req, res) {
        const result = await this.authService.acceptInvitation(dto);
        return this.sendTokenResponse(req, res, result);
    }
    async register(dto, req, res) {
        const result = await this.authService.register(dto);
        return this.sendTokenResponse(req, res, result);
    }
    async login(_dto, user, req, res) {
        const result = await this.authService.login(user);
        return this.sendTokenResponse(req, res, result);
    }
    async refresh(user, req, res) {
        const result = await this.authService.refreshTokens(user.sub);
        return this.sendTokenResponse(req, res, result);
    }
    logout(req, res) {
        if ((0, cookie_util_js_1.isWebClient)(req)) {
            (0, cookie_util_js_1.clearAuthCookies)(res, this.configService);
        }
        return { message: 'Logged out successfully' };
    }
    async changePassword(userId, dto) {
        await this.authService.changePassword(userId, dto);
        return { message: 'Password changed successfully' };
    }
    getProfile(user) {
        return user;
    }
    adminOnly(user) {
        return { message: 'Admin access granted', user };
    }
    ownerOnly(user) {
        return { message: 'Owner access granted', user };
    }
    googleAuth() {
    }
    async googleCallback(googleUser, req, res) {
        const result = await this.authService.googleLogin(googleUser);
        return this.sendTokenResponse(req, res, result);
    }
    sendTokenResponse(req, res, result) {
        if ((0, cookie_util_js_1.isWebClient)(req)) {
            const csrfToken = this.authService.generateCsrfToken();
            (0, cookie_util_js_1.setAuthCookies)(res, result.accessToken, result.refreshToken, csrfToken, this.configService);
            return {
                user: result.user,
                csrfToken,
            };
        }
        return result;
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.Post)('signup'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [signup_dto_js_1.SignupDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signup", null);
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.Post)('accept-invitation'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [accept_invitation_dto_js_1.AcceptInvitationDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "acceptInvitation", null);
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_dto_js_1.RegisterDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.UseGuards)(local_auth_guard_js_1.LocalAuthGuard),
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_js_1.CurrentUser)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_js_1.LoginDto, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.UseGuards)(jwt_refresh_guard_js_1.JwtRefreshGuard),
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_js_1.CurrentUser)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Post)('change-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_js_1.CurrentUser)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, change_password_dto_js_1.ChangePasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Get)('profile'),
    __param(0, (0, current_user_decorator_js_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "getProfile", null);
__decorate([
    (0, roles_decorator_js_1.Roles)(role_enum_js_1.Role.Admin),
    (0, common_1.Get)('admin'),
    __param(0, (0, current_user_decorator_js_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "adminOnly", null);
__decorate([
    (0, roles_decorator_js_1.Roles)(role_enum_js_1.Role.Owner),
    (0, common_1.Get)('owner'),
    __param(0, (0, current_user_decorator_js_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "ownerOnly", null);
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.UseGuards)(google_auth_guard_js_1.GoogleAuthGuard),
    (0, common_1.Get)('google'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "googleAuth", null);
__decorate([
    (0, public_decorator_js_1.Public)(),
    (0, common_1.UseGuards)(google_auth_guard_js_1.GoogleAuthGuard),
    (0, common_1.Get)('google/callback'),
    __param(0, (0, current_user_decorator_js_1.CurrentUser)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleCallback", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_js_1.AuthService,
        config_1.ConfigService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map
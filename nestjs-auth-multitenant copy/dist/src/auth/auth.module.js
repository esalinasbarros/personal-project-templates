"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const auth_service_js_1 = require("./auth.service.js");
const auth_controller_js_1 = require("./auth.controller.js");
const users_module_js_1 = require("../users/users.module.js");
const roles_module_js_1 = require("../roles/roles.module.js");
const tenants_module_js_1 = require("../tenants/tenants.module.js");
const invitations_module_js_1 = require("../invitations/invitations.module.js");
const local_strategy_js_1 = require("./strategies/local.strategy.js");
const jwt_access_strategy_js_1 = require("./strategies/jwt-access.strategy.js");
const jwt_refresh_strategy_js_1 = require("./strategies/jwt-refresh.strategy.js");
const google_strategy_js_1 = require("./strategies/google.strategy.js");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            users_module_js_1.UsersModule,
            roles_module_js_1.RolesModule,
            tenants_module_js_1.TenantsModule,
            invitations_module_js_1.InvitationsModule,
            passport_1.PassportModule,
            jwt_1.JwtModule.register({}),
        ],
        controllers: [auth_controller_js_1.AuthController],
        providers: [
            auth_service_js_1.AuthService,
            local_strategy_js_1.LocalStrategy,
            jwt_access_strategy_js_1.JwtAccessStrategy,
            jwt_refresh_strategy_js_1.JwtRefreshStrategy,
            google_strategy_js_1.GoogleStrategy,
        ],
        exports: [auth_service_js_1.AuthService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map
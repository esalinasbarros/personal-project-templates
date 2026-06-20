"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const throttler_storage_redis_1 = require("@nest-lab/throttler-storage-redis");
const prisma_module_js_1 = require("./prisma/prisma.module.js");
const redis_module_js_1 = require("./redis/redis.module.js");
const redis_service_js_1 = require("./redis/redis.service.js");
const auth_module_js_1 = require("./auth/auth.module.js");
const users_module_js_1 = require("./users/users.module.js");
const roles_module_js_1 = require("./roles/roles.module.js");
const tenant_module_js_1 = require("./common/tenant/tenant.module.js");
const tenants_module_js_1 = require("./tenants/tenants.module.js");
const invitations_module_js_1 = require("./invitations/invitations.module.js");
const queue_module_js_1 = require("./queue/queue.module.js");
const jwt_auth_guard_js_1 = require("./auth/guards/jwt-auth.guard.js");
const csrf_guard_js_1 = require("./auth/guards/csrf.guard.js");
const roles_guard_js_1 = require("./auth/guards/roles.guard.js");
const permissions_guard_js_1 = require("./auth/guards/permissions.guard.js");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_js_1.PrismaModule,
            redis_module_js_1.RedisModule,
            tenant_module_js_1.TenantContextModule,
            throttler_1.ThrottlerModule.forRootAsync({
                inject: [config_1.ConfigService, redis_service_js_1.RedisService],
                useFactory: (config, redis) => ({
                    throttlers: [
                        {
                            ttl: Number(config.get('THROTTLE_TTL', 60000)),
                            limit: Number(config.get('THROTTLE_LIMIT', 10)),
                        },
                    ],
                    storage: new throttler_storage_redis_1.ThrottlerStorageRedisService(redis),
                }),
            }),
            queue_module_js_1.QueueModule,
            auth_module_js_1.AuthModule,
            users_module_js_1.UsersModule,
            roles_module_js_1.RolesModule,
            tenants_module_js_1.TenantsModule,
            invitations_module_js_1.InvitationsModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_js_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_js_1.RolesGuard },
            { provide: core_1.APP_GUARD, useClass: permissions_guard_js_1.PermissionsGuard },
            { provide: core_1.APP_GUARD, useClass: csrf_guard_js_1.CsrfGuard },
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map
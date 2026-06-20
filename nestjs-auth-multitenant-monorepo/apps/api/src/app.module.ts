import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { PrismaModule } from './prisma/prisma.module.js';
import { RedisModule } from './redis/redis.module.js';
import { RedisService } from './redis/redis.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { TenantContextModule } from './common/tenant/tenant.module.js';
import { TenantsModule } from './tenants/tenants.module.js';
import { InvitationsModule } from './invitations/invitations.module.js';
import { QueueModule } from './queue/queue.module.js';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { CsrfGuard } from './auth/guards/csrf.guard.js';
import { RolesGuard } from './auth/guards/roles.guard.js';
import { PermissionsGuard } from './auth/guards/permissions.guard.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    TenantContextModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService, RedisService],
      useFactory: (config: ConfigService, redis: RedisService) => ({
        throttlers: [
          {
            ttl: Number(config.get('THROTTLE_TTL', 60000)),
            limit: Number(config.get('THROTTLE_LIMIT', 10)),
          },
        ],
        // Shared store so rate limits hold across multiple app instances.
        storage: new ThrottlerStorageRedisService(redis),
      }),
    }),
    QueueModule,
    AuthModule,
    UsersModule,
    RolesModule,
    TenantsModule,
    InvitationsModule,
  ],
  providers: [
    // Order matters: JwtAuthGuard runs first and populates request.user
    // (including resolved permissions), which the authz guards then read.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}

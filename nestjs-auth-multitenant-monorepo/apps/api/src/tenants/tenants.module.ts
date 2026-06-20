import { Module } from '@nestjs/common';
import { TenantsService } from './tenants.service.js';
import { TenantsController } from './tenants.controller.js';
import { TenantMiddleware } from './tenant.middleware.js';
import { RolesModule } from '../roles/roles.module.js';

@Module({
  imports: [RolesModule],
  providers: [TenantsService, TenantMiddleware],
  controllers: [TenantsController],
  exports: [TenantsService, TenantMiddleware],
})
export class TenantsModule {}

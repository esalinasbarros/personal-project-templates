import { Global, Module } from '@nestjs/common';
import { TenantContextService } from './tenant-context.service.js';

/**
 * Global so any feature module can inject {@link TenantContextService} to scope
 * its queries to the current tenant. Holds no request state itself — the state
 * lives in AsyncLocalStorage inside the service.
 */
@Global()
@Module({
  providers: [TenantContextService],
  exports: [TenantContextService],
})
export class TenantContextModule {}

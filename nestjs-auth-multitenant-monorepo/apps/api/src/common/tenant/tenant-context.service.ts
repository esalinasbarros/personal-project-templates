import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

export interface TenantStore {
  tenantId?: string;
}

/**
 * Holds the current request's tenant in an AsyncLocalStorage so that any
 * service can scope its queries without threading `tenantId` through every
 * call. Using ALS (rather than a request-scoped provider) keeps providers
 * singletons, which matters for throughput under load.
 *
 * The store is populated by {@link TenantMiddleware} (from the subdomain /
 * header for unauthenticated flows) and reaffirmed authoritatively by the JWT
 * strategy (from the token) once a request is authenticated.
 */
@Injectable()
export class TenantContextService {
  private readonly storage = new AsyncLocalStorage<TenantStore>();

  /** Runs `callback` within a fresh, mutable tenant scope. */
  run<T>(store: TenantStore, callback: () => T): T {
    return this.storage.run(store, callback);
  }

  get tenantId(): string | undefined {
    return this.storage.getStore()?.tenantId;
  }

  set tenantId(tenantId: string) {
    const store = this.storage.getStore();
    if (!store) {
      throw new InternalServerErrorException(
        'No tenant scope is active for this request',
      );
    }
    store.tenantId = tenantId;
  }

  /** Returns the current tenant id or throws if the request is not scoped. */
  getRequiredTenantId(): string {
    const tenantId = this.tenantId;
    if (!tenantId) {
      throw new InternalServerErrorException('Tenant context is missing');
    }
    return tenantId;
  }
}

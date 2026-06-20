import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { TenantsService } from './tenants.service.js';

const TENANT_HEADER = 'x-tenant';

/**
 * Opens a tenant scope for every request and pre-fills it from the request's
 * tenant hint (the `x-tenant` header or the leftmost subdomain). This is what
 * unauthenticated flows (signup aside) rely on. For authenticated requests the
 * JWT strategy overwrites the scope with the token's tenant, which is
 * authoritative — a client cannot act on another tenant by spoofing the header.
 *
 * Resolution order: explicit hint → configured default tenant → no scope.
 */
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(
    private readonly tenants: TenantsService,
    private readonly tenantContext: TenantContextService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const slug = this.extractSlug(req);
    const tenantId = await this.resolveTenantId(slug);

    // Run the rest of the request inside a fresh, mutable tenant scope.
    this.tenantContext.run({ tenantId }, () => next());
  }

  private extractSlug(req: Request): string | undefined {
    const header = req.headers[TENANT_HEADER];
    if (typeof header === 'string' && header.trim()) {
      return header.trim().toLowerCase();
    }

    // Subdomain: `acme.example.com` → `acme`. Ignore bare hosts / IPs.
    const host = req.hostname ?? '';
    const labels = host.split('.');
    if (labels.length > 2) return labels[0].toLowerCase();

    return undefined;
  }

  private async resolveTenantId(
    slug: string | undefined,
  ): Promise<string | undefined> {
    if (slug) {
      const tenant = await this.tenants.resolveBySlug(slug);
      if (!tenant || !tenant.isActive) {
        throw new NotFoundException(`Unknown or inactive tenant '${slug}'`);
      }
      return tenant.id;
    }

    // Fall back to the default tenant for single-tenant / hintless requests.
    const fallback = await this.tenants.resolveBySlug(this.tenants.defaultSlug);
    return fallback?.isActive ? fallback.id : undefined;
  }
}

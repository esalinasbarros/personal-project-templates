import { NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { TenantContextService } from '../common/tenant/tenant-context.service.js';
import { TenantsService } from './tenants.service.js';
export declare class TenantMiddleware implements NestMiddleware {
    private readonly tenants;
    private readonly tenantContext;
    constructor(tenants: TenantsService, tenantContext: TenantContextService);
    use(req: Request, res: Response, next: NextFunction): Promise<void>;
    private extractSlug;
    private resolveTenantId;
}

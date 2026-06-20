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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantMiddleware = void 0;
const common_1 = require("@nestjs/common");
const tenant_context_service_js_1 = require("../common/tenant/tenant-context.service.js");
const tenants_service_js_1 = require("./tenants.service.js");
const TENANT_HEADER = 'x-tenant';
let TenantMiddleware = class TenantMiddleware {
    tenants;
    tenantContext;
    constructor(tenants, tenantContext) {
        this.tenants = tenants;
        this.tenantContext = tenantContext;
    }
    async use(req, res, next) {
        const slug = this.extractSlug(req);
        const tenantId = await this.resolveTenantId(slug);
        this.tenantContext.run({ tenantId }, () => next());
    }
    extractSlug(req) {
        const header = req.headers[TENANT_HEADER];
        if (typeof header === 'string' && header.trim()) {
            return header.trim().toLowerCase();
        }
        const host = req.hostname ?? '';
        const labels = host.split('.');
        if (labels.length > 2)
            return labels[0].toLowerCase();
        return undefined;
    }
    async resolveTenantId(slug) {
        if (slug) {
            const tenant = await this.tenants.resolveBySlug(slug);
            if (!tenant || !tenant.isActive) {
                throw new common_1.NotFoundException(`Unknown or inactive tenant '${slug}'`);
            }
            return tenant.id;
        }
        const fallback = await this.tenants.resolveBySlug(this.tenants.defaultSlug);
        return fallback?.isActive ? fallback.id : undefined;
    }
};
exports.TenantMiddleware = TenantMiddleware;
exports.TenantMiddleware = TenantMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenants_service_js_1.TenantsService,
        tenant_context_service_js_1.TenantContextService])
], TenantMiddleware);
//# sourceMappingURL=tenant.middleware.js.map
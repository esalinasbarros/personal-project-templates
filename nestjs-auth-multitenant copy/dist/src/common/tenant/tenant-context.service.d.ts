export interface TenantStore {
    tenantId?: string;
}
export declare class TenantContextService {
    private readonly storage;
    run<T>(store: TenantStore, callback: () => T): T;
    get tenantId(): string | undefined;
    set tenantId(tenantId: string);
    getRequiredTenantId(): string;
}

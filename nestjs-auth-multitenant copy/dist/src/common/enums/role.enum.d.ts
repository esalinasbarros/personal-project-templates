export declare enum Role {
    User = "user",
    Admin = "admin",
    SuperAdmin = "super_admin",
    Owner = "owner"
}
export declare const ROLE_HIERARCHY: Partial<Record<Role, Role[]>>;
export declare function expandRoles(roles?: Role[]): Set<Role>;

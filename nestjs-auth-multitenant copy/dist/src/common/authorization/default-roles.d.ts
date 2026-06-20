export interface RoleDefinition {
    name: string;
    description: string;
    permissions: string[];
}
export declare const DEFAULT_ROLES: RoleDefinition[];

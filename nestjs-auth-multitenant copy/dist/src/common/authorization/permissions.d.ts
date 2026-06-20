export declare const Permission: {
    readonly ReadBlog: "read:blog";
    readonly WriteBlog: "write:blog";
    readonly UpdateBlog: "update:blog";
    readonly DeleteBlog: "delete:blog";
    readonly ManageUsers: "manage:users";
    readonly ManageRoles: "manage:roles";
    readonly InviteUsers: "invite:users";
    readonly ManageTenants: "manage:tenants";
};
export type Permission = (typeof Permission)[keyof typeof Permission];
export declare const ALL_PERMISSIONS: Permission[];
export declare function isPermission(value: string): value is Permission;

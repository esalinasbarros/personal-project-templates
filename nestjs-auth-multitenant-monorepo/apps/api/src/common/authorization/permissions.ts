/**
 * Permission catalog — the single source of truth for what actions exist.
 *
 * To add a new permission, add one line here (convention: `action:resource`).
 * Roles (stored in the database) reference these strings; only permissions
 * listed here may be assigned to a role.
 */
export const Permission = {
  ReadBlog: 'read:blog',
  WriteBlog: 'write:blog',
  UpdateBlog: 'update:blog',
  DeleteBlog: 'delete:blog',

  // Administration
  ManageUsers: 'manage:users',
  ManageRoles: 'manage:roles',
  // Invite new members into the current tenant.
  InviteUsers: 'invite:users',
  // Platform-level: provisioning and managing tenants.
  ManageTenants: 'manage:tenants',
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

/** Every permission string defined in the catalog. */
export const ALL_PERMISSIONS: Permission[] = Object.values(Permission);

/** Type guard / validator for an arbitrary string against the catalog. */
export function isPermission(value: string): value is Permission {
  return (ALL_PERMISSIONS as string[]).includes(value);
}

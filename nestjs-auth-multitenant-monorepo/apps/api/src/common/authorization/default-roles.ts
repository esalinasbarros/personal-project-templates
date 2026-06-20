import { Role } from '../enums/role.enum.js';
import { Permission, ALL_PERMISSIONS } from './permissions.js';

export interface RoleDefinition {
  name: string;
  description: string;
  permissions: string[];
}

/**
 * Built-in roles seeded into the database on boot (idempotently, without
 * clobbering edits made later via the API). Add or tweak built-in roles here;
 * everything else can be created at runtime through the roles API.
 */
export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    name: Role.User,
    description: 'Standard user',
    permissions: [Permission.ReadBlog],
  },
  {
    name: Role.Admin,
    description: 'Administrator',
    permissions: [
      Permission.ReadBlog,
      Permission.WriteBlog,
      Permission.UpdateBlog,
      Permission.DeleteBlog,
      Permission.ManageUsers,
      Permission.InviteUsers,
    ],
  },
  {
    name: Role.SuperAdmin,
    description: 'Super administrator',
    permissions: [
      Permission.ReadBlog,
      Permission.WriteBlog,
      Permission.UpdateBlog,
      Permission.DeleteBlog,
      Permission.ManageUsers,
      Permission.InviteUsers,
      Permission.ManageRoles,
    ],
  },
  {
    name: Role.Owner,
    description: 'Owner with full access',
    permissions: [...ALL_PERMISSIONS],
  },
];

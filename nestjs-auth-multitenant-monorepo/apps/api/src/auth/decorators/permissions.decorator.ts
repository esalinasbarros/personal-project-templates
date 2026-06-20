import { SetMetadata } from '@nestjs/common';
import { Permission } from '../../common/authorization/permissions.js';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Restrict a route (or controller) to callers holding ALL listed permissions.
 * Effective permissions come from the union of the user's assigned roles.
 */
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

/**
 * Single source of truth for application roles.
 *
 * To add a custom role:
 *   1. Add an entry to the `Role` enum below (key = code name, value = stored string).
 *   2. (Optional) Give it inherited roles in `ROLE_HIERARCHY` so it automatically
 *      satisfies checks for those lower roles.
 *
 * That's it — guards and the `@Roles()` decorator pick it up automatically.
 */
export enum Role {
  User = 'user',
  Admin = 'admin',
  SuperAdmin = 'super_admin',
  Owner = 'owner',
}

/**
 * Optional role inheritance. A role listed here is granted everything its
 * inherited roles can do (transitively). Roles omitted here simply inherit
 * nothing. Example: an `Owner` passes any check an `Admin` or `User` would.
 *
 * Keep this acyclic — `expandRoles` guards against infinite loops regardless.
 */
export const ROLE_HIERARCHY: Partial<Record<Role, Role[]>> = {
  [Role.Owner]: [Role.SuperAdmin],
  [Role.SuperAdmin]: [Role.Admin],
  [Role.Admin]: [Role.User],
};

/**
 * Expands a set of assigned roles into the full set of effective roles,
 * following `ROLE_HIERARCHY`.
 */
export function expandRoles(roles: Role[] = []): Set<Role> {
  const effective = new Set<Role>();
  const visit = (role: Role): void => {
    if (effective.has(role)) return;
    effective.add(role);
    for (const inherited of ROLE_HIERARCHY[role] ?? []) {
      visit(inherited);
    }
  };
  for (const role of roles) visit(role);
  return effective;
}

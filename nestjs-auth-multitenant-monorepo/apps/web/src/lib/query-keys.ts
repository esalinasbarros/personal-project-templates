// Central registry of TanStack Query keys so queries and invalidations stay
// in sync across hooks.
export const queryKeys = {
  auth: {
    profile: ['auth', 'profile'] as const,
  },
  invitations: {
    all: ['invitations'] as const,
  },
  roles: {
    all: ['roles'] as const,
    permissions: ['roles', 'permissions'] as const,
  },
};

'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateRoleInput } from '@app/shared-types';
import { rolesApi } from '../lib/api';
import { queryKeys } from '../lib/query-keys';

export function useRoles() {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: queryKeys.roles.all });

  const list = useQuery({
    queryKey: queryKeys.roles.all,
    queryFn: rolesApi.list,
  });

  const create = useMutation({
    mutationFn: rolesApi.create,
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: (vars: { name: string; input: UpdateRoleInput }) =>
      rolesApi.update(vars.name, vars.input),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: rolesApi.remove,
    onSuccess: invalidate,
  });

  return {
    roles: list.data ?? [],
    isLoading: list.isLoading,
    isError: list.isError,
    createRole: create,
    updateRole: update,
    removeRole: remove,
  };
}

/** The dev-defined permission catalog (GET /roles/permissions). */
export function usePermissionCatalog() {
  return useQuery({
    queryKey: queryKeys.roles.permissions,
    queryFn: rolesApi.availablePermissions,
  });
}

'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invitationsApi } from '../lib/api';
import { queryKeys } from '../lib/query-keys';

export function useInvitations() {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: queryKeys.invitations.all });

  const list = useQuery({
    queryKey: queryKeys.invitations.all,
    queryFn: invitationsApi.list,
  });

  const create = useMutation({
    mutationFn: invitationsApi.create,
    onSuccess: invalidate,
  });

  const revoke = useMutation({
    mutationFn: invitationsApi.revoke,
    onSuccess: invalidate,
  });

  return {
    invitations: list.data ?? [],
    isLoading: list.isLoading,
    error: list.error,
    createInvitation: create,
    revokeInvitation: revoke,
  };
}

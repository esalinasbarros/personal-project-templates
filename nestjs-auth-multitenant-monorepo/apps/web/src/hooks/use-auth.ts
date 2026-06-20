'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AuthUser,
  LoginInput,
  SignupInput,
  AcceptInvitationInput,
  ChangePasswordInput,
} from '@app/shared-types';
import { authApi } from '../lib/api';
import { queryKeys } from '../lib/query-keys';

/**
 * Auth state + actions backed by TanStack Query. The current user is a query
 * (hydrated from /auth/profile); auth actions are mutations that write the
 * result straight into the profile cache so the whole app reacts instantly.
 */
export function useAuth() {
  const qc = useQueryClient();

  const profile = useQuery({
    queryKey: queryKeys.auth.profile,
    queryFn: authApi.profile,
  });

  const setUser = (user: AuthUser) =>
    qc.setQueryData(queryKeys.auth.profile, user);

  const login = useMutation({
    mutationFn: (vars: { input: LoginInput; tenant?: string }) =>
      authApi.login(vars.input, vars.tenant),
    onSuccess: (res) => setUser(res.user),
  });

  const signup = useMutation({
    mutationFn: (input: SignupInput) => authApi.signup(input),
    onSuccess: (res) => setUser(res.user),
  });

  const acceptInvitation = useMutation({
    mutationFn: (input: AcceptInvitationInput) =>
      authApi.acceptInvitation(input),
    onSuccess: (res) => setUser(res.user),
  });

  const changePassword = useMutation({
    mutationFn: (input: ChangePasswordInput) => authApi.changePassword(input),
  });

  const logout = useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => qc.clear(),
  });

  const user = profile.data ?? null;

  return {
    user,
    isLoading: profile.isLoading,
    isAuthenticated: !!user,
    can: (permission: string) => !!user?.permissions.includes(permission),
    login,
    signup,
    acceptInvitation,
    changePassword,
    logout,
    refetch: profile.refetch,
  };
}

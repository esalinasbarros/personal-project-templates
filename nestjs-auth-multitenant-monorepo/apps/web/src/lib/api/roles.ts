import type { RoleDto, CreateRoleInput, UpdateRoleInput } from '@app/shared-types';
import { request } from './client';

export const rolesApi = {
  list: () => request<RoleDto[]>('/roles', { retryOnAuth: true }),

  availablePermissions: () =>
    request<string[]>('/roles/permissions', { retryOnAuth: true }),

  create: (input: CreateRoleInput) =>
    request<RoleDto>('/roles', { method: 'POST', body: input, retryOnAuth: true }),

  update: (name: string, input: UpdateRoleInput) =>
    request<RoleDto>(`/roles/${name}`, {
      method: 'PATCH',
      body: input,
      retryOnAuth: true,
    }),

  remove: (name: string) =>
    request<{ message: string }>(`/roles/${name}`, {
      method: 'DELETE',
      retryOnAuth: true,
    }),

  assign: (name: string, userId: string) =>
    request<unknown>(`/roles/${name}/assign/${userId}`, {
      method: 'POST',
      retryOnAuth: true,
    }),

  unassign: (name: string, userId: string) =>
    request<unknown>(`/roles/${name}/assign/${userId}`, {
      method: 'DELETE',
      retryOnAuth: true,
    }),
};

import type { InvitationDto, CreateInvitationInput } from '@app/shared-types';
import { request } from './client';

export const invitationsApi = {
  list: () => request<InvitationDto[]>('/invitations', { retryOnAuth: true }),

  create: (input: CreateInvitationInput) =>
    request<InvitationDto>('/invitations', {
      method: 'POST',
      body: input,
      retryOnAuth: true,
    }),

  revoke: (id: string) =>
    request<{ message: string }>(`/invitations/${id}`, {
      method: 'DELETE',
      retryOnAuth: true,
    }),
};

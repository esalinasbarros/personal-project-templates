/**
 * Central registry of queue and job names. Add a new queue by declaring its
 * name here, registering it in {@link QueueModule}, and creating a matching
 * `@Processor` (see `email/email.processor.ts` for the pattern).
 */
export const QUEUE = {
  Email: 'email',
} as const;

export const EmailJob = {
  Invitation: 'invitation',
} as const;

export type EmailJobName = (typeof EmailJob)[keyof typeof EmailJob];

export interface InvitationEmailPayload {
  email: string;
  tenantName: string;
  inviteUrl: string;
  expiresAt: string;
}

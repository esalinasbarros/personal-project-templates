import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';
import { passwordSchema } from '../../auth/dto/register.dto.js';

// The email is bound to the invitation, so it isn't accepted from the client.
export const acceptInvitationSchema = z.strictObject({
  token: z.string().min(1),
  password: passwordSchema,
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export class AcceptInvitationDto extends createZodDto(acceptInvitationSchema) {}

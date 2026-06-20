import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const createInvitationSchema = z.strictObject({
  email: z.email(),
  // Role names (within the tenant) granted on accept. Defaults to ["user"].
  roles: z.array(z.string().min(1)).nonempty().optional(),
});

export class CreateInvitationDto extends createZodDto(createInvitationSchema) {}

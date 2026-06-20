import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const updateRoleSchema = z.strictObject({
  description: z.string().optional(),
  // Replaces the role's permission set entirely.
  permissions: z.array(z.string()).optional(),
});

export class UpdateRoleDto extends createZodDto(updateRoleSchema) {}

import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const createRoleSchema = z.strictObject({
  name: z.string().regex(/^[a-z][a-z0-9_-]*$/, {
    message:
      'name must be lowercase and may contain letters, numbers, underscores and hyphens',
  }),
  description: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

export class CreateRoleDto extends createZodDto(createRoleSchema) {}

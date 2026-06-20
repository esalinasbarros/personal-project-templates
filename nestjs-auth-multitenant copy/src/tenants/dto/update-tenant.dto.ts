import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const updateTenantSchema = z
  .strictObject({
    name: z.string().min(1).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export class UpdateTenantDto extends createZodDto(updateTenantSchema) {}

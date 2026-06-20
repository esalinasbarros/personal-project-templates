import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

// Lowercase alphanumeric with internal hyphens — safe for subdomains and URLs.
export const tenantSlugSchema = z
  .string()
  .min(2)
  .max(63)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'Slug must be lowercase alphanumeric, optionally separated by single hyphens',
  });

export const createTenantSchema = z.strictObject({
  name: z.string().min(1),
  slug: tenantSlugSchema,
});

export class CreateTenantDto extends createZodDto(createTenantSchema) {}

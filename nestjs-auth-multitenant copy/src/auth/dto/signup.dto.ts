import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';
import { passwordSchema } from './register.dto.js';
import { tenantSlugSchema } from '../../tenants/dto/create-tenant.dto.js';

// Self-service org signup: provisions a new tenant and its first owner user.
export const signupSchema = z.strictObject({
  tenantName: z.string().min(1),
  tenantSlug: tenantSlugSchema,
  email: z.email(),
  password: passwordSchema,
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export class SignupDto extends createZodDto(signupSchema) {}

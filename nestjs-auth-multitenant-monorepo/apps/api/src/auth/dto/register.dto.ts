import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const passwordSchema = z
  .string()
  .min(8)
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  });

export const registerSchema = z.strictObject({
  email: z.email(),
  password: passwordSchema,
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export class RegisterDto extends createZodDto(registerSchema) {}

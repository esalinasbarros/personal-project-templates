import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const loginSchema = z.strictObject({
  email: z.email(),
  password: z.string().min(1),
});

export class LoginDto extends createZodDto(loginSchema) {}

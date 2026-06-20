import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const createUserSchema = z.strictObject({
  email: z.email(),
  password: z.string().min(8),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export class CreateUserDto extends createZodDto(createUserSchema) {}

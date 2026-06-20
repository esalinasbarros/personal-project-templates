import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';
import { passwordSchema } from './register.dto.js';

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});

export class ChangePasswordDto extends createZodDto(changePasswordSchema) {}

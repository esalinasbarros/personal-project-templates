import { registerSchema, passwordSchema } from '@nestjs-auth/shared-types';
import { createZodDto } from '../../common/validation/zod-dto.js';

export { registerSchema, passwordSchema };

export class RegisterDto extends createZodDto(registerSchema) {}

import { loginSchema } from '@nestjs-auth/shared-types';
import { createZodDto } from '../../common/validation/zod-dto.js';

export { loginSchema };

export class LoginDto extends createZodDto(loginSchema) {}

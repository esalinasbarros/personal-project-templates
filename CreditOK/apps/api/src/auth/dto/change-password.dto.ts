import { changePasswordSchema } from '@nestjs-auth/shared-types';
import { createZodDto } from '../../common/validation/zod-dto.js';

export { changePasswordSchema };

export class ChangePasswordDto extends createZodDto(changePasswordSchema) {}

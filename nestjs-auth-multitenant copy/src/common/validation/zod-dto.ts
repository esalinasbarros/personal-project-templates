import { z } from 'zod';

export interface ZodDtoStatic<TOutput = unknown> {
  new (): TOutput;
  schema: z.ZodType<TOutput>;
}

/**
 * Turns a Zod schema into a class usable as a NestJS DTO. The class carries the
 * schema as a static property so the global `ZodValidationPipe` can find and
 * apply it, while the instance type is inferred from the schema.
 *
 *   const userSchema = z.strictObject({ email: z.email() });
 *   export class UserDto extends createZodDto(userSchema) {}
 */
export function createZodDto<T extends z.ZodType>(schema: T) {
  class ZodDto {
    static schema = schema;
  }
  return ZodDto as unknown as ZodDtoStatic<z.infer<T>>;
}

import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { z } from 'zod';

interface MaybeZodDto {
  schema?: z.ZodType;
}

/**
 * Global pipe that validates any argument whose metatype was built with
 * `createZodDto`. Other arguments (primitives, untyped params) pass through
 * untouched. On success the parsed/sanitised value replaces the raw input.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const schema = (metadata.metatype as MaybeZodDto | undefined)?.schema;
    if (!schema) {
      return value;
    }

    const result = schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    return result.data;
  }
}

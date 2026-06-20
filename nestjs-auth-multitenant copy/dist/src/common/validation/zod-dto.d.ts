import { z } from 'zod';
export interface ZodDtoStatic<TOutput = unknown> {
    new (): TOutput;
    schema: z.ZodType<TOutput>;
}
export declare function createZodDto<T extends z.ZodType>(schema: T): ZodDtoStatic<z.infer<T>>;

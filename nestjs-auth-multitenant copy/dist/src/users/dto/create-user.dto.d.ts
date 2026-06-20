import { z } from 'zod';
export declare const createUserSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
    firstName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
declare const CreateUserDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    email: string;
    password: string;
    firstName?: string | undefined;
    lastName?: string | undefined;
}>;
export declare class CreateUserDto extends CreateUserDto_base {
}
export {};

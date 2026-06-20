import { z } from 'zod';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
}, z.core.$strict>;
declare const LoginDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    email: string;
    password: string;
}>;
export declare class LoginDto extends LoginDto_base {
}
export {};

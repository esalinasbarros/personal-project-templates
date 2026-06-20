import { z } from 'zod';
export declare const signupSchema: z.ZodObject<{
    tenantName: z.ZodString;
    tenantSlug: z.ZodString;
    email: z.ZodEmail;
    password: z.ZodString;
    firstName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
declare const SignupDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    tenantName: string;
    tenantSlug: string;
    email: string;
    password: string;
    firstName?: string | undefined;
    lastName?: string | undefined;
}>;
export declare class SignupDto extends SignupDto_base {
}
export {};

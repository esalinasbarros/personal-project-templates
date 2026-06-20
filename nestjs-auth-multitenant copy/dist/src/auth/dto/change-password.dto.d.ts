import { z } from 'zod';
export declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strict>;
declare const ChangePasswordDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    currentPassword: string;
    newPassword: string;
}>;
export declare class ChangePasswordDto extends ChangePasswordDto_base {
}
export {};

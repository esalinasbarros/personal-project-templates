import { z } from 'zod';
export declare const updateRoleSchema: z.ZodObject<{
    description: z.ZodOptional<z.ZodString>;
    permissions: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strict>;
declare const UpdateRoleDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    description?: string | undefined;
    permissions?: string[] | undefined;
}>;
export declare class UpdateRoleDto extends UpdateRoleDto_base {
}
export {};

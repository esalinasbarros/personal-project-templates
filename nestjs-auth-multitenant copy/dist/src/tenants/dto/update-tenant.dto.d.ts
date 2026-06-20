import { z } from 'zod';
export declare const updateTenantSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strict>;
declare const UpdateTenantDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    name?: string | undefined;
    isActive?: boolean | undefined;
}>;
export declare class UpdateTenantDto extends UpdateTenantDto_base {
}
export {};

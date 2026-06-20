import { z } from 'zod';
export declare const createRoleSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    permissions: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strict>;
declare const CreateRoleDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    name: string;
    description?: string | undefined;
    permissions?: string[] | undefined;
}>;
export declare class CreateRoleDto extends CreateRoleDto_base {
}
export {};

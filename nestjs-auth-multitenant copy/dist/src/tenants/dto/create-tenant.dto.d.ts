import { z } from 'zod';
export declare const tenantSlugSchema: z.ZodString;
export declare const createTenantSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodString;
}, z.core.$strict>;
declare const CreateTenantDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    name: string;
    slug: string;
}>;
export declare class CreateTenantDto extends CreateTenantDto_base {
}
export {};

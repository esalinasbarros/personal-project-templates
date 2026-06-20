import { z } from 'zod';
export declare const createInvitationSchema: z.ZodObject<{
    email: z.ZodEmail;
    roles: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strict>;
declare const CreateInvitationDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    email: string;
    roles?: string[] | undefined;
}>;
export declare class CreateInvitationDto extends CreateInvitationDto_base {
}
export {};

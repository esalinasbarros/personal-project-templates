import { z } from 'zod';
export declare const acceptInvitationSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
    firstName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
declare const AcceptInvitationDto_base: import("../../common/validation/zod-dto.js").ZodDtoStatic<{
    token: string;
    password: string;
    firstName?: string | undefined;
    lastName?: string | undefined;
}>;
export declare class AcceptInvitationDto extends AcceptInvitationDto_base {
}
export {};

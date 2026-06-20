export declare const QUEUE: {
    readonly Email: "email";
};
export declare const EmailJob: {
    readonly Invitation: "invitation";
};
export type EmailJobName = (typeof EmailJob)[keyof typeof EmailJob];
export interface InvitationEmailPayload {
    email: string;
    tenantName: string;
    inviteUrl: string;
    expiresAt: string;
}

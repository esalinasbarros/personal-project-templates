export declare const InvitationStatus: {
    readonly PENDING: "PENDING";
    readonly ACCEPTED: "ACCEPTED";
    readonly REVOKED: "REVOKED";
};
export type InvitationStatus = (typeof InvitationStatus)[keyof typeof InvitationStatus];

export interface Tokens {
    accessToken: string;
    refreshToken: string;
}
export interface AuthResponse {
    accessToken: string;
    refreshToken?: string;
    user: {
        id: string;
        email: string;
        tenantId: string;
        firstName: string | null;
        lastName: string | null;
        roles: string[];
        permissions: string[];
    };
}

import { Role } from '../../common/enums/role.enum.js';
export interface JwtPayload {
    sub: string;
    email: string;
    tenantId: string;
    roles: Role[];
    jti?: string;
}

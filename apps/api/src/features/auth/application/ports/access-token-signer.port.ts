import { Role } from '@/utils/constant/role';

export interface AccessTokenPayload {
    id: string;
    email: string;
    role: Role;
}

export interface AccessTokenSigner {
    sign(payload: AccessTokenPayload): string;
}

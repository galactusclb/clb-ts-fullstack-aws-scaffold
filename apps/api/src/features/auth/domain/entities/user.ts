import { Role } from '@/utils/constant/role';

export interface User {
    id: string;
    email: string;
    role: Role;
    googleId: string | null;
    createdAt: Date;
}

export interface UserWithPassword extends User {
    passwordHash: string | null;
}

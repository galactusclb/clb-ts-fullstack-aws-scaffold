import { User, UserWithPassword } from '../../domain/entities/user';

export interface UserRepository {
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<UserWithPassword | null>;
    createWithPassword(email: string, passwordHash: string): Promise<User>;
    upsertGoogleUser(email: string, googleId: string): Promise<User>;
}

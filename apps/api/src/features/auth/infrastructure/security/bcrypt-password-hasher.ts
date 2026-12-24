import bcrypt from 'bcrypt';

import { PasswordHasher } from '../../application/ports/password-hasher.port';

const SALT_ROUNDS_ITERATIONS = 12;

export class BcryptPasswordHasher implements PasswordHasher {
    hash(plain: string): Promise<string> {
        return bcrypt.hash(plain, SALT_ROUNDS_ITERATIONS);
    }

    verify(plain: string, hash: string): Promise<boolean> {
        return bcrypt.compare(plain, hash);
    }
}

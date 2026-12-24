import { ConflictError } from '@/utils/errors/http-error';

import { AuthTokens } from '../../domain/entities/auth-tokens';
import { PasswordHasher } from '../ports/password-hasher.port';
import { UserRepository } from '../ports/user-repository.port';
import { SessionIssuer } from '../services/session-issuer.service';

export class RegisterUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly sessionIssuer: SessionIssuer
    ) {}

    async execute(email: string, password: string): Promise<AuthTokens> {
        if (await this.userRepository.findByEmail(email)) {
            throw new ConflictError('Email already in use');
        }

        const passwordHash = await this.passwordHasher.hash(password);
        const user = await this.userRepository.createWithPassword(email, passwordHash);

        return this.sessionIssuer.issue(user);
    }
}

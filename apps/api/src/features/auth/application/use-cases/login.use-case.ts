import { UnauthorizedError } from '@/utils/errors/http-error';

import { AuthTokens } from '../../domain/entities/auth-tokens';
import { PasswordHasher } from '../ports/password-hasher.port';
import { UserRepository } from '../ports/user-repository.port';
import { SessionIssuer } from '../services/session-issuer.service';

export class LoginUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly sessionIssuer: SessionIssuer
    ) {}

    async execute(email: string, password: string): Promise<AuthTokens> {
        const user = await this.userRepository.findByEmail(email);
        if (!user || !user.passwordHash) throw new UnauthorizedError('Invalid credentials');

        const valid = await this.passwordHasher.verify(password, user.passwordHash);
        if (!valid) throw new UnauthorizedError('Invalid credentials');

        return this.sessionIssuer.issue(user);
    }
}

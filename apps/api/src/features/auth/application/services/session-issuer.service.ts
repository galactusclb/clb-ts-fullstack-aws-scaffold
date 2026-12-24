import { AuthTokens } from '../../domain/entities/auth-tokens';
import { User } from '../../domain/entities/user';
import { AccessTokenSigner } from '../ports/access-token-signer.port';
import { RefreshSessionStore } from '../ports/refresh-session-store.port';

export class SessionIssuer {
    constructor(
        private readonly accessTokenSigner: AccessTokenSigner,
        private readonly refreshSessionStore: RefreshSessionStore
    ) {}

    async issue(user: Pick<User, 'id' | 'email' | 'role'>): Promise<AuthTokens> {
        const accessToken = this.accessTokenSigner.sign({
            id: user.id,
            email: user.email,
            role: user.role,
        });
        const refreshToken = await this.refreshSessionStore.create(user.id);

        return { accessToken, refreshToken };
    }
}

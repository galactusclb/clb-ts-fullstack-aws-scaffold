import { AuthTokens } from '../../domain/entities/auth-tokens';
import { AccessTokenSigner } from '../ports/access-token-signer.port';
import { RefreshSessionStore } from '../ports/refresh-session-store.port';
import { UserRepository } from '../ports/user-repository.port';

export class RefreshTokensUseCase {
    constructor(
        private readonly refreshSessionStore: RefreshSessionStore,
        private readonly userRepository: UserRepository,
        private readonly accessTokenSigner: AccessTokenSigner
    ) {}

    async execute(refreshToken: string): Promise<AuthTokens | null> {
        const userId = await this.refreshSessionStore.findUserId(refreshToken);
        if (!userId) return null;

        const user = await this.userRepository.findById(userId);
        if (!user) {
            await this.refreshSessionStore.revoke(refreshToken);
            return null;
        }

        const accessToken = this.accessTokenSigner.sign({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        const newRefreshToken = await this.refreshSessionStore.rotate(refreshToken);
        if (!newRefreshToken) return null;

        return { accessToken, refreshToken: newRefreshToken };
    }
}

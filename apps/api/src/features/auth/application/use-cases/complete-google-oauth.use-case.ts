import { AuthTokens } from '../../domain/entities/auth-tokens';
import { GoogleOAuthClient } from '../ports/google-oauth-client.port';
import { OAuthStateStore } from '../ports/oauth-state-store.port';
import { UserRepository } from '../ports/user-repository.port';
import { SessionIssuer } from '../services/session-issuer.service';

export class CompleteGoogleOAuthUseCase {
    constructor(
        private readonly googleOAuthClient: GoogleOAuthClient,
        private readonly oauthStateStore: OAuthStateStore,
        private readonly userRepository: UserRepository,
        private readonly sessionIssuer: SessionIssuer
    ) {}

    /** Returns null when the state is unknown or already used. */
    async execute(
        originalUrl: string,
        state: string
    ): Promise<{ tokens: AuthTokens; returnTo: string } | null> {
        const stored = await this.oauthStateStore.consume(state);
        if (!stored) return null;

        const profile = await this.googleOAuthClient.exchangeCallback(originalUrl, {
            state,
            codeVerifier: stored.codeVerifier,
        });

        const user = await this.userRepository.upsertGoogleUser(profile.email, profile.sub);
        const tokens = await this.sessionIssuer.issue(user);

        return { tokens, returnTo: stored.returnTo || '/' };
    }
}

import { randomToken } from '@/lib/auth/token-utils';

import { sanitizeReturnTo } from '../../domain/services/return-to';
import { GoogleOAuthClient } from '../ports/google-oauth-client.port';
import { OAuthStateStore } from '../ports/oauth-state-store.port';

export class StartGoogleOAuthUseCase {
    constructor(
        private readonly googleOAuthClient: GoogleOAuthClient,
        private readonly oauthStateStore: OAuthStateStore
    ) {}

    /** Returns the Google authorization URL to redirect to. */
    async execute(returnTo: unknown): Promise<string> {
        const state = randomToken(24);
        const { url, codeVerifier } = await this.googleOAuthClient.buildAuthorizationRequest(state);

        await this.oauthStateStore.save(state, {
            codeVerifier,
            returnTo: sanitizeReturnTo(returnTo),
        });

        return url;
    }
}

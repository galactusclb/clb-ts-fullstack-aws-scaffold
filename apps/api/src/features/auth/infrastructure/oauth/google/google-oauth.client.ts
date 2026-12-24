import {
    authorizationCodeGrant,
    buildAuthorizationUrl,
    calculatePKCECodeChallenge,
    randomPKCECodeVerifier,
} from 'openid-client';

import { GoogleOAuthClient } from '../../../application/ports/google-oauth-client.port';
import { GoogleProfile } from '../../../domain/entities/google-profile';

import { getGoogleOAuthConfig, getGoogleOIDCConfig } from './google-oauth.config';

export class OpenIdGoogleOAuthClient implements GoogleOAuthClient {
    async buildAuthorizationRequest(state: string): Promise<{ url: string; codeVerifier: string }> {
        const codeVerifier = randomPKCECodeVerifier();
        const codeChallenge = await calculatePKCECodeChallenge(codeVerifier);

        const config = await getGoogleOIDCConfig();
        const { redirectUri } = getGoogleOAuthConfig();

        const url = buildAuthorizationUrl(config, {
            scope: 'openid email profile',
            state,
            code_challenge: codeChallenge,
            code_challenge_method: 'S256',
            redirect_uri: redirectUri,
            response_type: 'code',
        }).href;

        return { url, codeVerifier };
    }

    async exchangeCallback(
        originalUrl: string,
        { state, codeVerifier }: { state: string; codeVerifier: string }
    ): Promise<GoogleProfile> {
        const { redirectUri } = getGoogleOAuthConfig();
        const config = await getGoogleOIDCConfig();
        const callbackUrl = new URL(originalUrl, new URL(redirectUri).origin);

        const result = await authorizationCodeGrant(config, callbackUrl, {
            pkceCodeVerifier: codeVerifier,
            expectedState: state,
        });

        if (!result.access_token) throw new Error('Missing access_token from Google');

        const claims = result.claims();
        const email = claims?.email as string;
        const sub = claims?.sub as string;
        if (!email || !sub) throw new Error('Google profile missing email or sub');

        return { email, sub };
    }
}

import { GoogleProfile } from '../../domain/entities/google-profile';

export interface GoogleOAuthClient {
    buildAuthorizationRequest(state: string): Promise<{ url: string; codeVerifier: string }>;
    exchangeCallback(
        originalUrl: string,
        input: { state: string; codeVerifier: string }
    ): Promise<GoogleProfile>;
}

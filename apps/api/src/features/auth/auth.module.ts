import { SessionIssuer } from './application/services/session-issuer.service';
import { CompleteGoogleOAuthUseCase } from './application/use-cases/complete-google-oauth.use-case';
import { GetMeUseCase } from './application/use-cases/get-me.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RefreshTokensUseCase } from './application/use-cases/refresh-tokens.use-case';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { StartGoogleOAuthUseCase } from './application/use-cases/start-google-oauth.use-case';
import { OpenIdGoogleOAuthClient } from './infrastructure/oauth/google/google-oauth.client';
import { PostgresUserRepository } from './infrastructure/persistence/postgres/user.repository';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { JwtAccessTokenSigner } from './infrastructure/security/jwt-access-token-signer';
import { RedisOAuthStateStore } from './infrastructure/session/redis-oauth-state.store';
import { RedisRefreshSessionStore } from './infrastructure/session/redis-refresh-session-store';
import { AuthController } from './presentation/auth.controller';
import { createAuthRouter } from './presentation/auth.route';

import type { Redis as RedisClient } from 'ioredis';

interface AuthModuleDependencies {
    redis: RedisClient | null;
    webAppUrl?: string;
}

export function createAuthModule({
    redis,
    webAppUrl = process.env.WEB_APP_URL ?? 'http://localhost:3000',
}: AuthModuleDependencies) {
    //adapters
    const userRepository = new PostgresUserRepository();
    const passwordHasher = new BcryptPasswordHasher();
    const accessTokenSigner = new JwtAccessTokenSigner();
    const refreshSessionStore = new RedisRefreshSessionStore(redis);
    const oauthStateStore = new RedisOAuthStateStore(redis);
    const googleOAuthClient = new OpenIdGoogleOAuthClient();

    //services
    const sessionIssuer = new SessionIssuer(accessTokenSigner, refreshSessionStore);

    //use cases
    const registerUseCase = new RegisterUseCase(userRepository, passwordHasher, sessionIssuer);
    const loginUseCase = new LoginUseCase(userRepository, passwordHasher, sessionIssuer);
    const refreshTokensUseCase = new RefreshTokensUseCase(
        refreshSessionStore,
        userRepository,
        accessTokenSigner
    );
    const logoutUseCase = new LogoutUseCase(refreshSessionStore);
    const getMeUseCase = new GetMeUseCase(userRepository);
    const startGoogleOAuthUseCase = new StartGoogleOAuthUseCase(googleOAuthClient, oauthStateStore);
    const completeGoogleOAuthUseCase = new CompleteGoogleOAuthUseCase(
        googleOAuthClient,
        oauthStateStore,
        userRepository,
        sessionIssuer
    );

    // driving adapters
    const controller = new AuthController(
        registerUseCase,
        loginUseCase,
        refreshTokensUseCase,
        logoutUseCase,
        getMeUseCase,
        startGoogleOAuthUseCase,
        completeGoogleOAuthUseCase,
        webAppUrl
    );

    const router = createAuthRouter(controller);

    return { router };
}

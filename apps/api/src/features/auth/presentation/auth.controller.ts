import { Request, Response } from 'express';

import { clearAuthCookies, setAuthCookies } from '@/lib/auth/cookies';
import { logger } from '@/lib/logger';
import { requireAuth } from '@/middleware/auth.middleware';

import { CompleteGoogleOAuthUseCase } from '../application/use-cases/complete-google-oauth.use-case';
import { GetMeUseCase } from '../application/use-cases/get-me.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { LogoutUseCase } from '../application/use-cases/logout.use-case';
import { RefreshTokensUseCase } from '../application/use-cases/refresh-tokens.use-case';
import { RegisterUseCase } from '../application/use-cases/register.use-case';
import { StartGoogleOAuthUseCase } from '../application/use-cases/start-google-oauth.use-case';

import { LoginInput, RegisterInput } from './auth.schema';

export class AuthController {
    constructor(
        private readonly registerUseCase: RegisterUseCase,
        private readonly loginUseCase: LoginUseCase,
        private readonly refreshTokensUseCase: RefreshTokensUseCase,
        private readonly logoutUseCase: LogoutUseCase,
        private readonly getMeUseCase: GetMeUseCase,
        private readonly startGoogleOAuthUseCase: StartGoogleOAuthUseCase,
        private readonly completeGoogleOAuthUseCase: CompleteGoogleOAuthUseCase,
        private readonly webAppUrl: string
    ) {}

    register = async (req: Request, res: Response) => {
        const { email, password } = req.validatedBody as RegisterInput;
        const tokens = await this.registerUseCase.execute(email, password);
        setAuthCookies(res, tokens);
        res.status(201).json({ success: true });
    };

    login = async (req: Request, res: Response) => {
        const { email, password } = req.validatedBody as LoginInput;
        const tokens = await this.loginUseCase.execute(email, password);
        setAuthCookies(res, tokens);
        res.status(200).json({ success: true });
    };

    me = async (req: Request, res: Response) => {
        const { id } = requireAuth(req);
        const user = await this.getMeUseCase.execute(id);
        if (!user) {
            res.status(401).json({ error: 'Profile not found' });
            return;
        }
        res.status(200).json({ success: true, data: user });
    };

    refresh = async (req: Request, res: Response) => {
        const token = req.cookies?.refresh_token as string | undefined;
        if (!token) {
            res.status(401).json({ ok: false });
            return;
        }

        const rotated = await this.refreshTokensUseCase.execute(token);
        if (!rotated) {
            clearAuthCookies(res);
            res.status(401).json({ ok: false });
            return;
        }

        setAuthCookies(res, rotated);
        res.status(200).json({ ok: true });
    };

    logout = async (req: Request, res: Response) => {
        const token = req.cookies?.refresh_token as string | undefined;
        await this.logoutUseCase.execute(token);
        clearAuthCookies(res);
        res.status(200).json({ success: true });
    };

    googleStart = async (req: Request, res: Response) => {
        const authUrl = await this.startGoogleOAuthUseCase.execute(req.query.returnTo);
        res.redirect(authUrl);
    };

    googleCallback = async (req: Request, res: Response) => {
        const redirectToLogin = (error: string) =>
            res.redirect(`${this.webAppUrl}/login?error=${encodeURIComponent(error)}`);

        try {
            const error = typeof req.query.error === 'string' ? req.query.error : null;
            if (error) {
                redirectToLogin(error);
                return;
            }

            const state = typeof req.query.state === 'string' ? req.query.state : null;
            if (!state) {
                redirectToLogin('invalid_state');
                return;
            }

            const result = await this.completeGoogleOAuthUseCase.execute(req.originalUrl, state);
            if (!result) {
                redirectToLogin('invalid_state');
                return;
            }

            setAuthCookies(res, result.tokens);
            res.redirect(new URL(result.returnTo, this.webAppUrl).toString());
        } catch (err) {
            logger.error('[googleCallback]', { err });
            redirectToLogin('server_error');
        }
    };
}

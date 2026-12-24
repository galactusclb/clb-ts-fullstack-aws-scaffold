import { constants } from '@/utils/constant';

import { ACCESS_TTL_SECONDS, REFRESH_TTL_SECONDS } from './token-utils';

import type { CookieOptions, Response } from 'express';

const isProd = constants.NODE_ENV;

const baseCookie: CookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
};

export function setAuthCookies(
    res: Response,
    tokens: { accessToken: string; refreshToken: string }
) {
    res.cookie('access_token', tokens.accessToken, {
        ...baseCookie,
        maxAge: (ACCESS_TTL_SECONDS - 30) * 1000, //slightly shorter that it's JWT token
    });

    res.cookie('refresh_token', tokens.refreshToken, {
        ...baseCookie,
        maxAge: REFRESH_TTL_SECONDS * 1000,
    });
}

export function clearAuthCookies(res: Response) {
    res.clearCookie('access_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/' });
}

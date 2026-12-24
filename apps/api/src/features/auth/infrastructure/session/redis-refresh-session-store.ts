import {
    createRefreshFamily,
    getRefreshSession,
    issueRefreshToken,
    revokeRefreshSession,
    rotateRefreshSession,
    saveRefreshSession,
} from '@/lib/auth/refresh-store';
import { sha256Hex } from '@/lib/auth/token-utils';

import { RefreshSessionStore } from '../../application/ports/refresh-session-store.port';

import type { Redis as RedisClient } from 'ioredis';

export class RedisRefreshSessionStore implements RefreshSessionStore {
    constructor(private readonly redis: RedisClient | null | undefined) {}

    async create(userId: string): Promise<string> {
        const { token, tokenHash, sessionId } = issueRefreshToken();
        const session = { userId, sessionId };
        await createRefreshFamily(this.redis, session);
        await saveRefreshSession(this.redis, tokenHash, { userId, sessionId });
        return token;
    }

    async findUserId(refreshToken: string): Promise<string | null> {
        const session = await getRefreshSession(this.redis, sha256Hex(refreshToken));
        return session?.userId ?? null;
    }

    async rotate(refreshToken: string): Promise<string | null> {
        const oldHash = sha256Hex(refreshToken);
        const session = await getRefreshSession(this.redis, oldHash);
        if (!session) return null;

        const { token, tokenHash } = issueRefreshToken();
        await rotateRefreshSession(this.redis, oldHash, tokenHash, session);

        return token;
    }

    async revoke(refreshToken: string): Promise<void> {
        await revokeRefreshSession(this.redis, sha256Hex(refreshToken));
    }
}

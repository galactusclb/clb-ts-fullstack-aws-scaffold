import { kvDel, kvGet, kvSetEx } from './kv-store.ts';
import { randomToken, REFRESH_TTL_SECONDS, sha256Hex } from './token-utils.ts';

import type { Redis as RedisClient } from 'ioredis';

export type RefreshSession = {
    userId: string;
    sessionId: string;
    rotated?: boolean;
};

const SESSION_MAX_TTL_SECONDS = 30 * 24 * 60 * 60; // 30d absolute lifetime
const FAMILY_PREFIX = 'auth:family:';
const KEY_PREFIX = 'auth:refresh:';
const ROTATION_GRACE_SECONDS = 30;

function keyForFamily(sessionId: string) {
    return `${FAMILY_PREFIX}${sessionId}`;
}

function keyForHash(hash: string) {
    return `${KEY_PREFIX}${hash}`;
}

export async function createRefreshFamily(
    redis: RedisClient | null | undefined,
    { sessionId, userId }: RefreshSession
): Promise<void> {
    await kvSetEx(redis, keyForFamily(sessionId), SESSION_MAX_TTL_SECONDS, userId);
}

export function issueRefreshToken(): { token: string; tokenHash: string; sessionId: string } {
    const token = randomToken(48);
    const tokenHash = sha256Hex(token);
    const sessionId = randomToken(16);
    return { token, tokenHash, sessionId };
}

export async function saveRefreshSession(
    redis: RedisClient | null | undefined,
    tokenHash: string,
    session: RefreshSession
): Promise<void> {
    await kvSetEx(redis, keyForHash(tokenHash), REFRESH_TTL_SECONDS, JSON.stringify(session));
}

export async function getRefreshSession(
    redis: RedisClient | null | undefined,
    tokenHash: string
): Promise<RefreshSession | null> {
    const raw = await kvGet(redis, keyForHash(tokenHash));
    if (!raw) return null;

    let session: RefreshSession;
    try {
        session = JSON.parse(raw) as RefreshSession;
    } catch {
        return null;
    }

    // A token is only as alive as its family.
    const family = await kvGet(redis, keyForFamily(session.sessionId));
    return family ? session : null;
}

export async function revokeRefreshSession(
    redis: RedisClient | null | undefined,
    tokenHash: string
): Promise<void> {
    const session = await getRefreshSession(redis, tokenHash);
    if (session) await kvDel(redis, keyForFamily(session.sessionId));
    await kvDel(redis, keyForHash(tokenHash));
}

export async function rotateRefreshSession(
    redis: RedisClient | null | undefined,
    oldTokenHash: string,
    newTokenHash: string,
    session: RefreshSession
): Promise<void> {
    const { rotated, ...current } = session;
    await saveRefreshSession(redis, newTokenHash, current);

    if (rotated) return;
    await kvSetEx(
        redis,
        keyForHash(oldTokenHash),
        ROTATION_GRACE_SECONDS,
        JSON.stringify({ ...current, rotated: true })
    );
}

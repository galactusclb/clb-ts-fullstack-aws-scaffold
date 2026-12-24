import { kvDel, kvGet, kvSetEx } from '@/lib/auth/kv-store';

import { OAuthStateStore } from '../../application/ports/oauth-state-store.port';
import { OAuthStateData } from '../../domain/entities/oauth-state';

import type { Redis as RedisClient } from 'ioredis';

const STATE_TTL_SECONDS = 10 * 60; // 10 min
// Prefix unchanged so in-flight logins survive the deploy.
const KEY_PREFIX = 'oauth:google:state:';

function keyForState(state: string) {
    return `${KEY_PREFIX}${state}`;
}

export class RedisOAuthStateStore implements OAuthStateStore {
    constructor(private readonly redis: RedisClient | null | undefined) {}

    async save(state: string, data: OAuthStateData): Promise<void> {
        await kvSetEx(this.redis, keyForState(state), STATE_TTL_SECONDS, JSON.stringify(data));
    }

    async consume(state: string): Promise<OAuthStateData | null> {
        const key = keyForState(state);
        const raw = await kvGet(this.redis, key);
        if (!raw) return null;
        await kvDel(this.redis, key);
        try {
            return JSON.parse(raw) as OAuthStateData;
        } catch {
            return null;
        }
    }
}

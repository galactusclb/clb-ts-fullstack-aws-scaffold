import { OAuthStateData } from '../../domain/entities/oauth-state';

export interface OAuthStateStore {
    save(state: string, data: OAuthStateData): Promise<void>;
    /** One-time read: returns null if missing or already consumed. */
    consume(state: string): Promise<OAuthStateData | null>;
}

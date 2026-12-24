export interface RefreshSessionStore {
    /** Starts a session and returns the raw refresh token. */
    create(userId: string): Promise<string>;
    findUserId(refreshToken: string): Promise<string | null>;
    /** Returns null when the token is unknown or expired. */
    rotate(refreshToken: string): Promise<string | null>;
    revoke(refreshToken: string): Promise<void>;
}

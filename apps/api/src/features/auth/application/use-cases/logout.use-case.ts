import { RefreshSessionStore } from '../ports/refresh-session-store.port';

export class LogoutUseCase {
    constructor(private readonly refreshSessionStore: RefreshSessionStore) {}

    async execute(refreshToken?: string): Promise<void> {
        if (!refreshToken) return;
        await this.refreshSessionStore.revoke(refreshToken);
    }
}

import { UnauthorizedError } from '@/utils/errors/http-error';

import { LoginUseCase } from './login.use-case';

const user = {
    id: 'u1',
    email: 'a@b.c',
    role: 'USER' as const,
    googleId: null,
    createdAt: new Date(),
    passwordHash: 'h',
};

type FoundUser = Omit<typeof user, 'passwordHash'> & { passwordHash: string | null };

const build = (found: FoundUser | null, valid = true) => {
    const issue = vi.fn().mockResolvedValue({ accessToken: 'a', refreshToken: 'r' });
    const useCase = new LoginUseCase(
        { findByEmail: vi.fn().mockResolvedValue(found) } as never,
        { verify: vi.fn().mockResolvedValue(valid) } as never,
        { issue } as never
    );
    return { useCase, issue };
};

describe('LoginUseCase', () => {
    it('issues a session on valid credentials', async () => {
        const { useCase, issue } = build(user);

        await expect(useCase.execute('a@b.c', 'pw')).resolves.toEqual({
            accessToken: 'a',
            refreshToken: 'r',
        });
        expect(issue).toHaveBeenCalledWith(user);
    });

    it('rejects an unknown user', async () => {
        const { useCase, issue } = build(null);

        await expect(useCase.execute('x@y.z', 'pw')).rejects.toBeInstanceOf(UnauthorizedError);
        expect(issue).not.toHaveBeenCalled();
    });

    it('rejects a password-less (Google-only) user', async () => {
        const { useCase, issue } = build({ ...user, passwordHash: null });

        await expect(useCase.execute('a@b.c', 'pw')).rejects.toBeInstanceOf(UnauthorizedError);
        expect(issue).not.toHaveBeenCalled();
    });

    it('rejects a wrong password', async () => {
        const { useCase, issue } = build(user, false);

        await expect(useCase.execute('a@b.c', 'bad')).rejects.toBeInstanceOf(UnauthorizedError);
        expect(issue).not.toHaveBeenCalled();
    });
});

import prisma from '@/lib/prisma/prisma';
import type { User as PrismaUser } from '@/prisma/client';

import { UserRepository } from '../../../application/ports/user-repository.port';
import { User, UserWithPassword } from '../../../domain/entities/user';

const toUser = (user: PrismaUser): User => ({
    id: user.id,
    email: user.email,
    role: user.role,
    googleId: user.googleId,
    createdAt: user.createdAt,
});

export class PostgresUserRepository implements UserRepository {
    async findById(id: string): Promise<User | null> {
        const user = await prisma.user.findUnique({ where: { id } });
        return user ? toUser(user) : null;
    }

    async findByEmail(email: string): Promise<UserWithPassword | null> {
        const user = await prisma.user.findUnique({ where: { email } });
        return user ? { ...toUser(user), passwordHash: user.passwordHash } : null;
    }

    async createWithPassword(email: string, passwordHash: string): Promise<User> {
        return toUser(await prisma.user.create({ data: { email, passwordHash } }));
    }

    async upsertGoogleUser(email: string, googleId: string): Promise<User> {
        return toUser(
            await prisma.user.upsert({
                where: { email },
                update: { googleId },
                create: { email, googleId },
            })
        );
    }
}

import { z } from 'zod';

import { normalizedEmail } from '@/lib/zod/extras';

const passwordSchema = z.string().min(8).max(128);

export const credentialsSchema = z.object({
    email: normalizedEmail,
    password: passwordSchema,
});

export const registerSchema = { body: credentialsSchema };
export const loginSchema = { body: credentialsSchema };

export type RegisterInput = z.infer<typeof credentialsSchema>;
export type LoginInput = z.infer<typeof credentialsSchema>;

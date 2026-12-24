import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
    resolve: {
        alias: {
            '@/utils': src('utils'),
            '@/features': src('features'),
            '@/middleware': src('middleware'),
            '@/schemas': src('schemas'),
            '@/lib': src('lib'),
            '@/prisma/client': src('lib/prisma/generated/client.ts'),
        },
    },
    test: {
        globals: true,
        environment: 'node',
    },
});

// Keep first: tracing has to start before the modules it instruments are imported
import './instrumentation.ts';

import { logger } from '@/lib/logger';
import prisma from '@/lib/prisma/prisma';
import { redisClient } from '@/lib/redis/redis-client.ts';
import { constants } from '@/utils/constant';

import app, { closeInfrastructure } from './app.ts';

const SHUTDOWN_TIMEOUT_MS = 15_000;

const server = app.listen(constants.PORT, () => {
    logger.info(`Server running on http://localhost:${constants.PORT}`);
});

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
    if (shuttingDown) return;

    shuttingDown = true;

    logger.info('shutting down', { signal });

    const forceExit = setTimeout(() => {
        logger.error('graceful shutdown timed out, forcing exit');
        process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);

    forceExit.unref();

    try {
        await new Promise<void>((resolve) => server.close(() => resolve()));

        await closeInfrastructure();

        await prisma.$disconnect();
        await redisClient?.quit();

        logger.info('shutdown complete');
        process.exit(0);
    } catch (err) {
        logger.error('error during shutdown', { err });
        process.exit(1);
    }
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => void shutdown(signal));
}

process.on('unhandledRejection', (reason) => {
    logger.error('unhandled rejection', { reason });
});

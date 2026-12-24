import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { Queue } from 'bullmq';

import type { Redis as RedisClient } from 'ioredis';

export const BULL_BOARD_BASE_PATH = '/api/admin/queues';

export function createBullBoardRouter(queueNames: string[], connection: RedisClient) {
    const queues = queueNames.map((name) => new Queue(name, { connection }));

    const serverAdapter = new ExpressAdapter();

    serverAdapter.setBasePath(BULL_BOARD_BASE_PATH);

    createBullBoard({
        queues: queues.map((queue) => new BullMQAdapter(queue)),
        serverAdapter,
    });

    return {
        router: serverAdapter.getRouter(),
        close: () => Promise.all(queues.map((queue) => queue.close())),
    };
}

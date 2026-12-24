import { JobConsumer, JobProducer } from './interfaces/queue-provider.interface';
import { BullMQJobConsumer, BullMQJobProducer } from './providers/bullMQ.provider';

import type { Redis as RedisClient } from 'ioredis';

type QueueProviderName = 'bullmq';

export function createQueueJobProducer(
    name: QueueProviderName,
    connection: RedisClient
): JobProducer {
    switch (name) {
        case 'bullmq':
            return new BullMQJobProducer(connection);

        default:
            throw new Error(`Unknown queue provider: ${name}`);
    }
}

export function createJobConsumer(name: QueueProviderName, connection: RedisClient): JobConsumer {
    switch (name) {
        case 'bullmq':
            return new BullMQJobConsumer(connection.duplicate());

        default:
            throw new Error(`Unknown queue provider: ${name}`);
    }
}

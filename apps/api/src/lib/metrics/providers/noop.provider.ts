import { RequestHandler } from 'express';

import { MetricsProvider } from '../interfaces/metrics-provider.interface';

export class NoopMetricsProvider implements MetricsProvider {
    readonly handler: RequestHandler = (_req, res) => {
        res.sendStatus(404);
    };

    increment(): void {
        return;
    }

    observe(): void {
        return;
    }
}

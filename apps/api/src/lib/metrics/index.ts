import { createMetricsProvider } from './metrics.factory';

export const metrics = createMetricsProvider(
    process.env.METRICS_ENABLED === 'false' ? 'noop' : 'prometheus'
);

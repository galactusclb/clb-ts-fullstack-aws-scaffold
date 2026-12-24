import { MetricsProvider } from '@/lib/metrics/interfaces/metrics-provider.interface';

import { TracerProvider } from '../interfaces/tracer-provider.interface';

export class MeteredTracerProvider implements TracerProvider {
    constructor(
        private readonly inner: TracerProvider,
        private readonly metrics: MetricsProvider
    ) {}

    async trace<T>(name: string, fn: () => Promise<T>): Promise<T> {
        const startedAt = performance.now();
        let outcome: 'ok' | 'error' = 'ok';

        try {
            return await this.inner.trace(name, fn);
        } catch (error) {
            outcome = 'error';
            throw error;
        } finally {
            this.metrics.observe('span_duration_seconds', (performance.now() - startedAt) / 1000, {
                span: name,
                outcome,
            });
        }
    }
}

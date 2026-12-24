import { MetricsProvider } from './interfaces/metrics-provider.interface';
import { NoopMetricsProvider } from './providers/noop.provider';
import { PrometheusMetricsProvider } from './providers/prometheus.provider';

type MetricsProviderName = 'prometheus' | 'noop';

export function createMetricsProvider(name: MetricsProviderName): MetricsProvider {
    switch (name) {
        case 'prometheus':
            return new PrometheusMetricsProvider();
        case 'noop':
            return new NoopMetricsProvider();
        default:
            throw new Error(`Unknown metrics provider: ${name}`);
    }
}

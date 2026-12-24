import { metrics } from '@/lib/metrics';

import { TracerProvider } from './interfaces/tracer-provider.interface';
import { MeteredTracerProvider } from './providers/metered.provider';
import { NoopTracerProvider } from './providers/noop.provider';
import { OtelTracerProvider } from './providers/otel.provider';

type TracerProviderName = 'otel' | 'noop';

function createBaseTracerProvider(name: TracerProviderName): TracerProvider {
    switch (name) {
        case 'otel':
            return new OtelTracerProvider();
        case 'noop':
            return new NoopTracerProvider();
        default:
            throw new Error(`Unknown tracer provider: ${name}`);
    }
}

export function createTracerProvider(name: TracerProviderName): TracerProvider {
    return new MeteredTracerProvider(createBaseTracerProvider(name), metrics);
}

import { SpanStatusCode, trace } from '@opentelemetry/api';

import { TracerProvider } from '../interfaces/tracer-provider.interface';

const tracer = trace.getTracer('scafold-api');

export class OtelTracerProvider implements TracerProvider {
    trace<T>(name: string, fn: () => Promise<T>): Promise<T> {
        return tracer.startActiveSpan(name, async (span) => {
            try {
                return await fn();
            } catch (err) {
                span.recordException(err as Error);
                span.setStatus({ code: SpanStatusCode.ERROR });
                throw err;
            } finally {
                span.end();
            }
        });
    }
}

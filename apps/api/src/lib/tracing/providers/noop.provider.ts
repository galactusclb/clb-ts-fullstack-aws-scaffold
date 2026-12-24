import { TracerProvider } from '../interfaces/tracer-provider.interface';

export class NoopTracerProvider implements TracerProvider {
    trace<T>(_name: string, fn: () => Promise<T>): Promise<T> {
        return fn();
    }
}

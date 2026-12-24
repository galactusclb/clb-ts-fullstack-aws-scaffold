export interface TracerProvider {
    trace<T>(name: string, fn: () => Promise<T>): Promise<T>;
}

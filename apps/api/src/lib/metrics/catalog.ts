const DURATION_BUCKETS = [
    0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 30, 60, 120,
] as const;

export type MetricDefinition = { help: string; labelNames: readonly string[] } & (
    | { type: 'counter' }
    | { type: 'histogram'; buckets: readonly number[] }
);

export const METRICS = {
    http_request_duration_seconds: {
        type: 'histogram',
        help: 'HTTP request duration in seconds, by route pattern and status code',
        labelNames: ['method', 'route', 'status_code'],
        buckets: DURATION_BUCKETS,
    },
    span_duration_seconds: {
        type: 'histogram',
        help: 'Duration in seconds of instrumented operations',
        labelNames: ['span', 'outcome'],
        buckets: DURATION_BUCKETS,
    },
} as const;

export type MetricName = keyof typeof METRICS;

export type CounterName = {
    [N in MetricName]: (typeof METRICS)[N]['type'] extends 'counter' ? N : never;
}[MetricName];

export type HistogramName = {
    [N in MetricName]: (typeof METRICS)[N]['type'] extends 'histogram' ? N : never;
}[MetricName];

export type MetricLabels<N extends MetricName> = Record<
    (typeof METRICS)[N]['labelNames'][number],
    string
>;

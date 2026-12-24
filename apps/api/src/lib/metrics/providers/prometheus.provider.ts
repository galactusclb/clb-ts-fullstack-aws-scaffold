import { collectDefaultMetrics, Counter, Histogram, Registry } from '@prometheus-io/client';
import { RequestHandler } from 'express';

import { CounterName, HistogramName, METRICS, MetricDefinition, MetricLabels } from '../catalog';
import { MetricsProvider } from '../interfaces/metrics-provider.interface';

export class PrometheusMetricsProvider implements MetricsProvider {
    private readonly registry = new Registry();
    private readonly counters = new Map<string, Counter<string>>();
    private readonly histograms = new Map<string, Histogram<string>>();

    constructor() {
        collectDefaultMetrics({ register: this.registry });

        for (const [name, definition] of Object.entries(METRICS) as [string, MetricDefinition][]) {
            const base = {
                name,
                help: definition.help,
                labelNames: [...definition.labelNames],
                registers: [this.registry],
            };

            if (definition.type === 'counter') {
                this.counters.set(name, new Counter(base));
            } else {
                this.histograms.set(
                    name,
                    new Histogram({ ...base, buckets: [...definition.buckets] })
                );
            }
        }
    }

    readonly handler: RequestHandler = async (_req, res) => {
        res.set('Content-Type', this.registry.contentType);
        res.end(await this.registry.metrics());
    };

    increment<N extends CounterName>(name: N, labels: MetricLabels<N>, value = 1): void {
        this.counters.get(name)?.inc(labels, value);
    }

    observe<N extends HistogramName>(name: N, value: number, labels: MetricLabels<N>): void {
        this.histograms.get(name)?.observe(labels, value);
    }
}

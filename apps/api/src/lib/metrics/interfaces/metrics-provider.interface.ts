import { RequestHandler } from 'express';

import { CounterName, HistogramName, MetricLabels } from '../catalog';

export interface MetricsProvider {
    readonly handler: RequestHandler;
    increment<N extends CounterName>(name: N, labels: MetricLabels<N>, value?: number): void;
    observe<N extends HistogramName>(name: N, value: number, labels: MetricLabels<N>): void;
}

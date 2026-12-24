import { Request, RequestHandler } from 'express';

import { metrics } from '@/lib/metrics';

const patternMatchers = new Map<string, RegExp>();

function matcherFor(pattern: string): RegExp {
    let matcher = patternMatchers.get(pattern);

    if (!matcher) {
        const source = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+/g, '[^/]+');
        matcher = new RegExp(`${source}/?$`);
        patternMatchers.set(pattern, matcher);
    }

    return matcher;
}

// req.baseUrl is reset once a request leaves its routers through the error handler, so the mount prefix is recovered from the URL instead
function routeLabel(req: Request): string {
    const pattern: unknown = req.route?.path;

    if (typeof pattern !== 'string') return 'unmatched';

    const path = req.originalUrl.split('?')[0];
    const match = matcherFor(pattern).exec(path);

    return match ? `${path.slice(0, match.index)}${pattern}` : `${req.baseUrl}${pattern}`;
}

export function httpMetrics(ignoredPrefixes: string[] = []): RequestHandler {
    return (req, res, next) => {
        const path = req.originalUrl.split('?')[0];

        if (ignoredPrefixes.some((prefix) => path.startsWith(prefix))) {
            return next();
        }

        const startedAt = performance.now();

        res.on('finish', () => {
            metrics.observe(
                'http_request_duration_seconds',
                (performance.now() - startedAt) / 1000,
                {
                    method: req.method,
                    route: routeLabel(req),
                    status_code: String(res.statusCode),
                }
            );
        });

        next();
    };
}

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';

import { createAuthModule } from '@/features/auth';
import { routes as postRoutes } from '@/features/post';
import { configureXray, xrayClose, xrayOpen } from '@/lib/aws/xray';
import { logger } from '@/lib/logger';
import { metrics } from '@/lib/metrics';
import { isAuth, requireRole } from '@/middleware/auth.middleware';
import { errorHandler } from '@/middleware/error.middleware.ts';
import { httpMetrics } from '@/middleware/http-metrics.middleware';

import { BULL_BOARD_BASE_PATH, createBullBoardRouter } from './lib/bull-board/bull-board';
import { getRedisClient, resolveRedisConfig } from './lib/redis/redis-client';

const app = express();
const apiRouter = express.Router();

// localhost:4000 is the API itself: the queue dashboard's action buttons send it as their Origin
const allowedOrigins = ['http://localhost:3000', 'http://localhost:4000', process.env.WEB_APP_URL];
const LOG_IGNORED_PREFIXES = ['/api/health', BULL_BOARD_BASE_PATH];

app.use(httpMetrics(LOG_IGNORED_PREFIXES));

configureXray();
app.use(xrayOpen);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            if (!allowedOrigins.includes(origin)) {
                return callback(
                    new Error('CORS policy does not allow access from the specified origin'),
                    false
                );
            }
            return callback(null, true);
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
);

app.use(cookieParser());

app.get('/metrics', isAuth, requireRole('ADMIN'), metrics.handler);

app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.use((req: Request, _res: Response, next) => {
    const path = req.originalUrl.split('?')[0];
    if (!LOG_IGNORED_PREFIXES.some((prefix) => path.startsWith(prefix))) {
        logger.info(`[${req.method}] ${req.originalUrl}`);
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const handleRoot = (_req: Request, res: Response) => {
    res.status(200).json({ message: 'API is running' });
};

app.get('/', handleRoot);

apiRouter.get('/', handleRoot);
apiRouter.get('/health', (_req, res) => res.sendStatus(200));

apiRouter.use('/posts', postRoutes);

const redisConnection = getRedisClient(resolveRedisConfig());

const authModule = createAuthModule({ redis: redisConnection });
apiRouter.use('/auth', authModule.router);
// Add each feature's queue names here to show them on the dashboard
const queueNames: string[] = [];
const bullBoard = createBullBoardRouter(queueNames, redisConnection);
apiRouter.use('/admin/queues', isAuth, requireRole('ADMIN'), bullBoard.router);

app.use('/api', apiRouter);

app.use(xrayClose);
app.use(errorHandler);

export async function closeInfrastructure(): Promise<void> {
    await bullBoard.close();
}
export default app;

import { Router } from 'express';

import { isAuth } from '@/middleware/auth.middleware';
import { validate } from '@/middleware/validate.middleware';

import { AuthController } from './auth.controller';
import { loginSchema, registerSchema } from './auth.schema';

export const createAuthRouter = (controller: AuthController) => {
    const router = Router();

    router.post('/register', validate(registerSchema), controller.register);
    router.post('/login', validate(loginSchema), controller.login);
    router.post('/refresh', controller.refresh);
    router.post('/logout', controller.logout);
    router.get('/google/start', controller.googleStart);
    router.get('/google/callback', controller.googleCallback);
    router.get('/me', isAuth, controller.me);

    return router;
};

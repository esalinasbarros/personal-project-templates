import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';
import { ZodValidationPipe } from './common/validation/zod-validation.pipe.js';
import { TenantMiddleware } from './tenants/tenant.middleware.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Log every request + final status (4xx/5xx are otherwise silent in Nest).
  const httpLogger = new Logger('HTTP');
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () =>
      httpLogger.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`,
      ),
    );
    next();
  });

  // CORS must be the OUTERMOST middleware so that preflights are answered and
  // every response — including errors thrown by the tenant middleware — carries
  // the Access-Control-Allow-Origin header.
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
    credentials: true, // required for cookies
  });

  app.use(helmet());
  app.use(cookieParser());

  // Opens the tenant scope for every request (cookies are parsed first so the
  // middleware sees them). Applied here rather than via forRoutes('*') to avoid
  // Express 5 path-matching pitfalls while still running before the guards.
  const tenantMiddleware = app.get(TenantMiddleware);
  app.use(tenantMiddleware.use.bind(tenantMiddleware));

  app.useGlobalPipes(new ZodValidationPipe());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

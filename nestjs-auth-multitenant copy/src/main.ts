import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';
import { ZodValidationPipe } from './common/validation/zod-validation.pipe.js';
import { TenantMiddleware } from './tenants/tenant.middleware.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.use(cookieParser());

  // Opens the tenant scope for every request (cookies are parsed first so the
  // middleware sees them). Applied here rather than via forRoutes('*') to avoid
  // Express 5 path-matching pitfalls while still running before the guards.
  const tenantMiddleware = app.get(TenantMiddleware);
  app.use(tenantMiddleware.use.bind(tenantMiddleware));

  app.useGlobalPipes(new ZodValidationPipe());

  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
    credentials: true, // required for cookies
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

/**
 * A ready-to-use ioredis client wired into Nest's lifecycle. Inject it anywhere
 * (it IS an ioredis instance) for caching, pub/sub, queues, etc. Configure via
 * `REDIS_URL`, or `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD`.
 */
@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(config: ConfigService) {
    const url = config.get<string>('REDIS_URL');
    if (url) {
      super(url, { maxRetriesPerRequest: null });
    } else {
      super({
        host: config.get<string>('REDIS_HOST', 'localhost'),
        port: Number(config.get('REDIS_PORT', 6379)),
        password: config.get<string>('REDIS_PASSWORD') || undefined,
        maxRetriesPerRequest: null,
      });
    }

    this.on('connect', () => this.logger.log('Connected to Redis'));
    this.on('error', (err) => this.logger.error(`Redis error: ${err.message}`));
  }

  async onModuleDestroy(): Promise<void> {
    await this.quit();
  }
}

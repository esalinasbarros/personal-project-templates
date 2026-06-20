import { ConfigService } from '@nestjs/config';
import type { RedisOptions } from 'ioredis';
export declare function buildRedisConnection(config: ConfigService): RedisOptions;

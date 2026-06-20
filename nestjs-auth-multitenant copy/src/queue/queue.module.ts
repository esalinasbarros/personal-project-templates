import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { QUEUE } from './queue.constants.js';
import { buildRedisConnection } from './redis-connection.js';
import { createBullBoardAuth } from './bull-board-auth.js';
import { EmailQueue } from './email/email.queue.js';
import { EmailProcessor } from './email/email.processor.js';

/**
 * Owns the BullMQ setup: a shared Redis connection, the queue registrations and
 * their processors, plus the Bull Board dashboard at `/admin/queues`.
 *
 * To add a queue: register it via `BullModule.registerQueue`, expose it to the
 * dashboard with `BullBoardModule.forFeature`, and add a producer + processor.
 */
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: buildRedisConnection(config),
      }),
    }),
    BullModule.registerQueue({ name: QUEUE.Email }),
    BullBoardModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        route: '/admin/queues',
        adapter: ExpressAdapter,
        middleware: createBullBoardAuth(config),
      }),
    }),
    BullBoardModule.forFeature({
      name: QUEUE.Email,
      adapter: BullMQAdapter,
    }),
  ],
  providers: [EmailQueue, EmailProcessor],
  exports: [EmailQueue],
})
export class QueueModule {}

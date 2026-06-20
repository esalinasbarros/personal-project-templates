import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUE, EmailJob, InvitationEmailPayload } from '../queue.constants.js';

/**
 * Producer for the email queue. Inject this from any feature module to enqueue
 * email work; the {@link EmailProcessor} consumes it asynchronously.
 */
@Injectable()
export class EmailQueue {
  constructor(@InjectQueue(QUEUE.Email) private readonly queue: Queue) {}

  async enqueueInvitation(payload: InvitationEmailPayload): Promise<void> {
    await this.queue.add(EmailJob.Invitation, payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: true,
      removeOnFail: 500,
    });
  }
}

import { Logger } from '@nestjs/common';
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUE, EmailJob, InvitationEmailPayload } from '../queue.constants.js';

/**
 * Consumes the email queue. This is the place to plug in a real email provider
 * (SES, Postmark, …); for now it logs, which keeps local dev dependency-free.
 *
 * Concurrency and rate limiting can be tuned via the @Processor options.
 */
@Processor(QUEUE.Email, { concurrency: 5 })
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  async process(job: Job): Promise<void> {
    switch (job.name) {
      case EmailJob.Invitation:
        await this.sendInvitation(job.data as InvitationEmailPayload);
        return;
      default:
        throw new Error(`Unhandled email job '${job.name}'`);
    }
  }

  private async sendInvitation(payload: InvitationEmailPayload): Promise<void> {
    // TODO: integrate a real email provider here.
    this.logger.log(
      `Invitation email → ${payload.email} for '${payload.tenantName}': ${payload.inviteUrl}`,
    );
    await Promise.resolve();
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error): void {
    this.logger.error(
      `Email job ${job.id} (${job.name}) failed: ${err.message}`,
    );
  }
}

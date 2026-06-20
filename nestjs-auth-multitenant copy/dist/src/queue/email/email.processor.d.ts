import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
export declare class EmailProcessor extends WorkerHost {
    private readonly logger;
    process(job: Job): Promise<void>;
    private sendInvitation;
    onFailed(job: Job, err: Error): void;
}

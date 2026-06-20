import { Queue } from 'bullmq';
import { InvitationEmailPayload } from '../queue.constants.js';
export declare class EmailQueue {
    private readonly queue;
    constructor(queue: Queue);
    enqueueInvitation(payload: InvitationEmailPayload): Promise<void>;
}

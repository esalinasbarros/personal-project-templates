"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailProcessor = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const queue_constants_js_1 = require("../queue.constants.js");
let EmailProcessor = EmailProcessor_1 = class EmailProcessor extends bullmq_1.WorkerHost {
    logger = new common_1.Logger(EmailProcessor_1.name);
    async process(job) {
        switch (job.name) {
            case queue_constants_js_1.EmailJob.Invitation:
                await this.sendInvitation(job.data);
                return;
            default:
                throw new Error(`Unhandled email job '${job.name}'`);
        }
    }
    async sendInvitation(payload) {
        this.logger.log(`Invitation email → ${payload.email} for '${payload.tenantName}': ${payload.inviteUrl}`);
        await Promise.resolve();
    }
    onFailed(job, err) {
        this.logger.error(`Email job ${job.id} (${job.name}) failed: ${err.message}`);
    }
};
exports.EmailProcessor = EmailProcessor;
__decorate([
    (0, bullmq_1.OnWorkerEvent)('failed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bullmq_2.Job, Error]),
    __metadata("design:returntype", void 0)
], EmailProcessor.prototype, "onFailed", null);
exports.EmailProcessor = EmailProcessor = EmailProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queue_constants_js_1.QUEUE.Email, { concurrency: 5 })
], EmailProcessor);
//# sourceMappingURL=email.processor.js.map
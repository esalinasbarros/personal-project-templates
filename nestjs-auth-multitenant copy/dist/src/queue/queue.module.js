"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const bullmq_1 = require("@nestjs/bullmq");
const nestjs_1 = require("@bull-board/nestjs");
const express_1 = require("@bull-board/express");
const bullMQAdapter_1 = require("@bull-board/api/bullMQAdapter");
const queue_constants_js_1 = require("./queue.constants.js");
const redis_connection_js_1 = require("./redis-connection.js");
const bull_board_auth_js_1 = require("./bull-board-auth.js");
const email_queue_js_1 = require("./email/email.queue.js");
const email_processor_js_1 = require("./email/email.processor.js");
let QueueModule = class QueueModule {
};
exports.QueueModule = QueueModule;
exports.QueueModule = QueueModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    connection: (0, redis_connection_js_1.buildRedisConnection)(config),
                }),
            }),
            bullmq_1.BullModule.registerQueue({ name: queue_constants_js_1.QUEUE.Email }),
            nestjs_1.BullBoardModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    route: '/admin/queues',
                    adapter: express_1.ExpressAdapter,
                    middleware: (0, bull_board_auth_js_1.createBullBoardAuth)(config),
                }),
            }),
            nestjs_1.BullBoardModule.forFeature({
                name: queue_constants_js_1.QUEUE.Email,
                adapter: bullMQAdapter_1.BullMQAdapter,
            }),
        ],
        providers: [email_queue_js_1.EmailQueue, email_processor_js_1.EmailProcessor],
        exports: [email_queue_js_1.EmailQueue],
    })
], QueueModule);
//# sourceMappingURL=queue.module.js.map
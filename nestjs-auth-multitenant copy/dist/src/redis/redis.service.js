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
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = require("ioredis");
let RedisService = RedisService_1 = class RedisService extends ioredis_1.Redis {
    logger = new common_1.Logger(RedisService_1.name);
    constructor(config) {
        const url = config.get('REDIS_URL');
        if (url) {
            super(url, { maxRetriesPerRequest: null });
        }
        else {
            super({
                host: config.get('REDIS_HOST', 'localhost'),
                port: Number(config.get('REDIS_PORT', 6379)),
                password: config.get('REDIS_PASSWORD') || undefined,
                maxRetriesPerRequest: null,
            });
        }
        this.on('connect', () => this.logger.log('Connected to Redis'));
        this.on('error', (err) => this.logger.error(`Redis error: ${err.message}`));
    }
    async onModuleDestroy() {
        await this.quit();
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
//# sourceMappingURL=redis.service.js.map
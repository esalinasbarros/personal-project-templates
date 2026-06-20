"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRedisConnection = buildRedisConnection;
function buildRedisConnection(config) {
    const url = config.get('REDIS_URL');
    if (url) {
        const parsed = new URL(url);
        return {
            host: parsed.hostname,
            port: Number(parsed.port || 6379),
            password: parsed.password || undefined,
            maxRetriesPerRequest: null,
        };
    }
    return {
        host: config.get('REDIS_HOST', 'localhost'),
        port: Number(config.get('REDIS_PORT', 6379)),
        password: config.get('REDIS_PASSWORD') || undefined,
        maxRetriesPerRequest: null,
    };
}
//# sourceMappingURL=redis-connection.js.map
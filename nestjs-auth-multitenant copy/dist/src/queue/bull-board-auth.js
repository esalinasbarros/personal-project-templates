"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBullBoardAuth = createBullBoardAuth;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const logger = new common_1.Logger('BullBoard');
function safeEqual(a, b) {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    return bufA.length === bufB.length && (0, crypto_1.timingSafeEqual)(bufA, bufB);
}
function createBullBoardAuth(config) {
    const user = config.get('BULL_BOARD_USER');
    const password = config.get('BULL_BOARD_PASSWORD');
    if (!user || !password) {
        logger.warn('Bull Board is UNPROTECTED — set BULL_BOARD_USER and BULL_BOARD_PASSWORD to require login.');
        return (_req, _res, next) => next();
    }
    return (req, res, next) => {
        const header = req.headers.authorization ?? '';
        const [scheme, encoded] = header.split(' ');
        if (scheme === 'Basic' && encoded) {
            const [name, pass] = Buffer.from(encoded, 'base64').toString().split(':');
            if (name && pass && safeEqual(name, user) && safeEqual(pass, password)) {
                next();
                return;
            }
        }
        res
            .set('WWW-Authenticate', 'Basic realm="Bull Board"')
            .status(401)
            .send('Authentication required');
    };
}
//# sourceMappingURL=bull-board-auth.js.map
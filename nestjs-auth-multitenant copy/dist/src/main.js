"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const app_module_js_1 = require("./app.module.js");
const zod_validation_pipe_js_1 = require("./common/validation/zod-validation.pipe.js");
const tenant_middleware_js_1 = require("./tenants/tenant.middleware.js");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_js_1.AppModule);
    app.use((0, helmet_1.default)());
    app.use((0, cookie_parser_1.default)());
    const tenantMiddleware = app.get(tenant_middleware_js_1.TenantMiddleware);
    app.use(tenantMiddleware.use.bind(tenantMiddleware));
    app.useGlobalPipes(new zod_validation_pipe_js_1.ZodValidationPipe());
    app.enableCors({
        origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
        credentials: true,
    });
    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
//# sourceMappingURL=main.js.map
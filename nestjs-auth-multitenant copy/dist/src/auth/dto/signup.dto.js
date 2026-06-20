"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SignupDto = exports.signupSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
const register_dto_js_1 = require("./register.dto.js");
const create_tenant_dto_js_1 = require("../../tenants/dto/create-tenant.dto.js");
exports.signupSchema = zod_1.z.strictObject({
    tenantName: zod_1.z.string().min(1),
    tenantSlug: create_tenant_dto_js_1.tenantSlugSchema,
    email: zod_1.z.email(),
    password: register_dto_js_1.passwordSchema,
    firstName: zod_1.z.string().optional(),
    lastName: zod_1.z.string().optional(),
});
class SignupDto extends (0, zod_dto_js_1.createZodDto)(exports.signupSchema) {
}
exports.SignupDto = SignupDto;
//# sourceMappingURL=signup.dto.js.map
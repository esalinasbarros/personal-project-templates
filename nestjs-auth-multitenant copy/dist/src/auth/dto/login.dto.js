"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginDto = exports.loginSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.loginSchema = zod_1.z.strictObject({
    email: zod_1.z.email(),
    password: zod_1.z.string().min(1),
});
class LoginDto extends (0, zod_dto_js_1.createZodDto)(exports.loginSchema) {
}
exports.LoginDto = LoginDto;
//# sourceMappingURL=login.dto.js.map
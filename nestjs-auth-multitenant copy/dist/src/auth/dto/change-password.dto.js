"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangePasswordDto = exports.changePasswordSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
const register_dto_js_1 = require("./register.dto.js");
exports.changePasswordSchema = zod_1.z.strictObject({
    currentPassword: zod_1.z.string().min(1),
    newPassword: register_dto_js_1.passwordSchema,
});
class ChangePasswordDto extends (0, zod_dto_js_1.createZodDto)(exports.changePasswordSchema) {
}
exports.ChangePasswordDto = ChangePasswordDto;
//# sourceMappingURL=change-password.dto.js.map
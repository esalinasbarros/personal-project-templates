"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterDto = exports.registerSchema = exports.passwordSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.passwordSchema = zod_1.z
    .string()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
});
exports.registerSchema = zod_1.z.strictObject({
    email: zod_1.z.email(),
    password: exports.passwordSchema,
    firstName: zod_1.z.string().optional(),
    lastName: zod_1.z.string().optional(),
});
class RegisterDto extends (0, zod_dto_js_1.createZodDto)(exports.registerSchema) {
}
exports.RegisterDto = RegisterDto;
//# sourceMappingURL=register.dto.js.map
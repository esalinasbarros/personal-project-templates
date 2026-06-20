"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUserDto = exports.createUserSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.createUserSchema = zod_1.z.strictObject({
    email: zod_1.z.email(),
    password: zod_1.z.string().min(8),
    firstName: zod_1.z.string().optional(),
    lastName: zod_1.z.string().optional(),
});
class CreateUserDto extends (0, zod_dto_js_1.createZodDto)(exports.createUserSchema) {
}
exports.CreateUserDto = CreateUserDto;
//# sourceMappingURL=create-user.dto.js.map
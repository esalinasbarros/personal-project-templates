"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateRoleDto = exports.updateRoleSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.updateRoleSchema = zod_1.z.strictObject({
    description: zod_1.z.string().optional(),
    permissions: zod_1.z.array(zod_1.z.string()).optional(),
});
class UpdateRoleDto extends (0, zod_dto_js_1.createZodDto)(exports.updateRoleSchema) {
}
exports.UpdateRoleDto = UpdateRoleDto;
//# sourceMappingURL=update-role.dto.js.map
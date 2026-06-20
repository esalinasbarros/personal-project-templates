"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateRoleDto = exports.createRoleSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.createRoleSchema = zod_1.z.strictObject({
    name: zod_1.z.string().regex(/^[a-z][a-z0-9_-]*$/, {
        message: 'name must be lowercase and may contain letters, numbers, underscores and hyphens',
    }),
    description: zod_1.z.string().optional(),
    permissions: zod_1.z.array(zod_1.z.string()).optional(),
});
class CreateRoleDto extends (0, zod_dto_js_1.createZodDto)(exports.createRoleSchema) {
}
exports.CreateRoleDto = CreateRoleDto;
//# sourceMappingURL=create-role.dto.js.map
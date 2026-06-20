"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateTenantDto = exports.updateTenantSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.updateTenantSchema = zod_1.z
    .strictObject({
    name: zod_1.z.string().min(1).optional(),
    isActive: zod_1.z.boolean().optional(),
})
    .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
});
class UpdateTenantDto extends (0, zod_dto_js_1.createZodDto)(exports.updateTenantSchema) {
}
exports.UpdateTenantDto = UpdateTenantDto;
//# sourceMappingURL=update-tenant.dto.js.map
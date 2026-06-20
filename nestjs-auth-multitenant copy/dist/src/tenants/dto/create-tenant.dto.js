"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTenantDto = exports.createTenantSchema = exports.tenantSlugSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.tenantSlugSchema = zod_1.z
    .string()
    .min(2)
    .max(63)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lowercase alphanumeric, optionally separated by single hyphens',
});
exports.createTenantSchema = zod_1.z.strictObject({
    name: zod_1.z.string().min(1),
    slug: exports.tenantSlugSchema,
});
class CreateTenantDto extends (0, zod_dto_js_1.createZodDto)(exports.createTenantSchema) {
}
exports.CreateTenantDto = CreateTenantDto;
//# sourceMappingURL=create-tenant.dto.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcceptInvitationDto = exports.acceptInvitationSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
const register_dto_js_1 = require("../../auth/dto/register.dto.js");
exports.acceptInvitationSchema = zod_1.z.strictObject({
    token: zod_1.z.string().min(1),
    password: register_dto_js_1.passwordSchema,
    firstName: zod_1.z.string().optional(),
    lastName: zod_1.z.string().optional(),
});
class AcceptInvitationDto extends (0, zod_dto_js_1.createZodDto)(exports.acceptInvitationSchema) {
}
exports.AcceptInvitationDto = AcceptInvitationDto;
//# sourceMappingURL=accept-invitation.dto.js.map
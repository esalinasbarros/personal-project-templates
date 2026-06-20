"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateInvitationDto = exports.createInvitationSchema = void 0;
const zod_1 = require("zod");
const zod_dto_js_1 = require("../../common/validation/zod-dto.js");
exports.createInvitationSchema = zod_1.z.strictObject({
    email: zod_1.z.email(),
    roles: zod_1.z.array(zod_1.z.string().min(1)).nonempty().optional(),
});
class CreateInvitationDto extends (0, zod_dto_js_1.createZodDto)(exports.createInvitationSchema) {
}
exports.CreateInvitationDto = CreateInvitationDto;
//# sourceMappingURL=create-invitation.dto.js.map
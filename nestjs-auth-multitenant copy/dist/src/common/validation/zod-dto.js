"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createZodDto = createZodDto;
function createZodDto(schema) {
    class ZodDto {
        static schema = schema;
    }
    return ZodDto;
}
//# sourceMappingURL=zod-dto.js.map
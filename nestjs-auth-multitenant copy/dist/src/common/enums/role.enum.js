"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROLE_HIERARCHY = exports.Role = void 0;
exports.expandRoles = expandRoles;
var Role;
(function (Role) {
    Role["User"] = "user";
    Role["Admin"] = "admin";
    Role["SuperAdmin"] = "super_admin";
    Role["Owner"] = "owner";
})(Role || (exports.Role = Role = {}));
exports.ROLE_HIERARCHY = {
    [Role.Owner]: [Role.SuperAdmin],
    [Role.SuperAdmin]: [Role.Admin],
    [Role.Admin]: [Role.User],
};
function expandRoles(roles = []) {
    const effective = new Set();
    const visit = (role) => {
        if (effective.has(role))
            return;
        effective.add(role);
        for (const inherited of exports.ROLE_HIERARCHY[role] ?? []) {
            visit(inherited);
        }
    };
    for (const role of roles)
        visit(role);
    return effective;
}
//# sourceMappingURL=role.enum.js.map
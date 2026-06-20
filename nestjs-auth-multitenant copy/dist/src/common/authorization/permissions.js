"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALL_PERMISSIONS = exports.Permission = void 0;
exports.isPermission = isPermission;
exports.Permission = {
    ReadBlog: 'read:blog',
    WriteBlog: 'write:blog',
    UpdateBlog: 'update:blog',
    DeleteBlog: 'delete:blog',
    ManageUsers: 'manage:users',
    ManageRoles: 'manage:roles',
    InviteUsers: 'invite:users',
    ManageTenants: 'manage:tenants',
};
exports.ALL_PERMISSIONS = Object.values(exports.Permission);
function isPermission(value) {
    return exports.ALL_PERMISSIONS.includes(value);
}
//# sourceMappingURL=permissions.js.map
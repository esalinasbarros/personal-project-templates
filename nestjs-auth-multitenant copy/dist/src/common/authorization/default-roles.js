"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_ROLES = void 0;
const role_enum_js_1 = require("../enums/role.enum.js");
const permissions_js_1 = require("./permissions.js");
exports.DEFAULT_ROLES = [
    {
        name: role_enum_js_1.Role.User,
        description: 'Standard user',
        permissions: [permissions_js_1.Permission.ReadBlog],
    },
    {
        name: role_enum_js_1.Role.Admin,
        description: 'Administrator',
        permissions: [
            permissions_js_1.Permission.ReadBlog,
            permissions_js_1.Permission.WriteBlog,
            permissions_js_1.Permission.UpdateBlog,
            permissions_js_1.Permission.DeleteBlog,
            permissions_js_1.Permission.ManageUsers,
            permissions_js_1.Permission.InviteUsers,
        ],
    },
    {
        name: role_enum_js_1.Role.SuperAdmin,
        description: 'Super administrator',
        permissions: [
            permissions_js_1.Permission.ReadBlog,
            permissions_js_1.Permission.WriteBlog,
            permissions_js_1.Permission.UpdateBlog,
            permissions_js_1.Permission.DeleteBlog,
            permissions_js_1.Permission.ManageUsers,
            permissions_js_1.Permission.InviteUsers,
            permissions_js_1.Permission.ManageRoles,
        ],
    },
    {
        name: role_enum_js_1.Role.Owner,
        description: 'Owner with full access',
        permissions: [...permissions_js_1.ALL_PERMISSIONS],
    },
];
//# sourceMappingURL=default-roles.js.map
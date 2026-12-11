import {roleNodesPriv, roleNodesRead, roleNodesWrite} from './Template';

export const ROLES = {
    nodesPriv: roleNodesPriv,
    nodesRead: roleNodesRead,
    nodesWrite: roleNodesWrite,
};

export const READ_ROLES = [ROLES.nodesPriv, ROLES.nodesRead, ROLES.nodesWrite];

export const hasRole = (permissions, roleOrRoles) => {
    if (!Array.isArray(permissions)) return false;
    const roles = Array.isArray(roleOrRoles) ? roleOrRoles : [roleOrRoles];
    return permissions.some(permission => roles.includes(permission));
};

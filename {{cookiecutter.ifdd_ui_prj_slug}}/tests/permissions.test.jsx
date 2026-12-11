import {describe, expect, it} from 'vitest';
import {READ_ROLES, hasRole} from '../src/permissions';
import {roleNodesPriv, roleNodesRead, roleNodesWrite} from '../src/Template';

// The names come from the template variables shared with the be and keycloak
// templates; one fixture of the template renders other names than the defaults.
describe('roles that open the aspects', () => {
    it('are the rendered role names', () => {
        expect(READ_ROLES).toEqual([roleNodesPriv, roleNodesRead, roleNodesWrite]);
    });

    it('each of them is enough', () => {
        for (const role of [roleNodesPriv, roleNodesRead, roleNodesWrite]) {
            expect(hasRole([role], READ_ROLES)).toBe(true);
        }
    });

    it('the signed-in role alone is not', () => {
        expect(hasRole(['ifdd_public'], READ_ROLES)).toBe(false);
    });
});

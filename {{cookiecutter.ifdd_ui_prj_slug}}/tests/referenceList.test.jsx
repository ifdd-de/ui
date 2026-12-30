/**
 * A list of references shows every object, whatever resource it belongs to.
 *
 * Code under test: `LiteralField()` and `ReferenceList()` in
 * `src/ifdd/fields/LiteralField.jsx`.
 *
 * Before: the resource of the first object counted for the whole list. A project
 * with two breakers and a substation showed either the breakers or the substation,
 * and nothing said that something was missing.
 *
 * After: one list per resource, with its name above. A list with objects of one
 * resource looks as before.
 */
import {render, screen} from '@testing-library/react';
import {AdminContext, RecordContextProvider, TestMemoryRouter} from 'react-admin';
import {describe, expect, it, vi} from 'vitest';
import {LiteralField} from '../src/ifdd/fields/LiteralField';
import {ifddUrlRest} from '../src/Env';

// Whatever aspects the instance has: this test needs two.
vi.mock('../src/Env', async original => ({...await original(), ifddAspects: ['product', 'location', 'project']}));

const [q1, q2, station] = ['products/q1', 'products/q2', 'locations/north'].map(path => `${ifddUrlRest}/${path}`);

/** Shows a project that refers to `iris`; returns the resources the UI asked for. */
const show = (...iris) => {
    // Like the backend: it gets all ids, but answers with the objects of one resource.
    const getManyReference = vi.fn(async (resource, {id: ids}) => {
        const data = ids.map(id => id['@id']).filter(id => id.startsWith(`${ifddUrlRest}/${resource}/`))
            .map(id => ({id, objName: `Name of ${id.split('/').pop()}`}));
        return {data, total: data.length};
    });
    render(
        <TestMemoryRouter>
            <AdminContext dataProvider={{getManyReference}}>
                <RecordContextProvider value={{id: 1, 'project:concerns': iris.map(id => ({'@id': id}))}}>
                    <LiteralField source="project:concerns"/>
                </RecordContextProvider>
            </AdminContext>
        </TestMemoryRouter>
    );
    return () => [...new Set(getManyReference.mock.calls.map(([resource]) => resource))];
};

describe('new: objects of several resources', () => {
    it.each([
        ['the breakers come first', [q1, q2, station]],
        ['the substation comes first', [station, q1, q2]],
    ])('are all shown when %s', async (_, iris) => {
        show(...iris);
        for (const name of ['q1', 'q2', 'north']) {
            expect(await screen.findByText(`Name of ${name}`)).toBeInTheDocument();
        }
    });

    it('lead to their own pages', async () => {
        show(q1, station);
        const link = async name => (await screen.findByText(`Name of ${name}`)).closest('a').getAttribute('href');
        expect(await link('q1')).toMatch(/^\/products\/.*\/show\/product$/);
        expect(await link('north')).toMatch(/^\/locations\/.*\/show\/location$/);
    });
});

describe('unchanged: objects of one resource', () => {
    it('are one list, and only that resource is asked', async () => {
        const asked = show(q1, q2);
        expect(await screen.findByText('Name of q2')).toBeInTheDocument();
        expect(asked()).toEqual(['products']);
    });
});

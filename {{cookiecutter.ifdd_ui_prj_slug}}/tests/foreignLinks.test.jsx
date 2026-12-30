/**
 * Objects of another backend are links to the UI of that backend.
 *
 * Code under test: `foreignOf()` and `ForeignLinks()` in
 * `src/ifdd/fields/ForeignLinks.jsx`; `otherBackends` in `src/ifdd/otherBackends.js`;
 * `LiteralField()` in `src/ifdd/fields/LiteralField.jsx`.
 *
 * Before: a single one was shown as a bare address that led to the JSON document,
 * for which the browser had no login. In a list next to own objects it was left out.
 *
 * After: ifdd_ui_other_backends names the other backends. Their objects are chips
 * with kind, identifier and the title of the backend, and open in the UI over there.
 */
import {fireEvent, render, screen} from '@testing-library/react';
import {AdminContext, RecordContextProvider, TestMemoryRouter} from 'react-admin';
import {describe, expect, it, vi} from 'vitest';
import {LiteralField} from '../src/ifdd/fields/LiteralField';
import {ifddUrlRest} from '../src/Env';

const SOUTH = 'south.grid.example.ifdd.de';
vi.mock('../src/Env', async original => ({...await original(), ifddOtherBackends: [
    {url: 'https://rest.south.grid.example.ifdd.de', ui: 'https://ui.south.grid.example.ifdd.de/', title: 'Grid South'},
]}));

const foreign = number => `https://rest.${SOUTH}/products/0000000${number}-aaaa`;
const own = `${ifddUrlRest}/products/q1`;

const show = value => render(
    <TestMemoryRouter>
        <AdminContext dataProvider={{getManyReference: async () => ({data: [{id: own, objName: 'Breaker Q1'}], total: 1})}}>
            <RecordContextProvider value={{id: 1, 'function:implementedBy': value}}>
                <LiteralField source="function:implementedBy"/>
            </RecordContextProvider>
        </AdminContext>
    </TestMemoryRouter>
);
const links = () => screen.queryAllByRole('link', {name: /Grid South/});

describe('new: an object of another backend', () => {
    it('opens in the UI over there', () => {
        show({'@id': foreign(1)});
        expect(links()[0]).toHaveAttribute(
            'href', `https://ui.${SOUTH}/products/${encodeURIComponent(foreign(1))}/show`);
        expect(links()[0]).toHaveTextContent('00000001 · Grid South');
    });

    it('opens in the same window, so going back and forth leaves no pile of tabs', () => {
        show({'@id': foreign(1)});
        expect(links()[0]).not.toHaveAttribute('target');
    });

    it('stands in a list next to own objects', async () => {
        show([{'@id': own}, {'@id': foreign(1)}]);
        expect(await screen.findByText('Breaker Q1')).toBeInTheDocument();
        expect(links()).toHaveLength(1);
    });

    it('is one of ten in a long list, the rest follows on demand', () => {
        show([...Array(12).keys()].map(number => ({'@id': foreign(number)})));
        expect(links()).toHaveLength(10);
        fireEvent.click(screen.getByRole('button'));
        expect(links()).toHaveLength(12);
    });
});

describe('unchanged: any other address', () => {
    it.each([`https://rest.${SOUTH}.elsewhere.example/products/1`, 'https://example.org/products/1'])(
        '%s is a link to itself', (iri) => {
            show({'@id': iri});
            expect(links()).toHaveLength(0);
            expect(screen.getByRole('link')).toHaveAttribute('href', iri);
        });
});

describe('unchanged: an instance with an Env.js from before this setting', () => {
    it.each([['lacks the entry', {}], ['has it without a value', {ifddOtherBackends: undefined}]])('has no other backends when it %s', async (_, env) => {
        vi.resetModules();
        vi.doMock('../src/Env', () => env);
        const {otherBackends} = await import('../src/ifdd/otherBackends');
        expect(otherBackends).toEqual([]);
    });
});

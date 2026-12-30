/**
 * Terms of a group stand together, in a section that is closed at first.
 *
 * Code under test: `groupsOf()`, `TermGroup()` and `contextTabs()` in
 * `src/ifdd/tab/contextTab.jsx`.
 *
 * Before: a tab listed every value one below the other. Technical ones, e.g. when
 * the backend stored the object, stood between those people look for.
 *
 * After: terms with the same sh:group in the vocabulary (slot_group in LinkML) go
 * into one section below the others. A vocabulary without groups looks as before.
 */
import {fireEvent, render, screen} from '@testing-library/react';
import polyglotI18nProvider from 'ra-i18n-polyglot';
import {AdminContext, RecordContextProvider, TabbedShowLayout, TestMemoryRouter} from 'react-admin';
import {afterEach, describe, expect, it, vi} from 'vitest';
import german from '../src/i18n/de';
import {contextTabs} from '../src/ifdd/tab/contextTab';
import {ifddUrlType} from '../src/Env';

const NAME = 'breaker.grid.example.ifdd.de';
const NS = `${ifddUrlType}/${NAME}/`;
const breaker = (number) => ({
    id: `https://rest.grid.example.ifdd.de/products/q${number}`,
    '@context': {[NAME]: NS},
    [`${NAME}:serialNumber`]: `SN-${number}`,
    [`${NAME}:origin`]: 'asset register',
    [`${NAME}:c_created`]: '2026-01-01',
});

const VOCABULARY = [
    {'@id': `${NS}serialNumber`, label: {en: 'Serial number', de: 'Fabriknummer'}, order: 20},
    {'@id': `${NS}origin`, label: {en: 'Origin', de: 'Herkunft'}, order: 40, group: `${NS}provenance`},
    {'@id': `${NS}c_created`, label: {en: 'Created', de: 'Angelegt'}, order: 901, group: `${NS}provenance`},
    {'@id': `${NS}provenance`, '@type': 'sh:PropertyGroup', order: 900,
        label: {en: 'Origin and history', de: 'Herkunft und Verlauf'}},
];

/** Shows the tab of a breaker; resolves when the vocabulary has arrived. */
const show = async (record, vocabulary = VOCABULARY) => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async url => ({
        ok: true, json: async () => ({'@graph': url === NS ? vocabulary : []}),
    }));
    const page = render(
        <TestMemoryRouter initialEntries={[`/${NAME}`]}>
            <AdminContext i18nProvider={polyglotI18nProvider(() => german, 'de')}>
                <RecordContextProvider value={record}>
                    <TabbedShowLayout>{contextTabs(record, {aspect: 'product'})}</TabbedShowLayout>
                </RecordContextProvider>
            </AdminContext>
        </TestMemoryRouter>
    );
    await screen.findByText('Fabriknummer');
    return page;
};
const section = () => screen.queryByRole('button', {name: 'Herkunft und Verlauf'});

afterEach(() => vi.restoreAllMocks());

describe('new: a group of terms', () => {
    it('is closed at first, the other values are visible', async () => {
        await show(breaker(1));
        expect(section()).toHaveAttribute('aria-expanded', 'false');
        expect(screen.getByText('SN-1')).toBeInTheDocument();
        expect(screen.queryByText('asset register')).toBeNull();
    });

    it('shows its values with their labels when it is opened, and closes again', async () => {
        await show(breaker(1));

        fireEvent.click(section());
        expect(section()).toHaveAttribute('aria-expanded', 'true');
        for (const text of ['Herkunft', 'asset register', 'Angelegt', '2026-01-01']) {
            expect(screen.getByText(text)).toBeInTheDocument();
        }

        fireEvent.click(section());
        expect(screen.queryByText('asset register')).toBeNull();
    });

    it('is closed again for the next object', async () => {
        const {unmount} = await show(breaker(1));
        fireEvent.click(section());
        unmount();

        await show(breaker(2));
        expect(section()).toHaveAttribute('aria-expanded', 'false');
    });

    it('takes the last part of its address as a name if it has no label', async () => {
        await show(breaker(1), VOCABULARY.map(({label, ...node}) => (
            node['@id'].endsWith('provenance') ? node : {...node, label})));
        expect(screen.queryByRole('button', {name: 'provenance'})).toBeInTheDocument();
    });
});

describe('unchanged', () => {
    it('an object without values of a group has no such section', async () => {
        const {[`${NAME}:origin`]: _, [`${NAME}:c_created`]: __, ...record} = breaker(1);
        await show(record);
        expect(section()).toBeNull();
    });

    it('without groups in the vocabulary every value is visible', async () => {
        await show(breaker(1), VOCABULARY.map(({group, ...node}) => node));
        expect(section()).toBeNull();
        expect(screen.getByText('asset register')).toBeInTheDocument();
    });
});

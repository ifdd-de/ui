/**
 * Objects of another backend carry their names.
 *
 * Code under test: `createNameLoader()` and `nameLoaderOf()` in
 * `src/auth/foreignNames.js`; `ForeignLinks()` in `src/ifdd/fields/ForeignLinks.jsx`.
 *
 * Before: the link showed kind and identifier, "products 00000001 · Grid South",
 * since every backend has its own login.
 *
 * After: with `realm` in ifdd_ui_other_backends the UI asks POST /names over there,
 * with a token that opens names only. Without a session, a right or an answer over
 * there the link looks as before, and nothing waits for it.
 */
import {QueryClient} from '@tanstack/react-query';
import {render, screen} from '@testing-library/react';
import {AdminContext} from 'react-admin';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {createNameLoader, nameLoaderOf} from '../src/auth/foreignNames';
import {ForeignLinks} from '../src/ifdd/fields/ForeignLinks';

const SOUTH = {
    url: 'https://rest.south.grid.example.ifdd.de',
    ui: 'https://ui.south.grid.example.ifdd.de',
    realm: 'https://id.south.grid.example.ifdd.de/realms/ifdd',
    title: 'Grid South',
};
const breaker = number => `${SOUTH.url}/products/${number}`;
const user = {access_token: 'names-only', expired: false};

/** The session over there: at first no token, then the one of a hidden sign-in. */
const session = over => ({
    getUser: vi.fn().mockResolvedValueOnce(null).mockResolvedValue(user),
    signinSilent: vi.fn().mockResolvedValue(user),
    removeUser: vi.fn().mockResolvedValue(undefined),
    ...over,
});

/** The backend over there: it knows every breaker but number 404. */
const backendAnswers = (status = 200) => {
    const answer = vi.fn(async (url, {body}) => new Response(JSON.stringify(
        JSON.parse(body).ids.filter(id => id !== breaker(404))
            .map(id => ({'@id': id, objName: `Breaker Q${id.split('/').pop()}`})),
    ), {status}));
    vi.stubGlobal('fetch', answer);
    return answer;
};

beforeEach(() => vi.spyOn(console, 'info').mockImplementation(() => {}));
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
});

describe('new: names from another backend', () => {
    it('are asked for together, each object once, with the token for names', async () => {
        const fetch = backendAnswers();
        const {load} = createNameLoader(SOUTH, session());

        const names = await Promise.all([1, 2, 1, 404].map(number => load(breaker(number))));

        expect(names).toEqual(['Breaker Q1', 'Breaker Q2', 'Breaker Q1', null]);
        expect(fetch).toHaveBeenCalledTimes(1);
        const [url, {headers, body}] = fetch.mock.calls[0];
        expect(url).toBe(`${SOUTH.url}/names`);
        expect(headers.Authorization).toBe('Bearer names-only');
        expect(JSON.parse(body).ids).toEqual([breaker(1), breaker(2), breaker(404)]);
    });

    it('come in batches that share one sign-in', async () => {
        const fetch = backendAnswers();
        const there = session({getUser: vi.fn().mockResolvedValue(null)});
        const {load} = createNameLoader(SOUTH, there);

        await Promise.all([...Array(450).keys()].map(number => load(breaker(number))));

        expect(fetch).toHaveBeenCalledTimes(3);
        expect(there.signinSilent).toHaveBeenCalledTimes(1);
    });

    it('come after a new sign-in when the stored one has ended', async () => {
        backendAnswers();
        const there = session({
            getUser: vi.fn().mockResolvedValue({...user, expired: true}),
            signinSilent: vi.fn().mockRejectedValueOnce(new Error('invalid_grant')).mockResolvedValue(user),
        });
        expect(await createNameLoader(SOUTH, there).load(breaker(1))).toBe('Breaker Q1');
        expect(there.removeUser).toHaveBeenCalled();
    });
});

describe('new: when there are none to be had', () => {
    it.each([
        ['nobody is signed in over there', {signinSilent: vi.fn().mockRejectedValue(new Error('login_required'))}, 200],
        ['the user has no right over there', {}, 403],
        ['the other backend is broken', {}, 500],
    ])('the other backend is left alone for a minute: %s', async (_, over, status) => {
        vi.useFakeTimers();
        backendAnswers(status);
        const there = session(over);
        const {load} = createNameLoader(SOUTH, there);
        const ask = async () => {
            const name = load(breaker(1));
            await vi.advanceTimersByTimeAsync(50);
            return name;
        };

        expect(await ask()).toBeNull();
        const asked = there.getUser.mock.calls.length;
        expect(await ask()).toBeNull();
        expect(there.getUser).toHaveBeenCalledTimes(asked);

        await vi.advanceTimersByTimeAsync(60000);
        await ask();
        expect(there.getUser.mock.calls.length).toBeGreaterThan(asked);
    });

    it('nobody is asked without `realm` in the configuration', () => {
        expect(nameLoaderOf({...SOUTH, realm: undefined})).toBeNull();
        expect(nameLoaderOf(undefined)).toBeNull();
    });
});

describe('new: the link', () => {
    const show = (load, iris, options) => render(
        <AdminContext {...options}>
            <ForeignLinks iris={iris} backends={[SOUTH]} loaderOf={() => ({load})}/>
        </AdminContext>
    );

    it('shows the name, or kind and identifier without one', async () => {
        show(async iri => (iri === breaker(1) ? 'Breaker Q1' : null), [breaker(1), breaker(2)]);
        expect(await screen.findByText('Breaker Q1 · Grid South')).toBeInTheDocument();
        expect(screen.getByText(/ 2 · Grid South$/)).toBeInTheDocument();
    });

    it('takes a known name from memory on the next page', async () => {
        const queryClient = new QueryClient();
        const load = vi.fn(async () => 'Breaker Q1');
        const {unmount} = show(load, [breaker(1)], {queryClient});
        await screen.findByText('Breaker Q1 · Grid South');
        unmount();

        show(load, [breaker(1)], {queryClient});

        expect(screen.getByText('Breaker Q1 · Grid South')).toBeInTheDocument();
        expect(load).toHaveBeenCalledTimes(1);
    });
});

/**
 * Sign-in comes back to the page it started from.
 *
 * Code under test: `signIn()` and `returnTarget()` in `src/auth/signIn.js`;
 * `AuthProvider()` in `src/auth/AuthProvider.jsx`.
 *
 * Before: a link to an object, e.g. in an e-mail, led to Keycloak and from there to
 * the dashboard. The page the link meant was forgotten.
 *
 * After: the page travels in the state of the OIDC request, which oidc-client-ts
 * keeps in the browser, and opens after the sign-in. Only pages of this app count.
 */
import {render} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import AuthProvider from '../src/auth/AuthProvider';

const ORIGIN = 'https://ui.grid.example.ifdd.de';
const PAGE = `/products/${encodeURIComponent('https://rest.grid.example.ifdd.de/products/q1')}/show`;

let auth;
vi.mock('react-oidc-context', () => ({AuthProvider: ({children}) => children, useAuth: () => auth}));

let opened;        // where the app has sent the browser
const browserIsAt = (address) => {
    const {pathname, search, hash} = new URL(address, ORIGIN);
    opened = undefined;
    vi.stubGlobal('location', {
        origin: ORIGIN, pathname, search, hash,
        replace: target => { opened = target; },
        set href(target) { opened = target; },
    });
};

const openApp = (over) => {
    auth = {
        isLoading: false,
        isAuthenticated: false,
        events: {addAccessTokenExpired: () => () => {}},
        signinRedirect: vi.fn().mockResolvedValue(undefined),
        ...over,
    };
    render(<AuthProvider><p>the app</p></AuthProvider>);
};

/** Keycloak sends the browser back; `state` is what the app gave along. */
const comeBackWith = (state) => {
    browserIsAt('/authentication/callback?code=1&state=2');
    openApp({isAuthenticated: true, user: {state}});
    return new URL(opened, ORIGIN);
};

beforeEach(() => browserIsAt('/'));
afterEach(() => vi.unstubAllGlobals());

describe('new: the way back', () => {
    it('leads to the page that was opened, with its query and anchor', () => {
        browserIsAt(`${PAGE}?tab=1#history`);
        openApp();
        const request = auth.signinRedirect.mock.calls[0][0];

        expect(comeBackWith(request?.state).href).toBe(`${ORIGIN}${PAGE}?tab=1#history`);
    });
});

describe('unchanged: the dashboard', () => {
    it.each([
        ['no page is known', undefined],
        ['the page was the end of another sign-in', {returnTo: '/authentication/callback?code=0'}],
        ['the page was the login page', {returnTo: '/login'}],
    ])('opens when %s', (_, state) => {
        expect(comeBackWith(state).href).toBe(`${ORIGIN}/`);
    });

    it.each([
        'https://elsewhere.example', '//elsewhere.example/x', '/\\elsewhere.example', '/.//elsewhere.example',
        'javascript:alert(1)', 7,
    ])('opens instead of an address outside the app: %s', (returnTo) => {
        expect(comeBackWith({returnTo}).origin).toBe(ORIGIN);
    });
});

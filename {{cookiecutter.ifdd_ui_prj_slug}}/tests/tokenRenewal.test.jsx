/**
 * The page stays as it is when the access token is renewed.
 *
 * Code under test: `useSignInAgain()` and `AuthContent()` in
 * `src/auth/AuthProvider.jsx`.
 *
 * Before: while a token was renewed the app gave way to "Initializing
 * authentication…" and was then built anew. Every few minutes the page flickered,
 * open sections closed and text in a filter was lost. If the renewal failed, an error
 * page took its place, although the old token was still valid.
 *
 * After: oidc-client-ts renews the token in the background and nobody notices. Only
 * when the token has ended and cannot be renewed, the user signs in again.
 */
import {act, render, screen} from '@testing-library/react';
import {useEffect} from 'react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import AuthProvider from '../src/auth/AuthProvider';

let auth;
vi.mock('react-oidc-context', () => ({AuthProvider: ({children}) => children, useAuth: () => auth}));

let tokenEnds;      // what oidc-client-ts calls when the token has ended
let timesBuilt;     // how often the app was built; once is right

const App = () => {
    useEffect(() => { timesBuilt += 1; }, []);
    return <p>the app</p>;
};

const signedIn = {isLoading: false, isAuthenticated: true, error: undefined, activeNavigator: undefined};

const start = (state = signedIn) => {
    auth = {
        ...state,
        events: {addAccessTokenExpired: (handler) => { tokenEnds = handler; return () => {}; }},
        signinRedirect: vi.fn().mockResolvedValue(undefined),
        signinSilent: vi.fn().mockResolvedValue(null),
    };
    const {rerender} = render(<AuthProvider><App/></AuthProvider>);
    return (change) => {
        auth = {...auth, ...change};
        rerender(<AuthProvider><App/></AuthProvider>);
    };
};

beforeEach(() => {
    timesBuilt = 0;
    tokenEnds = undefined;
});

describe('new: while somebody works', () => {
    it('the page stays when the token is renewed', () => {
        const change = start();

        change({isLoading: true, activeNavigator: 'signinSilent'});
        expect(screen.queryByText('the app')).toBeInTheDocument();
        change(signedIn);

        expect(timesBuilt).toBe(1);
    });

    it('the page stays when the renewal fails, the token is still valid', () => {
        const change = start();

        change({error: {source: 'renewSilent', message: 'network'}});

        expect(screen.queryByText('the app')).toBeInTheDocument();
        expect(auth.signinRedirect).not.toHaveBeenCalled();
    });
});

describe('new: when the token has ended, e.g. after the computer slept', () => {
    it('it is renewed first', async () => {
        start();
        auth.signinSilent.mockResolvedValue({access_token: 'new'});

        expect(tokenEnds).toBeDefined();
        await act(() => tokenEnds());

        expect(auth.signinRedirect).not.toHaveBeenCalled();
    });

    it('the user signs in only if there is no session any more', async () => {
        start();
        auth.signinSilent.mockResolvedValue(null);

        expect(tokenEnds).toBeDefined();
        await act(() => tokenEnds());

        expect(auth.signinRedirect).toHaveBeenCalledTimes(1);
    });
});

describe('unchanged', () => {
    it('nobody sees the app without a sign-in', () => {
        start({...signedIn, isAuthenticated: false});
        expect(screen.queryByText('the app')).toBeNull();
        expect(auth.signinRedirect).toHaveBeenCalledTimes(1);
    });

    it('a sign-in that failed is shown', () => {
        start({...signedIn, isAuthenticated: false, error: {source: 'signinCallback', message: 'state is missing'}});
        expect(screen.getByText('state is missing')).toBeInTheDocument();
        expect(auth.signinRedirect).not.toHaveBeenCalled();
    });
});

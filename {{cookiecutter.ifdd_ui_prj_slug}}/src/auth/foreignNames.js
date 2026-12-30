import {UserManager, WebStorageStateStore} from 'oidc-client-ts';

// Names of objects of other backends, asked for at those backends.
//
// Every backend has its own login. If the browser is signed in over there too,
// a hidden frame gets a token for the client "ifdd-names", which carries one
// role: names by @id (POST /names of ifdd-be-core). It cannot read documents.
// Without a session, a right or an answer there is no name; nobody waits for
// it and nothing else depends on it.

const TIMEOUT = 5000;
// The backend takes 500; smaller requests keep the answer of a first page fast.
const BATCH = 200;
// Collect the ids of one page before asking.
const COLLECT = 20;
// After a failure: how long the backend is left alone.
const PAUSE = 60000;
export const NAMES_CALLBACK = '/names-callback.html';

const trim = url => url.replace(/\/+$/, '');

const managerOf = ({realm, client = 'ifdd-names'}) => {
    const endpoint = `${trim(realm)}/protocol/openid-connect`;
    const callback = `${window.location.origin}${NAMES_CALLBACK}`;
    return new UserManager({
        authority: realm,
        client_id: client,
        metadata: {
            issuer: realm,
            authorization_endpoint: `${endpoint}/auth`,
            token_endpoint: `${endpoint}/token`,
        },
        redirect_uri: callback,
        silent_redirect_uri: callback,
        scope: 'openid',
        automaticSilentRenew: false,
        silentRequestTimeoutInSeconds: TIMEOUT / 1000,
        requestTimeoutInSeconds: TIMEOUT / 1000,
        // gone with the tab, unlike the login of this UI
        userStore: new WebStorageStateStore({store: window.sessionStorage}),
    });
};

/** Asks one backend; `load(iri)` gives the name, or null if there is none to be had. */
export const createNameLoader = (backend, manager = managerOf(backend)) => {
    let waiting = [];
    let timer = null;
    let signIn = null;
    let pausedUntil = 0;

    const token = async () => {
        const user = await manager.getUser();
        if (user && !user.expired) return user.access_token;
        // several batches share one sign-in
        signIn ??= manager.signinSilent()
            .catch(async error => {
                if (!user) throw error;
                // the session behind the stored refresh token has ended; there may be a new one
                await manager.removeUser();
                return manager.signinSilent();
            })
            .finally(() => { signIn = null; });
        return (await signIn)?.access_token;
    };

    const ask = async (iris) => {
        const bearer = await token();
        const answer = await fetch(`${trim(backend.url)}/names`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json', Authorization: `Bearer ${bearer}`},
            body: JSON.stringify({ids: iris}),
            signal: AbortSignal.timeout(TIMEOUT),
        });
        if (answer.status === 401) await manager.removeUser();
        if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
        return new Map((await answer.json()).map(entry => [entry['@id'], entry.objName]));
    };

    const answerAll = async (batch) => {
        let names = new Map();
        if (Date.now() >= pausedUntil) {
            try {
                names = await ask([...new Set(batch.map(({iri}) => iri))]);
            } catch (error) {
                pausedUntil = Date.now() + PAUSE;
                console.info(`No names from ${backend.url}: ${error.message}`);
            }
        }
        batch.forEach(({iri, resolve}) => resolve(names.get(iri) ?? null));
    };

    const flush = () => {
        timer = null;
        const all = waiting;
        waiting = [];
        for (let i = 0; i < all.length; i += BATCH) answerAll(all.slice(i, i + BATCH));
    };

    return {
        load: iri => new Promise(resolve => {
            waiting.push({iri, resolve});
            timer ??= setTimeout(flush, COLLECT);
        }),
        forget: () => manager.removeUser(),
    };
};

const loaders = new Map();

/** The loader of a backend, or null if it is configured without `realm`. */
export const nameLoaderOf = (backend) => {
    if (!backend?.realm) return null;
    if (!loaders.has(backend.url)) loaders.set(backend.url, createNameLoader(backend));
    return loaders.get(backend.url);
};

/** On sign-out: no token of another backend stays in the tab. */
export const forgetForeign = backends => Promise.all(
    backends.map(backend => nameLoaderOf(backend)?.forget()),
);

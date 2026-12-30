// Sign-in that comes back to the page it started from, e.g. the link to an
// object in an e-mail. The address travels in the state of the
// OIDC request: oidc-client-ts keeps it in the browser and hands it back as
// user.state on the callback page.

// The app's own technical pages are no place to come back to.
const NO_TARGET = /^\/(authentication|login)(\/|$)/;

export const signIn = auth => auth.signinRedirect({
    state: {returnTo: window.location.pathname + window.location.search + window.location.hash},
});

// Only an address of this app, never another site ("//example.org", "https:...").
export const returnTarget = user => {
    const target = user?.state?.returnTo;
    const home = `${window.location.origin}/`;
    if (typeof target !== 'string' || !target.startsWith('/')) return home;
    const url = new URL(target, home);
    return url.origin === window.location.origin && !NO_TARGET.test(url.pathname) ? url.href : home;
};

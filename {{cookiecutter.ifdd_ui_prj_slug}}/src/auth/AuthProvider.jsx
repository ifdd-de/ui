import {useEffect, useState} from 'react';
import {AuthProvider as OidcAuthProvider, useAuth} from 'react-oidc-context';
import getAuthConfig from './authConfig';
import {returnTarget, signIn} from './signIn';

const LoadingScreen = ({message, subMessage}) => (
    <div style={{textAlign: 'center', padding: '50px'}}>
        <h2>{message}</h2>
        <p>{subMessage}</p>
    </div>
);

const ErrorScreen = ({error}) => (
    <div style={{textAlign: 'center', padding: '50px', color: 'red'}}>
        <h2>Authentifizierungsfehler</h2>
        <p>{error?.message || 'Unbekannter Fehler bei der Anmeldung'}</p>
        <button onClick={() => window.location.href = '/'}>Erneut versuchen</button>
    </div>
);


const AuthCallback = () => {
    const auth = useAuth();
    useEffect(() => {
        // Nur weiterleiten, wenn Authentifizierung bestätigt ist
        if (auth.isAuthenticated) {
            // replace: the back button skips the callback page
            window.location.replace(returnTarget(auth.user));
        }
    }, [auth.isAuthenticated]);

    return <LoadingScreen
        message="Authentication successful"
        subMessage="You are being redirected..."
    />;};

// A renewal in the background that failed. The page stays: the token may still be
// valid, and when it ends the user is sent to sign in.
const RENEWAL = ['renewSilent', 'signinSilent'];

/** The token has ended although it is renewed in time, e.g. after the computer slept. */
const useSignInAgain = (auth) => {
    useEffect(() => {
        const again = async () => {
            if (!navigator.onLine) {
                window.addEventListener('online', again, {once: true});
                return;
            }
            if (!await auth.signinSilent()) await signIn(auth);
        };
        const remove = auth.events.addAccessTokenExpired(again);
        return () => {
            remove();
            window.removeEventListener('online', again);
        };
    }, [auth.events]);
};

const AuthContent = ({children}) => {
    const auth = useAuth();
    const failed = auth.error && !RENEWAL.includes(auth.error.source);
    useSignInAgain(auth);
    const [redirectAttempted, setRedirectAttempted] = useState(false);
    const isCallbackPath = window.location.pathname === '/authentication/callback';

    useEffect(() => {
        if (!auth.isLoading && !auth.isAuthenticated && !isCallbackPath && !auth.activeNavigator && !failed && !redirectAttempted) {
            setRedirectAttempted(true);
            signIn(auth).catch(error => {
                console.error("Error during automatic login:", error);
            });
        }
    }, [auth.isLoading, auth.isAuthenticated, auth, isCallbackPath, auth.activeNavigator]);
    // first: also while a renewal is running (isLoading), or the whole app would be built anew
    if (auth.isAuthenticated && !isCallbackPath) {
        return <>{children}</>;
    }

    if (auth.isLoading) {
        return <LoadingScreen
            message="Initializing authentication..."
            subMessage="Please wait while the connection is being established."
        />;    }

    if (failed) {
        return <ErrorScreen error={auth.error}/>;
    }

    if (isCallbackPath) {
        return <AuthCallback/>;
    }

    return <LoadingScreen
        message="Redirecting to login..."
        subMessage="You are being automatically redirected to the login server."
    />;};

const AuthProvider = ({children}) => {
    const oidcConfig = getAuthConfig();

    return (
        <OidcAuthProvider {...oidcConfig}>
            <AuthContent>
                {children}
            </AuthContent>
        </OidcAuthProvider>
    );
};

export default AuthProvider;

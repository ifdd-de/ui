// The hidden frame of foreignNames.js ends here: hand the answer to the page around it.
import {UserManager} from 'oidc-client-ts';

new UserManager({authority: '-', client_id: '-', redirect_uri: '-'}).signinSilentCallback()
    .catch(error => console.warn('Sign-in for names', error.message));

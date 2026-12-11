import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import {AdminContext} from 'react-admin';
import polyglotI18nProvider from 'ra-i18n-polyglot';
import english from '../src/i18n/en';
import {Dashboard} from '../src/Dashboard';

vi.mock('react-oidc-context', () => ({useAuth: () => ({isAuthenticated: false})}));
// The version comes from src/Template.js (kept current by cruft update), not
// from src/Env.js (on the skip list, so it keeps the version of the generation).
vi.mock('../src/Template', async importOriginal => ({...await importOriginal(), ifddVersion: '99.99.99'}));

describe('dashboard version', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
    });
    afterEach(() => vi.unstubAllGlobals());

    it('shows the version of src/Template.js', async () => {
        render(
            <AdminContext i18nProvider={polyglotI18nProvider(() => english, 'en')}>
                <Dashboard permissions={[]} permissionsLoaded/>
            </AdminContext>,
        );
        expect(await screen.findByText(/Frontend 99\.99\.99/)).toBeTruthy();
    });
});

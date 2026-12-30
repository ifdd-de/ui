import {useState} from 'react';
import {useQueries} from '@tanstack/react-query';
import {useTranslate} from 'react-admin';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import {otherBackends} from '../otherBackends';
import {nameLoaderOf} from '../../auth/foreignNames';

const FIRST = 10;
// A name stays in memory this long, over all pages; a missing one is asked for again sooner.
const NAME_FRESH = 10 * 60000;
const NONE_FRESH = 60000;

const base = (url) => url.replace(/\/+$/, '') + '/';

/**
 * Where an object of another backend is shown: `{resource, key, title, href}`,
 * or null for an IRI of none of the backends in `ifddOtherBackends`.
 *
 * Every backend has its own login, so this UI cannot read the object; it links
 * to the page of the object in the UI over there. See useNames for its name.
 */
export const foreignOf = (iri, backends = otherBackends) => {
    if (typeof iri !== 'string') return null;
    const [backend] = backends.filter(({url}) => iri.startsWith(base(url)))
        .sort((a, b) => b.url.length - a.url.length);
    if (!backend) return null;
    const [resource, key = ''] = iri.slice(base(backend.url).length).split('/');
    return {
        resource,
        key,
        title: backend.title,
        backend,
        href: `${base(backend.ui)}${resource}/${encodeURIComponent(iri)}/show`,
    };
};

/** The names of objects of other backends in the order of `iris`; undefined or null while or if there is none. */
const useNames = (iris, backends, loaderOf) => useQueries({
    queries: iris.map(iri => {
        const loader = loaderOf(foreignOf(iri, backends)?.backend);
        return {
            queryKey: ['foreign-name', iri],
            queryFn: () => loader.load(iri),
            enabled: Boolean(loader),
            retry: false,
            staleTime: query => (query.state.data ? NAME_FRESH : NONE_FRESH),
            gcTime: NAME_FRESH,
            // back from the other UI, now signed in there: missing names are asked for again
            refetchOnWindowFocus: true,
        };
    }),
    combine: results => results.map(({data}) => data),
});

/** Objects of other backends as links to their UI, the first ten at first. */
export const ForeignLinks = ({iris, backends = otherBackends, loaderOf = nameLoaderOf}) => {
    const translate = useTranslate();
    const [all, setAll] = useState(false);
    const shown = all ? iris : iris.slice(0, FIRST);
    const names = useNames(shown, backends, loaderOf);
    return (
        <Stack direction="row" flexWrap="wrap" gap={1} component="span">
            {shown.map((iri, index) => {
                const {resource, key, title, href} = foreignOf(iri, backends);
                const kind = translate(`resources.${resource}.name`, {smart_count: 1, _: resource});
                return (
                    <Chip
                        key={iri}
                        component="a"
                        href={href}
                        clickable
                        size="small"
                        title={iri}
                        label={`${names[index] || `${kind} ${key.slice(0, 8)}`} · ${title}`}
                    />
                );
            })}
            {!all && iris.length > FIRST && (
                <Chip
                    size="small"
                    variant="outlined"
                    onClick={() => setAll(true)}
                    label={translate('ifdd.foreign.all', {count: iris.length, _: `All ${iris.length}`})}
                />
            )}
        </Stack>
    );
};

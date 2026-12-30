import {RichTextField} from 'react-admin';

/**
 * Formatted text (rdf:HTML).
 *
 * RichTextField cleans the HTML with DOMPurify. Beyond scripts, which it
 * always removes, nothing may restyle the page, ask for input or load
 * something: a text only shows text.
 */
const PURIFY = {
    USE_PROFILES: {html: true},
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'img', 'picture', 'audio', 'video'],
    FORBID_ATTR: ['class', 'id'],
};

const SX = {
    // Whatever the style of the text says, it stays in its place.
    display: 'block',
    position: 'relative',
    overflow: 'auto',
    contain: 'paint',
    maxWidth: '60rem',
    '& a': {color: 'primary.main'},
    '& table': {borderCollapse: 'collapse'},
    '& td, & th': {border: 1, borderColor: 'divider', padding: '2px 6px', verticalAlign: 'top'},
};

export const HtmlField = ({source}) => <RichTextField source={source} purifyOptions={PURIFY} sx={SX}/>;

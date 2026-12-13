import {useTranslate} from 'react-admin';
import {lastSegment, plain, property} from './jsonld';

const DCT = ['http://purl.org/dc/terms/', 'https://purl.org/dc/terms/'];
const DCT_PREFIXES = ['dct', 'dcterms'];

/**
 * An object in a GIS (geo:Feature): "identifier (source)".
 *
 * The source is the IRI of the GIS or data set (dct:source), shown by its
 * last path segment with the full IRI as tooltip; it is no document of this
 * installation and is not linked. The identifier is dct:identifier.
 */
export const GeoFeature = ({value}) => {
    const translate = useTranslate();
    const identifier = plain(property(value, DCT, DCT_PREFIXES, 'identifier'));
    const source = plain(property(value, DCT, DCT_PREFIXES, 'source'));
    const name = identifier ?? translate('ifdd.geo.noIdentifier');
    return <span title={source}>{source ? `${name} (${lastSegment(source)})` : String(name)}</span>;
};

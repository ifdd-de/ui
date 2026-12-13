import {useLocale, useTranslate} from 'react-admin';
import {plain, property} from './jsonld';
import {formatPoint, parseWktPoint} from './wkt';

const GEO = ['http://www.opengis.net/ont/geosparql#', 'https://www.opengis.net/ont/geosparql#'];

/**
 * A geometry (geo:Geometry with geo:asWKT): a CRS84 point as latitude and
 * longitude in the language of the UI, the WKT as tooltip. Any other
 * geometry is shown as its WKT text.
 */
export const GeoGeometry = ({value}) => {
    const translate = useTranslate();
    const locale = useLocale();
    const wkt = plain(property(value, GEO, ['geo'], 'asWKT'));
    const point = parseWktPoint(wkt);
    if (!point) return <span>{wkt ?? ''}</span>;
    return <span title={wkt}>{formatPoint(point, locale, translate)}</span>;
};

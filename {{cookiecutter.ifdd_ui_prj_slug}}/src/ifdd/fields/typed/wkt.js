/**
 * Points in WKT (OGC GeoSPARQL, geo:wktLiteral).
 *
 * Only a point in CRS84 is read: longitude first, latitude second. A literal
 * without a reference system is CRS84 as GeoSPARQL defines. Anything else
 * (another reference system, a line, a polygon, broken text) gives null, so
 * that the caller shows the raw text and never a wrong position.
 */

const CRS84 = [
    'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
    'https://www.opengis.net/def/crs/OGC/1.3/CRS84',
];
const NUMBER = '[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?';
const POINT = new RegExp(`^\\s*(?:<([^>]*)>\\s*)?POINT\\s*\\(\\s*(${NUMBER})\\s+(${NUMBER})\\s*\\)\\s*$`, 'i');

export const parseWktPoint = (wkt) => {
    if (typeof wkt !== 'string') return null;
    const match = POINT.exec(wkt);
    if (!match) return null;
    if (match[1] && !CRS84.includes(match[1])) return null;
    const longitude = Number(match[2]);
    const latitude = Number(match[3]);
    if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) return null;
    return {longitude, latitude};
};

/** "51,25° N, 10,0001° O": latitude first, hemispheres from the translation (ifdd.geo.*). */
export const formatPoint = ({longitude, latitude}, locale, translate) => {
    const number = new Intl.NumberFormat(locale, {maximumFractionDigits: 6});
    const lat = `${number.format(Math.abs(latitude))}° ${translate(latitude < 0 ? 'ifdd.geo.south' : 'ifdd.geo.north')}`;
    const lon = `${number.format(Math.abs(longitude))}° ${translate(longitude < 0 ? 'ifdd.geo.west' : 'ifdd.geo.east')}`;
    return `${lat}, ${lon}`;
};

import {describe, expect, it} from 'vitest';
import {render, screen} from '@testing-library/react';
import {AdminContext, RecordContextProvider, TestMemoryRouter} from 'react-admin';
import polyglotI18nProvider from 'ra-i18n-polyglot';
import german from '../src/i18n/de';
import english from '../src/i18n/en';
import {kindOf, LiteralField} from '../src/ifdd/fields/LiteralField';
import {rendererFor} from '../src/ifdd/fields/typed/registry';
import {formatPoint, parseWktPoint} from '../src/ifdd/fields/typed/wkt';

const GEO = 'http://www.opengis.net/ont/geosparql#';
const DCT = 'http://purl.org/dc/terms/';
const CRS84 = 'http://www.opengis.net/def/crs/OGC/1.3/CRS84';

const feature = (identifier, source) => ({
    '@type': `${GEO}Feature`,
    [`${DCT}identifier`]: identifier,
    [`${DCT}source`]: {'@id': source},
});
const geometry = (wkt) => ({
    '@type': `${GEO}Geometry`,
    [`${GEO}asWKT`]: {'@type': `${GEO}wktLiteral`, '@value': wkt},
});

describe('WKT points', () => {
    it('reads CRS84 as longitude first, latitude second', () => {
        expect(parseWktPoint(`<${CRS84}> POINT(10.5 51.25)`)).toEqual({longitude: 10.5, latitude: 51.25});
    });

    it('takes a literal without a reference system as CRS84, like GeoSPARQL', () => {
        expect(parseWktPoint('POINT(-70.6 -33.45)')).toEqual({longitude: -70.6, latitude: -33.45});
    });

    it('accepts CRS84 under https and spaces and case as WKT allows', () => {
        expect(parseWktPoint('<https://www.opengis.net/def/crs/OGC/1.3/CRS84>  point ( 1 2 )'))
            .toEqual({longitude: 1, latitude: 2});
    });

    it.each([
        ['another reference system', '<http://www.opengis.net/def/crs/EPSG/0/25832> POINT(345000 5690000)'],
        ['a polygon', 'POLYGON((0 0, 1 0, 1 1, 0 0))'],
        ['broken text', 'POINT(10.5)'],
        ['a latitude out of range', 'POINT(10 95)'],
        ['a longitude out of range', 'POINT(190 10)'],
        ['no text', undefined],
    ])('does not read %s as a point', (_, wkt) => {
        expect(parseWktPoint(wkt)).toBeNull();
    });

    it('formats latitude and longitude with hemispheres in the language of the UI', () => {
        const de = key => ({'ifdd.geo.north': 'N', 'ifdd.geo.south': 'S', 'ifdd.geo.east': 'O', 'ifdd.geo.west': 'W'}[key]);
        const en = key => ({'ifdd.geo.north': 'N', 'ifdd.geo.south': 'S', 'ifdd.geo.east': 'E', 'ifdd.geo.west': 'W'}[key]);
        expect(formatPoint({longitude: 10.0001, latitude: 51.25}, 'de-DE', de)).toBe('51,25° N, 10,0001° O');
        expect(formatPoint({longitude: 10.0001, latitude: 51.25}, 'en-GB', en)).toBe('51.25° N, 10.0001° E');
        expect(formatPoint({longitude: -70.6, latitude: -33.45}, 'en-GB', en)).toBe('33.45° S, 70.6° W');
    });
});

describe('registry of typed values', () => {
    it('finds the renderer by @type, as full IRI and as CURIE', () => {
        expect(rendererFor(feature('A', 'https://gis.example.org/a')).name).toBe('geoFeature');
        expect(rendererFor({'@type': 'geo:Feature'}).name).toBe('geoFeature');
        expect(rendererFor({type: 'geo:Geometry'}).name).toBe('geoGeometry');
        expect(rendererFor({'@type': 'http://qudt.org/schema/qudt/QuantityValue'}).name).toBe('quantityValue');
        expect(rendererFor({'@type': 'qudt:QuantityValue'}).name).toBe('quantityValue');
    });

    it('knows nothing of other types', () => {
        expect(rendererFor({'@type': 'https://example.org/Thing'})).toBeUndefined();
        expect(rendererFor({foo: 'bar'})).toBeUndefined();
    });
});

describe('classification of embedded objects', () => {
    it('recognises features, geometries and lists of features', () => {
        expect(kindOf(feature('A', 'https://gis.example.org/a'))).toBe('geoFeature');
        expect(kindOf(geometry('POINT(1 2)'))).toBe('geoGeometry');
        expect(kindOf([feature('A', 'x'), feature('B', 'y')])).toBe('typedList');
    });

    it('keeps quantity values and references as before', () => {
        expect(kindOf({'@type': 'http://qudt.org/schema/qudt/QuantityValue'})).toBe('quantityValue');
        expect(kindOf({'@id': 'http://example.org/a'})).toBe('single_reference');
    });

    it('marks unknown embedded objects instead of dropping them', () => {
        expect(kindOf({foo: 'bar'})).toBe('unknown');
        expect(kindOf([{foo: 'bar'}])).toBe('unknown');
        expect(kindOf([feature('A', 'x'), {foo: 'bar'}])).toBe('unknown');
    });
});

const renderField = (record, source, messages = german, locale = 'de') => render(
    <TestMemoryRouter>
        <AdminContext i18nProvider={polyglotI18nProvider(() => messages, locale)}>
            <RecordContextProvider value={record}>
                <LiteralField source={source} label="x"/>
            </RecordContextProvider>
        </AdminContext>
    </TestMemoryRouter>
);

describe('rendering', () => {
    it('shows a GIS reference as identifier (source), with the source IRI as tooltip', () => {
        renderField({ref: feature('PARCEL-1', 'https://gis.example.org/cadastre')}, 'ref');
        const text = screen.getByText('PARCEL-1 (cadastre)');
        expect(text.getAttribute('title')).toBe('https://gis.example.org/cadastre');
    });

    it('shows a list of GIS references, also with CURIE keys and typed identifiers', () => {
        const curie = {'@type': 'geo:Feature', 'dct:identifier': {'@value': 'B-2'}, 'dct:source': 'https://gis.example.org/buildings'};
        renderField({refs: [feature('PARCEL-1', 'https://gis.example.org/cadastre'), curie]}, 'refs');
        expect(screen.getByText('PARCEL-1 (cadastre)')).toBeInTheDocument();
        expect(screen.getByText('B-2 (buildings)')).toBeInTheDocument();
    });

    it('names a GIS reference without identifier or source in the language of the UI', () => {
        renderField({ref: {'@type': `${GEO}Feature`, [`${DCT}source`]: {'@id': 'https://gis.example.org/cadastre'}}}, 'ref');
        expect(screen.getByText('ohne Kennung (cadastre)')).toBeInTheDocument();
    });

    it('shows a CRS84 point as latitude and longitude, the WKT as tooltip, in German', () => {
        const wkt = `<${CRS84}> POINT(10.0001 51.25)`;
        renderField({point: geometry(wkt)}, 'point');
        expect(screen.getByText('51,25° N, 10,0001° O').getAttribute('title')).toBe(wkt);
    });

    it('shows the same point in English', () => {
        renderField({point: geometry('POINT(10.0001 51.25)')}, 'point', english, 'en');
        expect(screen.getByText('51.25° N, 10.0001° E')).toBeInTheDocument();
    });

    it('shows a geometry it cannot read as point as raw text, never as a wrong point', () => {
        const wkt = '<http://www.opengis.net/def/crs/EPSG/0/25832> POINT(345000 5690000)';
        renderField({point: geometry(wkt)}, 'point');
        expect(screen.getByText(wkt)).toBeInTheDocument();
    });

    it('shows an unknown embedded object as compact JSON', () => {
        renderField({odd: {foo: 'bar', n: 1}}, 'odd');
        expect(screen.getByText('{"foo":"bar","n":1}')).toBeInTheDocument();
    });
});

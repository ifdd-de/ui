import {FunctionField} from 'react-admin';
import {QuantityValueField} from '../QuantityValueField';
import {GeoFeature} from './GeoFeature';
import {GeoGeometry} from './GeoGeometry';
import {spellings, typesOf} from './jsonld';

const QUDT = 'http://qudt.org/schema/qudt/';
const GEO = 'http://www.opengis.net/ont/geosparql#';

/**
 * Renderers of embedded objects, chosen by @type.
 *
 * A new type is a new file with its component and one entry here, not a new
 * branch in LiteralField. `Value` shows one value (also inside a list);
 * `field` gives the react-admin field for a value of the record.
 */
const valueField = (Value) => ({label, value}) => (
    <FunctionField label={label} render={() => <Value value={value}/>}/>
);

const RENDERERS = [
    {
        name: 'quantityValue',
        types: spellings(QUDT, 'qudt', 'QuantityValue'),
        // Reads its value from the record (source), with the unit from the unit service.
        field: ({label, source, rest}) => <QuantityValueField label={label} source={source} {...rest}/>,
    },
    {name: 'geoFeature', types: spellings(GEO, 'geo', 'Feature'), Value: GeoFeature, field: valueField(GeoFeature)},
    {name: 'geoGeometry', types: spellings(GEO, 'geo', 'Geometry'), Value: GeoGeometry, field: valueField(GeoGeometry)},
];

/** The renderer for an embedded object, or undefined. */
export const rendererFor = (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
    const types = typesOf(value);
    return RENDERERS.find(renderer => renderer.types.some(type => types.includes(type)));
};

/** The renderer of a kind returned by kindOf, or undefined. */
export const rendererNamed = (name) => RENDERERS.find(renderer => renderer.name === name);

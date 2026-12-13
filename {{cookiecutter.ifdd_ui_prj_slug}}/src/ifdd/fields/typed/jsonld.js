/**
 * Small helpers to read embedded JSON-LD objects in the forms the backend
 * gives: properties as full IRI or as CURIE, values plain or as
 * {"@value": …} / {"@id": …}, the type as "@type" or its alias "type".
 */

/** The types of an object, always as a list. */
export const typesOf = (value) => {
    const type = value?.['@type'] ?? value?.type;
    if (type === undefined || type === null) return [];
    return Array.isArray(type) ? type : [type];
};

/** A plain value of a literal or a reference. */
export const plain = (value) => (value && typeof value === 'object' ? value['@value'] ?? value['@id'] : value);

/** A property by full IRI (any of the namespaces), as CURIE (any of the prefixes) or by its bare name. */
export const property = (value, namespaces, prefixes, name) => {
    for (const ns of namespaces) {
        if (value[ns + name] !== undefined) return value[ns + name];
    }
    for (const prefix of prefixes) {
        if (value[`${prefix}:${name}`] !== undefined) return value[`${prefix}:${name}`];
    }
    return value[name];
};

/** The last path segment of an IRI, e.g. "cadastre" of https://gis.example.org/cadastre. */
export const lastSegment = (iri) => String(iri).replace(/[/#]+$/, '').split(/[/#]/).pop();

/** A type in its common spellings: http and https namespace, and the CURIE. */
export const spellings = (namespace, prefix, name) => [
    namespace + name,
    namespace.replace(/^http:/, 'https:') + name,
    `${prefix}:${name}`,
];

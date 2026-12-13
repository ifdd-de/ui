/**
 * An embedded object no renderer knows: shown as compact JSON, read-only,
 * so that no value disappears silently.
 */
export const JsonFallback = ({value}) => <code style={{wordBreak: 'break-all'}}>{JSON.stringify(value)}</code>;

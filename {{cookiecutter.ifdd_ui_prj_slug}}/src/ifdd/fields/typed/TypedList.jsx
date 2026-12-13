import {Fragment} from 'react';
import {rendererFor} from './registry';

/** A list of embedded objects, each shown by its renderer, separated by commas. */
export const TypedList = ({values}) => values.map((value, index) => {
    const {Value} = rendererFor(value);
    return <Fragment key={index}>{index ? ', ' : null}<Value value={value}/></Fragment>;
});

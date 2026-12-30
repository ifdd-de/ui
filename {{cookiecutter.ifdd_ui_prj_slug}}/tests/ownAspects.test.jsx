/**
 * Aspects of your own need no change of the generated code.
 *
 * Code under test: `entryOf()` and `aspects` in `src/ifdd/registry.jsx`;
 * `completeAspects()` in `src/i18n/aspects.js`.
 *
 * Before: the UI showed only the aspects it knew. Any other name in
 * ifdd_ui_aspects was left out with a warning in the console, although the backend
 * takes any aspect.
 *
 * After: every aspect gets its list, show view and menu entry. Its icon comes from
 * src/private/aspects.jsx and its name from src/private/i18n/<locale>.js; without
 * them there is a plain icon, and the aspect itself is the name.
 */
import {describe, expect, it, vi} from 'vitest';
import * as registry from '../src/ifdd/registry';
import english from '../src/i18n/en';

vi.mock('../src/Env', async original => ({...await original(), ifddAspects: ['substation', 'product']}));

const Icon = () => null;

describe('new: an aspect the UI does not know', () => {
    it('is shown, in the order of the configuration', () => {
        expect(registry.aspects.map(({aspect, resource}) => [aspect, resource]))
            .toEqual([['substation', 'substations'], ['product', 'products']]);
    });

    it('has a list, a show view and an icon like the others', () => {
        const own = registry.aspects.find(({aspect}) => aspect === 'substation');
        for (const part of ['list', 'show', 'icon']) expect(own?.[part]).toBeTruthy();
    });

    it('takes its icon from the private tree, which wins over a built-in one', () => {
        expect(registry.entryOf('substation', {substation: {icon: Icon}}))
            .toEqual({resource: 'substations', icon: Icon});
        expect(registry.entryOf('project', {project: {icon: Icon}}))
            .toEqual({resource: 'projects', icon: Icon});
    });
});

describe('new: the messages of such an aspect', () => {
    const complete = async (messages) => {
        const {completeAspects} = await import('../src/i18n/aspects');
        return completeAspects(messages, registry.aspects).resources;
    };

    it('are the aspect itself as its name, and the shared labels of a list', async () => {
        const {substations} = await complete(english);
        expect(substations.name).toBe('Substation');
        expect(substations.fields).toEqual(english.resources.products.fields);
    });

    it('are those of the private tree, if there are any', async () => {
        const own = {...english.resources, substations: {name: 'Stations'}};
        expect((await complete({...english, resources: own})).substations.name).toBe('Stations');
    });

    it('do not touch those of a built-in aspect', async () => {
        expect((await complete(english)).products).toEqual(english.resources.products);
    });
});

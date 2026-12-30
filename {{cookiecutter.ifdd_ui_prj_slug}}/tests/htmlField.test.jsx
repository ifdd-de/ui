/**
 * Formatted text: values of the datatype rdf:HTML.
 *
 * Code under test: `HtmlField()` in `src/ifdd/fields/HtmlField.jsx`; `LiteralField()`
 * in `src/ifdd/fields/LiteralField.jsx`.
 *
 * Before: the UI showed the tags, "<b>Breaker</b> tested".
 *
 * After: it shows the formatted text, cleaned with DOMPurify. A text can neither run
 * a script nor load, ask for or restyle anything. Without the datatype it is plain
 * text as before.
 */
import {render, screen} from '@testing-library/react';
import {AdminContext, RecordContextProvider} from 'react-admin';
import {describe, expect, it} from 'vitest';
import {LiteralField} from '../src/ifdd/fields/LiteralField';

const HTML = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#HTML';
const TERM = 'maintenance.ops.example.ifdd.de:findings';

const show = value => render(
    <AdminContext>
        <RecordContextProvider value={{id: 1, [TERM]: value}}><LiteralField source={TERM}/></RecordContextProvider>
    </AdminContext>
).container;

describe('new: formatted text', () => {
    it.each([HTML, 'rdf:HTML'])('is known by its datatype: %s', (type) => {
        show({'@type': type, '@value': '<b>Breaker</b> tested'});
        expect(screen.getByText('Breaker').tagName).toBe('B');
    });

    it('keeps alignment, tables and links', () => {
        const page = show({'@type': HTML, '@value':
            '<p style="text-align:right">checked</p><table><tr><td>110 kV</td></tr></table>'
            + '<a href="https://example.org/">manual</a>'});
        expect(page.querySelector('p')?.style.textAlign).toBe('right');
        expect(page.querySelector('td')).toHaveTextContent('110 kV');
        expect(page.querySelector('a')).toHaveAttribute('href', 'https://example.org/');
    });
});

describe('new: what a text may not do', () => {
    const hostile = {
        'run a script': '<script>window.hit = 1</script>',
        'react to the user': '<b onclick="window.hit=1">x</b>',
        'hide a script in a link': '<a href="javascript:window.hit=1">x</a>',
        'load an image': '<img src="https://elsewhere.example/x" onerror="window.hit=1">',
        'ask for a password': '<form><input name="password"></form>',
        'restyle the page': '<style>body{display:none}</style>',
    };

    it.each(Object.entries(hostile))('%s', (_, text) => {
        const page = show({'@type': HTML, '@value': `<i>shown</i>${text}`});
        expect(page.querySelector('i')).toBeInTheDocument();
        expect(page.querySelector('script, img, form, input, style')).toBeNull();
        expect(page.innerHTML).not.toMatch(/javascript:|onclick|onerror/);
        expect(window.hit).toBeUndefined();
    });
});

describe('unchanged: without the datatype', () => {
    it.each([['a plain value', '<b>x</b>'], ['a string', {'@value': '<b>x</b>'}]])('%s stays text', (_, value) => {
        const page = show(value);
        expect(page.querySelector('b')).toBeNull();
        expect(page).toHaveTextContent('<b>x</b>');
    });
});

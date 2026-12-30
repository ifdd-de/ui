/**
 * Every link has the same, darker blue.
 *
 * Code under test: `ifddTheme` and `link` in `src/ifdd_theme.js`.
 *
 * Before: links were #1976d2, the default of the library, with little contrast on
 * grey. The chips of a reference list, which are links too, were black like text.
 *
 * After: #0b4a8f everywhere, for text as well as for chips one can click.
 */
import {ThemeProvider} from '@mui/material/styles';
import Chip from '@mui/material/Chip';
import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {ifddTheme} from '../src/ifdd_theme';

const link = ifddTheme.palette.primary.main;
const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

/** Contrast as WCAG 2 defines it: 4.5 is the minimum for text, 7 is the enhanced level. */
const contrast = (a, b) => {
    const luminance = (hex) => {
        const [r, g, blue] = channels(hex).map(c => c / 255)
            .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
    };
    const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (light + 0.05) / (dark + 0.05);
};

const colourOf = (chip) => {
    render(<ThemeProvider theme={ifddTheme}>{chip}</ThemeProvider>);
    return getComputedStyle(screen.getByText('Breaker Q1').closest('.MuiChip-root')).color;
};

describe('new', () => {
    it.each([['the page', '#f0f0f0'], ['a card', '#f8f8f8'], ['a chip', '#e4e4e4']])(
        'a link is easy to read on %s', (_, ground) => {
            expect(contrast(link, ground)).toBeGreaterThan(6.5);
        });

    it('a chip that opens something has the colour of a link', () => {
        expect(colourOf(<Chip label="Breaker Q1" clickable/>)).toBe(`rgb(${channels(link).join(', ')})`);
    });
});

describe('unchanged', () => {
    it('a chip that is only text does not look like a link', () => {
        expect(colourOf(<Chip label="Breaker Q1"/>)).not.toBe(`rgb(${channels(link).join(', ')})`);
    });
});

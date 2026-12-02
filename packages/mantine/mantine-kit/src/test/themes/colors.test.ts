import { describe, expect, it } from 'vitest';

import { parseHex, shades } from '../../main/themes/colors.js';
import { colorShades } from '../../main/themes/index.js';

describe('the color shades', () => {
  it('make ten shades with the color itself as shade 6', () => {
    const tuple = shades(parseHex('#4263eb')!);

    expect(tuple).toHaveLength(10);
    expect(tuple[6]).toBe('#4263eb');
  });

  it('give none for no color (any CSS color is parsed by the browser)', () => {
    expect(colorShades('')).toBeUndefined();
    expect(colorShades(undefined)).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';

import { constant } from '../../main/core/utils.js';

describe('constant', () => {
  it('freezes a value deeply and returns it', () => {
    const value = { list: [1, { a: 2 }] };

    expect(constant(value)).toBe(value);
    expect(Object.isFrozen(value)).toBe(true);
    expect(Object.isFrozen(value.list)).toBe(true);
    expect(Object.isFrozen(value.list[1])).toBe(true);
  });

  it('leaves primitives as they are', () => {
    expect(constant(3)).toBe(3);
    expect(constant(null)).toBeNull();
  });
});

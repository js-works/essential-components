import { describe, expect, it } from 'vitest';

import { h, render } from '../../main/view/vdom.js';

describe('render', () => {
  it('a child with a key keeps its DOM node when it moves', () => {
    const container = document.createElement('div');

    render(h('ul', null, h('li', { key: 'a' }, 'A'), h('li', { key: 'b' }, 'B')), container);

    const [a, b] = container.querySelectorAll('li');

    render(h('ul', null, h('li', { key: 'b' }, 'B'), h('li', { key: 'a' }, 'A')), container);

    expect([...container.querySelectorAll('li')]).toEqual([b, a]);
    expect(container.textContent).toBe('BA');
  });

  it('a child with a key that is new is inserted, one that is gone removed', () => {
    const container = document.createElement('div');

    render(h('div', null, h('input', { key: 'hour' }), h('input', { key: 'minute' })), container);

    const minute = container.querySelectorAll('input')[1];

    render(h('div', null, h('input', { key: 'minute' }), h('span', { key: 'meridiem' }, 'AM')), container);

    expect(container.querySelector('input')).toBe(minute);
    expect(container.firstElementChild?.innerHTML).toBe('<input><span>AM</span>');
  });

  it('children without keys are matched by position', () => {
    const container = document.createElement('div');

    render(h('p', null, 'a', h('b', null, 'x')), container);

    const bold = container.querySelector('b');

    render(h('p', null, 'c', h('b', null, 'y')), container);

    expect(container.querySelector('b')).toBe(bold);
    expect(container.textContent).toBe('cy');
  });

  it('the key is no attribute', () => {
    const container = document.createElement('div');

    render(h('div', { key: 'k', class: 'c' }), container);

    expect(container.innerHTML).toBe('<div class="c"></div>');
  });
});

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { selectFilter } from '../../main/core/view/column-filters.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import { createDataTableComponent } from '../../main/react/create-data-table-component.js';
import { createAntdDataTableTheme } from '../../main/themes/antd.js';
import { createDataTableTheme } from '../../main/themes/default.js';
import { createMantineDataTableTheme } from '../../main/themes/mantine.js';
import { createSoftDataTableTheme } from '../../main/themes/soft.js';
import {
  chooseFilterOption,
  click,
  columns,
  createSource,
  filterField,
  loaded,
  Nav,
  openFilters,
  shownIn,
} from './fixture.js';

describe('theming', () => {
  const keys = [
    'colorText',
    'colorTextDimmed',
    'colorSurface',
    'colorSurfaceStrong',
    'colorBorder',
    'colorDivider',
    'colorHover',
    'colorHoverAccent',
    'colorSelected',
    'colorSelectedBorder',
    'colorPrimary',
    'colorPrimaryHover',
    'colorOnPrimary',
    'colorDanger',
    'colorFocus',
    'focusRingWidth',
    'focusRingOffset',
    'radius',
    'buttonRadius',
    'shadow',
    'shadowSm',
    'fontFamily',
    'fontSize',
    'fontSizeSm',
    'fontWeightBold',
    'spacingXs',
    'spacingSm',
    'spacingMd',
    'controlHeight',
    'buttonHeight',
  ];

  // `colorTextDimmed` → `--param-color-text-dimmed`
  const propertyOf = (key: string) => `--param-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

  const rootOf = (container: HTMLElement) => container.firstElementChild as HTMLElement;
  // The stylesheet of the root's theme (see core/stylesheet.ts).
  const stylesheetOf = (root: HTMLElement) => {
    // the scope starts at the root's parent (see `scopeOf` in core/stylesheet.ts)
    const scope = `@scope (:has(> [data-data-table-theme='${root.dataset.dataTableTheme}']))`;

    return [...document.querySelectorAll('style')].find((style) => style.textContent.includes(scope))?.textContent;
  };

  it.each(
    [
      ['default', createDataTableTheme()],
      ['soft', createSoftDataTableTheme()],
      ['Mantine', createMantineDataTableTheme()],
      ['Ant Design', createAntdDataTableTheme()],
    ] as const,
  )(
    'has a value for every design value in the %s theme',
    (_, theme) => {
      expect(Object.keys(theme)).toEqual(keys);
    },
  );

  it('puts the values of the default theme into its stylesheet, a light and a dark color with light-dark()', async () => {
    const { container } = render(<Nav source={createSource()} rowKey="id" columns={columns} />);

    await loaded();

    const root = rootOf(container);
    const css = stylesheetOf(root);

    // no custom properties of our own: not on the root, not in the stylesheet
    expect(root.getAttribute('style')).toBeNull();
    expect(css).toBeDefined();
    expect(css).not.toMatch(/--param-/);
    expect(css).toMatch(/\.data-table__toolbar-heading \{[^}]*\}/);
    expect(css).toMatch(/color: light-dark\(#111, #f5f5f5\)/);
    expect(css).toMatch(/border-radius: 2px/);
  });

  it('gives every button a focus ring in the theme\'s color, width and offset', async () => {
    const Themed = createDataTableComponent({ theme: { focusRingWidth: '3px', focusRingOffset: '1px' } });
    const { container } = render(<Themed source={createSource()} rowKey="id" columns={columns} />);

    await loaded();

    expect(baseStylesheet).toMatch(
      /:is\(\.data-table__button, \.data-table__icon-button, \.data-table__sort-button, \.data-table__clear-button\):focus-visible \{\s*outline: var\(--param-focus-ring-width\) solid var\(--param-color-focus\);\s*outline-offset: var\(--param-focus-ring-offset\);/,
    );
    expect(stylesheetOf(rootOf(container))).toMatch(
      /outline: 3px solid light-dark\(#0a5cc2, #78b0ff\);\s*outline-offset: 1px;/,
    );
  });

  it('takes the values of its theme, and the default theme for the missing ones', async () => {
    const Themed = createDataTableComponent({ theme: { colorText: 'rebeccapurple', radius: '2px' } });
    const { container } = render(<Themed source={createSource()} rowKey="id" columns={columns} />);

    await loaded();

    const css = stylesheetOf(rootOf(container));

    expect(css).toMatch(/color: rebeccapurple/);
    expect(css).toMatch(/light-dark\(#c6c6c6, #474747\)/);
    // a stylesheet of its own: the default theme's text color is not in it
    expect(css).not.toMatch(/light-dark\(#111, #f5f5f5\)/);
  });

  it('only reads its custom properties in the stylesheet: it sets none, has no hard-coded color, and mixes colors only when pressed', () => {
    const used = new Set([...baseStylesheet.matchAll(/var\((--param-[a-z-]+)\)/g)].map((match) => match[1]));
    const known = keys.map(propertyOf);

    expect([...used].filter((property) => !known.includes(property!))).toEqual([]);
    expect(baseStylesheet).not.toMatch(/--param-[a-z-]+\s*:/);
    expect(baseStylesheet).not.toMatch(/--dn-/);
    // (comments may mention these, the rules may not)
    expect(baseStylesheet.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(
      /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|light-dark\(/i,
    );

    // color-mix() only for pressed states: every use sits in a rule for :active
    const mixes = [...baseStylesheet.matchAll(/color-mix\(/g)].map((match) => match.index);

    expect(mixes.length).toBeGreaterThan(0);

    for (const index of mixes) {
      const opening = baseStylesheet.lastIndexOf('{', index);
      const selector = baseStylesheet.slice(baseStylesheet.lastIndexOf('\n', opening) + 1, opening);

      expect(selector).toMatch(/:active/);
    }
  });

  it('the ready themes: the given keys on top, an undefined one hides nothing; a new object each call', () => {
    const theme = createMantineDataTableTheme({ radius: '0px', fontSize: undefined });

    expect(theme.radius).toBe('0px');
    expect(theme.fontSize).toBe(createMantineDataTableTheme().fontSize);
    expect(createDataTableTheme()).not.toBe(createDataTableTheme());
  });

  it.each(
    [['Mantine', createMantineDataTableTheme(), '--mantine-'], [
      'Ant Design',
      createAntdDataTableTheme(),
      '--ant-',
    ]] as const,
  )(
    'maps the design values onto the variables of %s',
    (_, theme, prefix) => {
      const values = Object.values(theme).map(String);

      // colors come from the library: no hard-coded color at all
      expect(values.join(' ')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|color-mix\(/i);
      expect(values.filter((value) => value.includes(prefix)).length).toBeGreaterThan(20);
    },
  );
});

describe('native widgets', () => {
  const archive = { type: 'general', key: 'archive', label: 'Archive', onClick: vi.fn() } as const;
  const print = { type: 'general', key: 'print', label: 'Print', onClick: vi.fn() } as const;
  const menu = { type: 'menu', key: 'more', label: 'More', actions: [archive, print] } as const;

  it('opens a menu from the keyboard on its first item, moves with the arrow keys and closes with Escape', async () => {
    render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[menu]} />);
    await loaded();

    const button = screen.getByRole('button', { name: 'More' });

    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    // opened from the keyboard, the first item has the focus (opened with the mouse, none has it yet)
    act(() => button.focus());
    fireEvent.keyDown(button, { key: 'ArrowDown' });

    const items = await screen.findAllByRole('menuitem');

    expect(button.getAttribute('aria-expanded')).toBe('true');
    await waitFor(() => expect(document.activeElement).toBe(items[0]));

    fireEvent.keyDown(items[0]!, { key: 'ArrowDown' });
    await waitFor(() => expect(document.activeElement).toBe(items[1]));

    // the focus wraps around at the end
    fireEvent.keyDown(items[1]!, { key: 'ArrowDown' });
    await waitFor(() => expect(document.activeElement).toBe(items[0]));

    fireEvent.keyDown(items[0]!, { key: 'End' });
    await waitFor(() => expect(document.activeElement).toBe(items[1]));

    fireEvent.keyDown(items[1]!, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it('gives the tip to assistive technology as a description where it is not the name already', async () => {
    const labeled = { type: 'general', key: 'add', label: 'Add', tip: 'Add a person', onClick: vi.fn() } as const;
    const iconOnly = { type: 'general', key: 'edit', icon: <span />, tip: 'Edit', onClick: vi.fn() } as const;

    render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[labeled, iconOnly]} />);
    await loaded();

    // a labeled button is described by its tip, an icon-only button is named by it (no description)
    expect(screen.getByRole('button', { name: 'Add' }).getAttribute('aria-description')).toBe('Add a person');
    expect(screen.getByRole('button', { name: 'Edit' }).getAttribute('aria-description')).toBeNull();
    // the sort hint of a sortable header
    expect(screen.getByRole('button', { name: 'Name' }).getAttribute('aria-description')).toBe('Sort ascending');
  });

  it('closes a menu when an item is chosen, and runs its action once', async () => {
    render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[menu]} />);
    await loaded();

    click('More');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Print' }));

    expect(print.onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes a menu with a second click on its button', async () => {
    render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[menu]} />);
    await loaded();

    click('More');
    expect(await screen.findByRole('menu')).toBeTruthy();

    click('More');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens the page size menu inside the root, so it gets the tokens of the theme', async () => {
    render(<Nav source={createSource()} rowKey="id" columns={columns} pageSizeOptions={[10, 25]} />);
    await loaded();

    fireEvent.click(screen.getByRole('button', { name: / per page$/ }));

    const menu = await screen.findByRole('menu', { name: / per page$/ });

    // inside the root, which its theme's stylesheet is scoped to
    expect(menu.closest('.data-table')?.hasAttribute('data-data-table-theme')).toBe(true);
    expect(screen.getAllByRole('menuitemradio').map((option) => option.textContent)).toEqual(['10', '25']);
  });

  it('gives a single select filter "All" as its first option, which removes the filter', async () => {
    const source = createSource();
    const filtered = () => source.mock.lastCall?.[0].filters;

    render(
      <Nav
        source={source}
        rowKey="id"
        columns={[{ key: 'city', header: 'City' }]}
        filters={{ city: selectFilter({ options: ['Vienna', 'Berlin'] }) }}
      />,
    );
    await loaded();
    await openFilters();

    expect(shownIn('City')).toBe('All');

    await chooseFilterOption('City', 'Berlin');
    expect(screen.queryAllByRole('option').map((option) => option.textContent)).toEqual([]);
    click('Apply');
    await waitFor(() => expect(filtered()).toEqual({ city: 'Berlin' }));
    await loaded();

    await openFilters();
    fireEvent.click(filterField('City'));
    expect((await screen.findAllByRole('option')).map((option) => option.textContent)).toEqual([
      'All',
      'Vienna',
      'Berlin',
    ]);
    // the checkmark sits in front of the chosen option, and its room is kept on every option
    const marks = screen.getAllByRole('option').map((option) => option.firstElementChild);

    expect(marks.every((mark) => mark?.classList.contains('data-table__select-check'))).toBe(true);
    expect(marks.map((mark) => mark?.querySelector('svg') !== null)).toEqual([false, false, true]);

    await chooseFilterOption('City', 'All');
    expect(shownIn('City')).toBe('All');
    click('Apply');
    await waitFor(() => expect(filtered()).toEqual({}));
  });

  it('keeps a multiple select filter open while options are chosen, and shows the chosen ones', async () => {
    const source = createSource();
    const filtered = () => source.mock.lastCall?.[0].filters;

    render(
      <Nav
        source={source}
        rowKey="id"
        columns={[
          {
            key: 'city',
            header: 'City',
          },
        ]}
        filters={{ city: selectFilter({ options: ['Vienna', 'Berlin'], multiple: true }) }}
      />,
    );
    await loaded();
    await openFilters();

    await chooseFilterOption('City', 'Vienna');
    await chooseFilterOption('City', 'Berlin');

    // no "All" option in a multiple select, and the list is still open
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Vienna', 'Berlin']);
    // every option shows a checkbox in front, only as a picture of its state
    const boxes = screen.getAllByRole('option').map((option) => option.firstElementChild);

    expect(boxes.every((box) => box instanceof HTMLInputElement && box.type === 'checkbox')).toBe(true);
    expect(boxes.map((box) => (box as HTMLInputElement).checked)).toEqual([true, true]);
    expect(boxes.every((box) => box?.getAttribute('aria-hidden') === 'true' && box.getAttribute('tabindex') === '-1'))
      .toBe(true);
    expect(shownIn('City')).toBe('Vienna, Berlin');

    click('Apply');
    await waitFor(() => expect(filtered()).toEqual({ city: ['Vienna', 'Berlin'] }));
  });
});

describe('cell text', () => {
  it('hyphenates long words and breaks a word only when it does not fit on a line at all', () => {
    const cell = baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__cell {'));

    expect(cell).toMatch(/^[^}]*hyphens: auto;/);
    expect(cell).toMatch(/^[^}]*overflow-wrap: break-word;/);
    expect(baseStylesheet).not.toMatch(/overflow-wrap: anywhere/);
  });

  it('keeps plain text on one line with an ellipsis, and wraps it in columns with wrap', async () => {
    render(
      <Nav
        source={createSource()}
        rowKey="id"
        columns={[{ key: 'name', header: 'Name' }, { key: 'city', header: 'City', wrap: true }]}
      />,
    );
    await loaded();

    const name = screen.getByText('Person 01');
    const city = screen.getAllByText('Vienna')[0]!;

    // plain text gets a span of its own, which the stylesheet cuts off with an ellipsis
    expect(name.classList.contains('data-table__cell-text')).toBe(true);
    expect(name.parentElement?.hasAttribute('data-wrap')).toBe(false);
    expect(city.parentElement?.hasAttribute('data-wrap')).toBe(true);

    const text = baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__cell-text {'));

    expect(text).toMatch(/^[^}]*overflow: hidden;[^}]*text-overflow: ellipsis;[^}]*white-space: nowrap;/);
    expect(text).toMatch(
      /:where\(\.data-table__cell\[data-wrap\], \.data-table__detail-cell\) > & \{\s*overflow: visible;\s*white-space: normal;/,
    );
  });

  it('leaves custom content alone', async () => {
    render(
      <Nav
        source={createSource()}
        rowKey="id"
        columns={[{ key: 'name', header: 'Name', render: (person) => <b>{person.name}</b> }]}
      />,
    );
    await loaded();

    expect(screen.getByText('Person 01').tagName).toBe('B');
    expect(screen.getByText('Person 01').classList.contains('data-table__cell-text')).toBe(false);
  });
});

describe('accent hover', () => {
  it('tints hovered rows with the accent hover color in accent mode, after the gray hovers', () => {
    const hover = baseStylesheet.slice(baseStylesheet.lastIndexOf('\n@media (hover: hover)'));
    const accent = hover.indexOf(
      '[data-selection-appearance=\'accent\']) .data-table__data-row:hover > .data-table__cell',
    );

    expect(accent).toBeGreaterThan(hover.indexOf('var(--param-color-surface-strong)'));
    expect(hover.slice(accent)).toMatch(/^[^}]*background-color: var\(--param-color-hover-accent\);/);
  });
});

describe('text selection', () => {
  it('lets no text be selected in the toolbar, the header, the group bands, the footer, the filter view and its drawer, except in text inputs', () => {
    expect(baseStylesheet).toMatch(
      /\.data-table__toolbar,\s*\.data-table__header-row,\s*\.data-table__group-row,\s*\.data-table__footer,\s*\.data-table__filter-view,\s*\.data-table__filter-sidebar \{\s*user-select: none;\s*& :is\(input, textarea\) \{\s*user-select: text;/,
    );
    // the rows stay selectable
    expect(baseStylesheet).not.toMatch(/\.(row|dataRow|cell) \{[^}]*user-select: none/);
  });

  it('lets text be selected in one cell at a time: the one where the mouse went down', () => {
    expect(baseStylesheet).toMatch(/\.data-table__table \{[^}]*user-select: none;/);
    expect(baseStylesheet).toMatch(/\.data-table__cell:is\(\[data-selecting\][^{]*\{\s*user-select: text;/);
  });
});

describe('the line at the bottom of the rows', () => {
  it('lays it over the bottom edge of the rows area, in the row lines\' color', () => {
    const line = baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__scroll-area::after {'));

    expect(line).toMatch(/^[^}]*bottom: 0;[^}]*height: 1px;[^}]*background-color: var\(--param-color-divider\);/);
  });

  it('adds nothing to scroll: no border of the scroller, no negative margin of the table', () => {
    const scroller = baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__scroller {'));

    expect(scroller).not.toMatch(/^[^}]*border-bottom/);
    expect(baseStylesheet).not.toContain('margin-bottom: -1px');
  });

  it('leaves it out below the empty state and below cards', () => {
    expect(baseStylesheet).toMatch(
      /\.data-table__scroll-area:has\(\.data-table__empty-cell\)::after,\s*:where\(\[data-cards\]\) \.data-table__scroll-area::after \{\s*display: none;/,
    );
  });

  it('takes the plain line of the last row, before the hover rules', () => {
    const rule =
      '.data-table__table > :last-child > .data-table__cell:not([data-selected]) {\n  border-bottom-color: transparent;';
    expect(baseStylesheet).toContain(rule);
    expect(baseStylesheet.indexOf(rule)).toBeLessThan(
      baseStylesheet.indexOf('.data-table__data-row:hover > .data-table__cell'),
    );
  });
});

describe('vertical dividers', () => {
  it('draws the one before the action column in the light divider color, none after the meta columns', () => {
    expect(baseStylesheet).not.toContain('data-divider=\'end\'');
    expect(baseStylesheet).toMatch(
      /&\[data-divider='start'\] \{\s*border-inline-start: 1px solid var\(--param-color-divider\);/,
    );
  });

  it('hides it on selected and hovered rows, by color only', () => {
    expect(baseStylesheet).toMatch(
      /\.data-table__cell\[data-selected\]\[data-divider='start'\] \{\s*border-inline-start-color: transparent;/,
    );

    const hover = baseStylesheet.slice(baseStylesheet.lastIndexOf('\n@media (hover: hover)'));

    expect(hover).toMatch(
      /\.data-table__detail-row:hover > \.data-table__cell\[data-divider='start'\],[^{]*\{\s*border-inline-start-color: transparent;/,
    );
  });
});

describe('sortable header hover', () => {
  it('draws a rounded shape inside the cell on hover, behind the text', () => {
    const header = baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__header {'));

    expect(header).toMatch(
      /&::before \{[^}]*inset: 3px 5px;[^}]*z-index: -1;[^}]*border-radius: var\(--param-radius\);/,
    );
    expect(header).toMatch(
      /&\[data-sortable\]:hover::before \{\s*background-color: var\(--param-color-surface-strong\);/,
    );
    // no shape while the resize line is there
    expect(header).toMatch(
      /&\[data-sortable\]:has\(\.data-table__resizer:hover, \.data-table__resizer\[data-dragging\]\)::before \{\s*background-color: transparent;/,
    );
  });
});

describe('group header gap', () => {
  it('has a transparent gap above every group header, inside the cell (so the drag measures it), and no band', () => {
    expect(baseStylesheet).toMatch(
      /\.data-table__group-row > \.data-table__group-cell \{\s*border-top: var\(--param-spacing-sm\) solid transparent;\s*\}/,
    );
    expect(baseStylesheet).toMatch(
      /\.data-table__group-cell \{\s*font-weight: var\(--param-font-weight-bold\);\s*\}/,
    );
  });
});

describe('row hover', () => {
  it('draws a line on top and at the bottom of a hovered row, without moving it, and none on top of the first', () => {
    const hover = baseStylesheet.slice(baseStylesheet.lastIndexOf('\n@media (hover: hover)'));

    expect(hover).toMatch(
      /\.data-table__data-row:hover > \.data-table__cell:not\(\[data-selected\]\),\s*\.data-table__data-row:has\(\+ \.data-table__detail-row:hover\) > \.data-table__cell:not\(\[data-selected\]\) \{\s*margin-top: -1px;\s*border-top: 1px solid var\(--param-color-border\);/,
    );
    expect(hover).toMatch(
      /\.data-table__detail-row:hover > \.data-table__cell:not\(\[data-selected\]\) \{\s*border-bottom-color: var\(--param-color-border\);/,
    );
    expect(hover).toMatch(
      /\.data-table__header-row \+ \.data-table__data-row:hover > \.data-table__cell:not\(\[data-selected\]\),[^{]*\{\s*margin-top: 0;\s*border-top: none;/,
    );
  });
});

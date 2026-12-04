import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RowPage, RowQuery } from '../../main/api/react/index.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import type { Person } from './fixture.js';
import { declarationsOf, renderNav } from './fixture.js';

describe('loading', () => {
  describe('loading', () => {
    it('blocks all interaction while loading and shows the spinner only after a delay', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

      let resolve: (result: RowPage<Person>) => void = () => {};
      const source = () => new Promise<RowPage<Person>>((done) => (resolve = done));
      const { container } = renderNav({ source });

      expect(container.querySelector('[inert]')).not.toBeNull();
      expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
      expect(screen.queryByLabelText('Loading…')).toBeNull();

      act(() => {
        vi.advanceTimersByTime(200);
      });

      // Some UI libraries show their spinner one timer tick later than the data table asks for it.
      act(() => {
        vi.advanceTimersByTime(50);
      });

      expect(screen.getByLabelText('Loading…')).toBeTruthy();

      await act(async () => resolve({ rows: [], total: 0 }));

      expect(container.querySelector('[inert]')).toBeNull();
      expect(screen.queryByLabelText('Loading…')).toBeNull();
    });

    it('places the loading overlay below the header and dims only the rows', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

      let resolve: (result: RowPage<Person>) => void = () => {};
      const source = () => new Promise<RowPage<Person>>((done) => (resolve = done));
      const { container } = renderNav({ source });
      const root = container.querySelector('[aria-busy]')!;

      expect(root.hasAttribute('data-dimmed')).toBe(false);
      expect(container.querySelector('.data-table__overlay')).toBeNull();

      act(() => {
        vi.advanceTimersByTime(250);
      });

      const overlay = container.querySelector('.data-table__overlay')!;
      const header = container.querySelector('.data-table__header-row')!;

      expect(root.hasAttribute('data-dimmed')).toBe(true);
      expect(overlay).not.toBeNull();
      expect(overlay.parentElement).toBe(container.querySelector('.data-table__scroll-area'));
      expect(overlay.contains(header)).toBe(false);
      expect(header.contains(overlay)).toBe(false);

      // the rows are dimmed by the stylesheet: everything inside a row, but never the header row
      expect(declarationsOf('.data-table[data-dimmed] .data-table__row > *')).toMatch(/opacity:\s*0\.3/);
      expect(header.classList.contains('data-table__row')).toBe(false);

      await act(async () => resolve({ rows: [], total: 0 }));

      expect(container.querySelector('.data-table__overlay')).toBeNull();
      expect(root.hasAttribute('data-dimmed')).toBe(false);
    });

    it('gives the rows area a minimum height, and shows a thin gray bar at its top instead of a spinner', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

      const { container } = renderNav({ source: () => new Promise<RowPage<Person>>(() => {}) });

      // no rows yet (first load): the table must not collapse to the header alone
      expect(container.querySelectorAll('[role="row"]')).toHaveLength(1);
      expect(declarationsOf('.data-table__scroll-area')).toMatch(/min-height:\s*calc\(6\s*\*/);

      act(() => {
        vi.advanceTimersByTime(250);
      });

      // the bar, in the overlay (which starts below the header), in the accent color
      const bar = screen.getByRole('status', { name: 'Loading…' });

      expect(bar.classList.contains('data-table__loading-bar')).toBe(true);
      expect(bar.parentElement?.classList.contains('data-table__overlay')).toBe(true);
      expect(declarationsOf('.data-table__loading-bar')).toMatch(/background-color: var\(--param-color-selected\)/);
      expect(baseStylesheet).not.toMatch(/\.spinner/);
    });

    it('starts the overlay below the measured height of the header', async () => {
      const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')!;

      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 48 });

      try {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

        const { container } = renderNav({ source: () => new Promise<RowPage<Person>>(() => {}) });

        act(() => {
          vi.advanceTimersByTime(250);
        });

        expect(container.querySelector<HTMLElement>('.data-table__overlay')?.style.top).toBe('48px');
      } finally {
        Object.defineProperty(HTMLElement.prototype, 'offsetHeight', original);
      }
    });

    it('aborts the running load when a newer one starts', async () => {
      const signals: AbortSignal[] = [];
      const source = (_query: RowQuery, signal: AbortSignal) => {
        signals.push(signal);

        return new Promise<RowPage<Person>>(() => {});
      };

      renderNav({ source });

      expect(signals).toHaveLength(1);
      expect(signals[0]!.aborted).toBe(false);

      fireEvent.click(screen.getByRole('button', { name: 'Name' }));

      expect(signals).toHaveLength(2);
      expect(signals[0]!.aborted).toBe(true);
      expect(signals[1]!.aborted).toBe(false);
    });

    it('aborts the running load on unmount', () => {
      const signals: AbortSignal[] = [];
      const source = (_query: RowQuery, signal: AbortSignal) => {
        signals.push(signal);

        return new Promise<RowPage<Person>>(() => {});
      };

      const { unmount } = renderNav({ source });

      expect(signals[0]!.aborted).toBe(false);

      unmount();

      expect(signals[0]!.aborted).toBe(true);
    });

    it('does not log the rejection caused by an abort, but logs another one', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});

      try {
        const source = (_query: RowQuery, signal: AbortSignal) =>
          new Promise<RowPage<Person>>((_resolve, reject) => {
            signal.addEventListener('abort', () => reject(signal.reason), { once: true });
          });

        renderNav({ source });
        fireEvent.click(screen.getByRole('button', { name: 'Name' }));
        await act(async () => {});

        expect(error).not.toHaveBeenCalled();

        const failing = () => Promise.reject(new Error('boom'));

        renderNav({ source: failing });
        await act(async () => {});

        expect(error).toHaveBeenCalledTimes(1);
      } finally {
        error.mockRestore();
      }
    });

    it('ignores the response of an outdated request', async () => {
      const resolvers: ((result: RowPage<Person>) => void)[] = [];
      const source = () => new Promise<RowPage<Person>>((done) => resolvers.push(done));
      const rowOf = (name: string): RowPage<Person> => ({ rows: [{ id: 1, name, city: '-' }], total: 1 });

      renderNav({ source });
      fireEvent.click(screen.getByRole('button', { name: 'Name' }));

      expect(resolvers).toHaveLength(2);

      await act(async () => resolvers[1]?.(rowOf('newer')));
      await act(async () => resolvers[0]?.(rowOf('outdated')));

      expect(screen.getByText('newer')).toBeTruthy();
      expect(screen.queryByText('outdated')).toBeNull();
    });
  });
});

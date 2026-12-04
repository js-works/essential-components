import { describe, expect, it, vi } from 'vitest';

import {
  connectController,
  createDataTableController,
  notifySelection,
  subscribeToSelection,
} from '../../main/core/controller.js';

const targetOf = (rows: readonly unknown[] = []) => ({
  reload: vi.fn(),
  clearRowSelection: vi.fn(),
  getSelectedRows: () => rows,
  editRow: vi.fn(),
  addRow: vi.fn(),
  getPageSize: () => 25,
  setPageSize: vi.fn(),
});

describe('controller (core)', () => {
  it('ignores calls and has no selected rows while no table is connected', () => {
    const controller = createDataTableController<{ id: number }>();

    expect(() => controller.reload()).not.toThrow();
    expect(() => controller.clearRowSelection()).not.toThrow();
    expect(controller.getSelectedRows()).toEqual([]);
  });

  it('forwards to the connected table, and stops after it disconnected', () => {
    const controller = createDataTableController<string>();
    const target = targetOf(['a']);
    const disconnect = connectController(controller, target);

    controller.reload();
    controller.clearRowSelection();
    controller.editRow('a');

    expect(target.reload).toHaveBeenCalledTimes(1);
    expect(target.clearRowSelection).toHaveBeenCalledTimes(1);
    expect(target.editRow).toHaveBeenCalledWith('a');

    controller.addRow('b');

    expect(target.addRow).toHaveBeenCalledWith('b');
    expect(controller.getSelectedRows()).toEqual(['a']);

    disconnect();
    controller.reload();

    expect(target.reload).toHaveBeenCalledTimes(1);
    expect(controller.getSelectedRows()).toEqual([]);
  });

  it('serves one table: a second one that connects while the first is connected is an error', () => {
    const controller = createDataTableController();
    const disconnect = connectController(controller, targetOf());

    expect(() => connectController(controller, targetOf())).toThrow(/already used by another DataTable/);

    // after the first one disconnected, the controller can be used again
    disconnect();

    expect(() => connectController(controller, targetOf())).not.toThrow();
  });

  it('rejects objects that are not controllers', () => {
    expect(() => connectController({}, targetOf())).toThrow(/not a DataTable controller/);
  });

  it('notifies its listeners when the selection changes, and when a table connects or disconnects', () => {
    const controller = createDataTableController();
    const listener = vi.fn();
    const unsubscribe = subscribeToSelection(controller, listener);
    const disconnect = connectController(controller, targetOf());

    notifySelection(controller);
    disconnect();

    expect(listener).toHaveBeenCalledTimes(3);

    unsubscribe();
    notifySelection(controller);

    expect(listener).toHaveBeenCalledTimes(3);
  });
});

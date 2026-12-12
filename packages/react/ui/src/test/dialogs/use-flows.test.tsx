import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useFlows } from '../../main/dialogs/index.js';

const dialogs = { form: vi.fn(), scope: vi.fn() };
const toasts = { success: vi.fn() };
const scope = { confirm: vi.fn(), [Symbol.dispose]: vi.fn() };

vi.mock('@local/dialogs/react', () => ({ useDialogs: () => dialogs }));
vi.mock('@local/toasts/react', () => ({ useToasts: () => toasts }));

beforeEach(() => {
  vi.clearAllMocks();
  dialogs.scope.mockReturnValue(scope);
});

describe('useFlows', () => {
  it('formFlow: the dialog, then the toast; `false` when canceled', async () => {
    const { formFlow } = renderHook(useFlows).result.current;
    let saved = '';

    dialogs.form.mockImplementationOnce(async () => {
      saved = 'Anna';
      return { canceled: false };
    });
    expect(await formFlow({ title: 'New', content: null, success: () => `"${saved}" created` })).toBe(true);
    expect(toasts.success).toHaveBeenCalledWith('"Anna" created');

    dialogs.form.mockResolvedValueOnce({ canceled: true });
    expect(await formFlow({ title: 'New', content: null, success: 'never' })).toBe(false);
    expect(toasts.success).toHaveBeenCalledTimes(1);
  });

  it('confirmFlow: the confirmation (critical or not), the change in its scope, then the toast', async () => {
    const { confirmFlow } = renderHook(useFlows).result.current;
    const run = vi.fn(async () => {});

    scope.confirm.mockResolvedValueOnce({ canceled: false });
    expect(await confirmFlow({ title: 'Delete', critical: true, run, success: 'Deleted' })).toBe(true);
    expect(scope.confirm).toHaveBeenCalledWith({ title: 'Delete', critical: true });
    expect(run).toHaveBeenCalled();
    expect(scope[Symbol.dispose]).toHaveBeenCalled();
    expect(toasts.success).toHaveBeenCalledWith('Deleted');

    scope.confirm.mockResolvedValueOnce({ canceled: true });
    expect(await confirmFlow({ title: 'Archive', run })).toBe(false);
    expect(run).toHaveBeenCalledTimes(1);
  });
});

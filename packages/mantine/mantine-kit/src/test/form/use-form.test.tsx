import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import i18next from 'i18next';
import type { ReactNode } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { TextField, type UseFormReturn, useForm } from '../../main/form/index.js';
import { MicroAppProvider } from '../../main/index.js';

const i18n = i18next.createInstance();

beforeAll(async () => {
  await i18n.init({
    lng: 'en',
    keySeparator: false,
    resources: { en: { translation: { 'person.name': 'Full name', 'errors.server': 'The server is down.' } } },
  });
});

const SCHEMA = z.object({ name: z.string() });

let last: UseFormReturn<typeof SCHEMA> | undefined;

function Person({ submit }: { submit: () => void }) {
  last = useForm(SCHEMA, { labels: 'person', initial: { name: 'Ann' }, submit });
  return <TextField bind={last.field.name} />;
}

function renderPerson(submit: () => void, formErrorMessage?: (error: unknown) => string | undefined) {
  const wrap = (children: ReactNode) => (
    <MantineProvider>
      <MicroAppProvider i18n={i18n} formErrorMessage={formErrorMessage}>{children}</MicroAppProvider>
    </MantineProvider>
  );
  return render(wrap(<Person submit={submit} />));
}

describe('useForm', () => {
  it('takes the labels from the app\'s i18next', () => {
    renderPerson(() => {});

    expect((screen.getByLabelText(/^Full name/) as HTMLInputElement).value).toBe('Ann');
  });

  it('gives a failed submit\'s message: the provider\'s (a key of the app), else the Error\'s', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fail = () => {
      throw new Error('Saving failed.');
    };

    renderPerson(fail, () => 'errors.server');
    let outcome: unknown;
    await act(async () => {
      outcome = await last?.requestSubmit();
    });
    expect(outcome).toEqual({ ok: false, error: 'The server is down.' });

    renderPerson(fail);
    await act(async () => {
      outcome = await last?.requestSubmit();
    });
    expect(outcome).toEqual({ ok: false, error: 'Saving failed.' });
  });

  it('keeps DialogForm the same component across renders', () => {
    const { rerender } = renderPerson(() => {});
    const first = last?.DialogForm;

    rerender(
      <MantineProvider>
        <MicroAppProvider i18n={i18n}>
          <Person submit={() => {}} />
        </MicroAppProvider>
      </MantineProvider>,
    );

    expect(last?.DialogForm).toBe(first);
  });
});

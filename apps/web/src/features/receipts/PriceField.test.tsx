import 'fake-indexeddb/auto';
import type { Rappen } from '@fridgeai/core';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppDataProvider } from '../../app/AppData';
import { messages } from '../../app/messages.de-CH';
import { testDb } from '../../data/test-helpers';
import { PriceField } from './PriceField';

const t = messages.receiptUpload;

function setup(value = 99 as Rappen) {
  const onChange = vi.fn();
  render(
    <AppDataProvider db={testDb()}>
      <PriceField name="Milch" value={value} onChange={onChange} />
    </AppDataProvider>,
  );
  return onChange;
}

const open = async () => {
  await userEvent.click(await screen.findByRole('button', { name: t.editPrice('Milch', '0.99') }));
  return screen.getByRole('textbox');
};

describe('PriceField', () => {
  afterEach(cleanup);

  it('shows the price as a button and opens the field on a tap', async () => {
    setup();
    const field = await open();
    expect((field as HTMLInputElement).value).toBe('0.99');
    expect(field.getAttribute('aria-label')).toContain('Milch');
  });

  it('keeps a corrected price on Enter, in Rappen', async () => {
    const onChange = setup();
    const field = await open();
    await userEvent.clear(field);
    await userEvent.type(field, '9.90{Enter}');
    expect(onChange).toHaveBeenCalledWith(990);
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('keeps the old price on Escape', async () => {
    const onChange = setup();
    const field = await open();
    await userEvent.clear(field);
    await userEvent.type(field, '5{Escape}');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: t.editPrice('Milch', '0.99') })).toBeDefined();
  });

  it('drops an invalid amount when leaving the field', async () => {
    const onChange = setup();
    const field = await open();
    await userEvent.clear(field);
    await userEvent.type(field, 'abc');
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});

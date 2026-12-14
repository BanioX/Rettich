import 'fake-indexeddb/auto';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AppDataProvider } from '../../app/AppData';
import { messages } from '../../app/messages.de-CH';
import { seedDb } from '../../app/test-seed';
import { browserClock, browserIds } from '../../data/adapters';
import { ensureLocalHousehold } from '../../data/bootstrap';
import type { FridgeDb } from '../../data/db';
import { createInventoryHandlers } from '../../data/handlers';
import { testDb } from '../../data/test-helpers';
import { HistoryPage } from './HistoryPage';

const t = messages.history;

/** Bananen eaten (CHF 3.00), Mehl thrown away as forgotten (CHF 1.50), Milch still in stock. */
async function journal() {
  const db = testDb();
  const profile = await ensureLocalHousehold(db, browserClock, browserIds, {
    household: messages.defaults.householdName,
    member: messages.defaults.memberName,
  });
  const householdId = await seedDb(db, [
    { name: 'Bananen', location: 'pantry', priceRappen: 300 },
    { name: 'Mehl', location: 'pantry', priceRappen: 150 },
  ]);
  const handlers = createInventoryHandlers({
    db,
    clock: browserClock,
    ids: browserIds,
    actor: profile.member.id,
  });
  const { items } = await handlers['inventory.list']({ householdId });
  for (const item of items) {
    await handlers['inventory.recordOutcome']({
      commandId: browserIds.next(),
      householdId,
      itemId: item.id,
      outcome: item.name === 'Bananen' ? 'eaten' : 'wasted',
      ...(item.name === 'Bananen' ? {} : { wasteReason: 'forgotten' as const }),
    });
  }
  return { db, handlers, householdId };
}

function renderJournal(db: FridgeDb, url = '/more/history') {
  render(
    <AppDataProvider db={db}>
      <MemoryRouter initialEntries={[url]}>
        <HistoryPage />
      </MemoryRouter>
    </AppDataProvider>,
  );
}

const rowOf = (name: string) => {
  const row = screen.getAllByRole('listitem').find((li) => within(li).queryByText(name) !== null);
  if (row === undefined) {
    throw new Error(`No row for ${name}`);
  }
  return row;
};

describe('HistoryPage: filter and total', () => {
  afterEach(cleanup);

  it('shows both outcomes with «Alle» and no total', async () => {
    const { db } = await journal();
    renderJournal(db);
    expect(await screen.findAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByText(/^Total /)).toBeNull();
    expect(rowOf('Mehl').textContent).toContain(messages.wasteReasons.forgotten);
  });

  it('«Verwertet» shows what was eaten with its total', async () => {
    const { db } = await journal();
    renderJournal(db, '/more/history?outcome=eaten');
    expect(await screen.findByText(t.total('CHF 3.00', 1))).toBeDefined();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText('Mehl')).toBeNull();
  });

  it('«Entsorgt» shows what was thrown away, and the chips switch the list', async () => {
    const { db } = await journal();
    renderJournal(db);
    await screen.findAllByRole('listitem');
    await userEvent.click(screen.getByRole('radio', { name: t.show.wasted }));
    expect(await screen.findByText(t.total('CHF 1.50', 1))).toBeDefined();
    expect(screen.queryByText('Bananen')).toBeNull();
    await userEvent.click(screen.getByRole('radio', { name: t.show.eaten }));
    expect(await screen.findByText(t.total('CHF 3.00', 1))).toBeDefined();
    expect(screen.queryByText('Mehl')).toBeNull();
  });

  it('shows the empty state when the filter matches nothing', async () => {
    const empty = testDb();
    await ensureLocalHousehold(empty, browserClock, browserIds, {
      household: messages.defaults.householdName,
      member: messages.defaults.memberName,
    });
    renderJournal(empty);
    expect(await screen.findByText(t.empty)).toBeDefined();
  });
});

describe('HistoryPage: correct and delete', () => {
  afterEach(cleanup);

  it('changes a wasted entry to eaten', async () => {
    const { db, handlers, householdId } = await journal();
    renderJournal(db);
    await screen.findAllByRole('listitem');
    await userEvent.click(
      within(rowOf('Mehl')).getByRole('button', { name: t.changeLabel('Mehl') }),
    );
    await userEvent.click(within(rowOf('Mehl')).getByRole('radio', { name: 'Verwertet' }));
    await userEvent.click(within(rowOf('Mehl')).getByRole('button', { name: t.save }));
    expect(
      await screen.findByText(t.changed('Mehl', messages.itemDetail.outcomes.eaten)),
    ).toBeDefined();
    const today = browserClock.today();
    const stats = await handlers['stats.waste']({ householdId, from: today, to: today });
    expect(stats.wastedRappen).toBe(0);
  });

  it('asks once before deleting, then puts the item back', async () => {
    const { db } = await journal();
    renderJournal(db);
    await screen.findAllByRole('listitem');
    await userEvent.click(
      within(rowOf('Bananen')).getByRole('button', { name: t.removeLabel('Bananen') }),
    );
    // Nothing is gone before the confirmation.
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    await userEvent.click(within(rowOf('Bananen')).getByRole('button', { name: t.confirm }));
    expect(await screen.findByText(t.removedBack('Bananen'))).toBeDefined();
    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(1);
    });
  });

  it('cancels a deletion without changes', async () => {
    const { db } = await journal();
    renderJournal(db);
    await screen.findAllByRole('listitem');
    await userEvent.click(
      within(rowOf('Mehl')).getByRole('button', { name: t.removeLabel('Mehl') }),
    );
    await userEvent.click(within(rowOf('Mehl')).getByRole('button', { name: t.cancel }));
    expect(screen.queryByRole('button', { name: t.confirm })).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});

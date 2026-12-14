import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HouseholdExportSchema, type HouseholdExport } from '@fridgeai/core';
import { describe, expect, it } from 'vitest';
import { decryptBackup, readEnvelope } from '../app/backup-crypto';
import { ensureLocalHousehold } from './bootstrap';
import { createInventoryHandlers } from './handlers';
import { createHouseholdHandlers } from './household-handlers';
import { fixedClock, sequentialIds, testDb } from './test-helpers';

/**
 * Backups written by version 0.24.0 must come back in every later version (release 1.0). The two
 * files were exported by 0.24.0 on 14.12.2026 from an invented household that fills every table:
 * two people, items in all four places, eaten, wasted, opened and processed food, a receipt, a
 * shopping entry, an own recipe, a spot with a photo, a minimum stock and an answer to the one
 * question. The second file is the same backup protected with the password below.
 *
 * Never regenerate them: they stand for what people already hold on their phones.
 */
const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(resolve(import.meta.dirname, 'fixtures', name), 'utf8'));
const PASSWORD = 'rüebli-0.24';

/** The same steps as «Deine Daten › Importieren»: envelope, password, schema. */
async function readBackup(json: unknown, password?: string): Promise<HouseholdExport> {
  const envelope = readEnvelope(json);
  expect(envelope).not.toBe('invalid');
  const plain =
    envelope === 'plain' || envelope === 'invalid'
      ? json
      : (JSON.parse(await decryptBackup(envelope, password ?? '')) as unknown);
  return HouseholdExportSchema.parse(plain);
}

/** Imports on a fresh device and exports again. */
async function restore(data: HouseholdExport) {
  const db = testDb();
  const ids = sequentialIds();
  const clock = fixedClock('2026-12-20T08:00:00.000Z', '2026-12-20');
  const fresh = await ensureLocalHousehold(db, clock, ids, { household: 'Neu', member: 'Ich' });
  const ctx = { db, clock, ids, actor: fresh.member.id };
  const result = await createHouseholdHandlers(ctx)['household.import']({
    commandId: ids.next(),
    householdId: fresh.household.id,
    data,
    confirm: true,
  });
  const back = await createHouseholdHandlers(ctx)['household.export']({
    householdId: result.householdId,
  });
  const { items } = await createInventoryHandlers(ctx)['inventory.list']({
    householdId: result.householdId,
  });
  return { result, back, items };
}

const TABLES = [
  'members',
  'products',
  'items',
  'outcomes',
  'shoppingItems',
  'receipts',
  'receiptLines',
  'ownRecipes',
  'spots',
  'feedback',
] as const;

describe('a backup from 0.24.0', () => {
  it('is read like any backup and fills every table', async () => {
    const data = await readBackup(fixture('backup-0.24.0.json'));
    expect(data).toMatchObject({ format: 'fridgeai-export', contractVersion: 'v1' });
    for (const table of TABLES) expect(data[table].length, table).toBeGreaterThan(0);
  });

  it('comes back complete on a new device', async () => {
    const data = await readBackup(fixture('backup-0.24.0.json'));
    const { result, back, items } = await restore(data);

    expect(result).toMatchObject({
      householdId: data.household.id,
      itemCount: data.items.length,
      outcomeCount: data.outcomes.length,
    });
    expect(back.household).toEqual(data.household);
    for (const table of TABLES) expect(back[table], table).toEqual(data[table]);
    // Everything that happened before stays, and the import adds one event.
    const imported = back.events.filter((event) => event.type === 'household.imported');
    expect(imported).toHaveLength(1);
    const byId = (list: HouseholdExport['events']) =>
      [...list].sort((a, b) => a.id.localeCompare(b.id));
    expect(byId(back.events.filter((event) => event.type !== 'household.imported'))).toEqual(
      byId(data.events),
    );
    expect(items.map((item) => item.name)).toEqual(
      expect.arrayContaining(['Joghurt nature', 'Vollmilch', 'Fotzelschnitten', 'Rüebli']),
    );
  });

  it('opens with its password and holds the same data', async () => {
    const protectedData = await readBackup(fixture('backup-0.24.0-password.json'), PASSWORD);
    expect(protectedData).toEqual(await readBackup(fixture('backup-0.24.0.json')));
    const { result } = await restore(protectedData);
    expect(result.householdId).toBe(protectedData.household.id);
  });

  it('stays closed with a wrong password', async () => {
    await expect(readBackup(fixture('backup-0.24.0-password.json'), 'falsch')).rejects.toThrow();
  });
});

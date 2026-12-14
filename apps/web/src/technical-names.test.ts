import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HouseholdExportSchema } from '@fridgeai/core';
import { describe, expect, it } from 'vitest';
import { ENCRYPTED_FORMAT } from './app/backup-crypto';

/**
 * The visible name may change, the technical names never (ADR-0032): a new database name, storage
 * key, backup format or Cloudflare project would be empty storage for the browser, and every
 * person's data would stay behind at the old place. This test holds them, whatever the app is
 * called on the screen.
 */
const root = (path: string) => resolve(import.meta.dirname, '../../..', path);
const read = (path: string) => readFileSync(root(path), 'utf8');

/** Every key this app keeps on the device (localStorage, sessionStorage). */
const STORAGE_KEYS = [
  'fridgeai:app-lock',
  'fridgeai:extras',
  'fridgeai:feedback-ask',
  'fridgeai:inventory-view',
  'fridgeai:last-backup',
  'fridgeai:language',
  'fridgeai:last-fridge-check',
  'fridgeai:open-food-facts',
  'fridgeai:reloaded-for-update',
  'fridgeai:settings-from',
  'fridgeai:swipe-tip-seen',
  'fridgeai:unpark',
  'fridgeai:week-review-seen',
] as const;

const KEY_FILES = [
  'apps/web/src/app/lock/lock-settings.ts',
  'apps/web/src/app/extras.ts',
  'apps/web/src/features/today/FeedbackQuestion.tsx',
  'apps/web/src/features/inventory/inventory-view.ts',
  'apps/web/src/features/household/backup-state.ts',
  'apps/web/src/features/check/check-state.ts',
  'apps/web/src/app/open-food-facts-setting.ts',
  'apps/web/src/app/language.ts',
  'apps/web/src/app/new-version.ts',
  'apps/web/src/ui/SettingsButton.tsx',
  'apps/web/src/features/inventory/swipe-outcome.tsx',
  'apps/web/src/app/parked.ts',
  'apps/web/src/features/today/WeekReview.tsx',
];

describe('technical names stay as they are (ADR-0032)', () => {
  it('keeps the database name on the device', () => {
    expect(read('apps/web/src/data/db.ts')).toContain("constructor(name = 'fridgeai')");
  });

  it('keeps every storage key', () => {
    const sources = KEY_FILES.map(read).join('\n');
    for (const key of STORAGE_KEYS) expect(sources).toContain(`'${key}'`);
  });

  it('keeps the backup formats, so old backups come back', () => {
    expect(HouseholdExportSchema.shape.format.value).toBe('fridgeai-export');
    expect(HouseholdExportSchema.shape.contractVersion.value).toBe('v1');
    expect(ENCRYPTED_FORMAT).toBe('rettich-encrypted');
  });

  it('keeps the Cloudflare project and with it the address', () => {
    expect(read('wrangler.jsonc')).toMatch(/"name": "fridgeai"/);
  });

  it('keeps the package names', () => {
    expect(JSON.parse(read('package.json'))).toMatchObject({ name: 'fridgeai' });
    expect(JSON.parse(read('packages/core/package.json'))).toMatchObject({
      name: '@fridgeai/core',
    });
    expect(JSON.parse(read('apps/web/package.json'))).toMatchObject({ name: '@fridgeai/web' });
  });
});

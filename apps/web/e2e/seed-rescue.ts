import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Page } from '@playwright/test';
import { expect } from './test';

/**
 * The app no longer asks for a rescue (ADR-0111), but old backups still carry them and the parked
 * features «Klimabilanz» and «Abzeichen» read them. This opens «Deine Daten» and imports the
 * 0.24.0 fixture with one outcome marked as rescued today, the way an old backup would.
 */
export async function importOneRescue(page: Page): Promise<void> {
  const raw = await readFile(
    resolve(import.meta.dirname, '../src/data/fixtures/backup-0.24.0.json'),
    'utf8',
  );
  const backup = JSON.parse(raw) as { outcomes: Record<string, unknown>[] };
  const now = new Date().toISOString();
  backup.outcomes = backup.outcomes.map((outcome) =>
    outcome.outcome === 'eaten' && outcome.madeInto === undefined
      ? { ...outcome, atRisk: true, rescued: true, at: now, updatedAt: now }
      : { ...outcome, at: '2026-01-01T10:00:00.000Z' },
  );
  await page.goto('/settings/data');
  await page.getByLabel('Exportdatei wählen').setInputFiles({
    name: 'rescue.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.getByRole('button', { name: 'Ja, übernehmen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Start' })).toBeVisible();
}

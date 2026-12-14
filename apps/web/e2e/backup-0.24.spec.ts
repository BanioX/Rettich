import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from './test';

/** Backups that version 0.24.0 wrote come back through «Deine Daten» (release 1.0). */
const fixture = (name: string) =>
  readFile(resolve(import.meta.dirname, '../src/data/fixtures', name));

for (const [name, password] of [
  ['backup-0.24.0.json', undefined],
  ['backup-0.24.0-password.json', 'rüebli-0.24'],
] as const) {
  test(`imports ${name}`, async ({ page }) => {
    await page.goto('/settings/data');
    await page.getByLabel('Exportdatei wählen').setInputFiles({
      name,
      mimeType: 'application/json',
      buffer: await fixture(name),
    });
    if (password !== undefined) {
      await page.getByLabel('Passwort', { exact: true }).fill(password);
      await page.getByRole('button', { name: 'Öffnen' }).click();
    }
    await expect(page.getByText(/übernehmen\? Darin sind \d+ Artikel\./)).toBeVisible();
    await page.getByRole('button', { name: 'Ja, übernehmen' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Start' })).toBeVisible();

    await page.goto('/inventory');
    await expect(page.getByText('Joghurt nature')).toBeVisible();
    await page.goto('/shopping');
    await expect(page.getByText('Eier')).toBeVisible();
  });
}

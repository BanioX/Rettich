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

test('refuses a file larger than any backup without reading it', async ({ page }) => {
  await page.goto('/settings/data');
  // Built in the browser: sending 64 MB through the test driver would only slow the test.
  await page.getByLabel('Exportdatei wählen').evaluate((input: HTMLInputElement) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(64 * 1024 * 1024 + 1)], 'gross.json'));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.getByRole('status').filter({ hasText: 'grösser als 64 MB' })).toBeVisible();
});

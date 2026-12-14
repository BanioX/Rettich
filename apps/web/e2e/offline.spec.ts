import { expect, test } from './test';

/**
 * Local-first means: after the first visit the app opens and works without a network. The
 * service worker serves the page and every chunk from its cache; the data lives in IndexedDB.
 */
test('opens without a network after the first visit and keeps what you add', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Start' })).toBeVisible();
  // Wait until the service worker has cached everything and controls the page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Start' })).toBeVisible();

  // A deep link and a lazily loaded page, both from the cache.
  await page.goto('/inventory/new');
  await page.getByLabel('Was ist es?').fill('Rüebli');
  await page.getByRole('button', { name: 'Speichern', exact: true }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Vorrat' }).click();
  await expect(page.getByRole('link', { name: /Rüebli/ })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Wissen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Wissen' })).toBeVisible();

  await context.setOffline(false);
});

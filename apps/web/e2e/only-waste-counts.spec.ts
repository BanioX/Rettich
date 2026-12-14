import { AxeBuilder, expect, test } from './test';

/**
 * Only what is thrown away counts (ADR-0111): closing food on its last day as «Verwertet» asks
 * nothing, says nothing about a rescue and shows up in the «Verwertet» ring.
 */
test('closing food due today as «Verwertet» asks nothing and talks of no rescue', async ({
  page,
}) => {
  const today = new Intl.DateTimeFormat('de-CH', {
    timeZone: 'Europe/Zurich',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());

  await page.goto('/inventory/new');
  await page.getByLabel('Was ist es?').fill('Joghurt');
  await page.getByLabel('Haltbar bis').fill(today);
  await page.getByRole('button', { name: 'Speichern', exact: true }).click();
  await page.getByRole('link', { name: /Joghurt/ }).click();

  await expect(page.getByRole('group', { name: 'Ohne Rettich im Abfall gelandet?' })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Als verwertet speichern' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Vorrat' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Joghurt' })).toHaveText(
    'Joghurt: als verwertet gespeichert.',
  );
  await expect(page.getByText(/gerettet/i)).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('navigation').getByRole('link', { name: 'Start' }).click();
  await expect(page.getByRole('img', { name: /^Verwertet: 100 %/ })).toBeVisible();
  await expect(page.getByText(/gerettet/i)).toHaveCount(0);
});

import { AxeBuilder, expect, test } from './test';

test.describe('first start', () => {
  test.use({ language: null, locale: 'en-GB' });

  test('asks for the language once, the device language first', async ({ page }) => {
    await page.goto('/');
    const choice = page.getByRole('region', { name: 'Sprache · Language' });
    await expect(choice.getByRole('button')).toHaveText(['English', 'Deutsch']);
    await choice.getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Home' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('region', { name: 'Sprache · Language' })).toHaveCount(0);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('in English', () => {
  test.use({ language: 'en' });

  test('speaks English, categories included, and switches back to German', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Stock' })).toBeVisible();

    await page.goto('/knowledge/recipes');
    await expect(page.getByText('Scrambled eggs with spinach').first()).toBeVisible();

    await page.goto('/settings/language');
    await expect(page.getByRole('heading', { level: 1, name: 'Language' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'English' })).toBeChecked();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    await page.getByText('Deutsch', { exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Sprache' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Deutsch' })).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-CH');
  });
});

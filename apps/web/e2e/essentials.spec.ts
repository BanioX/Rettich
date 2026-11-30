import { textPdf } from './pdf';
import type { Page } from '@playwright/test';
import { AxeBuilder, expect, test } from './test';

/** A person who chose «Einfach» (ADR-0108: new persons start in «Erweitert»). */
async function startSimple(page: Page) {
  await page.addInitScript(() => {
    if (window.localStorage.getItem('fridgeai:extras') === null) {
      window.localStorage.setItem(
        'fridgeai:extras',
        JSON.stringify({ simple: true, on: false, groups: {} }),
      );
    }
  });
}

test('a new person starts in «Erweitert» (ADR-0108)', async ({ browser }) => {
  // An own context without the test fixtures: a first visit as a new person makes it.
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('/settings/extras');
  await expect(page.getByRole('radio', { name: /^Erweitert/ })).toBeChecked();
  await context.close();
});

test.describe('a new person', () => {
  test.use({ newPerson: true });
  test.beforeEach(({ page }) => startSimple(page));

  test('starts with «Einfach»: three things to eat and one button (ADR-0099)', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2, name: 'Heute retten' })).toBeVisible();
    await expect(main.getByRole('link', { name: /^Einkauf erfassen/ })).toHaveAttribute(
      'href',
      '/add/photo',
    );
    await expect(main.getByText('Willkommen bei Rettich')).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    // The five tabs stay.
    await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(5);
  });

  test('switches from «Einfach» to «Normal» and to «Erweitert», group by group', async ({
    page,
  }) => {
    await page.goto('/more');
    const more = page.getByRole('main');
    await expect(more.getByRole('link', { name: /^Journal/ })).toBeVisible();
    await expect(more.getByRole('link', { name: /^Nachkaufen/ })).toBeVisible();
    await expect(more.getByRole('link', { name: 'Mehr Funktionen einschalten' })).toBeVisible();
    for (const hidden of [/^Klimabilanz/, /^Wo ist was\?/, /^Ferien-Check/]) {
      await expect(more.getByRole('link', { name: hidden })).toHaveCount(0);
    }
    // Settings sit behind the gear at the top right (ADR-0098).
    await more.getByRole('link', { name: 'Einstellungen' }).click();
    await expect(more.getByRole('link', { name: /^Deine Daten/ })).toBeVisible();
    await expect(more.getByRole('link', { name: /^Personen/ })).toHaveCount(0);

    await more.getByRole('link', { name: /^Funktionen.*Einfach/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Funktionen' })).toBeVisible();
    await expect(page.getByRole('radio', { name: /^Einfach/ })).toBeChecked();
    await expect(page.getByRole('switch', { name: 'Auswertung' })).toHaveCount(0);

    await page.getByRole('radio', { name: /^Normal/ }).check();
    await expect(page.getByRole('switch', { name: 'Auswertung' })).toHaveCount(0);
    const extended = page.getByRole('radio', { name: /^Erweitert/ });
    await extended.check();
    await expect(extended).toBeChecked();
    const insights = page.getByRole('switch', { name: 'Auswertung' });
    await expect(insights).toHaveAttribute('aria-checked', 'true');
    await insights.click();
    await expect(insights).toHaveAttribute('aria-checked', 'false');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    // The choice stays on this device and every surface follows it.
    await page.reload();
    await expect(page.getByRole('switch', { name: 'Auswertung' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    await page.getByRole('link', { name: 'Mehr' }).first().click();
    await expect(more.getByRole('link', { name: /^Wo ist was\?/ })).toBeVisible();
    await expect(more.getByRole('link', { name: /^Klimabilanz/ })).toHaveCount(0);
    await more.getByRole('link', { name: 'Einstellungen' }).click();
    await expect(more.getByRole('link', { name: /^Personen/ })).toBeVisible();
    await expect(more.getByRole('link', { name: /^Funktionen.*Eigene Auswahl/ })).toBeVisible();
  });

  test('imports a clean receipt in one step with Undo in «Einfach», and reviews a sum mismatch', async ({
    page,
  }) => {
    const cleanReceipt = textPdf([
      'Musterstadt Zentrum',
      '05.11.26 18:47 00123 00456789 001 0001234',
      'Artikel Menge Preis Aktion Total Zusatz',
      'Semmeli 80G 2.0 0.70 1.40 0 A',
      'Coop Pouletbrust 2St. ca. 330g 0.307 10.40 8.30 8.30 0 A',
      'Shampoo Classic 1.0 2.95 2.95 1 A',
      'Total CHF 12.65',
      'Mastercard 12.65',
      'GR MWST% TOTAL MWST',
      '1 8.10 2.95 0.22',
      '0 2.60 9.70 0.25',
    ]);
    await page.goto('/add/receipt');
    await page
      .getByLabel('PDF oder Foto wählen')
      .setInputFiles({ name: 'bon.pdf', mimeType: 'application/pdf', buffer: cleanReceipt });
    await expect(page.getByRole('heading', { level: 1, name: 'Vorrat' })).toBeVisible();
    await expect(page.getByText('2 Artikel aus deiner Quittung übernommen.')).toBeVisible();
    await expect(page.getByRole('link', { name: /Pouletbrust/ })).toBeVisible();

    await page.getByRole('button', { name: 'Rückgängig' }).click();
    await expect(
      page.getByText('Quittung rückgängig gemacht: 2 Artikel wieder entfernt.'),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Pouletbrust/ })).toHaveCount(0);

    // Sum mismatch: shows the review page instead of importing blindly.
    const mismatchReceipt = textPdf([
      'Musterstadt Zentrum',
      '05.11.26 18:47 00123 00456789 001 0001235',
      'Artikel Menge Preis Aktion Total Zusatz',
      'Semmeli 80G 2.0 0.70 1.40 0 A',
      'Total CHF 19.90',
      'Mastercard 19.90',
    ]);
    await page.goto('/add/receipt');
    await page
      .getByLabel('PDF oder Foto wählen')
      .setInputFiles({ name: 'off.pdf', mimeType: 'application/pdf', buffer: mismatchReceipt });
    await expect(page.getByRole('button', { name: '1 Artikel übernehmen' }).first()).toBeVisible();
  });
});

test.describe('a new person under «Wissen»', () => {
  test.use({ newPerson: true });
  test.beforeEach(({ page }) => startSimple(page));

  test('reads only about the essentials, recipes appear with «Kochen»', async ({ page }) => {
    // «Einfach» (ADR-0101): only «Haltbarkeit A–Z».
    await page.goto('/knowledge');
    await expect(page.getByRole('heading', { level: 2, name: 'Haltbarkeit A–Z' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Rettich im Alltag' })).toHaveCount(0);

    await page.goto('/settings/extras');
    await page.getByRole('radio', { name: /^Normal/ }).check();
    await page.goto('/knowledge');
    await expect(page.getByRole('heading', { level: 2, name: 'Rettich im Alltag' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Rezepte' })).toHaveCount(0);
    await expect(page.getByText('Funktionen', { exact: true })).toBeVisible();
    await expect(page.getByText('Klimabilanz', { exact: true })).toHaveCount(0);

    await page.goto('/settings/extras');
    await page.getByRole('radio', { name: /^Erweitert/ }).check();
    await page.goto('/knowledge');
    await expect(page.getByRole('heading', { level: 2, name: 'Rezepte' })).toBeVisible();
    // The climate balance is parked (ADR-0101), also with «Erweitert».
    await expect(page.getByText('Klimabilanz', { exact: true })).toHaveCount(0);
  });
});

test.describe('a new person in Vorrat, on an item and under Erfassen', () => {
  test.use({ newPerson: true });
  test.beforeEach(({ page }) => startSimple(page));

  test('sees the essentials, and the extras once «Erweitert» is on', async ({ page }) => {
    await page.goto('/inventory/new');
    await page.getByLabel('Was ist es?').fill('Joghurt');
    await page.getByRole('button', { name: 'Speichern', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Vorrat' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Auswählen' })).toHaveCount(0);
    await expect(page.getByRole('radio', { name: /Nach Art/ })).toHaveCount(0);
    // Empty Notvorrat tab is hidden in Einfach and Normal.
    await expect(page.getByRole('tab', { name: /Notvorrat/ })).toHaveCount(0);

    await page
      .getByRole('link', { name: /Joghurt/ })
      .first()
      .click();
    await expect(page.getByRole('heading', { level: 1, name: 'Joghurt' })).toBeVisible();
    await expect(page.getByText(/Haltbarkeit.*von 10/)).toHaveCount(0);
    for (const extra of [/Platz festhalten/, /^Verarbeiten$/, /Im Kalender erinnern/]) {
      await expect(
        page.getByRole('button', { name: extra }).or(page.getByRole('link', { name: extra })),
      ).toHaveCount(0);
    }
    await expect(page.getByText('Immer da haben')).toHaveCount(0);

    await page.goto('/add');
    await expect(page.getByRole('link', { name: /Reste erfassen/ })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Mehrere auf einmal/ })).toHaveCount(0);

    await page.goto('/settings/extras');
    await page.getByRole('radio', { name: /^Erweitert/ }).check();
    await page.goto('/add');
    await expect(page.getByRole('link', { name: /Reste erfassen/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Mehrere auf einmal/ })).toBeVisible();
    await page.goto('/inventory');
    await expect(page.getByRole('button', { name: 'Auswählen' })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Notvorrat/ })).toBeVisible();
    await page
      .getByRole('link', { name: /Joghurt/ })
      .first()
      .click();
    await expect(page.getByRole('button', { name: /Platz festhalten/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Verarbeiten$/ })).toBeVisible();
    await expect(page.getByText('Immer da haben')).toBeVisible();
  });
});

test('a person who already uses Rettich keeps every function', async ({ page }) => {
  await page.goto('/more');
  for (const shown of [/^Klimabilanz/, /^Wo ist was\?/]) {
    await expect(page.getByRole('main').getByRole('link', { name: shown })).toBeVisible();
  }
  await page.goto('/settings');
  for (const shown of [/^Personen/, /^Funktionen.*Erweitert/]) {
    await expect(page.getByRole('main').getByRole('link', { name: shown })).toBeVisible();
  }
});

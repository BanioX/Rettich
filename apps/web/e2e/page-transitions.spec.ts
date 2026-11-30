import type { Page } from '@playwright/test';
import { expect, test } from './test';

test.use({ reducedMotion: 'no-preference' });

/** The kind of the last page transition, and a wait until its animation is over. */
async function settled(page: Page): Promise<string | undefined> {
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  return page.evaluate(() => document.documentElement.dataset.transition);
}

test('pages push in, go back and cross-fade between tabs like on the iPhone', async ({ page }) => {
  await page.goto('/more');
  await page
    .getByRole('link', { name: /Auszüge/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Auszüge' })).toBeVisible();
  expect(await settled(page)).toBe('forward');
  // Once the page stands still, a tap lands as usual.
  const full = page.getByRole('radio', { name: 'Gesamtauszug' });
  await full.check({ force: true });
  await expect(full).toBeChecked();

  // A step in the history changes the page at once, without replaying the way there: on the
  // iPhone the system's back swipe has moved the page already (ADR-0107).
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Mehr' })).toBeVisible();
  expect(await settled(page)).toBeUndefined();

  await page.getByRole('navigation', { name: /./ }).getByRole('link', { name: 'Vorrat' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Vorrat' })).toBeVisible();
  expect(await settled(page)).toBe('tab');
});

test('«Bewegung reduzieren» keeps every page change still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/more');
  // An own context starts like a new person (ADR-0095): «Journal» is there in the essentials.
  await page
    .getByRole('link', { name: /Journal/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Journal' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.dataset.transition)).toBeUndefined();
  await context.close();
});

test('a step back starts no view transition, also not a replayed one (ADR-0107)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const counter = window as unknown as { transitions: number };
    counter.transitions = 0;
    const original = document.startViewTransition.bind(document);
    document.startViewTransition = ((update?: ViewTransitionUpdateCallback) => {
      counter.transitions += 1;
      return original(update);
    }) as typeof document.startViewTransition;
  });
  const transitions = () => (window as unknown as { transitions: number }).transitions;
  await page.goto('/');
  await page.getByRole('navigation', { name: /./ }).getByRole('link', { name: 'Vorrat' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Vorrat' })).toBeVisible();
  expect(await page.evaluate(transitions)).toBe(1);

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Start' })).toBeVisible();
  // Long enough for a replayed transition to start: the router started one within a frame.
  await page.waitForTimeout(400);
  expect(await page.evaluate(transitions)).toBe(1);
});

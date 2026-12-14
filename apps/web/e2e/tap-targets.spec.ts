import { expect, test } from './test';

/**
 * Every control can be hit 22 px from its centre in all four directions (44 × 44 pt, Apple HIG;
 * ADR-0021). Probing with `elementFromPoint` counts an invisible hit area too, such as
 * the switch's margin above and below. Links inside running text are exempt (WCAG 2.5.8).
 */
const ROUTES = [
  '/',
  '/inventory',
  '/inventory/new',
  '/add',
  '/check',
  '/shopping',
  '/knowledge',
  '/knowledge/recipes/new',
  '/more',
  '/more/history',
  '/more/vacation',
  '/settings',
  '/settings/people',
  '/settings/data',
  '/settings/extras',
  '/settings/language',
  '/settings/about',
];

test.use({ viewport: { width: 390, height: 844 } });

for (const route of ROUTES) {
  test(`tap targets on ${route} are at least 44 px`, async ({ page }) => {
    await page.goto(route);
    await page.locator('main').waitFor();
    await page.waitForFunction(() =>
      document.getAnimations().every((animation) => animation.playState !== 'running'),
    );
    const small = await page.evaluate(() => {
      const reach = 21.5;
      const controls = document.querySelectorAll<HTMLElement>(
        'button, a[href], select, input:not([type=hidden]), [role=switch], [role=radio], [role=tab]',
      );
      const misses: string[] = [];
      for (const control of controls) {
        // A field inside its label is tapped on the whole label row.
        const target = control.closest('label') ?? control;
        const box = target.getBoundingClientRect();
        if (box.width <= 1 || box.height <= 1 || control.closest('p') !== null) {
          continue;
        }
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const centre = document.elementFromPoint(x, y);
        // Off screen or under a bar: a person cannot tap it here either.
        if (centre === null || !target.contains(centre)) {
          continue;
        }
        const probes = [
          [x - reach, y],
          [x + reach, y],
          [x, y - reach],
          [x, y + reach],
        ];
        const missed = probes.some(([px = 0, py = 0]) => {
          if (px < 0 || py < 0 || px >= window.innerWidth || py >= window.innerHeight) {
            return false;
          }
          const hit = document.elementFromPoint(px, py);
          if (hit === null || target.contains(hit)) {
            return false;
          }
          // A fixed bar covers the rest of a row scrolled under it; scrolling uncovers it.
          const bar = hit.closest('nav');
          if (bar !== null && !bar.contains(control)) {
            return false;
          }
          return hit.closest('label')?.control !== control;
        });
        if (missed) {
          const labelledBy = control.getAttribute('aria-labelledby') ?? '';
          const name =
            control.getAttribute('aria-label') ??
            document.getElementById(labelledBy)?.textContent ??
            target.textContent;
          misses.push(`${control.tagName.toLowerCase()} «${name.trim().slice(0, 40)}»`);
        }
      }
      return misses;
    });
    expect(small).toEqual([]);
  });
}

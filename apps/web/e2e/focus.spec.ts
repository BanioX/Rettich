import { expect, test } from './test';

/**
 * With the keyboard, every stop shows where it is (WCAG 2.4.7): an outline on the control or on
 * the box around it. Text fields mark focus with their border and the caret instead.
 */
const ROUTES = ['/', '/inventory/new', '/shopping', '/settings', '/settings/data'];

for (const route of ROUTES) {
  test(`every keyboard stop on ${route} is visible`, async ({ page }) => {
    await page.goto(route);
    await page.locator('main').waitFor();
    const hidden: string[] = [];
    const seen = new Set<string>();
    for (let stop = 0; stop < 40; stop += 1) {
      await page.keyboard.press('Tab');
      const result = await page.evaluate(() => {
        const element = document.activeElement;
        if (!(element instanceof HTMLElement) || element === document.body) {
          return null;
        }
        const id = `${element.tagName}#${String([...document.querySelectorAll('*')].indexOf(element))}`;
        const typing =
          element instanceof HTMLTextAreaElement ||
          (element instanceof HTMLInputElement &&
            !['checkbox', 'radio', 'file', 'button', 'submit'].includes(element.type));
        const outlined = (node: Element | null) =>
          node !== null &&
          getComputedStyle(node).outlineStyle !== 'none' &&
          getComputedStyle(node).outlineWidth !== '0px';
        const visible =
          typing ||
          outlined(element) ||
          outlined(element.parentElement) ||
          outlined(element.parentElement?.parentElement ?? null);
        const name = element.getAttribute('aria-label') ?? element.textContent;
        return {
          id,
          visible,
          name: `${element.tagName.toLowerCase()} «${name.trim().slice(0, 40)}»`,
        };
      });
      if (result === null || seen.has(result.id)) {
        break;
      }
      seen.add(result.id);
      if (!result.visible) {
        hidden.push(result.name);
      }
    }
    expect(seen.size).toBeGreaterThan(2);
    expect(hidden).toEqual([]);
  });
}

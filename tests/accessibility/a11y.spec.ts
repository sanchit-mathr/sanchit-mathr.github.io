import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  '/',
  '/blog',
  '/projects',
  '/projects/vulnivity',
  '/about',
  '/resume',
  '/search',
  '/archive',
];

for (const theme of ['dark', 'light'] as const) {
  test.describe(`WCAG 2.2 AA accessibility (${theme} theme)`, () => {
    for (const route of ROUTES) {
      test(`${route} has no critical or serious axe violations`, async ({ page }) => {
        await page.addInitScript((selectedTheme) => {
          localStorage.setItem('theme-preference', selectedTheme);
        }, theme);

        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        const blocking = results.violations.filter(
          (violation) => violation.impact === 'critical' || violation.impact === 'serious',
        );

        expect(
          blocking,
          blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join('\n'),
        ).toEqual([]);
      });
    }
  });
}

test('skip-to-content link is keyboard focusable and targets main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.locator('.skip-link');
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveAttribute('href', '#main-content');
});

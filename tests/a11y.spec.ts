import { test, expect } from '../src/fixtures';
import { LANGUAGES } from '../src/languages';

for (const language of LANGUAGES) {
  test.describe(`${language.code} accessibility`, { tag: '@a11y' }, () => {
    test.use({ language });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${colorScheme} theme has no serious WCAG 2.2 AA violations`, async ({ page, portfolio, makeAxeBuilder }, testInfo) => {
        // reduced motion shows every section in its final state, so contrast is measured on what people read
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await portfolio.open();
        await expect(portfolio.html).toHaveAttribute('data-theme', colorScheme);

        const { violations } = await makeAxeBuilder().analyze();
        // the full findings, minor ones included, go into the report for review
        await testInfo.attach('axe-violations', { body: JSON.stringify(violations, null, 2), contentType: 'application/json' });

        const blocking = violations
          .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
          .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(' | ')}`);
        expect(blocking).toEqual([]);
      });
    }
  });
}

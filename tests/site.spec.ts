import { test, expect } from '../src/fixtures';
import { LANGUAGES } from '../src/languages';
import { SECTION_IDS } from '../src/portfolio-page';

for (const language of LANGUAGES) {
  test.describe(`${language.code} page`, { tag: '@smoke' }, () => {
    test.use({ language });

    test.beforeEach(async ({ portfolio }) => {
      await portfolio.open();
    });

    test('opens in its own language', async ({ portfolio }) => {
      await expect(portfolio.html).toHaveAttribute('lang', language.code);
      await expect(portfolio.name).toContainText('Baran');
      // app.js is shared by both pages; L(en, tr) has to pick the right side
      await expect(portfolio.motionToggle).toHaveText(language.text.pauseMotion);
      await expect(portfolio.runnerSummary).toHaveText(language.text.runnerIdle);
    });

    test('has every section exactly once', async ({ portfolio }) => {
      for (const id of SECTION_IDS) await expect.soft(portfolio.section(id), `#${id}`).toHaveCount(1);
    });

    test('lists both public projects', async ({ portfolio }) => {
      await expect(portfolio.projects).toHaveCount(2);
      for (const project of await portfolio.projects.all()) {
        await expect(project.getByRole('heading', { level: 3 })).not.toBeEmpty();
        await expect(project.getByRole('link', { name: /↗$/ })).toHaveCount(2);
      }
    });

    test('reads to the end without sideways scrolling or half-finished entrances', async ({ portfolio }) => {
      await portfolio.scrollToEnd();
      expect(await portfolio.horizontalOverflow(), 'pixels the page is wider than the screen').toBeLessThanOrEqual(0);
      await portfolio.expectSettled();
    });

    test('shows both evidence screenshots', async ({ portfolio }) => {
      await expect(portfolio.evidence).toBeHidden();
      await portfolio.reportToggle.click();
      await expect(portfolio.evidence).toBeVisible();
      await expect(portfolio.evidenceImages).toHaveCount(2);
      for (const image of await portfolio.evidenceImages.all()) {
        await expect(image).toBeVisible();
        await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth), { message: 'decoded width' }).toBeGreaterThan(0);
      }
    });
  });
}

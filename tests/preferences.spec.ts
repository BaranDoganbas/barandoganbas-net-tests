import { test, expect } from '../src/fixtures';
import { EN } from '../src/languages';

test.describe('motion', { tag: '@preferences' }, () => {
  test('reduced motion shows the whole page at once', async ({ page, portfolio }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portfolio.open();
    // no scrolling first: under reduced motion nothing waits for its turn
    await portfolio.expectSettled();
    // the project cards scale in with the scroll when motion is allowed; here they must sit still
    for (const project of await portfolio.projects.all()) await expect(project).toHaveCSS('transform', 'none');
  });

  test('the pause button stops animations and is remembered', async ({ page, portfolio }) => {
    await portfolio.open();
    await portfolio.motionToggle.click();
    await expect(portfolio.html).toHaveClass(/motion-off/);
    await expect(portfolio.motionToggle).toHaveText(EN.text.resumeMotion);
    await portfolio.expectSettled();

    await page.reload();
    await expect(portfolio.html).toHaveClass(/motion-off/);
  });

  test('with motion on, every entrance finishes', async ({ portfolio }) => {
    await portfolio.open();
    await portfolio.scrollToEnd();
    await portfolio.expectSettled();
  });
});

test.describe('theme', { tag: '@preferences' }, () => {
  test.use({ colorScheme: 'dark' });

  test('a first visit follows the system setting', async ({ portfolio }) => {
    await portfolio.open();
    await expect(portfolio.html).toHaveAttribute('data-theme', 'dark');
    await expect(portfolio.themeColor).toHaveAttribute('content', '#081725');
  });

  test('a chosen theme wins over the system and survives a reload', async ({ page, portfolio }) => {
    await portfolio.open();
    await portfolio.themeToggle.click();
    await expect(portfolio.html).toHaveAttribute('data-theme', 'light');
    await expect(portfolio.themeColor).toHaveAttribute('content', '#faf9f5');
    await page.reload();
    await expect(portfolio.html).toHaveAttribute('data-theme', 'light');
    await expect(portfolio.themeColor).toHaveAttribute('content', '#faf9f5');
  });
});

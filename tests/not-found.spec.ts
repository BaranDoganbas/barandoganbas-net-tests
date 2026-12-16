import { test, expect } from '../src/fixtures';

// A missing page is a bug report in the site's style, in the language of the part of the site it was under.
test.describe('missing pages', { tag: '@smoke' }, () => {
  test.use({ expectedHttpStatuses: [404] });

  const cases = [
    { path: '/no-such-page', lang: 'en', heading: 'Page not found.', back: 'Back to the portfolio', home: '/' },
    { path: '/tr/olmayan-sayfa', lang: 'tr', heading: 'Sayfa bulunamadı.', back: 'Portfolyoya dön', home: '/tr/' },
  ];

  for (const { path, lang, heading, back, home } of cases) {
    test(`${path} answers 404 in ${lang} and links home`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status(), 'status of the missing page').toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(page.locator('code')).toHaveText(path);
      await expect(page.getByRole('link', { name: back })).toHaveAttribute('href', home);
    });
  }
});

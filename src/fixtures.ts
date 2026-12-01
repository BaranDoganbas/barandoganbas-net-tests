import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BugHuntLab } from './bug-hunt-lab';
import { EN, type Language } from './languages';
import { PortfolioPage } from './portfolio-page';

interface Fixtures {
  /** Which language version a test opens; set it with test.use({ language }). */
  language: Language;
  portfolio: PortfolioPage;
  bugHunt: BugHuntLab;
  makeAxeBuilder: () => AxeBuilder;
  /** HTTP statuses a test expects on purpose, such as 404 for a missing page; set with test.use(). */
  expectedHttpStatuses: number[];
  /** Collected for the whole test and checked at its end, so every test also fails on a broken page. */
  pageErrors: string[];
}

export const test = base.extend<Fixtures>({
  language: [EN, { option: true }],
  expectedHttpStatuses: [[], { option: true }],

  pageErrors: [
    async ({ page, expectedHttpStatuses }, use) => {
      const errors: string[] = [];
      const expected = (status: number) => expectedHttpStatuses.includes(status);
      page.on('pageerror', (error) => errors.push(`uncaught: ${error.message}`));
      page.on('console', (message) => {
        // the browser also logs an expected error status to the console; that line is not a second failure
        const status = /status of (\d{3})/.exec(message.text())?.[1];
        if (message.type() === 'error' && !(status && expected(Number(status)))) errors.push(`console: ${message.text()}`);
      });
      page.on('requestfailed', (request) => {
        const reason = request.failure()?.errorText ?? 'unknown';
        // a reload or navigation cancels requests in flight; that is not a fault of the site
        if (!reason.includes('ERR_ABORTED')) errors.push(`request failed (${reason}): ${request.url()}`);
      });
      page.on('response', (response) => {
        if (response.status() >= 400 && !expected(response.status())) errors.push(`HTTP ${response.status()}: ${response.url()}`);
      });
      await use(errors);
      expect(errors, 'errors while the page was open').toEqual([]);
    },
    { auto: true },
  ],

  portfolio: async ({ page, language }, use) => {
    await use(new PortfolioPage(page, language));
  },

  bugHunt: async ({ page }, use) => {
    await use(new BugHuntLab(page));
  },

  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']));
  },
});

export { expect };

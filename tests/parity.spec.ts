import { test, expect } from '../src/fixtures';
import { EN, TR } from '../src/languages';
import { PortfolioPage } from '../src/portfolio-page';

// The Turkish page is a translation, not a second site: the same sections, cases and controls must exist on both.
test('English and Turkish pages have the same structure', { tag: '@parity' }, async ({ page }) => {
  const english = new PortfolioPage(page, EN);
  await english.open();
  const en = await english.structure();

  const turkish = new PortfolioPage(page, TR);
  await turkish.open();
  const tr = await turkish.structure();

  expect.soft(tr.sections, 'sections').toEqual(en.sections);
  expect.soft(tr.testIds, 'data-testid values').toEqual(en.testIds);
  expect.soft(tr.counts, 'items per kind').toEqual(en.counts);
  expect.soft(tr.alternates, 'hreflang alternates').toEqual(en.alternates);
});

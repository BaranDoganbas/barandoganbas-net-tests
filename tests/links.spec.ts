import { test, expect } from '../src/fixtures';
import { LANGUAGES } from '../src/languages';

for (const language of LANGUAGES) {
  test.describe(`${language.code} links`, { tag: '@links' }, () => {
    test.use({ language });

    test('every link leads somewhere', async ({ page, portfolio, request, baseURL }) => {
      await portfolio.open();
      const links = (await portfolio.links()).map((link) => ({ ...link, parsed: new URL(link.url) }));
      expect(links.length, 'links on the page').toBeGreaterThan(20);

      const site = new URL(baseURL!).origin;
      const here = new URL(page.url()).pathname;
      const onSite = links.filter(({ parsed }) => parsed.origin === site);
      const anchors = onSite.filter(({ parsed }) => parsed.hash && parsed.pathname === here);
      const files = onSite.filter((link) => !anchors.includes(link));
      const contact = links.filter(({ parsed }) => parsed.protocol === 'mailto:' || parsed.protocol === 'tel:');
      const external = links.filter(({ parsed }) => parsed.protocol.startsWith('http') && parsed.origin !== site);

      await test.step(`${contact.length} email and phone links are well formed`, () => {
        for (const link of contact) expect.soft(link.href, link.text).toMatch(/^(mailto|tel):\S+$/);
      });

      await test.step(`${anchors.length} in-page anchors land on an element`, async () => {
        for (const link of anchors) {
          const target = portfolio.section(decodeURIComponent(link.parsed.hash.slice(1)));
          await expect.soft(target, `"${link.text}" → ${link.href}`).toHaveCount(1);
        }
      });

      await test.step('pages and files on the site answer 200', async () => {
        const urls = [...new Set(files.map(({ parsed }) => parsed.origin + parsed.pathname))];
        for (const url of urls) await expect.soft(await request.get(url), url).toBeOK();
      });

      // other sites are not fetched: someone else's downtime is not this site's failure
      await test.step(`${external.length} external links are https and open in isolation`, () => {
        for (const link of external) expect.soft(link.parsed.protocol, link.href).toBe('https:');
        for (const link of external.filter(({ target }) => target === '_blank')) {
          expect.soft(link.rel, `${link.href} opens a new tab`).toContain('noopener');
        }
      });
    });
  });
}

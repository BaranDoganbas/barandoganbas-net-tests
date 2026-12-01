import { expect, type Locator, type Page } from '@playwright/test';
import type { Language } from './languages';

export const SECTION_IDS = ['projects', 'experience', 'skills', 'bughunt', 'contact'] as const;

/** Parts outside the reading flow that may stay faded or hidden on purpose. */
const DECORATIVE = 'dialog, [hidden], .qa-pet, .pet-card, .cursor-tag, .hunt-win, .foot-mark, .ticker, .run-strip, .runner';

export interface PageLink {
  href: string;
  url: string;
  target: string;
  rel: string;
  text: string;
}

export class PortfolioPage {
  readonly html: Locator;
  readonly name: Locator;
  readonly motionToggle: Locator;
  readonly themeToggle: Locator;
  readonly themeColor: Locator;
  readonly runnerSummary: Locator;
  readonly projects: Locator;
  readonly evidence: Locator;
  readonly evidenceImages: Locator;

  constructor(
    readonly page: Page,
    readonly language: Language,
  ) {
    const { text } = language;
    this.html = page.locator('html');
    this.name = page.getByRole('heading', { level: 1 });
    this.motionToggle = page.getByRole('button', { name: new RegExp(`^(${text.pauseMotion}|${text.resumeMotion})$`) });
    this.themeToggle = page.getByRole('button', { name: text.darkMode });
    this.themeColor = page.locator('meta[name="theme-color"]');
    // the runner's summary has no role of its own; its id is the stable hook
    this.runnerSummary = page.locator('#runFoot');
    this.projects = page.getByTestId(/^project-(playwright-bdd|site-tests)$/);
    this.evidence = page.getByRole('group', { name: text.evidence });
    // the screenshots stay out of the accessibility tree until their entrance has run, like anything not yet shown
    this.evidenceImages = this.evidence.getByRole('img');
  }

  async open(): Promise<void> {
    await this.page.goto(this.language.path);
  }

  section(id: string): Locator {
    return this.page.locator(`[id="${id}"]`);
  }

  /**
   * Scrolls to the end in steps of 60% of the screen, two frames apart, the way a quick reader would.
   * Every scroll-triggered entrance and lazy image gets its turn; nothing waits on a fixed timer.
   */
  async scrollToEnd(): Promise<void> {
    await this.page.evaluate(async () => {
      const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      while (!atEnd()) {
        // instant: the site's smooth scrolling would turn every step into a slow animation
        scrollBy({ top: Math.round(innerHeight * 0.6), behavior: 'instant' });
        await nextFrame();
      }
    });
  }

  /** Waits until no content is left invisible by an entrance that has not finished. */
  async expectSettled(): Promise<void> {
    await expect
      .poll(() => this.unsettledContent(), { message: 'content still hidden after its entrance' })
      .toEqual([]);
  }

  horizontalOverflow(): Promise<number> {
    return this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  }

  links(): Promise<PageLink[]> {
    return this.page.locator('a[href]').evaluateAll((anchors) =>
      anchors.map((anchor) => {
        const a = anchor as HTMLAnchorElement;
        return { href: a.getAttribute('href') ?? '', url: a.href, target: a.target, rel: a.rel, text: a.textContent.trim() };
      }),
    );
  }

  /** The page's shape: what the two language versions must share. */
  structure() {
    return this.page.evaluate(() => {
      const count = (selector: string) => document.querySelectorAll(selector).length;
      return {
        sections: [...document.querySelectorAll('main section[id], footer[id]')].map((section) => section.id),
        testIds: [...document.querySelectorAll<HTMLElement>('[data-testid]')].map((el) => el.dataset.testid),
        counts: Object.fromEntries(
          ['.career-lines li', '.hero-facts li', '.proof-shot', '.work-item', '.xp-row', '.xp-work li', '.skill-row',
            '.skill-row .chip', '.tbug', '.hunt-design tbody tr', '.board .col', '.foot-cols a', '.run-list li', 'button', 'input']
            .map((selector) => [selector, count(selector)]),
        ),
        alternates: [...document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')]
          .map((link) => `${link.hreflang} ${link.href}`)
          .sort(),
      };
    });
  }

  private unsettledContent(): Promise<string[]> {
    return this.page.evaluate((decorative) => {
      return [...document.querySelectorAll<HTMLElement>('main *, footer *')]
        .filter((el) => {
          if (el.closest(decorative)) return false;
          const box = el.getBoundingClientRect();
          if (box.width < 20 || box.height < 10) return false;
          const style = getComputedStyle(el);
          return style.visibility === 'hidden' || Number(style.opacity) < 0.05;
        })
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80));
    }, DECORATIVE);
  }
}

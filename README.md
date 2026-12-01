# barandoganbas-net-tests

Playwright tests for my portfolio, [barandoganbas.net](https://barandoganbas.net). They run against the live site every morning at 09:00 Türkiye time, on every push and on pull requests. The latest report from `main` is at [barandoganbas.github.io/barandoganbas-net-tests](https://barandoganbas.github.io/barandoganbas-net-tests/).

## What the specs check

Most tests run on a 1440px desktop and on a Pixel 7, for the English and the Turkish page.

| Spec | Checks |
| --- | --- |
| `site.spec.ts` | The page opens in its own language, has each section once, scrolls to the end without sideways overflow or content stuck mid-animation, and both evidence screenshots load. |
| `bug-hunt.spec.ts` | Each of the six bugs planted in the signup form can be reproduced with the technique the site's test design table names, and it shows up in the defect list. A past birth date, the other side of the HUNT-05 boundary, is not reported. |
| `links.spec.ts` | In-page anchors land on an element, pages and files on the site return 200, and external links use https and `noopener`. External sites are never requested, so their downtime cannot fail a run. |
| `a11y.spec.ts` | axe-core against WCAG 2.2 AA in the light and dark themes. Serious and critical findings fail the test; the full list is attached to the report. |
| `parity.spec.ts` | The Turkish page has the same sections, test ids and item counts as the English one. |
| `preferences.spec.ts` | Reduced motion shows everything at once, the pause button works and is remembered, a first visit follows the system theme and a chosen theme survives a reload. |

Every test also fails on an uncaught error, a console error, a failed request or a 4xx/5xx response, collected by an automatic fixture in `src/fixtures.ts`.

## Layout

```
src/        page objects (PortfolioPage, BugHuntLab), fixtures, the copy each language should show
tests/      specs, tagged @smoke, @lab, @links, @a11y, @parity and @preferences
scripts/    a small static server for testing a local copy of the site
```

## Running it

```bash
npm ci
npx playwright install chromium

npm test                            # the live site
npm run test:smoke                  # one tag
npm run lint && npm run typecheck
```

To test a local copy before pushing it, copy `.env.example` to `.env` and set `SITE_DIR=../portfolio`. `SITE_URL` points the suite at any other deploy, such as a Netlify preview.

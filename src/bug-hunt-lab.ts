import type { Locator, Page } from '@playwright/test';

/** The deliberately broken signup form on the English page and its defect list. */
export class BugHuntLab {
  readonly fullName: Locator;
  readonly email: Locator;
  readonly birthDate: Locator;
  readonly terms: Locator;
  readonly createAccount: Locator;
  readonly error: Locator;
  readonly foundCount: Locator;
  readonly revealAll: Locator;
  readonly reset: Locator;

  constructor(readonly page: Page) {
    const form = page.getByTestId('buggy-signup-form');
    const tracker = page.getByTestId('bug-tracker');
    this.fullName = form.getByLabel('Full name');
    this.email = form.getByLabel('Email');
    this.birthDate = form.getByLabel('Birth date');
    this.terms = form.getByLabel('I accept the demo terms');
    this.createAccount = form.getByRole('button', { name: 'Create account' });
    this.error = form.getByRole('status');
    this.foundCount = tracker.locator('#huntFound');
    this.revealAll = tracker.getByRole('button', { name: 'reveal all' });
    this.reset = tracker.getByRole('button', { name: 'reset' });
  }

  defect(id: string): Locator {
    return this.page.getByTestId('bug-tracker').locator('.tbug').filter({ hasText: id });
  }
}

/** yyyy-mm-dd, the value format of <input type="date">. */
export function isoDate(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

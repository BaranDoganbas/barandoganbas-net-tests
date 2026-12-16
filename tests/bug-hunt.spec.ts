import { test, expect } from '../src/fixtures';
import { isoDate, type BugHuntLab } from '../src/bug-hunt-lab';

// The lab plants six bugs on purpose. These tests check that each one can be reproduced the way the
// site's own test design table says, and that the defect list records it.
const defects: { id: string; technique: string; reproduce: (lab: BugHuntLab) => Promise<void> }[] = [
  { id: 'HUNT-01', technique: 'equivalence partitioning: a name that is blank after trimming', reproduce: (lab) => lab.fullName.fill('   ') },
  {
    id: 'HUNT-02',
    technique: 'equivalence partitioning: an email without a domain suffix',
    reproduce: async (lab) => {
      const address = 'qa@barandoganbas.net';
      await lab.email.pressSequentially(address);
      await lab.email.blur();
      await expect(lab.foundCount).toHaveText('0');
      await lab.email.clear();
      await lab.email.fill(address);
      await lab.email.blur();
      await expect(lab.foundCount).toHaveText('0');

      await lab.email.fill('a@b');
      await expect(lab.foundCount).toHaveText('0');
      await lab.email.blur();
    },
  },
  {
    id: 'HUNT-03',
    technique: 'state transition: a second submit while the first is in flight',
    reproduce: async (lab) => {
      await lab.email.fill('qa@example.com');
      await lab.terms.check();
      await lab.createAccount.dblclick();
    },
  },
  { id: 'HUNT-04', technique: 'error guessing: submit with the email empty', reproduce: (lab) => lab.createAccount.click() },
  { id: 'HUNT-05', technique: 'boundary value analysis: a birth date in the future', reproduce: (lab) => lab.birthDate.fill(isoDate(30)) },
  {
    id: 'HUNT-06',
    technique: 'decision table: valid fields without consent',
    reproduce: async (lab) => {
      await lab.email.fill('qa@example.com');
      await lab.createAccount.click();
    },
  },
];

test.describe('Bug Hunt Lab', { tag: '@lab' }, () => {
  test.beforeEach(async ({ portfolio, bugHunt }) => {
    await portfolio.open();
    await bugHunt.fullName.scrollIntoViewIfNeeded();
  });

  for (const { id, technique, reproduce } of defects) {
    test(`${id} is reproduced by ${technique}`, async ({ bugHunt }) => {
      await reproduce(bugHunt);
      await expect(bugHunt.defect(id)).toHaveClass(/found/);
      await expect(bugHunt.defect(id)).not.toContainText('Not reproduced yet');
      await expect(bugHunt.foundCount).toHaveText('1');
    });
  }

  test('a valid past birth date is not reported', async ({ bugHunt }) => {
    // the other side of the HUNT-05 boundary
    await bugHunt.birthDate.fill(isoDate(-2));
    await expect(bugHunt.defect('HUNT-05')).not.toHaveClass(/found/);
    await expect(bugHunt.foundCount).toHaveText('0');
  });

  test('the wrong field is blamed when the email is empty', async ({ bugHunt }) => {
    await bugHunt.createAccount.click();
    await expect(bugHunt.error).toHaveText('Error: Birth date is required.');
  });

  test('reveal shows all six defects but only reproducing one earns credit', async ({ bugHunt }) => {
    await bugHunt.revealAll.click();
    await expect(bugHunt.foundCount).toHaveText('0');
    for (const { id } of defects) {
      await expect(bugHunt.defect(id)).toHaveClass(/revealed/);
      await expect(bugHunt.defect(id)).not.toContainText('Not reproduced yet');
    }

    await bugHunt.fullName.fill('   ');
    await expect(bugHunt.defect('HUNT-01')).toHaveClass(/found/);
    await expect(bugHunt.defect('HUNT-01')).not.toHaveClass(/revealed/);
    await expect(bugHunt.foundCount).toHaveText('1');
    await bugHunt.reset.click();
    await expect(bugHunt.foundCount).toHaveText('0');
    await expect(bugHunt.revealAll).toBeEnabled();
    for (const { id } of defects) {
      await expect(bugHunt.defect(id)).toContainText('Not reproduced yet');
      await expect(bugHunt.defect(id)).not.toHaveClass(/found|revealed/);
    }
  });
});

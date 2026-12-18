import { test, expect } from '@playwright/test';

const eventUrl = 'https://tourstack.ckrowd.com/en/events/ayo-maff-campus-takeover#story';

const cities = [
  {
    name: 'Obafemi Awolowo University',
    radioName: 'Obafemi Awolowo University',
    institution: 'Obafemi Awolowo University (OAU)',
  },
  { name: 'Ibadan', radioName: 'Ibadan', institution: 'University of Ibadan (UI)' },
  {
    name: 'Abeokuta',
    radioName: 'Abeokuta',
    institution: 'Federal University of Agriculture, Abeokuta (FUNAAB)',
  },
];

test('Check the event registration flow for all three cities', async ({ page }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(15_000);
  const cityFailures: string[] = [];

  for (const city of cities) {
    try {
      await test.step(`Check registration flow for ${city.name}`, async () => {
        await page.goto(eventUrl, { waitUntil: 'commit' });
        await page.getByRole('radio', { name: city.radioName }).check();
        await page.getByRole('button', { name: 'Add one General Admission' }).click();
        await page.getByRole('link', { name: 'Continue' }).click();
        await page.getByRole('radio', { name: 'Student Studying at a school' }).click({ force: true });
        await expect(page.getByRole('radio', { name: 'Student Studying at a school' })).toBeChecked({
          timeout: 5000,
        });
        await page.getByLabel('Institution').selectOption(city.institution);
        await page.getByRole('textbox', { name: 'CampusOptional' }).fill('Main Campus');
        await page.getByRole('textbox', { name: 'First name' }).fill('QA');
        await page.getByRole('textbox', { name: 'Last name' }).fill('Monitor');
        await page.getByRole('textbox', { name: 'Email address' }).fill('tourstack.qa@example.com');
        await page.getByRole('textbox', { name: 'WhatsApp number' }).fill('08000000000');
        await page.getByRole('combobox', { name: 'State of residence' }).fill('Lagos');
        await page.getByRole('textbox', { name: 'City or town' }).fill('Ikeja');
        await page.getByLabel('Age group').selectOption('25-34');
        await page.getByRole('radio', { name: 'Female' }).check({ force: true });
        await page.getByRole('button', { name: 'Review order' }).click();
        await page.getByRole('checkbox', { name: 'I agree to the Terms and' }).check();
        await expect(page.getByRole('button', { name: 'Send code on WhatsApp' })).toBeVisible();
      });
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error);
      cityFailures.push(`${city.name}: ${details}`);
      if (!page.isClosed()) {
        try {
          await page.goto('about:blank', { timeout: 5000 });
        } catch (resetError) {
          const resetDetails = resetError instanceof Error ? resetError.message : String(resetError);
          cityFailures.push(`${city.name}: unable to reset page before next city: ${resetDetails}`);
        }
      }
    }
  }

  expect(cityFailures, `One or more city checks failed:\n${cityFailures.join('\n')}`).toEqual([]);
});

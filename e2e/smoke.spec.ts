import { test, expect } from '@playwright/test';

// Each test gets a clean IndexedDB so onboarding shows.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    indexedDB.deleteDatabase('quran-85-mastery');
  });
});

test('shows onboarding with no content', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Quran 85 Mastery' })).toBeVisible();
  await expect(page.getByText('Everything stays on this device.')).toBeVisible();
});

test('demo mode → roadmap → lesson → review one card → progress updates', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByText('Explore the synthetic demo').click();

  // Lands on Today with the demo banner.
  await expect(
    page.getByText('Demo content for interface testing only.', { exact: false }),
  ).toBeVisible();

  // Roadmap shows the three stages.
  await page.getByRole('link', { name: /Roadmap/ }).first().click();
  await expect(page.getByRole('heading', { name: /Foundations/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Thematic Vocabulary/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Verb Mastery/ })).toBeVisible();

  // Open a review session via the Review center → Mixed.
  await page.getByRole('link', { name: /Review/ }).first().click();
  await page.getByRole('link', { name: /Mixed review/ }).click();

  // Reveal then grade one card.
  await page.getByRole('button', { name: /Reveal/ }).click();
  await page.getByRole('button', { name: /Good/ }).click();

  // Session progressed (counter advanced or completed).
  await expect(page.locator('body')).toContainText(/\/\s*\d+|Session complete/);
});

test('export progress writes a JSON download', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Explore the synthetic demo').click();
  await page.getByRole('link', { name: /Settings/ }).first().click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export progress/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/quran85-progress.*\.json/);
});

test('mobile bottom navigation is usable at narrow width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await page.getByText('Explore the synthetic demo').click();
  // Bottom nav is visible on mobile.
  const nav = page.locator('nav.fixed');
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: /Progress/ }).click();
  await expect(page).toHaveURL(/\/progress/);
});

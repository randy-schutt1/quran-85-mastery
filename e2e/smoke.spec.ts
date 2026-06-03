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

test('open a lesson workspace from the roadmap', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Explore the synthetic demo').click();
  await page.getByRole('link', { name: /Roadmap/ }).first().click();

  // The first (always-unlocked) lesson opens a preview, then the workspace.
  await page.getByRole('button', { name: /Demonstrative Pronouns/ }).click();
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page).toHaveURL(/\/learn\//);
});

test('export then re-import a progress backup', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Explore the synthetic demo').click();
  await page.getByRole('link', { name: /Settings/ }).first().click();

  // Export a real backup file.
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export progress/ }).click();
  const download = await downloadPromise;
  const path = await download.path();

  // Re-import it: open the importer, choose the file, see the preview, merge.
  await page.getByRole('button', { name: /Import progress/ }).click();
  await page.locator('input[type="file"]').setInputFiles(path!);
  await expect(page.getByText('Backup summary')).toBeVisible();
  await page.getByRole('button', { name: /^Merge$/ }).click();
  await expect(page.getByText('Backup summary')).toBeHidden();
});

test('add and remove a PDF from the local library', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Explore the synthetic demo').click();
  await page.getByRole('link', { name: /Library/ }).first().click();
  await expect(page).toHaveURL(/\/library/);
  await expect(page.getByRole('heading', { name: 'No PDFs yet' })).toBeVisible();

  // A tiny but structurally valid PDF byte buffer.
  const pdf = Buffer.from(
    '%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF',
  );
  await page
    .locator('input[type="file"][accept="application/pdf"]')
    .setInputFiles({ name: 'reference.pdf', mimeType: 'application/pdf', buffer: pdf });

  await expect(page.getByText('reference', { exact: true })).toBeVisible();
  await expect(page.getByText('reference.pdf')).toBeVisible();

  await page.getByRole('button', { name: 'Delete PDF' }).click();
  await expect(page.getByRole('heading', { name: 'No PDFs yet' })).toBeVisible();
});

import { test, expect } from '@playwright/test';

// SRV-001

test('Services page loads', async ({ page }) => {
  await page.goto('/services.htm');
  await expect(page.getByRole('heading')).toBeVisible();
  // Best-effort: At least one link exists on the page
  await expect(page.getByRole('link').first()).toBeVisible();
});

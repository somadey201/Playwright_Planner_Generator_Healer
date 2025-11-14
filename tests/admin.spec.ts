import { test, expect } from '@playwright/test';

// Basic smoke validations for the public Administration page
// No authentication required

test.describe('ParaBank Administration Page', () => {
  test('loads and displays key sections', async ({ page }) => {
    await page.goto('admin.htm');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveTitle(/Administration|ParaBank/i);

    const main = page.locator('#rightPanel');
    await expect(main.getByRole('heading', { level: 1, name: /Administration/i })).toBeVisible();

    await expect(main.getByRole('heading', { name: /Database/i })).toBeVisible();
    await expect(main.getByRole('heading', { name: /JMS Service/i })).toBeVisible();
    await expect(main.getByRole('heading', { name: /Data Access Mode/i })).toBeVisible();
    await expect(main.getByRole('heading', { name: /Web Service/i })).toBeVisible();

    await expect(main.getByRole('link', { name: /OpenAPI|WSDL|WADL/i }).first()).toBeVisible();
  });

  test('Web Service links are navigable', async ({ page, context }) => {
    await page.goto('admin.htm');
    await page.waitForLoadState('domcontentloaded');

    const main = page.locator('#rightPanel');
    const openApiLink = main.getByRole('link', { name: /OpenAPI|WSDL|WADL/i }).first();
    const [apiPage] = await Promise.all([
      context.waitForEvent('page'),
      openApiLink.click(),
    ]);

    await apiPage.waitForLoadState('domcontentloaded');
    // Accept any of the known endpoints; OpenAPI preferred
    await expect(apiPage).toHaveURL(/api-docs|services|_wadl/i);
    await apiPage.close();
  });
});

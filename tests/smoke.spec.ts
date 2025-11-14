import { test, expect } from '@playwright/test';

// SMK-001, SMK-002

test.describe('Smoke: Home and Navigation', () => {
  test('Home renders and has nav links', async ({ page }) => {
    await page.goto('index.htm');
    await expect(page).toHaveTitle(/ParaBank/i);
    const header = page.locator('#headerPanel');
    await expect(header.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'About Us' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Services' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Products' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Locations' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Admin Page' })).toBeVisible();
  });

  test('Nav links are reachable', async ({ page }) => {
    await page.goto('index.htm');
    const header = page.locator('#headerPanel');
    const links: Array<{name: string; expectUrl?: RegExp}> = [
      { name: 'About Us' },
      { name: 'Services' },
      { name: 'Products' },
      { name: 'Locations' },
      { name: 'Admin Page' },
    ];
    for (const { name, expectUrl } of links) {
      await Promise.all([
        page.waitForLoadState('domcontentloaded'),
        header.getByRole('link', { name }).click(),
      ]);
      if (expectUrl) await expect(page).toHaveURL(expectUrl);
      await expect(page.getByRole('heading')).toBeVisible();
      await page.goto('index.htm');
    }
  });
});

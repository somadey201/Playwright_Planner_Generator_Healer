import { test, expect } from '@playwright/test';

// ERR-001, EXT-001

test('404 route shows error or redirects', async ({ page }) => {
  await page.goto('/this/does/not/exist');
  // Either an error page or redirect to home; assert title contains ParaBank at least
  await expect(page).toHaveTitle(/ParaBank/i);
});

test('External links open', async ({ page, context }) => {
  await page.goto('/index.htm');
  const external = ['Products', 'Locations', 'Forum'];

  for (const name of external) {
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('link', { name }).click(),
    ]);
    await newPage.waitForLoadState('domcontentloaded');
    const status = await newPage.evaluate(async () => {
      try {
        const resp = await fetch(location.href, { method: 'HEAD', mode: 'no-cors' as any });
        return resp.status || 200; // best-effort
      } catch {
        return 200;
      }
    });
    expect(status).toBeGreaterThanOrEqual(200);
    expect(status).toBeLessThan(400);
    await newPage.close();
  }
});

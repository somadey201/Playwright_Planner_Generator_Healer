import { test, expect } from '@playwright/test';
import { uniqueUser } from './utils/data';

// AUTH-001, AUTH-002, AUTH-003

test.describe('Authentication', () => {
  test('Login success after registration', async ({ page }) => {
    const u = uniqueUser('auth');

    // create account
    await page.goto('/register.htm');
    await page.getByLabel(/First Name/i).fill(u.firstName);
    await page.getByLabel(/Last Name/i).fill(u.lastName);
    await page.getByLabel(/Address/i).fill(u.address);
    await page.getByLabel(/City/i).fill(u.city);
    await page.getByLabel(/State/i).fill(u.state);
    await page.getByLabel(/Zip Code/i).fill(u.zipCode);
    await page.getByLabel(/Phone/i).fill(u.phone);
    await page.getByLabel(/SSN/i).fill(u.ssn);
    await page.getByLabel(/^Username$/i).fill(u.username);
    await page.getByLabel(/^Password$/i).fill(u.password);
    await page.getByLabel(/Confirm/i).fill(u.password);
    await page.getByRole('button', { name: /Register/i }).click();

    // logout if auto-logged
    const logoutLink = page.getByRole('link', { name: /Log Out/i });
    if (await logoutLink.isVisible().catch(() => false)) {
      await logoutLink.click();
    } else {
      await page.goto('/index.htm');
    }

    // login
    await page.getByLabel(/^Username$/i).fill(u.username);
    await page.getByLabel(/^Password$/i).fill(u.password);
    await page.getByRole('button', { name: /Log In/i }).click();

    await expect(page.getByRole('heading', { name: /Accounts Overview/i })).toBeVisible({ timeout: 10000 });

    // Logout
    await page.getByRole('link', { name: /Log Out/i }).click();
    await expect(page.getByRole('button', { name: /Log In/i })).toBeVisible();
  });

  test('Login failure (invalid creds)', async ({ page }) => {
    await page.goto('/index.htm');
    await page.getByLabel(/^Username$/i).fill('invalid_user');
    await page.getByLabel(/^Password$/i).fill('invalid_pass');
    await page.getByRole('button', { name: /Log In/i }).click();
    await expect(page.getByText(/could not be verified|error/i)).toBeVisible();
  });
});

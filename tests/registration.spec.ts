import { test, expect } from '@playwright/test';
import { uniqueUser } from './utils/data';

// REG-001, REG-002

test.describe('Registration', () => {
  test('Register new user (positive)', async ({ page }) => {
    const u = uniqueUser();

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

    await expect(page.getByText(/Your account was created successfully/i)).toBeVisible({ timeout: 10000 });
  });

  test('Registration validation (missing fields)', async ({ page }) => {
    await page.goto('/register.htm');
    await page.getByRole('button', { name: /Register/i }).click();
    await expect(page.getByText(/is required/i).first()).toBeVisible();
  });
});

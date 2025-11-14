import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000, // Increased timeout for sequential runs
  expect: { timeout: 10_000 },
  fullyParallel: false, // Run tests in sequence
  workers: 1, // One test at a time
  retries: 1, // Retry failed tests once
  reporter: [['list']],
  use: {
    baseURL: 'https://parabank.parasoft.com/parabank/',
    trace: 'on', // Always capture trace for debugging
    screenshot: 'on', // Always capture screenshots
    video: 'on', // Always capture videos
  },
  projects: [
    { 
      name: 'chromium', 
      use: { 
        ...devices['Desktop Chrome'],
        // Add any additional Chromium-specific settings here
      } 
    },
    // Disable other browsers for now to focus on Chromium
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});

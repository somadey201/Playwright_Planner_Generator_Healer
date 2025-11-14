import { test, expect, Page } from '@playwright/test';
import { v4 as uuidv4 } from 'uuid';

test.describe('User Registration and Login Journey', () => {
  // Store test user data between steps
  let testUser: {
    username: string;
    password: string;
    [key: string]: string;
  };

  let page: Page;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('Complete user registration and login flow', async () => {
    // Step 1: Start at Admin page
    await test.step('1. Visit Admin Page', async () => {
      await page.goto('admin.htm', { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveTitle(/ParaBank.*Admin/i);
      await expect(page.locator('#rightPanel h1')).toContainText('Administration');
      console.log('✓ Admin page loaded successfully');
    });

    // Step 2: Navigate to Registration
    await test.step('2. Navigate to Registration', async () => {
      // Go directly to the registration page
      await page.goto('register.htm', { waitUntil: 'networkidle' });
      
      // Verify we're on the registration page
      await expect(page).toHaveTitle(/ParaBank.*Register/i);
      console.log('✓ Navigated to registration page');
    });

    // Step 3: Fill and submit registration form
    await test.step('3. Fill and submit registration form', async () => {
      // Wait for the form to be visible and interactive
      await page.waitForSelector('form#customerForm', { state: 'visible', timeout: 10000 });
      
      // Take a screenshot before filling the form for debugging
      await page.screenshot({ path: 'before-form-fill.png' });
      
      // Generate highly unique test data with UUID
      const uniqueId = uuidv4().replace(/-/g, ''); // Remove hyphens from UUID
      const timestamp = Date.now();
      
      testUser = {
        firstName: `Test${timestamp}`,  // Unique first name
        lastName: 'User',
        address: '123 Test St',
        city: 'Testville',
        state: 'CA',
        zipCode: '12345',
        phone: `555-${Math.random().toString().slice(2, 6)}`, // Random 4-digit phone suffix
        ssn: Math.random().toString().slice(2, 11), // Random 9-digit SSN
        username: `user_${uniqueId}`,  // UUID-based username
        password: 'Password123!',
        confirm: 'Password123!'
      };

      // Fill the form with better error handling and verification
      const formData = [
        { selector: 'input[name="customer.firstName"]', value: testUser.firstName },
        { selector: 'input[name="customer.lastName"]', value: testUser.lastName },
        { selector: 'input[name="customer.address.street"]', value: testUser.address },
        { selector: 'input[name="customer.address.city"]', value: testUser.city },
        { selector: 'input[name="customer.address.state"]', value: testUser.state },
        { selector: 'input[name="customer.address.zipCode"]', value: testUser.zipCode },
        { selector: 'input[name="customer.phoneNumber"]', value: testUser.phone },
        { selector: 'input[name="customer.ssn"]', value: testUser.ssn },
        { selector: 'input[name="customer.username"]', value: testUser.username },
        { selector: 'input[name="customer.password"]', value: testUser.password },
        { selector: 'input[name="repeatedPassword"]', value: testUser.confirm }
      ];

      // Fill each field with error handling and verification
      for (const { selector, value } of formData) {
        try {
          await page.waitForSelector(selector, { state: 'visible', timeout: 5000 });
          await page.fill(selector, value);
          
          // Verify the value was set correctly
          const actualValue = await page.$eval(selector, el => (el as HTMLInputElement).value);
          if (actualValue !== value) {
            throw new Error(`Failed to set value for ${selector}. Expected: ${value}, Got: ${actualValue}`);
          }
          
          console.log(`✓ Filled field: ${selector}`);
        } catch (error) {
          console.error(`❌ Error filling field ${selector}:`, error);
          await page.screenshot({ path: `error-${selector.replace(/[^a-z0-9]/gi, '_')}.png` });
          throw error;
        }
      }

      // Submit the form with comprehensive error handling and retry logic
      const maxRetries = 3;
      let retryCount = 0;
      let registrationSuccessful = false;
      
      while (retryCount < maxRetries && !registrationSuccessful) {
        try {
          console.log(`Registration attempt ${retryCount + 1} of ${maxRetries}...`);
          
          // Generate new unique data for retry
          if (retryCount > 0) {
            const newUniqueId = uuidv4().replace(/-/g, '');
            testUser.username = `user_${newUniqueId}`;
            testUser.firstName = `Test${Date.now()}`;
            
            // Refill the username field with new value
            await page.fill('input[name="customer.username"]', testUser.username);
            await page.fill('input[name="customer.firstName"]', testUser.firstName);
            
            console.log(`Retrying with new username: ${testUser.username}`);
          }
          
          // Click the register button and wait for navigation
          const [response] = await Promise.all([
            page.waitForResponse(async response => 
              (await response.url()).includes('register.htm') && 
              (response.status() === 200 || response.status() === 302),
              { timeout: 15000 }
            ),
            page.click('input[type="submit"][value="Register"]', { timeout: 10000 })
          ]);
        
          console.log('Form submission response status:', response.status());
          
          // Wait for any potential navigation or page updates
          await page.waitForLoadState('networkidle');
          
          // Take a screenshot after submission for debugging
          await page.screenshot({ path: 'after-form-submit.png' });
          
          // Check for error messages
          const errorElement = await page.$('.error, .errorMessage, .error-msg');
          if (errorElement) {
            const errorText = await errorElement.textContent();
            console.error('Form submission error:', errorText);
            
            // Check for specific error messages
            if (errorText?.includes('already exists')) {
              throw new Error('Username already exists. Please try a different username.');
            }
            
            throw new Error(`Form submission failed: ${errorText}`);
          }
        
          // Verify successful registration by checking for success message or welcome text
          await page.waitForLoadState('networkidle');
          
          // Take a screenshot after submission for debugging
          await page.screenshot({ path: `registration-attempt-${retryCount + 1}.png` });
          
          // Check for success indicators
          const successSelectors = [
            'text=Your account was created successfully',
            'text=Welcome',
            'text=Account Services',
            'h1.title',
            '#rightPanel h1'
          ];
          
          for (const selector of successSelectors) {
            try {
              await page.waitForSelector(selector, { timeout: 5000, state: 'visible' });
              registrationSuccessful = true;
              console.log(`✓ Registration successful for user: ${testUser.username}`);
              break;
            } catch (e) {
              // Continue to next selector
            }
          }
          
          if (!registrationSuccessful) {
            const pageContent = await page.locator('body').textContent() || '';
            console.error('Unexpected page content after submission:', pageContent);
            throw new Error('Registration success indicators not found on the page');
          }
          
        } catch (error) {
          retryCount++;
          console.error(`Registration attempt ${retryCount} failed:`, error);
          
          if (retryCount >= maxRetries) {
            await page.screenshot({ path: 'registration-failed.png' });
            throw new Error(`Registration failed after ${maxRetries} attempts`);
          }
          
          // Wait a bit before retrying
          await page.waitForTimeout(1000);
        }
      }
      if (!registrationSuccessful) {
        throw new Error('Registration failed after maximum retries');
      }
    });

    // Step 4: Logout
    await test.step('4. Logout', async () => {
      const logoutLink = page.getByRole('link', { name: 'Log Out' }).first();
      await logoutLink.click();
      await page.waitForURL('**/index.htm', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#leftPanel h2')).toContainText('Customer Login');
      console.log('✓ Successfully logged out');
    });

    // Step 5: Login with new credentials
    await test.step('5. Login with new credentials', async () => {
      // Wait for login form to be ready
      await page.waitForSelector('input[name="username"]', { state: 'visible' });
      
      // Fill login form
      await page.fill('input[name="username"]', testUser.username);
      await page.fill('input[name="password"]', testUser.password);
      
      // Submit and wait for navigation
      const [response] = await Promise.all([
        page.waitForResponse(response => 
          response.url().includes('login.htm') && 
          (response.status() === 200 || response.status() === 302)
        ),
        page.click('input[type="submit"][value="Log In"]')
      ]);
      
      // Wait for any navigation to complete
      await page.waitForLoadState('networkidle');
      
      // Verify login success
      await expect(page).toHaveURL(/.*overview\.htm/);
      await expect(page.locator('#leftPanel p')).toContainText(`Welcome ${testUser.username}`);
      console.log('✓ Login successful');
    });
  });
});

# ParaBank Website Test Plan

## Overview
- Objective: Validate key user journeys, reliability, accessibility, and performance of https://parabank.parasoft.com/parabank across desktop browsers.
- Approach: Playwright (TypeScript) for E2E/UI, API checks for backend verification, light performance baselines, and accessibility smoke checks.

## Scope
- In scope: Public pages, authentication, account features, admin page, API docs links, error handling, responsiveness, and cross-browser.
- Out of scope (first pass): Backend data seeding beyond provided demo data, mobile emulation beyond desktop baselines, deep security pen-testing.

## Test Types
- Smoke: Site reachable, critical links, login page render, admin page, services page.
- Regression: Navigation, forms, account operations, transfers, bill pay, find transactions, open account, update contact info.
- Accessibility: a11y smoke (landmarks, labels) on key pages.
- Performance: Basic LCP/TTI proxies via navigationTiming and resource sizes; page weight guardrails.
- API/Integration: Validate key endpoints (OpenAPI, WSDL/WADL links resolve, minimal schema checks where possible).
- Visual sanity: Key headers and critical components visible.

## Environments
- URL: https://parabank.parasoft.com/parabank
- Browsers: Chromium, Firefox, WebKit (Playwright default desktop configs).
- Test data: Public demo instance. Use unique usernames for registration flows and cleanup when possible.

## Risks & Assumptions
- Shared demo data may be reset or changed; tests should avoid brittle state and clean up where feasible.
- Third-party links may be flaky. Mark as non-blocking where appropriate.

## Entry/Exit Criteria
- Entry: Environment reachable; browsers installed; credentials or data strategy defined.
- Exit: All smoke pass; critical regression paths pass in at least Chromium; no P0/P1 defects open.

## Test Data Strategy
- Registration: Generate unique usernames/emails with timestamp suffix.
- Transfers/Bill Pay: Use small, idempotent amounts; assert balances change accordingly.
- Find Transactions: Use transaction date ranges and amounts created in prior steps.

## Page Inventory & Scenarios

### 1. Landing and Global Navigation
- Smoke
  - Title and header visible
  - Top nav links present: Home, About, Services, Products, Locations, Admin Page
- Navigation
  - Each link navigates and loads without console errors
- Accessibility
  - One H1 per page
  - All interactive elements have accessible names

### 2. Authentication
- Login (positive)
  - Valid user can log in; user name displayed; Accounts Overview visible
- Login (negative)
  - Invalid credentials show appropriate error
- Logout
  - Ends session; returns to login form

### 3. Registration
- Positive
  - Register unique user; login works
- Validation
  - Required field errors shown; client/server messages present

### 4. Accounts Overview
- Balances table appears; account links clickable
- Total balance computed and displayed

### 5. Account Details
- Transaction list loads; pagination/sorting works if present
- Transaction detail page navigable from list

### 6. Transfer Funds
- Positive
  - Transfer between two accounts; balances update correctly
- Validation
  - Missing amount or invalid amount shows error

### 7. Bill Pay
- Positive
  - Add payee and submit payment; confirmation shown; balance updated
- Validation
  - Required field errors

### 8. Find Transactions
- By ID
  - Enter known transaction ID; detail appears
- By Date/Amount
  - Filter returns expected rows

### 9. Open New Account
- Positive
  - Open checking/savings; new account appears in overview
- Validation
  - Invalid initial deposit shows error (if applicable)

### 10. Update Contact Info
- Positive
  - Update address/phone; success message displayed

### 11. Services Page
- Public services docs page loads
- Links to REST/SOAP/WSDL/WADL available

### 12. Admin Page
- Visible sections: Database, JMS Service, Data Access Mode, Web Service
- Web Service links (OpenAPI, WSDL, WADL) resolve

### 13. Error Handling & 404s
- Visit a non-existent route; verify friendly error page or redirect

### 14. External Links
- Products, Locations, Forum, Parasoft.com open in new tabs; HTTP status 200-399

## Non-Functional Checks
- Cross-browser parity on core flows (login, transfer, bill pay)
- Performance
  - Capture navigation timings for Home, Login, Accounts; assert max thresholds with buffer
- Accessibility
  - Axe-lite smoke: no critical violations on Home, Login, Accounts, Admin

## Test Organization (Playwright)
- Folder: tests/
- Suggested files:
  - smoke.spec.ts (home, nav)
  - auth.spec.ts (login/logout, registration)
  - accounts.spec.ts (overview, details)
  - transfers.spec.ts
  - billpay.spec.ts
  - transactions.spec.ts (find)
  - open-account.spec.ts
  - profile.spec.ts (contact info)
  - services.spec.ts
  - admin.spec.ts (already added)
  - errors.spec.ts (404/external links)

## Reuse & Fixtures
- Global `baseURL` in playwright.config.ts
- `auth` fixture to perform login and persist storage state for authenticated specs
- Test ids/selectors: Prefer role-based and visible text selectors, fall back to CSS when required

## CI/CD
- GitHub Actions (matrix: chromium, firefox; optional webkit)
- Artifacts: traces, screenshots, videos on failure
- Flake handling: retries = 1 on CI for non-critical tests

## Reporting
- Default list reporter locally
- JUnit or HTML reporter in CI for artifact review

## Exit Artifacts
- Test run report with pass/fail summary
- Trace/video for failures
- Known issues list

## Next Steps
- Implement fixtures and additional specs per sections above
- Parameterize base data (accounts) if needed
- Add CI workflow file

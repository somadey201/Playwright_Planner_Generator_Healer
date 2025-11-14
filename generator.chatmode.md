# ParaBank Test Generator Spec

This document enumerates concrete Playwright test cases derived from `planner.chatmode.md`. Each case includes Preconditions, Steps, and Expected Results. Use these to scaffold specs under `tests/`.

## Conventions
- baseURL: https://parabank.parasoft.com/parabank
- Browsers: chromium, firefox, webkit
- Selectors: Prefer role and text. Fall back to CSS if needed.
- Data: Use unique usernames: `user_${Date.now()}`

---

## 1) Smoke: Home and Global Navigation
- ID: SMK-001 Home renders
  - Preconditions: None
  - Steps:
    1. Navigate to `/index.htm`
  - Expected:
    - Title contains “ParaBank”
    - Header visible; nav links present: Home, About, Services, Products, Locations, Admin Page

- ID: SMK-002 Nav links are reachable
  - Preconditions: On Home
  - Steps:
    1. Click About; then Services; Products; Locations; Admin Page
  - Expected:
    - Each page loads without console errors; H1 visible

---

## 2) Authentication
- ID: AUTH-001 Login success
  - Preconditions: Registered user exists (from REG-001) or known demo creds
  - Steps:
    1. Go to `/index.htm`
    2. Enter username/password
    3. Click Log In
  - Expected:
    - Accounts Overview page displayed; user greeting visible

- ID: AUTH-002 Login failure
  - Preconditions: None
  - Steps:
    1. Enter invalid credentials
  - Expected:
    - Error message displayed; remains on login

- ID: AUTH-003 Logout
  - Preconditions: Logged in
  - Steps:
    1. Click Log Out
  - Expected:
    - Session cleared; login form visible

---

## 3) Registration
- ID: REG-001 Register new user
  - Preconditions: None
  - Steps:
    1. Navigate to `/register.htm`
    2. Fill all required fields with unique user
    3. Submit
  - Expected:
    - Registration success; user can log in (optionally auto-login)

- ID: REG-002 Registration validation
  - Preconditions: None
  - Steps:
    1. Submit with missing required fields
  - Expected:
    - Field-level required errors displayed

---

## 4) Accounts Overview
- ID: ACCT-001 Overview loads
  - Preconditions: Logged in
  - Steps:
    1. Click “Accounts Overview” if needed
  - Expected:
    - Accounts table visible; at least one account listed; total balance present

---

## 5) Account Details
- ID: ACCT-002 View account details
  - Preconditions: Logged in; at least one account
  - Steps:
    1. Click an account link
  - Expected:
    - Transactions table visible; account number matches

- ID: ACCT-003 Transaction detail (if available)
  - Preconditions: Logged in; account has transactions
  - Steps:
    1. Click a transaction
  - Expected:
    - Transaction detail view shows amount, date, description

---

## 6) Transfer Funds
- ID: TRF-001 Transfer success
  - Preconditions: Logged in; at least two accounts with sufficient balance
  - Steps:
    1. Navigate to “Transfer Funds”
    2. Enter small amount (e.g., 1.00)
    3. Select from and to accounts
    4. Submit
  - Expected:
    - Confirmation shown; balances adjust accordingly in overview

- ID: TRF-002 Transfer validation
  - Preconditions: Logged in
  - Steps:
    1. Submit with empty amount
  - Expected:
    - Validation error for amount

---

## 7) Bill Pay
- ID: BP-001 Bill pay success
  - Preconditions: Logged in; at least one account
  - Steps:
    1. Navigate to “Bill Pay”
    2. Enter payee name, address, phone, account, and amount (e.g., 1.23)
    3. Submit
  - Expected:
    - Payment confirmation; account balance decreased

- ID: BP-002 Bill pay validation
  - Preconditions: Logged in
  - Steps:
    1. Submit empty form
  - Expected:
    - Required field errors

---

## 8) Find Transactions
- ID: TXN-001 Find by amount
  - Preconditions: Logged in; known transfer or bill pay made earlier
  - Steps:
    1. Navigate to “Find Transactions”
    2. Select account
    3. Search by amount used earlier
  - Expected:
    - Result list includes expected transaction

- ID: TXN-002 Find by date range
  - Preconditions: Logged in; transactions present
  - Steps:
    1. Search with today’s date range
  - Expected:
    - At least one transaction or appropriate empty-state

---

## 9) Open New Account
- ID: ONA-001 Open checking
  - Preconditions: Logged in
  - Steps:
    1. Navigate to “Open New Account”
    2. Choose Checking; select funding account
    3. Submit
  - Expected:
    - Success message; new account appears in overview

- ID: ONA-002 Open savings
  - Preconditions: Logged in
  - Steps:
    1. Repeat for Savings
  - Expected:
    - Success; new account listed

---

## 10) Update Contact Info
- ID: PROF-001 Update profile
  - Preconditions: Logged in
  - Steps:
    1. Navigate to “Update Contact Info”
    2. Change address/phone
    3. Submit
  - Expected:
    - Success message; new values persist on reload

---

## 11) Services Page
- ID: SRV-001 Services page loads
  - Preconditions: None
  - Steps:
    1. Navigate to `/services.htm`
  - Expected:
    - Page loads; service docs links visible

---

## 12) Admin Page
- ID: ADM-001 Admin sections present
  - Preconditions: None
  - Steps:
    1. Navigate to `/admin.htm`
  - Expected:
    - Sections: Database, JMS Service, Data Access Mode, Web Service; OpenAPI/WSDL/WADL links visible

- ID: ADM-002 Admin web service links resolve
  - Preconditions: On Admin
  - Steps:
    1. Click OpenAPI
  - Expected:
    - Navigates to `/api-docs` UI

---

## 13) Error Handling & 404s
- ID: ERR-001 404 route
  - Preconditions: None
  - Steps:
    1. Navigate to `/this/does/not/exist`
  - Expected:
    - Friendly error page or redirect to home

---

## 14) External Links
- ID: EXT-001 External links open
  - Preconditions: None
  - Steps:
    1. From header/footer click Products, Locations, Forum, Parasoft.com
  - Expected:
    - Open in new tab; HTTP status 200-399

---

## Non-Functional Checks
- ID: PER-001 Basic performance
  - Steps:
    1. Capture `performance.timing` on Home, Login, Accounts
  - Expected:
    - TTFB/LCP proxies under agreed thresholds (loose guardrails)

- ID: A11Y-001 Accessibility smoke
  - Steps:
    1. On Home, Login, Accounts, Admin: ensure one H1, labels for inputs, meaningful link names
  - Expected:
    - No critical a11y violations in smoke

---

## Mapping to Spec Files
- `tests/smoke.spec.ts`: SMK-001..002
- `tests/auth.spec.ts`: AUTH-001..003
- `tests/registration.spec.ts`: REG-001..002
- `tests/accounts.spec.ts`: ACCT-001..003
- `tests/transfers.spec.ts`: TRF-001..002
- `tests/billpay.spec.ts`: BP-001..002
- `tests/transactions.spec.ts`: TXN-001..002
- `tests/open-account.spec.ts`: ONA-001..002
- `tests/profile.spec.ts`: PROF-001
- `tests/services.spec.ts`: SRV-001
- `tests/admin.spec.ts`: ADM-001..002
- `tests/errors.spec.ts`: ERR-001, EXT-001

## Fixtures & Utilities
- Auth fixture: login once, reuse storage state across specs needing authentication
- Data utils: unique username generator; small-amount constants for transfers/bill pay
- Selectors: central helper when text/role selectors are not stable

## CI Notes
- Run chromium + firefox on PRs; full matrix nightly
- Artifacts: traces, screenshots, videos on failure

## Next Actions
- Scaffold spec files above
- Implement auth fixture and data utilities
- Add CI workflow

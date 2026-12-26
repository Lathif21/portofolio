# Test plan: SauceDemo web shop

**Author:** Lathif Sihab Dewantoro   **Version:** 1.0   **Date:** (fill in)

## 1. Purpose
Check that the main shopping flow of https://www.saucedemo.com works: login, browsing, cart and checkout.
SauceDemo is a public practice site, so no real data or accounts are involved.

## 2. Scope
In scope: login, product list and sorting, cart, checkout form and order completion.
Out of scope: performance, real payments, accessibility audit, mobile devices (could be added later).

## 3. Test approach
| Level | Method | Tool |
|-------|--------|------|
| Functional | Manual test cases (`docs/test-cases.md`) | Browser, spreadsheet |
| Regression | Automated UI tests with Page Object Model | Playwright + TypeScript |
| CI | Run on every push, keep HTML report | GitHub Actions / GitLab CI |

## 4. Test data
Users published on the login page: `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`.
Password: `secret_sauce`.

## 5. Entry and exit criteria
- Entry: site reachable, test accounts valid.
- Exit: all high-priority cases executed, no open critical or major bugs, automated suite green in CI.

## 6. Risks
| Risk | Mitigation |
|------|------------|
| Public site may change locators | Locators kept in page objects only, `data-test` attributes used |
| Site is slow or down | One retry in CI, failures reviewed with trace |
| `problem_user` shows intentional bugs | Use them to practise bug reports |

## 7. Deliverables
Test plan, test cases with results, bug reports, automated suite, CI report.

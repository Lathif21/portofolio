# QA Automation: SauceDemo

[![Playwright tests](https://github.com/Lathif21/portofolio/actions/workflows/qa-playwright.yml/badge.svg)](https://github.com/Lathif21/portofolio/actions/workflows/qa-playwright.yml)

Manual test design plus an automated UI suite for the SauceDemo practice shop.

## What this project shows

- A written **test plan** and **test cases** (`docs/`)
- **Playwright + TypeScript** tests using the Page Object pattern (31 tests: login, cart with negative and edge cases, checkout, end to end)
- **CI** that runs the suite on every push and keeps the HTML report
- **BDD scenarios** in Cucumber / Gherkin on top of the same page objects
- Five **bug reports** with steps, evidence and suggested severity (`docs/bugs/`)

## Run it

```
npm install
npx playwright install chromium
npm test
npm run report     # open the HTML report
```

Type check only: `npm run typecheck`

## BDD with Cucumber

The same page objects also run through Gherkin feature files (`features/`):

```
npm run test:bdd:dry   # checks every step has a definition, no browser needed
npm run test:bdd       # runs the scenarios; report in cucumber-report/index.html
```

Step definitions are in `features/steps/`, browser setup in `features/support/world.ts`.

## Layout

```
tests/pages/   page objects (all locators live here)
tests/*.spec.ts   Playwright test files
features/      Cucumber feature files, steps and support code
docs/          test plan, test cases, bug template
```

## CI

- GitHub: `.github/workflows/qa-playwright.yml` in the repo root runs the suite on every push.
- GitLab: use `.gitlab-ci.yml` in this folder (move it to the repo root and adjust the paths).

## Results (2026-12-27)

32 test cases: 26 passed, 6 failed. Full table: [docs/test-cases.md](docs/test-cases.md).

| Bug | Summary | Severity |
|-----|---------|----------|
| [BUG-001](docs/bugs/BUG-001.md) | `problem_user` sees the same photo on every product | Major |
| [BUG-002](docs/bugs/BUG-002.md) | An order can be completed with an empty cart | Major |
| [BUG-003](docs/bugs/BUG-003.md) | A product that does not exist can be added to the cart | Minor |
| [BUG-004](docs/bugs/BUG-004.md) | Access error is technical, cut off and returns after login | Minor |
| [BUG-005](docs/bugs/BUG-005.md) | Sorting does nothing for `problem_user` | Major |

Three tests (TC-L06, TC-C07, TC-C08) cover known bugs. They check the correct behaviour and are marked with `test.fail()`, so the suite stays green now and alerts when a bug is fixed.

![Playwright HTML report](../../dashboard/img/qa-report.png)

![Cucumber report](../../dashboard/img/qa-bdd.png)

## Next steps

- Add TC-X01 to TC-X03 to the automated suite.
- Run the suite in Firefox and WebKit.

# QA Automation: SauceDemo

Manual test design plus an automated UI suite for the SauceDemo practice shop.

## What this project shows

- A written **test plan** and **test cases** (`docs/`)
- **Playwright + TypeScript** tests using the Page Object pattern (13 tests: login, cart, checkout)
- **CI** that runs the suite on every push and keeps the HTML report
- **BDD scenarios** in Cucumber / Gherkin on top of the same page objects
- A **bug report** template for the issues you find (try `problem_user`)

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

## Add to your portfolio

1. Run the manual cases, fill in Actual and Status, add screenshots.
2. Write 2 or 3 real bug reports (for example from `problem_user`).
3. Add the green CI badge and a screenshot of the HTML report to this README.
4. Optional next step: add a mobile or API layer.

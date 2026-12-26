# Interview notes

Use these as outlines, then fill in **your real numbers and findings** after you run the projects. Do not claim results you did not produce. Interviewers often ask "what did you find?" and "what would you do differently?".

## 30-second introduction (adapt it)
"I'm a QA engineer with over four years in software, including internships. At work I test an ERP platform on web, Android and API with Playwright, Selenium, Appium and Postman, and run JMeter load tests before go-live. Outside work I built a portfolio of four practice projects: UI automation with BDD, a security lab, a payment checkout tested for function and for abuse, and a performance test of that checkout."

## One story per project

Structure: **problem, what I built, one decision I made, what I found, what I would improve.**

### QA automation
- Problem: show a maintainable UI suite, not a pile of scripts.
- Built: Playwright and TypeScript with page objects, plus the same flows as Cucumber scenarios, run in CI.
- Decision: locators only in page objects, and `data-test` attributes. One retry in CI plus traces, so flaky failures can be diagnosed.
- Found: (your bug reports from `problem_user`)
- Improve: add API-level setup for faster tests, and visual checks.

### Security lab
- Problem: learn to find and explain flaws, not just run tools.
- Built: local DVWA, evidence tests for Low versus Impossible, five write-ups, a report.
- Decision: every Impossible test has a control request, so it cannot pass by accident. Everything stays on localhost.
- Found: (your sqlmap and ZAP results)
- Improve: test a modern app such as Juice Shop.

### Payment gateway
- Problem: payment bugs cost money, so test the money path properly.
- Built: checkout on the Midtrans sandbox, 20 automated API tests, a test matrix, Postman collection.
- Decision: server-side prices, signature verification, state machine, idempotent webhook.
- Found: (your real bug report and matrix results)
- Improve: real database, rate limiting, store processed notification IDs.

### Performance
- Problem: know the limit before users find it.
- Built: test plan, JMeter scenario with correlation and signed webhooks, a script that returns pass or fail.
- Decision: fake gateway so no outside system is loaded. p95 thresholds, not averages.
- Found: (your bottleneck and numbers)
- Improve: separate machines for app and load generator, run in CI nightly.

## Questions and answer outlines

**Why Page Object Model?** One place per page for locators and actions. Tests stay readable and a UI change means one fix.

**How do you deal with flaky tests?** Find the cause first: timing (replace sleeps with condition waits), shared data (isolate), environment (stabilise). Retries and traces help diagnose, but retries alone hide problems.

**What belongs in UI automation?** Critical user journeys. Business rules belong in API or unit tests, which are faster and more stable (test pyramid).

**Severity versus priority?** Severity is the damage. Priority is the order of fixing. Give an example where they differ.

**How would you test a payment feature?** Methods (card, virtual account, e-wallet) times outcomes (success, failure, timeout, refund). Then state transitions, duplicate and late notifications, amount and currency checks, security (forged callbacks, price tampering) and money-reconciliation (the balance is correct after failures).

**What is idempotency and why does it matter in payments?** The same request twice has the same result as once. Gateways retry notifications, and a double-processed payment means double shipping or double refunds.

**How is a webhook verified?** A signature built from the payload and a shared secret. The server recomputes it and compares in constant time. Also check the amount and order state.

**Explain SQL injection and the fix.** User input becomes part of the query. Fix with prepared statements, input validation and least-privilege accounts.

**XSS versus CSRF?** XSS runs attacker script in the victim's browser on the site. CSRF makes the victim's browser send a request the victim did not intend. Fixes: output encoding and CSP versus tokens and SameSite cookies.

**What is p95 and why use it?** 95% of requests were at or below that time. Averages hide the slow tail that real users feel.

**Load, stress and soak tests?** Expected traffic; push until it breaks; moderate traffic for hours to find leaks and slowdowns.

**What is correlation in JMeter?** Extracting a dynamic value from one response (order ID, token) and using it in later requests.

**How do you test an API beyond status codes?** Schema and types, required and optional fields, error bodies, boundary values, auth and permissions, idempotency, rate limits, response time.

**What would you automate first in a new project?** Smoke tests of the critical path, in CI, then regression for areas that break often.

## Honest answers to likely gap questions
- *"Your portfolio has no mobile testing."* "My mobile work is at work and at Pegipegi (Appium on Android and iOS). The portfolio uses public sites, and I did not want to publish employer material."
- *"Did you run these against real systems?"* "Only my own local labs and the Midtrans sandbox. Testing a real system needs written permission."
- *"What did you learn that surprised you?"* Prepare one real answer from your own runs (for example a test that passed for the wrong reason, which is why the Impossible tests have control requests).

## Before an interview
- Open the live dashboard and each repo folder. Be able to explain any file you show.
- Re-run `npm test` once so the output is fresh in your mind.
- Prepare one bug you found and walk through it from discovery to fix.

# Learning guide

How each project works, the ideas behind it, and exercises to make the ideas stick.
Read a part, open the files it names, then do the exercises. Roughly one evening per part.

## Part 0: How the repo fits together

```
dashboard/                 the static site recruiters see (deployed on Vercel)
projects/qa-automation     UI tests against a public demo shop
projects/security-lab      a deliberately vulnerable app, run locally
projects/payment-gateway   a small checkout with payment webhooks
projects/performance-testing  load tests against the checkout, locally
```

The payment gateway is the centre. It is tested for function (qa style), for abuse (security style) and for load (performance style).

---

## Part 1: QA automation (`projects/qa-automation`)

### 1.1 What the project does
Automated browser tests for https://www.saucedemo.com, a public site made for practice: login, cart and checkout.

### 1.2 Ideas to understand

**Locators.** A test finds an element on the page. The most stable choice is a dedicated test attribute such as `data-test="login-button"`. Locators based on text or layout break when the design changes.

**Page Object Model (POM).** Each page gets a class that holds its locators and actions (`tests/pages/LoginPage.ts`). Tests read like a story (`login.login(user, pass)`) and, when the page changes, you fix one file instead of fifty tests.

**Auto-waiting.** Playwright waits until an element is visible and enabled before it clicks, so you rarely need `sleep`. Fixed sleeps are a common cause of slow and flaky tests.

**Assertions.** `expect(locator).toHaveText(...)` retries until it is true or times out. Compare that with reading the text once and checking it, which can fail only because the page was slow.

**Flaky tests.** A test that sometimes passes and sometimes fails with no code change. Causes: waiting for time instead of a condition, shared test data, and unstable environments. The config sets one retry in CI and records a trace on the first retry so you can see what happened.

**Test pyramid.** Many fast unit tests, fewer API tests, few UI tests. UI tests are slow and fragile, so keep them for the main user journeys. That is why this suite has 31 tests and not 130.

**BDD with Cucumber.** Scenarios are written in plain language (`features/*.feature`) using Given / When / Then. A step definition (`features/steps/shop.steps.ts`) connects each sentence to code. The benefit is shared understanding between testers, developers and business people. The cost is an extra layer to maintain, so use it where the business actually reads the scenarios.

**Scenario Outline.** One scenario, many data rows (`Examples:` table in `login.feature`). It is data-driven testing in Gherkin.

**World.** The object Cucumber creates for each scenario (`features/support/world.ts`). It opens a fresh browser, so scenarios cannot affect each other.

### 1.3 Read these files in order
1. `tests/pages/LoginPage.ts` then `tests/login.spec.ts`
2. `playwright.config.ts` (baseURL, retries, trace)
3. `features/login.feature` then `features/steps/shop.steps.ts`
4. `.github/workflows/qa-playwright.yml` (how CI runs it)

### 1.4 Exercises
1. Add a test for the checkout overview page: item total plus tax equals the total (case TC-X04 in `docs/test-cases.md`).
2. Log in as `problem_user` and find two real bugs. Write each with `docs/bug-report-template.md`.
3. Break a locator on purpose in `LoginPage.ts`. See how the failure looks in `npm run report`, then fix it.
4. Add a Cucumber scenario for removing an item from the cart.

---

## Part 2: Security lab (`projects/security-lab`)

### 2.1 The principle behind most web vulnerabilities
The application mixes **data** the user typed with **instructions** the computer runs (SQL, HTML, shell commands). If the user can change the instructions, that is an injection flaw.

| Flaw | Where the input ends up | The fix in one line |
|------|-------------------------|---------------------|
| SQL injection | an SQL query | prepared statements |
| XSS | an HTML page | encode the output |
| Command injection | a shell command | do not use a shell, validate input |
| CSRF | a state-changing request | anti-CSRF token, SameSite cookies |

### 2.2 Ideas to understand

**OWASP Top 10.** A public list of the most common web risks. Use its names in reports, so everyone knows what you mean (A01 Broken Access Control, A03 Injection, and so on).

**Severity.** Think likelihood times impact. Reading every customer record is high impact. A flaw that needs the victim to click a crafted link is lower likelihood. Say both in the write-up.

**Why the "Impossible" level passes.** DVWA's secure version shows the correct pattern next to the broken one. Reading both side by side (the **View Source** button) is the fastest way to learn the fixes.

**Control requests.** In `tests/test_dvwa_vulnerabilities.py`, the Impossible tests first prove that a normal request works. Without it, a test that checks "the attack is not in the page" could pass because the page redirected away. A test that cannot fail proves nothing.

**Scope and permission.** You test only systems you own or have written permission for. This is the line between security testing and crime. It is why DVWA is bound to `127.0.0.1` and why the test code refuses other hosts.

### 2.3 Read these files in order
1. `docs/writeups/01-sql-injection.md` and DVWA "View Source" at Low and Impossible
2. `tests/conftest.py` (login, security level, localhost guard)
3. `docs/writeups/05-sqlmap-and-burp.md`
4. `.github/workflows/security-zap-baseline.yml`

### 2.4 Exercises
1. Do the SQL injection by hand, then repeat with sqlmap. Write down what each approach taught you.
2. Write a pytest check for CSRF (see the extension note in `04-csrf.md`).
3. Run an OWASP ZAP baseline scan against the checkout app from the payment project (your own app) and read the report.
4. Explain to a friend why encoding output stops XSS but does not stop SQL injection.

---

## Part 3: Payment gateway (`projects/payment-gateway`)

### 3.1 The payment flow
```
Browser -> your server: "buy product X, quantity 1"
your server -> Midtrans: create transaction (amount from YOUR price list)
Midtrans -> your server -> browser: payment token
Browser: Snap window, user pays at the bank or wallet
Midtrans -> your server: WEBHOOK "payment settled" (a signed notification)
your server: verify, then mark the order paid
```

### 3.2 Ideas to understand

**Why webhooks.** The user may close the browser right after paying. Only the gateway knows the real outcome, so it tells your server directly. Never trust the browser's "success" screen alone.

**Signature check.** Anyone can send a request to `/api/notifications`. Midtrans proves it is genuine by adding `signature_key = SHA512(order_id + status_code + gross_amount + ServerKey)`. Only Midtrans and your server know the server key, so only they can produce a valid value. The code recomputes it and compares (`src/app.js`, `signatureFor`).

**Timing-safe compare.** Comparing strings with `===` can stop at the first different character, and the tiny time difference can leak information. `crypto.timingSafeEqual` takes the same time either way.

**Never trust the client's price.** The browser sends only `productId` and `quantity`. The server looks up the price itself. Test TC-02 sends a fake `amount` and checks it is ignored.

**Amount check.** Even with a valid signature, the notification amount must equal the order amount (409 if not). It catches configuration or logic mistakes.

**State machine.** An order moves through allowed states only: `pending_payment` to `paid`, `failed` or `expired`; `paid` to `partially_refunded` or `refunded`. `src/status.js` lists the allowed moves. A late "settlement" for an expired order must not bring it back (TC-14).

**Idempotency.** The gateway may send the same notification several times. Handling it twice must give the same result as handling it once (TC-13). This idea appears everywhere in payments, APIs and queues.

**Choosing HTTP status codes.** The gateway retries when it gets an error. So a duplicate or out-of-order notification gets **200** (we understood it, nothing to do), while a forged signature gets **403** and a wrong amount gets **409**.

**Dependency injection for testing.** `createApp({ snap })` receives the gateway client from outside. The tests pass a fake one, so they run offline in milliseconds. The same trick gives the load test its fake gateway (`src/fakeSnap.js`).

**Test design techniques used here.**
- *State transition testing*: every allowed and forbidden move between order states.
- *Equivalence partitions and boundaries*: quantity 0, 1, 10, 11, 1.5, text.
- *Negative testing*: forged, missing and malformed notifications.

### 3.3 Read these files in order
1. `src/status.js` (the whole state machine, short)
2. `src/app.js` (read the webhook route top to bottom)
3. `tests/payment.test.js` (each test is one rule)
4. `docs/test-matrix.md` and `docs/security-checks.md`

### 3.4 Exercises
1. Delete the signature check, run `npm test`, and see which tests fail. Put it back.
2. Add a rule: reject a notification whose `transaction_status` is `settlement` but whose `fraud_status` is `deny`. Write the test first.
3. Replace the in-memory order store with SQLite and keep all tests green.
4. Use `docs/test-matrix.md` with the Midtrans sandbox simulator and fill in the results.

---

## Part 4: Performance testing (`projects/performance-testing`)

### 4.1 Ideas to understand

| Term | Meaning |
|------|---------|
| Response time (latency) | time from sending a request to getting the full answer |
| Throughput | requests handled per second |
| Concurrency | users active at the same moment |
| Error rate | share of requests that failed |

**Why percentiles, not averages.** An average hides the slow ones. If 95 of 100 requests take 10 ms and 5 take 2 seconds, the average looks fine while 1 in 20 users suffers. **p95** means 95% of requests were this fast or faster. Targets are set on p95 or p99.

**Types of test.**
- *Load*: expected traffic. Does it meet the targets?
- *Stress*: increase traffic until it breaks. Where is the limit and how does it fail?
- *Soak*: moderate traffic for a long time. Does memory grow? Does it slow down?
- *Spike*: sudden jump in traffic.
- *Smoke*: tiny run to check the script works before a big one.

**Ramp-up.** Start users gradually. Starting 200 at once tests the start-up, not the steady state.

**Think time.** Real users pause. Without it, a test generates unrealistic pressure.

**Correlation.** The order ID from step 1 is needed in step 2. JMeter's JSON Extractor saves it in a variable (`${orderId}`). Dynamic values are the number one reason a recorded script fails.

**Assertions in load tests.** A fast error is still an error. Every JMeter step checks the status code or body so failures are counted.

**JMeter anatomy** (`jmeter/checkout-load.jmx`): Test Plan, Thread Group (the users), Config elements (defaults, headers), Samplers (the requests), Post-processors (extractors), Assertions, Timers (think time), Listeners (results). Run without the GUI for real tests (`jmeter -n ...`), because the GUI uses CPU that the test needs.

**Honest limits.** The app and the load tool share one computer, and the fake gateway has no network delay. Results show relative behaviour, not production capacity. Say this in the report.

### 4.2 Read these files in order
1. `docs/performance-test-plan.md`
2. `scripts/load-test.js` (small and has no dependencies, so it is easy to follow)
3. `jmeter/checkout-load.jmx` opened in the JMeter GUI

### 4.3 Exercises
1. Run the load script with 5, 20, 50 and 100 users. Plot p95 against users. Where does it bend?
2. Make the app slower on purpose (add a 100 ms delay in one route) and see which step the report blames.
3. Run a 10-minute soak and watch the Node process memory in Task Manager.

---

## Part 5: Skills that cross all projects

**A good bug report** has a clear title, exact steps, expected and actual result, evidence, and environment. The reader should reproduce it without asking you anything.

**Severity and priority are different.** Severity is how bad the defect is. Priority is how soon to fix it. A typo on the home page is low severity and may be high priority before a launch.

**CI (continuous integration).** Tests run automatically on every push. A green badge in the README tells a reader the project works today.

**Secrets.** Keys live in `.env` (ignored by Git), never in the repo. `.env.example` shows the names only.

## Glossary
- **API**: a way for programs to talk to each other, usually over HTTP.
- **Assertion**: a check inside a test that fails the test when false.
- **BDD**: behaviour-driven development, tests written as readable scenarios.
- **CSRF**: tricking a logged-in browser into sending an unwanted request.
- **Fixture / World**: setup code that gives each test a clean state.
- **Idempotent**: doing it twice has the same effect as doing it once.
- **Payload**: the data you send to trigger a behaviour (an attack string, a JSON body).
- **POM**: page object model.
- **Regression**: something that used to work and broke.
- **Sandbox**: a safe test environment of a provider, with fake money.
- **Webhook**: a request the provider sends to your server when something happens.
- **XSS**: getting a site to run attacker-written script in other users' browsers.

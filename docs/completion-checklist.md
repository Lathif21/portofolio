# Completion checklist

The code, test plans and templates are in place. What is left is **your own results**: screenshots, filled tables and a few real bug reports. They have to come from your runs, because recruiters may ask you about them.

Tick items as you go. When an item is done, set the matching `done: true` in `dashboard/data.js` and push.

## 0. Install once

| Tool | Needed for | Check |
|------|-----------|-------|
| Node.js 20 or newer | QA, payment, load script | `node -v` |
| Python 3.10 or newer | security checks | `python --version` |
| Docker Desktop | DVWA | `docker --version` |
| Apache JMeter 5.6+ and Java 17+ | JMeter plan | `jmeter -v` |
| Burp Suite Community | write-up 05 | opens |
| sqlmap | write-up 05 | `sqlmap --version` (or `pip install sqlmap`) |

Screenshot hygiene: crop or blur server keys, cookies and tokens. Save images as PNG in `dashboard/img/`.

## 1. QA automation (about 2 hours)

```
cd projects/qa-automation
npm install
npx playwright install chromium
npm test
npm run report
```
- [ ] Screenshot of the HTML report: `dashboard/img/qa-report.png`
- [ ] If a test fails, find out why. A site change means fixing the locator in a page object. Write down what you found.
- [ ] `npm run test:bdd` passes. Screenshot `cucumber-report/index.html`: `dashboard/img/qa-bdd.png`
- [ ] Run the 18 manual cases in `docs/test-cases.md`. Fill in Actual and Status.
- [ ] Log in as `problem_user` and write **2 or more real bug reports** (`docs/bug-report-template.md`). Save them in `projects/qa-automation/docs/bugs/BUG-001.md` and so on.
- [ ] Push, open the **Actions** tab on GitHub, and confirm the workflow is green. Add the badge to the QA README:
  `![QA tests](https://github.com/Lathif21/portofolio/actions/workflows/qa-playwright.yml/badge.svg)`

## 2. Payment gateway (about 3 hours)

```
cd projects/payment-gateway
npm install
npm test
```
- [ ] Screenshot of `npm test` showing 20 passing: `dashboard/img/payment-tests.png`
- [ ] Create a free Midtrans account, switch to **Sandbox**, copy the keys into `.env` (copy `.env.example`). Never commit `.env`.
- [ ] `npm start`, open http://localhost:3000, make a payment with the sandbox simulator.
- [ ] Webhooks need a public address. Use a tunnel (ngrok or your own), and set the sandbox **Payment Notification URL** to `<tunnel>/api/notifications`. Stop the tunnel when you finish.
- [ ] Fill `docs/test-matrix.md` Part 1 (8 methods and scenarios) with results and a screenshot for each.
- [ ] Import `postman/payment-gateway.postman_collection.json`, set `serverKey`, run the collection. Screenshot the passing run: `dashboard/img/payment-postman.png`
- [ ] Write **1 real bug report** (a UX issue counts, for example what happens on double click).
- [ ] Write `docs/webhooks-what-i-learned.md` (about one page: signature, idempotency, status codes).

## 3. Security lab (about 4 hours)

```
cd projects/security-lab
docker compose up -d
```
1. Open http://127.0.0.1:4280/setup.php, click **Create / Reset Database**, log in (`admin` / `password`), set DVWA Security to **Low**.
2. Run the checks:
```
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
pytest
```
- [ ] All 6 checks pass. If one fails, read the page text it saw and adjust the assertion (DVWA versions differ). Screenshot: `dashboard/img/security-pytest.png`
- [ ] Do each challenge by hand and add screenshots to write-ups 01 to 04 (Evidence sections).
- [ ] Read "View Source" at Low and Impossible for each challenge. Fill in every **What I learned** section in your own words.
- [ ] Do write-up 05 (Burp and sqlmap). This is the one that backs the tools on your CV.
- [ ] Assemble `docs/pentest-report-template.md` into `docs/report-dvwa.md` with a findings table (at least 4 findings).
- [ ] Run a ZAP baseline scan on **your own** checkout app:
  start it (`npm run start:fake` in the payment project), then
  `docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3000`
  and save the summary in `docs/zap-baseline-result.md` with what you would fix.
- [ ] When finished: `docker compose down`

## 4. Performance testing (about 3 hours)

```
cd projects/payment-gateway
npm run start:fake
```
In a second terminal:
```
cd projects/performance-testing
node scripts/load-test.js --users 5 --duration 30
node scripts/load-test.js --users 50 --duration 120
node scripts/load-test.js --users 200 --duration 120
```
- [ ] Fill `docs/results-template.md` for the smoke, load and stress runs (copy it to `docs/results-2026-xx-xx.md`).
- [ ] Open `jmeter/checkout-load.jmx` in the JMeter GUI. Run the smoke profile. Fix anything that differs on your version.
- [ ] Run JMeter without the GUI for the load profile (command in the project README) and screenshot `report/index.html`: `dashboard/img/jmeter-report.png`
- [ ] Write findings: where does p95 bend, what limits it, what would you change?

## 5. Publish the evidence on the dashboard

1. Put the images in `dashboard/img/`.
2. In `dashboard/data.js`, add them to each project's `proof` list:
   ```js
   proof: [{ src: "img/qa-report.png", caption: "Playwright HTML report, 13 tests" }],
   ```
3. Set the finished items to `done: true`, and move a project's `status` to `"done"` when all its items are ticked.
4. `git add . && git commit -m "Add evidence" && git push`
5. Open the live site and click every link once.

## 6. Final read-through
- [ ] No `.env`, key or token in any file: search the repo for `SB-Mid-server` and `PHPSESSID`.
- [ ] No employer or client names in tests, screenshots or write-ups beyond your CV.
- [ ] Every README command works from a fresh clone.
- [ ] Spelling check of the dashboard text.

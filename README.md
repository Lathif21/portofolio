# Lathif Sihab Dewantoro: QA and Security Portfolio

Four hands-on projects that show how I test software and look for weaknesses.

| Project | Focus | Tools |
|---------|-------|-------|
| [QA Automation](projects/qa-automation) | Test plan, test cases, automated UI tests, CI | Playwright, TypeScript, GitHub Actions / GitLab CI |
| [Security Lab](projects/security-lab) | Web vulnerability write-ups and evidence checks | DVWA (local Docker), pytest, OWASP ZAP |
| [Payment Gateway Lab](projects/payment-gateway) | Payment flow testing and webhook security | Midtrans sandbox, Node.js, Postman |
| [Performance Testing](projects/performance-testing) | Load and stress testing with pass or fail thresholds | JMeter, Node.js |

## Repository layout

```
.github/workflows/   CI: Playwright suite, manual ZAP scan
dashboard/           static portfolio site (deployed from this folder)
projects/
  qa-automation/     Playwright suite, test plan and test cases
  security-lab/      DVWA lab, pytest checks, write-ups
  payment-gateway/   checkout app, API tests, Postman collection
  performance-testing/ JMeter plan, load script, results
```

Each project keeps its automated tests in `tests/`, its documents in `docs/`, and its setup steps in its own README.

## Documentation

- [Learning guide](docs/learning-guide.md): how each project works and why, with exercises

## How the projects connect

- QA Automation is the QA core: plan, cases, automation, CI.
- Security Lab is the security core: find, explain, fix, retest.
- Payment Gateway Lab joins both: a payment flow tested for function (methods, statuses) and for security (forged webhook, price tampering, replay).

## Status of each project (update as you finish)

- [x] QA Automation: manual cases executed, 5 bug reports written, CI green, report screenshot added
- [x] Security Lab: four write-ups with screenshots, sqlmap results, one assembled report
- [ ] Security Lab: Burp Suite part of write-up 05
- [x] Payment Gateway Lab: test matrix filled with sandbox results, six bug reports, write-up on webhooks
- [x] Performance Testing: smoke, load and stress runs with findings (soak run not done)

## Ground rules

Only practice sites and local labs are used. No employer, client or NDA material appears here.
Payment tests use the Midtrans sandbox only. No secrets are committed.

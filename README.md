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
  performance-testing/ JMeter plan, load script, results template
```

Each project keeps its automated tests in `tests/`, its documents in `docs/`, and its setup steps in its own README.

## Documentation

- [Learning guide](docs/learning-guide.md): how each project works and why, with exercises
- [Completion checklist](docs/completion-checklist.md): finish the open evidence items
- [Interview notes](docs/interview-notes.md): explain the projects and answer common questions

## How the projects connect

- QA Automation is the QA core: plan, cases, automation, CI.
- Security Lab is the security core: find, explain, fix, retest.
- Payment Gateway Lab joins both: a payment flow tested for function (methods, statuses) and for security (forged webhook, price tampering, replay).

## Status of each project (update as you finish)

- [ ] QA Automation: manual cases executed, 2 bug reports written, CI green, report screenshot added
- [ ] Security Lab: four write-ups finished with screenshots, one assembled report
- [ ] Payment Gateway Lab: test matrix filled with sandbox results, one bug report, write-up on webhooks

## Ground rules

Only practice sites and local labs are used. No employer, client or NDA material appears here.
Payment tests use the Midtrans sandbox only. No secrets are committed.

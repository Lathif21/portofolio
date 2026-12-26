# Lathif Sihab Dewantoro: QA and Security Portfolio

Three hands-on projects that show how I test software and look for weaknesses.

| Project | Focus | Tools |
|---------|-------|-------|
| [01-qa-automation](01-qa-automation) | Test plan, test cases, automated UI tests, CI | Playwright, TypeScript, GitHub Actions / GitLab CI |
| [02-security-lab](02-security-lab) | Web vulnerability write-ups and evidence checks | DVWA (local Docker), pytest, OWASP ZAP |
| [03-payment-gateway](03-payment-gateway) | Payment flow testing and webhook security | Midtrans sandbox, Node.js, Postman |

## How the three connect

- Project 1 is the QA core: plan, cases, automation, CI.
- Project 2 is the security core: find, explain, fix, retest.
- Project 3 joins both: a payment flow tested for function (methods, statuses) and for security (forged webhook, price tampering, replay).

## Status of each project (update as you finish)

- [ ] 01: manual cases executed, 2 bug reports written, CI green, report screenshot added
- [ ] 02: four write-ups finished with screenshots, one assembled report
- [ ] 03: test matrix filled with sandbox results, one bug report, write-up on webhooks

## Ground rules

Only practice sites and local labs are used. No employer, client or NDA material appears here.
Payment tests use the Midtrans sandbox only. No secrets are committed.

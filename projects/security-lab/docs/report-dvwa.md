# Security assessment report (practice lab)

**Target:** DVWA in local Docker (`ghcr.io/digininja/dvwa`, image built 2026-12-11), bound to `127.0.0.1:4280`
**Tester:** Lathif Sihab Dewantoro
**Date:** 2026-12-28
**Scope:** only this local container. No other systems.

## 1. Executive summary
Four weaknesses were tested and all four were confirmed at the Low security level. The most serious lets a user run operating system commands on the server. Another gives access to every user's password hash. The first priority is to stop placing user input inside commands and queries. At DVWA's Impossible level, which contains the corrected code, all four attacks were blocked.

## 2. Method
- Manual attack steps in Chromium, driven by Playwright, with a screenshot of each result
- Source code review with DVWA's **View Source** at Low and Impossible
- 8 pytest checks (`tests/`), and sqlmap 1.10.12 for the SQL injection

Each blocked result was compared with a normal request that worked, so a broken page cannot look like a fix.

## 3. Findings summary
| ID | Title | Severity | OWASP category | Low level | Impossible level |
|----|-------|----------|----------------|-----------|------------------|
| F-01 | OS command injection | Critical | A03 Injection | Confirmed | Blocked |
| F-02 | SQL injection | High | A03 Injection | Confirmed | Blocked |
| F-03 | Reflected cross-site scripting | Medium | A03 Injection | Confirmed | Blocked |
| F-04 | Cross-site request forgery on password change | Medium | A01 Broken Access Control | Confirmed | Blocked |

## 4. Detailed findings

### F-01 OS command injection
Entering `127.0.0.1; whoami` in the ping form also ran `whoami`, which returned `www-data`. `&&` and `|` worked too. An attacker can run commands as the web server user.
**Fix:** do not use a shell; accept only a valid IP address. Details: [write-up 03](writeups/03-command-injection.md)

![Second command runs](evidence/03-cmd-whoami.png)

### F-02 SQL injection
`1' OR '1'='1` returned all 5 users instead of 1. A `UNION` query returned 5 password hashes. sqlmap confirmed four injection techniques.
**Fix:** prepared statements with bound parameters. Details: [write-up 01](writeups/01-sql-injection.md), [write-up 05](writeups/05-sqlmap-and-burp.md)

![Password table reached](evidence/01-sqli-union.png)

### F-03 Reflected cross-site scripting
A script placed in the `name` parameter ran in the browser. An attacker can send it as a link.
**Fix:** encode output with `htmlspecialchars`. Details: [write-up 02](writeups/02-xss-reflected.md)

![Injected script runs](evidence/02-xss-script-runs.png)

### F-04 Cross-site request forgery
Clicking a link on another site changed the logged-in user's password. The same attack with a hidden image failed, because Chromium does not send the session cookie with it.
**Fix:** a token checked by the server, the current password, and `SameSite` cookies. Details: [write-up 04](writeups/04-csrf.md)

![Password changed from another site](evidence/04-csrf-low.png)

## 5. Recommendations
| Priority | Action | Who | Retest |
|----------|--------|-----|--------|
| 1 | Remove shell calls that contain user input (F-01) | Backend developer | `pytest tests -k command` |
| 2 | Use prepared statements everywhere (F-02) | Backend developer | `pytest tests -k sqli`, then sqlmap |
| 3 | Encode all output (F-03) | Frontend and backend developers | `pytest tests -k xss` |
| 4 | Add CSRF tokens and `SameSite` cookies (F-04) | Backend developer | `pytest tests -k csrf` |

## 6. Limitations
- DVWA is built to be vulnerable. The severities describe what the same flaw could mean in a real application.
- Only four of DVWA's pages were tested. Stored XSS, file upload and others were not.
- Burp Suite was not used.
- The CSRF result was checked in Chromium only. Other browsers can treat cookies differently.

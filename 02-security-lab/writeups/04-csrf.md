# Write-up: CSRF (starter, manual)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A01:2021 Broken Access Control (CSRF)

## Summary
(One or two sentences: a logged-in user can be tricked into changing their password through a link.)

## Steps to reproduce
1. Set security to Low and open CSRF.
2. Change the password and look at the URL in the address bar.
3. Explain why a malicious page could trigger the same request.

## Evidence
(Screenshot.) This one has no automated check yet. Writing it is a good extension exercise.

## Root cause / Impact / Fix
(Fill these in. Mention anti-CSRF tokens, SameSite cookies and asking for the current password.)

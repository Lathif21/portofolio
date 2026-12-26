# Write-up: <vulnerability name>

**Target:** DVWA (local Docker), security level: low
**Date:** 
**Category:** (OWASP Top 10 2021 item, for example A03 Injection)

## Summary
One or two sentences a manager could understand.

## Steps to reproduce
1.
2.
3.

## Evidence
Screenshot of the request and the result. Name the test that proves it (`checks/...`).

## Root cause
What the code does wrong (for example: user input is placed directly into an SQL string).

## Impact
What an attacker could do. Rate it: Low / Medium / High / Critical and say why.

## Fix
Show the secure version (prepared statement, output encoding, allow-list, CSRF token...).
Mention how the "impossible" level of DVWA does it.

## How to retest
The command or test that must pass after the fix.

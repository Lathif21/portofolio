# Write-up: SQL injection (starter)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection

## Summary
The "User ID" field puts your input straight into an SQL query, so a crafted value returns data that should not be shown.

## Steps to reproduce
1. Log in to your local DVWA, set security to Low, open SQL Injection.
2. Enter `1` and note that one user is shown.
3. Enter `1' OR '1'='1` and note that every user is shown.

## Evidence
(Add your screenshot here.) Automated proof: `checks/test_dvwa_vulnerabilities.py::test_sqli_low_returns_every_user`.

## Root cause
(Write it in your own words after reading the Low-level source code in DVWA's "View Source" button.)

## Impact
(Decide the rating and explain it. Think about what data a real shop database would hold.)

## Fix
Use prepared statements with bound parameters and least-privilege database accounts.
Compare with the Impossible level source and describe the difference.

## How to retest
`pytest checks -k sqli` must show the injected request returning no more rows than a normal one.

# Write-up: Reflected XSS (starter)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection (XSS)

## Summary
The "What's your name?" value is shown back on the page without encoding, so HTML and script from the URL run in the browser.

## Steps to reproduce
1. Set security to Low and open XSS (Reflected).
2. Enter `<script>alert(1)</script>` and submit.
3. Observe the alert box.

## Evidence
(Add your screenshot.) Automated proof: `test_reflected_xss_low_reflects_script_tag`.

## Root cause
(Explain: output is not encoded for an HTML context.)

## Impact
(Think about stolen session cookies, fake login forms, and what depends on cookie flags.)

## Fix
Encode output for the right context, add a Content-Security-Policy, set HttpOnly on session cookies.

## How to retest
`pytest checks -k xss` must show the payload encoded at the Impossible level.

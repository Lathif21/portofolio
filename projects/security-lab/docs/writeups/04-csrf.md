# Write-up: Cross-site request forgery (CSRF)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A01:2021 Broken Access Control (CSRF)
**Status:** technical analysis complete. This one has no automated check yet. Writing one is a good exercise.

## Summary
The "change password" action is a plain GET request with no secret token. If a logged-in user opens a page or link that triggers that request, the password changes without their knowledge.

## Steps to reproduce
1. Set security to Low and open CSRF.
2. Change the password to `test1234` and look at the address bar. The new password is in the URL:
   `.../csrf/?password_new=test1234&password_conf=test1234&Change=Change`
3. Open that same URL in a new tab while still logged in. The password changes again.
4. Reasoning step: a malicious page could load that URL with a hidden image tag, and the browser would send your login cookie along.

Do this only on your own local lab, and reset the DVWA password afterwards.

## Evidence
Add screenshots of steps 2 and 3.

## Root cause
The server trusts any request that carries a valid session cookie. Browsers attach cookies automatically, even when the request comes from another site. Nothing in the request proves that the user meant to send it.

## Impact
**Rating: Medium to High**, depending on the action. Changing a password, an email address or a payment destination can lead to account takeover. The victim must be logged in and must visit the attacker's page.

## Fix
1. **Anti-CSRF token:** a random value tied to the session, put in the form, and checked on the server. An attacker's page cannot read it.
2. **`SameSite=Lax` or `Strict` cookies** so browsers do not send the cookie on cross-site requests.
3. **Ask for the current password** before a sensitive change.
4. **Use POST** for actions that change state (necessary, but not enough alone).

DVWA's Impossible level requires the current password and a token.

## How to retest (manual)
At Impossible level, the same URL no longer works without the current password and a valid token.

## Extension exercise
Write a pytest check that sends the change-password request without a token at Low (works) and at Impossible (rejected).

## What I learned
Explain in your own words why a token stops the attack even though the browser still sends the cookie.

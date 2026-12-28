# Write-up: Cross-site request forgery (CSRF)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A01:2021 Broken Access Control (CSRF)
**Status:** confirmed at Low and blocked at Impossible, 2026-12-28

## Summary
The "change password" action is a plain GET request with no secret token. If a logged-in user opens a page or link that triggers that request, the password changes without their knowledge.

## Steps to reproduce
1. Set security to Low and open CSRF.
2. Change the password to `test1234` and look at the address bar. The new password is in the URL:
   `.../csrf/?password_new=test1234&password_conf=test1234&Change=Change`
3. Open that same URL in a new tab while still logged in. The password changes again.
4. Open a page on another site that contains a link to that URL, and click the link. The password changes.

Do this only on your own local lab, and reset the DVWA password afterwards.

## Evidence
The attack page ran on `localhost:8099`, which the browser treats as a different site from `127.0.0.1:4280`. "Password changed" was checked by logging in with the new password.

| Attack from the other site | Low | Impossible |
|---|---|---|
| Click on a link | **Password changed** | Blocked |
| Hidden image | Blocked by the browser | Blocked |
| Session cookie | No `SameSite` setting | `SameSite=Strict` |

The attack page:

![Page on another site](../evidence/04-csrf-other-site.png)

After the click, at Low:

![Password changed](../evidence/04-csrf-low.png)

The hidden image is the classic example, but it failed here. Chromium treats a cookie with no `SameSite` setting as `Lax`: it is not sent with images from other sites, but it is sent when the user clicks a link.

Automated proof: `test_csrf_low_changes_password_without_token`.


## Root cause
The server trusts any request that carries a valid session cookie. Browsers attach cookies automatically, even when the request comes from another site. Nothing in the request proves that the user meant to send it.

## Impact
**Rating: Medium to High**, depending on the action. Changing a password, an email address or a payment destination can lead to account takeover. The victim must be logged in and must visit the attacker's page.

## Fix
1. **Anti-CSRF token:** a random value tied to the session, put in the form, and checked on the server. An attacker's page cannot read it.
2. **`SameSite=Lax` or `Strict` cookies** so browsers do not send the cookie on cross-site requests.
3. **Ask for the current password** before a sensitive change.
4. **Use POST** for actions that change state (necessary, but not enough alone).

DVWA's Impossible level requires the current password and a token, and sets the session cookie to `SameSite=Strict`.

## How to retest
```
pytest tests -k csrf
```
At Impossible, a request with a token and the current password works (the control). It fails if either one is missing.

## What I learned
The browser adds the cookie by itself, so a cookie only shows who the user is, not that they meant to send the request. The token is different: it is inside the real page, and another site cannot read it. Without the token the server can reject the request, even when the cookie is valid. Browser defaults helped against the hidden image but not against the link, so the server still needs its own check.

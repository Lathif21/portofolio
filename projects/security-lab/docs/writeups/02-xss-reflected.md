# Write-up: Reflected cross-site scripting (XSS)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection (XSS)
**Status:** technical analysis complete. Add your own screenshots in the Evidence section.

## Summary
The "What's your name?" value is written back into the page without encoding. HTML and JavaScript placed in the URL run in the visitor's browser.

## Steps to reproduce
1. Set security to Low and open XSS (Reflected).
2. Enter `Lathif`. The page says "Hello Lathif".
3. Enter `<script>alert(1)</script>` and submit. An alert box appears.
4. Look at the address bar: the payload is part of the URL, so an attacker can send it as a link.

## Evidence
Add screenshots of steps 2 and 3. Automated proof: `test_reflected_xss_low_reflects_script_tag`.

## Root cause
The Low-level code prints the input directly:

```php
echo '<pre>Hello ' . $_GET['name'] . '</pre>';
```

The browser sees `<script>` in the page and runs it as part of the site. The output is not encoded for an HTML context.

## Impact
**Rating: Medium to High.**
- Run script as the victim on the vulnerable site: read page content, act as the user, show a fake login form.
- Steal a session cookie if it is not marked `HttpOnly`.
- The victim must open a crafted link, which lowers likelihood compared with stored XSS. Stored XSS runs for every visitor and is rated higher.

## Fix
1. **Encode output** for the place it is used. In HTML text that means turning `<` into `&lt;` (PHP: `htmlspecialchars`). Use the framework's auto-escaping where possible.
2. **Content-Security-Policy** header to limit which scripts may run. This is a second layer, not a replacement for encoding.
3. **`HttpOnly` and `SameSite` flags** on the session cookie so a script cannot read it.

DVWA's Impossible level encodes the output with `htmlspecialchars` and also checks a token.

## How to retest
```
pytest tests -k xss
```
At Impossible the control request shows "Hello Lathif", and the payload appears as `&lt;script&gt;` text, not as a tag.

## What I learned
Explain the difference between reflected, stored and DOM-based XSS in your own words.

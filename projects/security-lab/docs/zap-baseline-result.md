# ZAP baseline scan of the checkout app, 2026-12-28

**Target:** my own checkout app (`projects/payment-gateway`) in fake-gateway mode on my own computer
**Tool:** OWASP ZAP baseline scan (passive: it reads responses and does not attack)
**Result:** 59 rules passed, 9 warnings, 0 failures

```
docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3100 -m 1
```

## Main warnings
| Risk (ZAP) | Warning | What I would do |
|------|---------|-----------------|
| Medium | No Content-Security-Policy header | Add a policy that allows only this site and the Midtrans Snap addresses. Move the inline script to a file first, and retest the payment window. |
| Medium | No anti-clickjacking header | Send `X-Frame-Options: DENY`, so another site cannot show the checkout inside a frame. |
| Medium | CSP without a fallback (404 pages) | Covered by the site-wide policy above. |
| Low | `X-Content-Type-Options` missing | Send `nosniff`. |
| Low | `X-Powered-By` shows Express | `app.disable('x-powered-by')`. |
| Low | Permissions-Policy and cross-origin headers missing | Add after the items above. Test them with the payment window, because strict cross-origin rules can break it. |

The other warnings are informational (caching and "modern web application").

## Limits
- The spider found only 3 URLs, because the page calls the API from JavaScript. **The API was not scanned.** It is covered by the automated tests and [security checks](../../payment-gateway/docs/security-checks.md).
- A passive scan does not find logic errors, such as a forged webhook.

**Status:** open. No headers have been changed yet.

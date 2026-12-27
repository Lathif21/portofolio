# Test matrix: payment methods x scenarios

Part 1 was run in the **Midtrans sandbox** on 2026-12-27 with Playwright. Order IDs and notifications: [sandbox-results.md](sandbox-results.md).
Use the sandbox simulator and the test credentials listed in the official Midtrans docs
(search "Midtrans sandbox testing payment"). Never use real cards or production keys.

Legend: P = pass, F = fail, B = blocked, - = not run

## Part 1 - Payment methods (sandbox, through the Snap window)

| ID | Method | Scenario | Expected app status | Result | Evidence |
|----|--------|----------|---------------------|--------|----------|
| M-01 | Credit card | Successful payment | paid | P | [screenshot](evidence/M-01.png) |
| M-02 | Credit card | Card denied by bank | failed | P | [screenshot](evidence/M-02.png) |
| M-03 | Credit card | 3-D Secure fails | failed | P | [screenshot](evidence/M-03.png) |
| M-04 | Virtual account (bank transfer) | Pay via simulator | paid | P | [screenshot](evidence/M-04.png) |
| M-05 | Virtual account | Not paid until expiry | expired | P | [screenshot](evidence/M-05.png) |
| M-06 | E-wallet (QRIS / GoPay simulator) | Successful payment | paid | P | [screenshot](evidence/M-06.png) |
| M-07 | E-wallet | User cancels | failed or pending | P | [screenshot](evidence/M-07.png) |
| M-08 | Any | Close Snap window without paying | pending_payment | P | [screenshot](evidence/M-08.png) |

## Part 2 - Order and notification rules (automated: `npm test`)

| ID | Rule | Automated test |
|----|------|----------------|
| TC-01 | Order creation returns token and pending status | yes |
| TC-02 | Price is taken from the server | yes |
| TC-03 | Invalid product / quantity rejected | yes |
| TC-04 | Gateway outage gives 502 | yes |
| TC-05 | settlement -> paid | yes |
| TC-06 | deny -> failed | yes |
| TC-07 | expire -> expired | yes |
| TC-08 | pending stays pending | yes |
| TC-09 | capture + fraud challenge is not paid | yes |
| TC-10 | Wrong signature rejected (403) | yes |
| TC-11 | Signature from another key rejected | yes |
| TC-12 | Amount mismatch rejected (409) | yes |
| TC-13 | Duplicate notification applied once | yes |
| TC-14 | Late settlement cannot revive expired order | yes |
| TC-15 | Partial then full refund | yes |
| TC-16 | Refund on unpaid order ignored | yes |
| TC-17 | Unknown order 404 | yes |
| TC-18 | Missing fields / bad JSON 400 | yes |
| TC-19 | Unknown status 400 | yes |
| TC-20 | Webhook verified with the Signature Secret Key ([BUG-001](bugs/BUG-001.md)) | yes |
| TC-21 | Built-in object names rejected as products ([BUG-003](bugs/BUG-003.md)) | yes |
| TC-22 | Cancelled card payment is no longer paid ([BUG-004](bugs/BUG-004.md)) | yes |
| TC-23 | Retry after a denied card is paid ([BUG-005](bugs/BUG-005.md)) | yes |
| TC-24 | Late deny from an earlier attempt ignored ([BUG-005](bugs/BUG-005.md)) | yes |
| TC-25 | Card payments ask for 3-D Secure ([BUG-006](bugs/BUG-006.md)) | yes |

## Part 3 - Edge cases to try by hand

- Double-click "Pay now" quickly. **Done 2026-12-27:** it created two orders. Fixed and retested ([BUG-002](bugs/BUG-002.md)).
- Refresh the page during payment, then check the order status.
- Change quantity to 0, 11, 1.5, -3 and text. **Done 2026-12-27 through the API:** all rejected with 400.
- Pay with a card that is denied, then try a good card in the same window. **Done 2026-12-27 in the sandbox:** the order stayed failed. Fixed and retested ([BUG-005](bugs/BUG-005.md)).
- Stop the server, then send a notification from the sandbox dashboard. Does Midtrans retry?

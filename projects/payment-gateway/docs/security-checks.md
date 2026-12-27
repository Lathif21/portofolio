# Security checks for the checkout (own sandbox only)

Run these only against **your own** local app and **your own** Midtrans sandbox account.

| ID | Check | How | Expected | Automated |
|----|-------|-----|----------|-----------|
| S-01 | Forged webhook | POST /api/notifications with a wrong or missing signature_key | 403, order unchanged | TC-10, TC-11, TC-20 |
| S-02 | Price tampering | POST /api/orders with an extra `amount` field | server ignores it, uses its own price | TC-02 |
| S-03 | Amount mismatch | Valid signature but different gross_amount | 409, order unchanged | TC-12 |
| S-04 | Replay / duplicate webhook | Send the same notification twice | applied once | TC-13 |
| S-05 | Out-of-order events | expire then settlement | expired stays expired | TC-14 |
| S-06 | Secrets in repo | `git log -p` and search for "SB-Mid-server" | no real keys | manual, passed 2026-12-27 (only placeholders and test keys found) |
| S-07 | Key separation | Server key never sent to the browser | /api/config returns only the client key and the product list | manual, passed 2026-12-27 |

## Known gaps in this starter (write about them in your report)

- Orders live in memory, so a restart loses them. A real system uses a database.
- No rate limiting on /api/orders.
- A replayed notification with the same signature is safe only because status changes are idempotent.
  A real system should also store processed notification IDs.

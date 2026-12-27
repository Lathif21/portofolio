# Sandbox results, 2026-12-27

All cases ran against the Midtrans sandbox after the fixes for BUG-005 and BUG-006. No real money was used.
Midtrans sent its notifications to the local app through a temporary public address, and every one passed the signature check.

| ID | Case | Order | Notifications from Midtrans | App status | Result |
|----|------|-------|-----------------------------|------------|--------|
| M-01 | Card, successful payment | `ORDER-1798386862084-3033eb` | capture | pending_payment → paid | Pass |
| M-02 | Card, denied by the bank | `ORDER-1798386862582-12dc25` | deny | pending_payment → failed | Pass |
| M-03 | Card, wrong 3-D Secure password | `ORDER-1798386862467-530e9b` | deny | pending_payment → failed | Pass |
| M-04 | BCA virtual account, paid in the simulator | `ORDER-1798386824099-767095` | pending, settlement | pending_payment → paid | Pass |
| M-05 | BCA virtual account, expired | `ORDER-1798386824468-8622e7` | pending, expire | pending_payment → expired | Pass |
| M-06 | GoPay QRIS, paid in the simulator | `ORDER-1798386824667-3d2fe5` | pending, settlement | pending_payment → paid | Pass |
| M-07 | GoPay QRIS, window closed without paying | `ORDER-1798386824985-b61794` | pending | pending_payment | Pass |
| M-08 | Window closed before choosing a method | `ORDER-1798386825301-842405` | none | pending_payment | Pass |
| E-01 | Card denied, then paid with another card | `ORDER-1798386862832-e58daa` | deny, capture | pending_payment → failed → paid | Pass |

## How to read these results
- **M-05:** the order was expired with the Midtrans Expire API instead of waiting 24 hours. The notification is real.
- **M-07:** closing the window does not cancel a QRIS payment. The order stays pending until it is paid or expires.
- **M-05 on screen:** the checkout page shows the status from when the window closed. It does not update by itself afterwards.
- The notification address was sent with each order (`X-Override-Notification`). The dashboard setting **Payment Notification URL** was not tested.
- Before the fixes, E-01 failed ([BUG-005](bugs/BUG-005.md)) and M-03 never reached 3-D Secure ([BUG-006](bugs/BUG-006.md)).

## Evidence for E-01
![Card declined](evidence/E-01-denied.png)

![Order paid after the second card](evidence/E-01.png)

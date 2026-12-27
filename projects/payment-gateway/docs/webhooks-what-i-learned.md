# Webhooks: what I learned

A webhook is a message the payment gateway sends to my server when a payment changes. The browser also reports a result, but the customer controls the browser, so only the webhook may mark an order as paid.

## 1. Check who sent it
Anyone can send a request to a public webhook address. Midtrans adds a signature:

`SHA512(order_id + status_code + gross_amount + SignatureSecretKey)`

The app calculates the same value and compares the two. A wrong signature gets 403 and the order does not change (TC-10, TC-11).

**Keys can change.** Since 28 October 2026, Midtrans uses a separate Signature Secret Key instead of the Server Key. The app still used the Server Key, so it would have rejected genuine payments on accounts with different keys ([BUG-001](bugs/BUG-001.md)). All the earlier tests passed, because they used the same outdated rule as the code.

## 2. A valid signature is not enough
The app also checks that the order exists and that the amount matches. A signed message with the wrong amount gets 409 (TC-12).

## 3. The same message can arrive twice
The result must be the same as if it arrived once. This is called idempotency. A repeated `settlement` changes nothing and gets 200 (TC-13).

## 4. Messages can arrive late
The app has a list of allowed status changes, so an expired order cannot become paid (TC-14). The list needs care in both directions. Mine was too strict: it ignored a cancellation after a card payment, and the order stayed paid ([BUG-004](bugs/BUG-004.md)).

**One order can have several attempts.** In the sandbox, a card was denied and a second card was accepted in the same window. The app ignored the second message, so the customer had paid but the order stayed failed ([BUG-005](bugs/BUG-005.md)). Each attempt has its own `transaction_id`, and the app now uses it to tell a new attempt from a late message.

## 5. The status code decides what happens next
| My server answers | Midtrans |
|---|---|
| 2xx | Does not retry |
| 500 | Retries once |
| 400 or 404 | Retries twice |
| 503 | Retries four times |
| Other errors, except redirects | Retries five times |

Source: [Midtrans webhook documentation](https://docs.midtrans.com/docs/https-notification-webhooks). So the app answers 200 to messages it understands but ignores, such as duplicates. An error would only cause more retries.

## What I would add in a real system
- A database. Orders are now kept in memory and lost on restart.
- A log of every notification, to investigate disputes.
- A check with the Midtrans Get Status API before shipping.
- An idempotency key on order creation, so repeated requests cannot create two orders.

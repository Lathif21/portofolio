# Payment Gateway QA Lab (Midtrans sandbox)

A tiny checkout app (Node.js + Express) connected to the **Midtrans sandbox**, built to practise
testing a payment flow: order creation, payment methods, webhook handling and security checks.

> Sandbox only. Never use production keys. Never commit `.env`.

## What this project shows

- **Test design:** a test matrix of payment methods x scenarios (`docs/test-matrix.md`)
- **API testing:** 25 automated tests for orders and webhook rules (`npm test`) plus a Postman collection
- **Security thinking:** forged webhook, price tampering, amount mismatch, replay (`docs/security-checks.md`)
- **Bug reporting:** six bugs found, fixed and retested (`docs/bugs/`)
- **Write-up:** [what I learned about webhooks](docs/webhooks-what-i-learned.md)

## How the flow works

1. Browser sends `productId` and `quantity` to `POST /api/orders`. The server looks up the price itself.
2. Server asks Midtrans Snap for a payment token and returns it.
3. Browser opens the Snap payment window with that token.
4. Midtrans calls `POST /api/notifications` when the payment status changes.
5. Server checks the signature, order and amount, then updates the order status.

Order statuses: `pending_payment` -> `paid` / `failed` / `expired`, and `paid` -> `partially_refunded` -> `refunded`.
Invalid jumps (for example expired -> paid) are ignored with a 200 so Midtrans does not keep retrying.

## Run the automated tests (no account needed)

```
npm install
npm test
```

The tests use a fake Snap client, so they run offline.

## Run the real sandbox flow

1. Create a free Midtrans account and open the **Sandbox** environment.
2. Copy `.env.example` to `.env` and paste your sandbox Server Key, Client Key and Signature Secret Key
   (Settings > Access Keys).
3. `npm start`, then open http://localhost:3000
4. For webhooks to reach your PC, expose it with a tunnel (for example ngrok) and set
   the sandbox **Payment Notification URL** to `https://<your-tunnel>/api/notifications`.
5. Pay with the sandbox simulator and fill in `docs/test-matrix.md` with your results and screenshots.

## Fake-gateway mode (for load tests)

`npm run start:fake` starts the app with a simulated payment gateway, so no Midtrans account is needed
and nothing is sent to Midtrans. It is used by `projects/performance-testing`.

## Postman

Import `postman/payment-gateway.postman_collection.json`, set the `signatureKey` collection variable
to your sandbox Signature Secret Key, and run the collection against the running app.

In fake-gateway mode, use `SB-Mid-server-local-load-test` instead.

## Results (2026-12-27)

- **Midtrans sandbox:** all 8 payment cases pass (card, virtual account, QRIS). See [sandbox results](docs/sandbox-results.md).
- **Automated tests:** all 25 pass.
- **Postman:** all 7 checks pass, in fake-gateway mode.

| Bug | Summary | Severity | Status |
|-----|---------|----------|--------|
| [BUG-001](docs/bugs/BUG-001.md) | Genuine notifications rejected when the signature key is separate | Critical | Fixed |
| [BUG-002](docs/bugs/BUG-002.md) | Double-clicking "Pay now" creates two orders | Major | Fixed |
| [BUG-003](docs/bugs/BUG-003.md) | Orders created for products that do not exist | Minor | Fixed |
| [BUG-004](docs/bugs/BUG-004.md) | Order stays paid after the card payment is cancelled | Major | Fixed |
| [BUG-005](docs/bugs/BUG-005.md) | Order stays failed when the customer pays after a declined card | Critical | Fixed |
| [BUG-006](docs/bugs/BUG-006.md) | Card payments go through without 3-D Secure | Major | Fixed |

## Project layout

```
src/app.js        routes and webhook rules
src/status.js     status mapping and allowed transitions
src/orders.js     products and in-memory order store
src/server.js     real Midtrans Snap client
public/index.html checkout page
tests/            automated tests
docs/             test matrix, bug template, security checks
postman/          Postman collection
```

# Payment Gateway QA Lab (Midtrans sandbox)

A tiny checkout app (Node.js + Express) connected to the **Midtrans sandbox**, built to practise
testing a payment flow: order creation, payment methods, webhook handling and security checks.

> Sandbox only. Never use production keys. Never commit `.env`.

## What this project shows

- **Test design:** a test matrix of payment methods x scenarios (`docs/test-matrix.md`)
- **API testing:** 20 automated tests for orders and webhook rules (`npm test`) plus a Postman collection
- **Security thinking:** forged webhook, price tampering, amount mismatch, replay (`docs/security-checks.md`)
- **Bug reporting:** a reusable template (`docs/bug-report-template.md`)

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
2. Copy `.env.example` to `.env` and paste your sandbox Server Key and Client Key.
3. `npm start`, then open http://localhost:3000
4. For webhooks to reach your PC, expose it with a tunnel (for example ngrok) and set
   the sandbox **Payment Notification URL** to `https://<your-tunnel>/api/notifications`.
5. Pay with the sandbox simulator and fill in `docs/test-matrix.md` with your results and screenshots.

## Fake-gateway mode (for load tests)

`npm run start:fake` starts the app with a simulated payment gateway, so no Midtrans account is needed
and nothing is sent to Midtrans. It is used by `projects/performance-testing`.

## Postman

Import `postman/payment-gateway.postman_collection.json`, set the `serverKey` collection variable
to your sandbox server key, and run the collection against the running app.

## Add to your portfolio

- Screenshots of each row in the test matrix
- One real bug report written with the template (even a small UX issue counts)
- A short write-up: "What I learned about webhooks" and the known gaps listed in `docs/security-checks.md`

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

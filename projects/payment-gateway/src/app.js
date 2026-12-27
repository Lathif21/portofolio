'use strict';

const crypto = require('crypto');
const path = require('path');
const express = require('express');
const { OrderStore, PRODUCTS } = require('./orders');
const { mapStatus, canTransition } = require('./status');

/**
 * Midtrans signs every notification with
 *   SHA512(order_id + status_code + gross_amount + SignatureSecretKey)
 * The same formula is used here to verify incoming notifications.
 * Before 28 October 2026 the Server Key was used instead of a separate key.
 */
function signatureFor({ order_id, status_code, gross_amount }, signatureKey) {
  return crypto
    .createHash('sha512')
    .update(`${order_id}${status_code}${gross_amount}${signatureKey}`)
    .digest('hex');
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/**
 * Build the Express app. Dependencies are passed in so the tests can use a
 * fake Snap client and never need network access or real keys.
 * On older accounts the signature key has the same value as the server key,
 * so signatureKey falls back to serverKey.
 */
function createApp({
  serverKey,
  signatureKey = serverKey,
  clientKey = '',
  snap,
  store = new OrderStore(),
}) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/config', (_req, res) => {
    res.json({ clientKey, products: Object.values(PRODUCTS) });
  });

  // Create an order and ask the gateway for a Snap payment token.
  app.post('/api/orders', async (req, res) => {
    const { productId, quantity } = req.body || {};
    // Own keys only: PRODUCTS['constructor'] would find a built-in function.
    const product = Object.hasOwn(PRODUCTS, productId) ? PRODUCTS[productId] : null;
    if (!product) {
      return res.status(400).json({ error: 'unknown_product' });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: 'invalid_quantity' });
    }

    const order = store.create(product, quantity);
    try {
      const trx = await snap.createTransaction({
        transaction_details: { order_id: order.orderId, gross_amount: order.amount },
        item_details: [
          { id: product.id, price: product.price, quantity, name: product.name },
        ],
        credit_card: { secure: true }, // ask for 3-D Secure on card payments
      });
      return res.status(201).json({
        orderId: order.orderId,
        amount: order.amount,
        status: order.status,
        snapToken: trx.token,
        redirectUrl: trx.redirect_url,
      });
    } catch (err) {
      return res.status(502).json({ error: 'gateway_unavailable' });
    }
  });

  app.get('/api/orders/:orderId', (req, res) => {
    const order = store.get(req.params.orderId);
    if (!order) return res.status(404).json({ error: 'order_not_found' });
    return res.json(order);
  });

  // Payment notification (webhook) from Midtrans.
  // Rule of thumb: answer 200 for anything we understood but chose to ignore
  // (duplicates, out-of-order events). A non-200 makes the gateway retry.
  app.post('/api/notifications', (req, res) => {
    const n = req.body || {};
    const required = [
      'order_id',
      'status_code',
      'gross_amount',
      'signature_key',
      'transaction_status',
    ];
    if (required.some((k) => typeof n[k] !== 'string' || n[k] === '')) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    if (!safeEqual(signatureFor(n, signatureKey), n.signature_key)) {
      return res.status(403).json({ error: 'invalid_signature' });
    }

    const order = store.get(n.order_id);
    if (!order) return res.status(404).json({ error: 'order_not_found' });

    if (Number(n.gross_amount) !== order.amount) {
      return res.status(409).json({ error: 'amount_mismatch' });
    }

    const next = mapStatus(n.transaction_status, n.fraud_status);
    if (!next) return res.status(400).json({ error: 'unknown_transaction_status' });

    if (next === order.status) {
      return res.status(200).json({ status: order.status, duplicate: true });
    }
    if (!canTransition(order.status, next) || !store.attemptAllows(order, next, n.transaction_id)) {
      return res
        .status(200)
        .json({ status: order.status, ignored: true, reason: 'transition_not_allowed' });
    }

    store.setStatus(order, next, n.transaction_id);
    return res.status(200).json({ status: order.status });
  });

  // Malformed JSON and other body errors become a clean 400.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'invalid_json' });
    }
    return res.status(500).json({ error: 'server_error' });
  });

  return app;
}

module.exports = { createApp, signatureFor };

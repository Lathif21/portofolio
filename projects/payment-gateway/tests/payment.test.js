'use strict';

// API tests for the checkout lab. The IDs (TC-xx) match docs/test-matrix.md.
// They use a fake Snap client, so they run offline with no Midtrans account.

const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp, signatureFor } = require('../src/app');

const SERVER_KEY = 'SB-Mid-server-test-key';

const fakeSnap = {
  async createTransaction(params) {
    return {
      token: `fake-token-${params.transaction_details.order_id}`,
      redirect_url: 'https://app.sandbox.midtrans.com/snap/v4/redirection/fake',
    };
  },
};

async function startServer(snap = fakeSnap, options = {}) {
  const app = createApp({ serverKey: SERVER_KEY, clientKey: 'SB-Mid-client-test', snap, ...options });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return { baseUrl, close: () => new Promise((r) => server.close(r)) };
}

async function post(baseUrl, path, body, raw = false) {
  const res = await fetch(baseUrl + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: raw ? body : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

async function getOrder(baseUrl, orderId) {
  const res = await fetch(`${baseUrl}/api/orders/${orderId}`);
  return { status: res.status, body: await res.json() };
}

// Build a notification the same way Midtrans would, including its signature.
function notification(order, overrides = {}) {
  const base = {
    order_id: order.orderId,
    status_code: '200',
    gross_amount: `${order.amount}.00`,
    transaction_status: 'settlement',
    fraud_status: 'accept',
  };
  const n = { ...base, ...overrides };
  if (!('signature_key' in overrides)) {
    n.signature_key = signatureFor(n, SERVER_KEY);
  }
  return n;
}

async function newOrder(baseUrl, productId = 'sku-backpack', quantity = 1) {
  const { status, body } = await post(baseUrl, '/api/orders', { productId, quantity });
  assert.equal(status, 201);
  return body;
}

test('payment gateway checkout lab', async (t) => {
  const { baseUrl, close } = await startServer();
  t.after(close);

  await t.test('TC-01 create order returns a Snap token and pending status', async () => {
    const order = await newOrder(baseUrl, 'sku-backpack', 2);
    assert.equal(order.amount, 500000);
    assert.equal(order.status, 'pending_payment');
    assert.match(order.snapToken, /^fake-token-ORDER-/);
  });

  await t.test('TC-02 price comes from the server, not from the request', async () => {
    const { status, body } = await post(baseUrl, '/api/orders', {
      productId: 'sku-backpack',
      quantity: 1,
      amount: 1,
    });
    assert.equal(status, 201);
    assert.equal(body.amount, 250000);
  });

  await t.test('TC-03 invalid product or quantity is rejected', async () => {
    const badProduct = await post(baseUrl, '/api/orders', { productId: 'nope', quantity: 1 });
    assert.equal(badProduct.status, 400);
    for (const quantity of [0, -1, 11, 1.5, '2', null]) {
      const r = await post(baseUrl, '/api/orders', { productId: 'sku-headset', quantity });
      assert.equal(r.status, 400, `quantity ${JSON.stringify(quantity)} should be rejected`);
    }
  });

  await t.test('TC-04 gateway outage returns 502 and no token', async () => {
    const down = await startServer({
      createTransaction: async () => {
        throw new Error('timeout');
      },
    });
    try {
      const r = await post(down.baseUrl, '/api/orders', { productId: 'sku-notebook', quantity: 1 });
      assert.equal(r.status, 502);
      assert.equal(r.body.snapToken, undefined);
    } finally {
      await down.close();
    }
  });

  await t.test('TC-05 settlement notification marks the order paid', async () => {
    const order = await newOrder(baseUrl);
    const r = await post(baseUrl, '/api/notifications', notification(order));
    assert.equal(r.status, 200);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'paid');
  });

  await t.test('TC-06 deny notification marks the order failed', async () => {
    const order = await newOrder(baseUrl);
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'deny' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'failed');
  });

  await t.test('TC-07 expire notification marks the order expired', async () => {
    const order = await newOrder(baseUrl);
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'expire' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'expired');
  });

  await t.test('TC-08 pending notification keeps the order pending', async () => {
    const order = await newOrder(baseUrl);
    const r = await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'pending' }));
    assert.equal(r.status, 200);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'pending_payment');
  });

  await t.test('TC-09 card capture with fraud challenge does not mark the order paid', async () => {
    const order = await newOrder(baseUrl);
    await post(
      baseUrl,
      '/api/notifications',
      notification(order, { transaction_status: 'capture', fraud_status: 'challenge' })
    );
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'pending_payment');
  });

  await t.test('TC-10 wrong signature is rejected and the order is unchanged (security S-01)', async () => {
    const order = await newOrder(baseUrl);
    const r = await post(baseUrl, '/api/notifications', notification(order, { signature_key: 'f'.repeat(128) }));
    assert.equal(r.status, 403);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'pending_payment');
  });

  await t.test('TC-11 signature made with another key is rejected (security S-01)', async () => {
    const order = await newOrder(baseUrl);
    const n = notification(order);
    n.signature_key = signatureFor(n, 'some-other-server-key');
    const r = await post(baseUrl, '/api/notifications', n);
    assert.equal(r.status, 403);
  });

  await t.test('TC-12 amount in the notification must match the order (security S-03)', async () => {
    const order = await newOrder(baseUrl, 'sku-backpack', 1);
    const r = await post(baseUrl, '/api/notifications', notification(order, { gross_amount: '1000.00' }));
    assert.equal(r.status, 409);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'pending_payment');
  });

  await t.test('TC-13 duplicate notification is accepted once and not applied twice (security S-04)', async () => {
    const order = await newOrder(baseUrl);
    const n = notification(order);
    const first = await post(baseUrl, '/api/notifications', n);
    const second = await post(baseUrl, '/api/notifications', n);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal(second.body.duplicate, true);
    const { body } = await getOrder(baseUrl, order.orderId);
    assert.equal(body.status, 'paid');
    assert.equal(body.history.filter((h) => h.status === 'paid').length, 1);
  });

  await t.test('TC-14 a late settlement cannot revive an expired order', async () => {
    const order = await newOrder(baseUrl);
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'expire' }));
    const late = await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'settlement' }));
    assert.equal(late.status, 200);
    assert.equal(late.body.ignored, true);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'expired');
  });

  await t.test('TC-15 partial refund then full refund after payment', async () => {
    const order = await newOrder(baseUrl);
    await post(baseUrl, '/api/notifications', notification(order));
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'partial_refund' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'partially_refunded');
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'refund' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'refunded');
  });

  await t.test('TC-16 refund on an unpaid order is ignored', async () => {
    const order = await newOrder(baseUrl);
    const r = await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'refund' }));
    assert.equal(r.status, 200);
    assert.equal(r.body.ignored, true);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'pending_payment');
  });

  await t.test('TC-17 unknown order returns 404', async () => {
    const ghost = { orderId: 'ORDER-does-not-exist', amount: 1000 };
    const r = await post(baseUrl, '/api/notifications', notification(ghost));
    assert.equal(r.status, 404);
  });

  await t.test('TC-18 missing fields and bad JSON return 400', async () => {
    const missing = await post(baseUrl, '/api/notifications', { order_id: 'x' });
    assert.equal(missing.status, 400);
    const broken = await post(baseUrl, '/api/notifications', '{"order_id":', true);
    assert.equal(broken.status, 400);
  });

  await t.test('TC-19 unknown transaction status returns 400', async () => {
    const order = await newOrder(baseUrl);
    const r = await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'teleport' }));
    assert.equal(r.status, 400);
  });

  await t.test('TC-20 webhooks are verified with the Signature Secret Key, not the server key (BUG-001)', async (t2) => {
    const signatureKey = 'separate-signature-secret-key';
    const separate = await startServer(fakeSnap, { signatureKey });
    t2.after(separate.close);
    const order = await newOrder(separate.baseUrl);

    const oldKey = await post(separate.baseUrl, '/api/notifications', notification(order));
    assert.equal(oldKey.status, 403);

    const n = notification(order);
    n.signature_key = signatureFor(n, signatureKey);
    const r = await post(separate.baseUrl, '/api/notifications', n);
    assert.equal(r.status, 200);
    assert.equal((await getOrder(separate.baseUrl, order.orderId)).body.status, 'paid');
  });

  await t.test('TC-21 built-in object names are not accepted as products (BUG-003)', async () => {
    for (const productId of ['constructor', 'toString', '__proto__']) {
      const r = await post(baseUrl, '/api/orders', { productId, quantity: 1 });
      assert.equal(r.status, 400, productId);
      assert.equal(r.body.error, 'unknown_product');
    }
  });

  await t.test('TC-22 a captured payment that is cancelled is no longer paid (BUG-004)', async () => {
    const order = await newOrder(baseUrl);
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'capture' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'paid');
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'cancel' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'failed');
    // A late copy of the first notification must not bring the payment back.
    await post(baseUrl, '/api/notifications', notification(order, { transaction_status: 'capture' }));
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'failed');
  });

  await t.test('TC-23 a retry after a denied card marks the order paid (BUG-005)', async () => {
    const order = await newOrder(baseUrl);
    const denied = notification(order, { transaction_status: 'deny', transaction_id: 'attempt-1' });
    const paid = notification(order, { transaction_status: 'capture', transaction_id: 'attempt-2' });
    await post(baseUrl, '/api/notifications', denied);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'failed');
    await post(baseUrl, '/api/notifications', paid);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'paid');
  });

  await t.test('TC-24 a late deny from an earlier attempt does not undo a payment (BUG-005)', async () => {
    const order = await newOrder(baseUrl);
    const paid = notification(order, { transaction_status: 'capture', transaction_id: 'attempt-2' });
    const lateDeny = notification(order, { transaction_status: 'deny', transaction_id: 'attempt-1' });
    await post(baseUrl, '/api/notifications', paid);
    const r = await post(baseUrl, '/api/notifications', lateDeny);
    assert.equal(r.body.ignored, true);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'paid');

    // Cancelling the attempt that paid still counts, and that attempt cannot come back.
    await post(baseUrl, '/api/notifications', { ...paid, transaction_status: 'cancel' });
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'failed');
    await post(baseUrl, '/api/notifications', paid);
    assert.equal((await getOrder(baseUrl, order.orderId)).body.status, 'failed');
  });

  await t.test('TC-25 card payments ask for 3-D Secure (BUG-006)', async (t2) => {
    let sent;
    const spy = { createTransaction: async (params) => { sent = params; return { token: 't', redirect_url: 'u' }; } };
    const server = await startServer(spy);
    t2.after(server.close);
    await newOrder(server.baseUrl);
    assert.deepEqual(sent.credit_card, { secure: true });
  });
});

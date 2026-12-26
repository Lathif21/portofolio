'use strict';

// Small load generator (no dependencies, Node 20+).
// Runs the same user journey as the JMeter plan against YOUR OWN local checkout app:
//   create order -> send a signed "settlement" webhook -> read the order back.
//
// Usage:  node scripts/load-test.js [--users 20] [--duration 20] [--url http://localhost:3000]
// Start the target first:  (in projects/payment-gateway)  npm run start:fake
const crypto = require('crypto');

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const BASE = arg('url', 'http://localhost:3000');
const USERS = Number(arg('users', 20));
const DURATION_S = Number(arg('duration', 20));
const SERVER_KEY = process.env.SERVER_KEY || 'SB-Mid-server-local-load-test';
const P95_LIMIT_MS = Number(arg('p95', 500));
const MAX_ERROR_RATE = Number(arg('maxerr', 1)); // percent

if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.error('Refusing to run: load tests are only allowed against localhost.');
  process.exit(2);
}

const samples = { create: [], webhook: [], read: [] };
let errors = 0;
let total = 0;

async function timed(name, fn) {
  const t0 = performance.now();
  let ok = false;
  try {
    ok = await fn();
  } catch (_) {
    ok = false;
  }
  samples[name].push(performance.now() - t0);
  total++;
  if (!ok) errors++;
  return ok;
}

async function journey() {
  let order;
  const created = await timed('create', async () => {
    const r = await fetch(`${BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'sku-backpack', quantity: 1 }),
    });
    if (r.status !== 201) return false;
    order = await r.json();
    return true;
  });
  if (!created) return;

  await timed('webhook', async () => {
    const n = {
      order_id: order.orderId,
      status_code: '200',
      gross_amount: `${order.amount}.00`,
      transaction_status: 'settlement',
      fraud_status: 'accept',
    };
    n.signature_key = crypto
      .createHash('sha512')
      .update(`${n.order_id}${n.status_code}${n.gross_amount}${SERVER_KEY}`)
      .digest('hex');
    const r = await fetch(`${BASE}/api/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(n),
    });
    return r.status === 200;
  });

  await timed('read', async () => {
    const r = await fetch(`${BASE}/api/orders/${order.orderId}`);
    if (r.status !== 200) return false;
    return (await r.json()).status === 'paid';
  });
}

function pct(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

async function worker(stopAt) {
  while (Date.now() < stopAt) {
    await journey();
  }
}

(async () => {
  console.log(`Load test: ${USERS} virtual users for ${DURATION_S}s against ${BASE}`);
  const start = Date.now();
  const stopAt = start + DURATION_S * 1000;
  await Promise.all(Array.from({ length: USERS }, () => worker(stopAt)));
  const secs = (Date.now() - start) / 1000;

  console.log('\nstep      count   avg ms   p95 ms   p99 ms   max ms');
  let worstP95 = 0;
  for (const [name, arr] of Object.entries(samples)) {
    const s = [...arr].sort((a, b) => a - b);
    const avg = s.reduce((a, b) => a + b, 0) / (s.length || 1);
    const p95 = pct(s, 95);
    worstP95 = Math.max(worstP95, p95);
    console.log(
      `${name.padEnd(8)}${String(s.length).padStart(7)}${avg.toFixed(1).padStart(9)}${p95.toFixed(1).padStart(9)}${pct(s, 99).toFixed(1).padStart(9)}${(s[s.length - 1] || 0).toFixed(1).padStart(9)}`
    );
  }
  const errRate = total ? (errors / total) * 100 : 100;
  console.log(`\nrequests: ${total}   throughput: ${(total / secs).toFixed(1)}/s   errors: ${errors} (${errRate.toFixed(2)}%)`);

  const pass = errRate <= MAX_ERROR_RATE && worstP95 <= P95_LIMIT_MS;
  console.log(`threshold: p95 <= ${P95_LIMIT_MS} ms and errors <= ${MAX_ERROR_RATE}%  ->  ${pass ? 'PASS' : 'FAIL'}`);
  process.exit(pass ? 0 : 1);
})();

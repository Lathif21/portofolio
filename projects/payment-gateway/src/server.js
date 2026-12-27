'use strict';

require('dotenv').config();
const { createApp } = require('./app');

const port = process.env.PORT || 3000;
const fakeMode = process.env.FAKE_GATEWAY === '1';

let serverKey = process.env.MIDTRANS_SERVER_KEY;
let clientKey = process.env.MIDTRANS_CLIENT_KEY;
// Accounts opened before 28 October 2026 may have one value for both keys.
let signatureKey = process.env.MIDTRANS_SIGNATURE_KEY || serverKey;
let snap;

if (fakeMode) {
  // Local load-test mode: no Midtrans account and no network calls.
  const { createFakeSnap } = require('./fakeSnap');
  // Fixed keys, so a real .env file cannot break the signatures made by the load tests.
  serverKey = 'SB-Mid-server-local-load-test';
  clientKey = 'SB-Mid-client-local-load-test';
  signatureKey = serverKey;
  snap = createFakeSnap();
  console.log('FAKE_GATEWAY=1: payments are simulated, Midtrans is not contacted.');
} else {
  if (!serverKey || !clientKey) {
    console.error('Missing MIDTRANS_SERVER_KEY or MIDTRANS_CLIENT_KEY. Copy .env.example to .env first.');
    process.exit(1);
  }
  if (!serverKey.startsWith('SB-')) {
    console.error('This lab only runs with SANDBOX keys (they start with "SB-").');
    process.exit(1);
  }
  const midtransClient = require('midtrans-client');
  snap = new midtransClient.Snap({ isProduction: false, serverKey, clientKey });
}

const app = createApp({ serverKey, signatureKey, clientKey, snap });

app.listen(port, () => {
  console.log(`Checkout lab running on http://localhost:${port}`);
  if (!fakeMode) {
    console.log('Set the sandbox Payment Notification URL to <your public URL>/api/notifications');
  }
});

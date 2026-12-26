'use strict';

require('dotenv').config();
const { createApp } = require('./app');

const port = process.env.PORT || 3000;
const fakeMode = process.env.FAKE_GATEWAY === '1';

let serverKey = process.env.MIDTRANS_SERVER_KEY;
let clientKey = process.env.MIDTRANS_CLIENT_KEY;
let snap;

if (fakeMode) {
  // Local load-test mode: no Midtrans account and no network calls.
  const { createFakeSnap } = require('./fakeSnap');
  serverKey = serverKey || 'SB-Mid-server-local-load-test';
  clientKey = clientKey || 'SB-Mid-client-local-load-test';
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

const app = createApp({ serverKey, clientKey, snap });

app.listen(port, () => {
  console.log(`Checkout lab running on http://localhost:${port}`);
  if (!fakeMode) {
    console.log('Set the sandbox Payment Notification URL to <your public URL>/api/notifications');
  }
});

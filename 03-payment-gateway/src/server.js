'use strict';

require('dotenv').config();
const midtransClient = require('midtrans-client');
const { createApp } = require('./app');

const serverKey = process.env.MIDTRANS_SERVER_KEY;
const clientKey = process.env.MIDTRANS_CLIENT_KEY;
const port = process.env.PORT || 3000;

if (!serverKey || !clientKey) {
  console.error('Missing MIDTRANS_SERVER_KEY or MIDTRANS_CLIENT_KEY. Copy .env.example to .env first.');
  process.exit(1);
}
if (!serverKey.startsWith('SB-')) {
  console.error('This lab only runs with SANDBOX keys (they start with "SB-").');
  process.exit(1);
}

const snap = new midtransClient.Snap({ isProduction: false, serverKey, clientKey });
const app = createApp({ serverKey, clientKey, snap });

app.listen(port, () => {
  console.log(`Checkout lab running on http://localhost:${port}`);
  console.log('Set the sandbox Payment Notification URL to <your public URL>/api/notifications');
});

'use strict';

// Stand-in for the Midtrans Snap client, used ONLY for local load tests so that
// performance tests never send traffic to the Midtrans sandbox.
// Start with: FAKE_GATEWAY=1 npm start
function createFakeSnap() {
  return {
    async createTransaction(params) {
      const id = params.transaction_details.order_id;
      return {
        token: `fake-token-${id}`,
        redirect_url: `http://localhost/fake-redirect/${id}`,
      };
    },
  };
}

module.exports = { createFakeSnap };

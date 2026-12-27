'use strict';

// Order statuses used by this app.
const ORDER = {
  PENDING: 'pending_payment',
  PAID: 'paid',
  FAILED: 'failed',
  EXPIRED: 'expired',
  PARTIALLY_REFUNDED: 'partially_refunded',
  REFUNDED: 'refunded',
};

// Which status may follow which. Anything else is ignored, so a late or
// repeated notification cannot move an order backwards (for example an
// expired order must never become paid). OrderStore.attemptAllows adds a
// second rule for orders with several payment attempts.
const ALLOWED = {
  [ORDER.PENDING]: [ORDER.PAID, ORDER.FAILED, ORDER.EXPIRED],
  // A paid order can still fail: a captured card payment can be cancelled before
  // settlement, and Midtrans documents rare reversals (settlement -> deny).
  [ORDER.PAID]: [ORDER.FAILED, ORDER.PARTIALLY_REFUNDED, ORDER.REFUNDED],
  [ORDER.PARTIALLY_REFUNDED]: [ORDER.REFUNDED],
  // The customer can try again in the same payment window after a denied card.
  [ORDER.FAILED]: [ORDER.PAID],
  [ORDER.EXPIRED]: [],
  [ORDER.REFUNDED]: [],
};

/**
 * Translate a Midtrans notification into an order status.
 * Midtrans values: capture, settlement, pending, deny, cancel, expire,
 * failure, refund, partial_refund. For card payments, "capture" is only a
 * success when fraud_status is "accept".
 */
function mapStatus(transactionStatus, fraudStatus) {
  switch (transactionStatus) {
    case 'settlement':
      return ORDER.PAID;
    case 'capture':
      return fraudStatus === 'accept' ? ORDER.PAID : ORDER.PENDING;
    case 'pending':
      return ORDER.PENDING;
    case 'deny':
    case 'cancel':
    case 'failure':
      return ORDER.FAILED;
    case 'expire':
      return ORDER.EXPIRED;
    case 'partial_refund':
      return ORDER.PARTIALLY_REFUNDED;
    case 'refund':
      return ORDER.REFUNDED;
    default:
      return null;
  }
}

function canTransition(from, to) {
  return (ALLOWED[from] || []).includes(to);
}

module.exports = { ORDER, mapStatus, canTransition };

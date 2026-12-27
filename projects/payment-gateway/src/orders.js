'use strict';

const crypto = require('crypto');
const { ORDER } = require('./status');

// The price list lives on the server. The browser only sends a product id and
// a quantity, so a customer cannot choose their own price (see
// docs/security-checks.md, check S-02).
const PRODUCTS = {
  'sku-notebook': { id: 'sku-notebook', name: 'Notebook A5', price: 25000 },
  'sku-backpack': { id: 'sku-backpack', name: 'Backpack', price: 250000 },
  'sku-headset': { id: 'sku-headset', name: 'Headset', price: 175000 },
};

class OrderStore {
  constructor() {
    this.orders = new Map();
    // orderId -> { paidBy, ended }: which Midtrans transaction paid, and which ones failed.
    this.attempts = new Map();
  }

  create(product, quantity) {
    const orderId = `ORDER-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const order = {
      orderId,
      productId: product.id,
      productName: product.name,
      quantity,
      amount: product.price * quantity,
      status: ORDER.PENDING,
      history: [{ status: ORDER.PENDING, at: new Date().toISOString() }],
    };
    this.orders.set(orderId, order);
    this.attempts.set(orderId, { paidBy: undefined, ended: new Set() });
    return order;
  }

  get(orderId) {
    return this.orders.get(orderId);
  }

  // One order can have several attempts, each with its own transaction_id.
  // - failed -> paid: only a new attempt counts, not a late copy of one that ended.
  // - paid -> failed: only the attempt that paid can undo the payment.
  attemptAllows(order, next, transactionId) {
    const { paidBy, ended } = this.attempts.get(order.orderId);
    if (order.status === ORDER.FAILED && next === ORDER.PAID) {
      return Boolean(transactionId) && !ended.has(transactionId);
    }
    if (order.status === ORDER.PAID && next === ORDER.FAILED) return transactionId === paidBy;
    return true;
  }

  setStatus(order, status, transactionId) {
    const attempt = this.attempts.get(order.orderId);
    if (status === ORDER.PAID) attempt.paidBy = transactionId;
    if (status === ORDER.FAILED) attempt.ended.add(transactionId);
    order.status = status;
    order.history.push({ status, at: new Date().toISOString() });
  }
}

module.exports = { OrderStore, PRODUCTS };

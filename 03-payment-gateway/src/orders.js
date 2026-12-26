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
    return order;
  }

  get(orderId) {
    return this.orders.get(orderId);
  }

  setStatus(order, status) {
    order.status = status;
    order.history.push({ status, at: new Date().toISOString() });
  }
}

module.exports = { OrderStore, PRODUCTS };

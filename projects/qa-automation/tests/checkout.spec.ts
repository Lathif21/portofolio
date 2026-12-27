import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CheckoutPage } from './pages/CheckoutPage';

test.describe('Checkout', () => {
  let checkout: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user', 'secret_sauce');
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.openCart();
    checkout = new CheckoutPage(page);
    await checkout.startCheckout();
  });

  test('TC-K01 full purchase completes', async () => {
    await checkout.fillInfo('Test', 'User', '60111');
    await checkout.finish();
    await checkout.expectOrderComplete();
  });

  test('TC-K02 first name is required', async () => {
    await checkout.fillInfo('', 'User', '60111');
    await checkout.expectError('First Name is required');
  });

  test('TC-K03 last name is required', async () => {
    await checkout.fillInfo('Test', '', '60111');
    await checkout.expectError('Last Name is required');
  });

  test('TC-K04 postal code is required', async () => {
    await checkout.fillInfo('Test', 'User', '');
    await checkout.expectError('Postal Code is required');
  });
});

// Separate block: this test needs two products in the cart.
test.describe('Checkout totals', () => {
  test('TC-X04 item total and tax add up to the total', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const checkout = new CheckoutPage(page);
    await login.open();
    await login.login('standard_user', 'secret_sauce');
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.addToCart('sauce-labs-bike-light');
    await inventory.openCart();
    await checkout.startCheckout();
    await checkout.fillInfo('Test', 'User', '60111');

    const subtotal = await checkout.amount('subtotal');
    const prices = await checkout.itemPrices();
    expect(prices).toHaveLength(2);
    expect(subtotal).toBeCloseTo(prices[0] + prices[1], 2);
    expect(await checkout.amount('total')).toBeCloseTo(subtotal + (await checkout.amount('tax')), 2);
  });
});

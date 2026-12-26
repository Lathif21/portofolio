import { test } from '@playwright/test';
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

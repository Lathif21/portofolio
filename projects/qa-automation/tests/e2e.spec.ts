import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';

// The whole shopping journey in one test, with no setup hidden in beforeEach.
test.describe('End to end', () => {
  test('TC-E01 shopper logs in, chooses a product, opens the cart and checks out', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await test.step('1. Log in', async () => {
      await login.open();
      await login.login('standard_user', 'secret_sauce');
      await inventory.expectLoaded();
    });

    await test.step('2. Choose a product', async () => {
      await inventory.addToCart('sauce-labs-backpack');
      expect(await inventory.cartCount()).toBe(1);
    });

    await test.step('3. Open the cart', async () => {
      await inventory.openCart();
      await cart.expectLoaded();
      await cart.expectItems(['Sauce Labs Backpack']);
    });

    await test.step('4. Check out', async () => {
      await checkout.startCheckout();
      await checkout.fillInfo('Test', 'User', '60111');
      await checkout.finish();
      await checkout.expectOrderComplete();
    });
  });
});

import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';

test.describe('Inventory and cart', () => {
  let inventory: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user', 'secret_sauce');
    inventory = new InventoryPage(page);
    await inventory.expectLoaded();
  });

  test('TC-C01 adding an item updates the cart badge', async () => {
    await inventory.addToCart('sauce-labs-backpack');
    expect(await inventory.cartCount()).toBe(1);
  });

  test('TC-C02 removing an item clears the cart badge', async () => {
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.removeFromCart('sauce-labs-backpack');
    expect(await inventory.cartCount()).toBe(0);
  });

  test('TC-C03 sort by price low to high', async () => {
    await inventory.sortBy('lohi');
    const prices = await inventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-C04 sort by price high to low', async () => {
    await inventory.sortBy('hilo');
    const prices = await inventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });
});

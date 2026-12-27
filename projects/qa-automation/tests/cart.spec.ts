import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';
import { ProductPage } from './pages/ProductPage';

const ALL_PRODUCTS = [
  { slug: 'sauce-labs-backpack', name: 'Sauce Labs Backpack' },
  { slug: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light' },
  { slug: 'sauce-labs-bolt-t-shirt', name: 'Sauce Labs Bolt T-Shirt' },
  { slug: 'sauce-labs-fleece-jacket', name: 'Sauce Labs Fleece Jacket' },
  { slug: 'sauce-labs-onesie', name: 'Sauce Labs Onesie' },
  { slug: 'test.allthethings()-t-shirt-(red)', name: 'Test.allTheThings() T-Shirt (Red)' },
];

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

  test.describe('Negative', () => {
    test('TC-C05 cart is blocked after logout, including the back button', async ({ page }) => {
      const login = new LoginPage(page);
      await inventory.addToCart('sauce-labs-backpack');
      await inventory.logout();
      await page.goBack();
      await login.expectError("You can only access '/inventory.html' when you are logged in");
      await new CartPage(page).open();
      await login.expectError("You can only access '/cart.html' when you are logged in");
    });

    for (const id of ['999', '-1', 'abc', '']) {
      test(`TC-C06 invalid product id "${id}" shows item not found`, async ({ page }) => {
        const product = new ProductPage(page);
        await product.open(id);
        await product.expectNotFound();
      });
    }

    // test.fail() = known bug in SauceDemo. The test asserts the CORRECT behaviour,
    // so it will be reported as soon as the bug is fixed.
    test('TC-C07 checkout is not possible with an empty cart', async ({ page }) => {
      test.fail(true, 'Known bug: an empty cart can be checked out for $0.00');
      const cart = new CartPage(page);
      await inventory.openCart();
      await cart.expectItems([]);
      await cart.checkout();
      await expect(page).not.toHaveURL(/checkout-step-one\.html/);
    });

    test('TC-C08 a product that does not exist cannot be added', async ({ page }) => {
      test.fail(true, 'Known bug: badge shows 1 but the cart page is empty');
      const product = new ProductPage(page);
      await product.open('999');
      await product.expectNotFound();
      await product.addToCart();
      await inventory.expectCartCount(0);
    });
  });

  test.describe('Edge', () => {
    test('TC-C09 every product can be in the cart at once', async ({ page }) => {
      for (const { slug } of ALL_PRODUCTS) await inventory.addToCart(slug);
      await inventory.expectCartCount(ALL_PRODUCTS.length);
      await inventory.openCart();
      await new CartPage(page).expectItems(ALL_PRODUCTS.map((p) => p.name));
    });

    test('TC-C10 removing the middle item keeps the others', async ({ page }) => {
      const cart = new CartPage(page);
      for (const { slug } of ALL_PRODUCTS.slice(0, 3)) await inventory.addToCart(slug);
      await inventory.openCart();
      await cart.removeItem(ALL_PRODUCTS[1].slug);
      await cart.expectItems([ALL_PRODUCTS[0].name, ALL_PRODUCTS[2].name]);
      await inventory.expectCartCount(2);
    });

    test('TC-C11 removing the last item on the cart page empties the cart', async ({ page }) => {
      const cart = new CartPage(page);
      await inventory.addToCart('sauce-labs-backpack');
      await inventory.openCart();
      await cart.removeItem('sauce-labs-backpack');
      await cart.expectItems([]);
      await inventory.expectCartCount(0);
    });

    test('TC-C12 adding again after removing does not duplicate the item', async ({ page }) => {
      await inventory.addToCart('sauce-labs-backpack');
      await inventory.removeFromCart('sauce-labs-backpack');
      await inventory.addToCart('sauce-labs-backpack');
      await inventory.expectCartCount(1);
      await inventory.openCart();
      await new CartPage(page).expectItems(['Sauce Labs Backpack']);
    });

    test('TC-C13 cart survives a page refresh', async ({ page }) => {
      await inventory.addToCart('sauce-labs-backpack');
      await page.reload();
      await inventory.expectCartCount(1);
      await inventory.expectInCart('sauce-labs-backpack');
    });

    test('TC-C14 cart survives logout and login', async ({ page }) => {
      await inventory.addToCart('sauce-labs-backpack');
      await inventory.logout();
      await new LoginPage(page).login('standard_user', 'secret_sauce');
      await inventory.expectLoaded();
      await inventory.expectCartCount(1);
      await inventory.expectInCart('sauce-labs-backpack');
    });

    test('TC-C15 sorting does not change the cart', async () => {
      await inventory.addToCart('sauce-labs-onesie');
      await inventory.sortBy('hilo');
      await inventory.expectCartCount(1);
      await inventory.expectInCart('sauce-labs-onesie');
    });
  });
});

// Separate block: these tests must start without the login in beforeEach.
test.describe('Cart without login', () => {
  test('TC-C16 opening the cart URL directly is blocked', async ({ page }) => {
    await new CartPage(page).open();
    await new LoginPage(page).expectError("You can only access '/cart.html' when you are logged in");
  });
});

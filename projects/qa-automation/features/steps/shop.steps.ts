import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ShopWorld } from '../support/world';

Given('I am on the login page', async function (this: ShopWorld) {
  await this.login.open();
});

When('I log in as {string} with password {string}', async function (this: ShopWorld, user: string, password: string) {
  await this.login.login(user, password);
});

Then('I see the products page', async function (this: ShopWorld) {
  await this.inventory.expectLoaded();
});

Then('I see the error {string}', async function (this: ShopWorld, text: string) {
  await this.login.expectError(text);
});

When('I add the {string} to the cart', async function (this: ShopWorld, slug: string) {
  await this.inventory.addToCart(slug);
});

Then('the cart shows {int} item', async function (this: ShopWorld, count: number) {
  expect(await this.inventory.cartCount()).toBe(count);
});

When('I go to checkout and enter {string}, {string} and {string}', async function (this: ShopWorld, first: string, last: string, zip: string) {
  await this.inventory.openCart();
  await this.checkout.startCheckout();
  await this.checkout.fillInfo(first, last, zip);
});

When('I finish the order', async function (this: ShopWorld) {
  await this.checkout.finish();
});

Then('I see the order confirmation', async function (this: ShopWorld) {
  await this.checkout.expectOrderComplete();
});

Then('I see the checkout error {string}', async function (this: ShopWorld, text: string) {
  await this.checkout.expectError(text);
});

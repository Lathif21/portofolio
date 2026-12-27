import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto('/cart.html');
  }

  async removeItem(slug: string) {
    await this.page.locator(`[data-test="remove-${slug}"]`).click();
  }

  async checkout() {
    await this.page.locator('[data-test="checkout"]').click();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.page.locator('[data-test="title"]')).toHaveText('Your Cart');
  }

  async expectItems(names: string[]) {
    await expect(this.page.locator('[data-test="inventory-item-name"]')).toHaveText(names);
  }
}

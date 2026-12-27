import { Page, expect } from '@playwright/test';

export class ProductPage {
  constructor(private page: Page) {}

  async open(id: string) {
    await this.page.goto(`/inventory-item.html?id=${id}`);
  }

  async addToCart() {
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
  }

  async expectNotFound() {
    await expect(this.page.locator('[data-test="inventory-item-name"]')).toHaveText('ITEM NOT FOUND');
  }
}

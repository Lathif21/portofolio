import { Page, expect } from '@playwright/test';

export class InventoryPage {
  constructor(private page: Page) {}

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.page.locator('[data-test="title"]')).toHaveText('Products');
  }

  async addToCart(slug: string) {
    await this.page.locator(`[data-test="add-to-cart-${slug}"]`).click();
  }

  async removeFromCart(slug: string) {
    await this.page.locator(`[data-test="remove-${slug}"]`).click();
  }

  async cartCount(): Promise<number> {
    const badge = this.page.locator('[data-test="shopping-cart-badge"]');
    return (await badge.count()) === 0 ? 0 : Number(await badge.innerText());
  }

  // Waits for the badge to settle; the badge is not rendered at all for an empty cart.
  async expectCartCount(count: number) {
    const badge = this.page.locator('[data-test="shopping-cart-badge"]');
    if (count === 0) await expect(badge).toHaveCount(0);
    else await expect(badge).toHaveText(String(count));
  }

  async expectInCart(slug: string) {
    await expect(this.page.locator(`[data-test="remove-${slug}"]`)).toBeVisible();
  }

  async logout() {
    await this.page.locator('#react-burger-menu-btn').click();
    await this.page.locator('[data-test="logout-sidebar-link"]').click();
  }

  async openSpinnerCatalog() {
    await this.page.locator('#react-burger-menu-btn').click();
    await this.page.locator('[data-test="dynamic-catalog-sidebar-link"]').click();
    await this.page.locator('[data-test="dynamic-catalog-spinner-link"]').click();
    await expect(this.page).toHaveURL(/dynamic-catalog-spinner\.html/);
  }

  async openCart() {
    await this.page.locator('[data-test="shopping-cart-link"]').click();
  }

  async sortBy(value: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.page.locator('[data-test="product-sort-container"]').selectOption(value);
  }

  async prices(): Promise<number[]> {
    const texts = await this.page.locator('[data-test="inventory-item-price"]').allInnerTexts();
    return texts.map((t) => Number(t.replace('$', '')));
  }
}

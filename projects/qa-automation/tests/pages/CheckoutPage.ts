import { Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private page: Page) {}

  async startCheckout() {
    await this.page.locator('[data-test="checkout"]').click();
  }

  async fillInfo(first: string, last: string, zip: string) {
    await this.page.locator('[data-test="firstName"]').fill(first);
    await this.page.locator('[data-test="lastName"]').fill(last);
    await this.page.locator('[data-test="postalCode"]').fill(zip);
    await this.page.locator('[data-test="continue"]').click();
  }

  async itemPrices(): Promise<number[]> {
    const texts = await this.page.locator('[data-test="inventory-item-price"]').allInnerTexts();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  // Reads an amount such as "Item total: $39.98" as 39.98.
  async amount(line: 'subtotal' | 'tax' | 'total'): Promise<number> {
    const text = await this.page.locator(`[data-test="${line}-label"]`).innerText();
    return Number(text.split('$')[1]);
  }

  async finish() {
    await this.page.locator('[data-test="finish"]').click();
  }

  async expectError(text: string) {
    await expect(this.page.locator('[data-test="error"]')).toContainText(text);
  }

  async expectOrderComplete() {
    await expect(this.page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
    // A broken or still-loading image has a naturalWidth of 0.
    await expect(this.page.locator('[data-test="pony-express"]')).not.toHaveJSProperty('naturalWidth', 0);
  }
}

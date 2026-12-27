import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.page.locator('[data-test="username"]').fill(username);
    await this.page.locator('[data-test="password"]').fill(password);
    await this.page.locator('[data-test="login-button"]').click();
  }

  async expectError(text: string) {
    await expect(this.page.locator('[data-test="error"]')).toContainText(text);
  }

  async expectLoaded() {
    await expect(this.page.locator('[data-test="login-button"]')).toBeVisible();
  }

  // The checks below are soft, so one run reports every problem with the message.
  // Call expectError first: the two message checks read the page once, without waiting.
  async expectFriendlyError() {
    const text = await this.page.locator('[data-test="error"]').innerText();
    expect.soft(text, 'error should not show a page path').not.toContain('.html');
    expect.soft(text, 'error should use plain language').not.toContain('Epic sadface');
  }

  async expectErrorFitsBox() {
    const box = this.page.locator('.error-message-container');
    const hidden = await box.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect.soft(hidden, 'error text should not be cut off (hidden pixels)').toBeLessThanOrEqual(0);
  }

  async expectNoError() {
    await expect.soft(this.page.locator('[data-test="error"]'), 'no error should be shown').toHaveCount(0);
  }
}

import { After, Before, IWorldOptions, World, setWorldConstructor, setDefaultTimeout } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium } from '@playwright/test';
import { LoginPage } from '../../tests/pages/LoginPage';
import { InventoryPage } from '../../tests/pages/InventoryPage';
import { CheckoutPage } from '../../tests/pages/CheckoutPage';

setDefaultTimeout(30_000);

// One browser page per scenario. Page objects are shared with the Playwright specs.
export class ShopWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  login!: LoginPage;
  inventory!: InventoryPage;
  checkout!: CheckoutPage;

  constructor(options: IWorldOptions) {
    super(options);
  }

  async start() {
    this.browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
    this.context = await this.browser.newContext({ baseURL: 'https://www.saucedemo.com' });
    this.page = await this.context.newPage();
    this.login = new LoginPage(this.page);
    this.inventory = new InventoryPage(this.page);
    this.checkout = new CheckoutPage(this.page);
  }

  async stop() {
    await this.context?.close();
    await this.browser?.close();
  }
}

setWorldConstructor(ShopWorld);

Before(async function (this: ShopWorld) {
  await this.start();
});

After(async function (this: ShopWorld) {
  await this.stop();
});

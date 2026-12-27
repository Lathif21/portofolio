import { test } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';

// Credentials are published on the SauceDemo login page.
const PASSWORD = 'secret_sauce';

test.describe('Login', () => {
  test('TC-L01 standard user can log in', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user', PASSWORD);
    await new InventoryPage(page).expectLoaded();
  });

  test('TC-L02 locked out user sees an error', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('locked_out_user', PASSWORD);
    await login.expectError('locked out');
  });

  test('TC-L03 wrong password is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user', 'wrong');
    await login.expectError('do not match');
  });

  test('TC-L04 empty username shows a required message', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('', PASSWORD);
    await login.expectError('Username is required');
  });

  test('TC-L05 empty password shows a required message', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user', '');
    await login.expectError('Password is required');
  });

  // test.fail() = known bug in SauceDemo (docs/bugs/BUG-004.md). The test asserts the
  // CORRECT behaviour, so it will be reported once every part of the bug is fixed.
  test('TC-L06 access error is friendly, fits its box and is gone after login', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    await login.open();
    await login.login('standard_user', PASSWORD);
    await inventory.expectLoaded();
    await inventory.openSpinnerCatalog();
    await inventory.logout();
    await login.expectLoaded();
    await page.goBack();
    await login.expectError('logged in');

    // Marked here, not at the top, so a failure in the steps above is still a real failure.
    test.fail(true, 'Known bug BUG-004: technical, cut-off error that returns after login');
    await login.expectFriendlyError();
    await login.expectErrorFitsBox();

    await login.login('standard_user', PASSWORD);
    await inventory.expectLoaded();
    await page.goBack();
    await login.expectNoError();
  });
});

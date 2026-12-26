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
});

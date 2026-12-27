# Test cases

Priority: H = high, M = medium.

**Last run:** 2026-12-27, Chromium on Windows 11. Results come from the automated suite. TC-X01 to TC-X03 were run with one-off browser scripts, because they are not part of the suite.

**Result:** 32 cases, 26 passed, 6 failed.

| ID | Title | Priority | Steps | Expected | Actual | Status | Automated |
|----|-------|----------|-------|----------|--------|--------|-----------|
| TC-L01 | Valid login | H | Open site, enter standard_user / secret_sauce, click Login | Products page opens | As expected | Pass | login.spec.ts |
| TC-L02 | Locked out user | H | Login with locked_out_user | Error says user is locked out | As expected | Pass | login.spec.ts |
| TC-L03 | Wrong password | H | standard_user with a wrong password | Error says credentials do not match | As expected | Pass | login.spec.ts |
| TC-L04 | Empty username | M | Leave username empty, click Login | "Username is required" | As expected | Pass | login.spec.ts |
| TC-L05 | Empty password | M | Leave password empty | "Password is required" | As expected | Pass | login.spec.ts |
| TC-L06 | Access error message (known bug) | M | Log in, open Dynamic Catalog > Spinner, log out, press Back, log in again, press Back | First Back: plain message with no page path, not cut off. Second Back: no error | Shows the page path, text is cut off, error returns after login ([BUG-004](bugs/BUG-004.md)) | Fail | login.spec.ts |
| TC-C01 | Add to cart | H | Add Backpack | Cart badge shows 1 | As expected | Pass | cart.spec.ts |
| TC-C02 | Remove from cart | M | Add then remove Backpack | Badge disappears | As expected | Pass | cart.spec.ts |
| TC-C03 | Sort price low to high | M | Choose "Price (low to high)" | Prices ascending | As expected | Pass | cart.spec.ts |
| TC-C04 | Sort price high to low | M | Choose "Price (high to low)" | Prices descending | As expected | Pass | cart.spec.ts |
| TC-C05 | Cart blocked after logout | H | Add Backpack, log out, press Back, then open /cart.html | Login page with an access error both times | As expected | Pass | cart.spec.ts |
| TC-C06 | Invalid product id | M | Open /inventory-item.html with id 999, -1, abc and empty | ITEM NOT FOUND shown | As expected | Pass | cart.spec.ts |
| TC-C07 | Empty cart checkout (known bug) | H | Open the empty cart, click Checkout | Checkout does not start | Checkout starts and the order completes ([BUG-002](bugs/BUG-002.md)) | Fail | cart.spec.ts |
| TC-C08 | Add nonexistent product (known bug) | M | Open product id 999, click Add to cart | Nothing is added, no badge | Badge shows 1, cart page is empty ([BUG-003](bugs/BUG-003.md)) | Fail | cart.spec.ts |
| TC-C09 | All products in cart | M | Add all 6 products, open cart | Badge shows 6, all 6 listed | As expected | Pass | cart.spec.ts |
| TC-C10 | Remove middle item | M | Add 3 products, remove the second in the cart | Other 2 remain, badge shows 2 | As expected | Pass | cart.spec.ts |
| TC-C11 | Remove last item in cart | M | Add Backpack, open cart, remove it | Cart empty, badge disappears | As expected | Pass | cart.spec.ts |
| TC-C12 | Add again after removing | M | Add, remove, add Backpack | Badge shows 1, listed once | As expected | Pass | cart.spec.ts |
| TC-C13 | Cart after refresh | M | Add Backpack, refresh the page | Backpack still in cart | As expected | Pass | cart.spec.ts |
| TC-C14 | Cart after logout and login | M | Add Backpack, log out, log in again | Backpack still in cart | As expected | Pass | cart.spec.ts |
| TC-C15 | Sorting with item in cart | M | Add Onesie, sort high to low | Onesie still in cart, badge shows 1 | As expected | Pass | cart.spec.ts |
| TC-C16 | Cart without login | H | Open /cart.html without logging in | Login page with an access error | As expected | Pass | cart.spec.ts |
| TC-K01 | Complete purchase | H | Add item, checkout, fill info, finish | "Thank you for your order!" | As expected | Pass | checkout.spec.ts |
| TC-K02 | First name required | M | Leave first name empty on checkout | Error shown | As expected | Pass | checkout.spec.ts |
| TC-K03 | Last name required | M | Leave last name empty | Error shown | As expected | Pass | checkout.spec.ts |
| TC-K04 | Postal code required | M | Leave postal code empty | Error shown | As expected | Pass | checkout.spec.ts |
| TC-E01 | End to end purchase | H | Log in, add Backpack, open cart, check out | Backpack is in the cart, then "Thank you for your order!" | As expected | Pass | e2e.spec.ts |
| TC-X01 | Problem user: product images | M | Login as problem_user, view the product list | Images match products | All 6 products show the same dog photo ([BUG-001](bugs/BUG-001.md)) | Fail | not in suite |
| TC-X02 | Problem user: sorting | M | Login as problem_user, sort by name | List is actually sorted | List stays A to Z for every option ([BUG-005](bugs/BUG-005.md)) | Fail | not in suite |
| TC-X03 | Performance glitch user | M | Login as performance_glitch_user | Login takes no longer than about 1 s | Products page opens after about 5.1 s in 3 of 3 logins (standard_user: under 0.1 s) | Fail | not in suite |
| TC-X04 | Totals on overview page | H | Add 2 items, go to checkout overview | Item total + tax = total | $39.98 + $3.20 = $43.18 | Pass | checkout.spec.ts |
| TC-X05 | Cart persists after logout | M | Add item, logout, login again | Item is still in the cart | Item is still in the cart | Pass | cart.spec.ts (TC-C14) |

## Ideas to extend

- Add visual checks for `problem_user`.
- Run the suite with 2 more browsers in `playwright.config.ts`.

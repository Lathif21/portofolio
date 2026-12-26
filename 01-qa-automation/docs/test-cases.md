# Manual test cases

Priority: H = high, M = medium. Fill "Actual" and "Status" when you run each case. Attach a screenshot for failures.

| ID | Title | Priority | Steps | Expected | Actual | Status | Automated |
|----|-------|----------|-------|----------|--------|--------|-----------|
| TC-L01 | Valid login | H | Open site, enter standard_user / secret_sauce, click Login | Products page opens | | | login.spec.ts |
| TC-L02 | Locked out user | H | Login with locked_out_user | Error says user is locked out | | | login.spec.ts |
| TC-L03 | Wrong password | H | standard_user with a wrong password | Error says credentials do not match | | | login.spec.ts |
| TC-L04 | Empty username | M | Leave username empty, click Login | "Username is required" | | | login.spec.ts |
| TC-L05 | Empty password | M | Leave password empty | "Password is required" | | | login.spec.ts |
| TC-C01 | Add to cart | H | Add Backpack | Cart badge shows 1 | | | cart.spec.ts |
| TC-C02 | Remove from cart | M | Add then remove Backpack | Badge disappears | | | cart.spec.ts |
| TC-C03 | Sort price low to high | M | Choose "Price (low to high)" | Prices ascending | | | cart.spec.ts |
| TC-C04 | Sort price high to low | M | Choose "Price (high to low)" | Prices descending | | | cart.spec.ts |
| TC-K01 | Complete purchase | H | Add item, checkout, fill info, finish | "Thank you for your order!" | | | checkout.spec.ts |
| TC-K02 | First name required | M | Leave first name empty on checkout | Error shown | | | checkout.spec.ts |
| TC-K03 | Last name required | M | Leave last name empty | Error shown | | | checkout.spec.ts |
| TC-K04 | Postal code required | M | Leave postal code empty | Error shown | | | checkout.spec.ts |
| TC-X01 | Problem user: product images | M | Login as problem_user, view the product list | Images match products | | | manual only |
| TC-X02 | Problem user: sorting | M | Login as problem_user, sort by name | List is actually sorted | | | manual only |
| TC-X03 | Performance glitch user | M | Login as performance_glitch_user | Login completes in a reasonable time | | | manual only |
| TC-X04 | Totals on overview page | H | Add 2 items, go to checkout overview | Item total + tax = total | | | idea for next automated test |
| TC-X05 | Cart persists after logout | M | Add item, logout, login again | Decide expected behaviour, then report | | | manual only |

## Ideas to extend

- Add a test for TC-X04 (price maths) using the page objects.
- Add visual checks for `problem_user`.
- Run the suite with 2 more browsers in `playwright.config.ts`.

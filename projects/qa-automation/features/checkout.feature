Feature: Cart and checkout
  As a shopper I want to buy a product so that I receive my order

  Background:
    Given I am on the login page
    And I log in as "standard_user" with password "secret_sauce"

  Scenario: Adding a product updates the cart badge
    When I add the "sauce-labs-backpack" to the cart
    Then the cart shows 1 item

  Scenario: Complete purchase
    When I add the "sauce-labs-backpack" to the cart
    And I go to checkout and enter "Test", "User" and "60111"
    And I finish the order
    Then I see the order confirmation

  Scenario: Checkout needs a postal code
    When I add the "sauce-labs-backpack" to the cart
    And I go to checkout and enter "Test", "User" and ""
    Then I see the checkout error "Postal Code is required"

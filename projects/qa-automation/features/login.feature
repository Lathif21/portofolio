Feature: Login
  As a shopper I want to sign in so that I can buy products

  Scenario: Standard user logs in
    Given I am on the login page
    When I log in as "standard_user" with password "secret_sauce"
    Then I see the products page

  Scenario: Locked out user is blocked
    Given I am on the login page
    When I log in as "locked_out_user" with password "secret_sauce"
    Then I see the error "locked out"

  Scenario Outline: Login with missing or wrong details
    Given I am on the login page
    When I log in as "<username>" with password "<password>"
    Then I see the error "<message>"

    Examples:
      | username      | password | message                |
      | standard_user | wrong    | do not match           |
 | | secret_sauce | Username is required |
      | standard_user | | Password is required   |

# Write-up: SQL injection

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection
**Status:** confirmed at Low and blocked at Impossible, 2026-12-28

## Summary
The "User ID" field puts the typed value straight into an SQL query. A crafted value changes the meaning of the query and returns rows that should not be shown.

## Steps to reproduce
1. Log in to your local DVWA, set security to Low, open SQL Injection.
2. Enter `1`. One user is shown.
3. Enter `1' OR '1'='1`. Every user is shown.
4. Enter `1' UNION SELECT user, password FROM users#`. User names and password hashes from another table appear in the output.

## Evidence
| Input | Rows returned |
|---|---|
| `1` | 1 |
| `1' OR '1'='1` | 5 |
| `1' UNION SELECT user, password FROM users#` | 6 (1 normal row and 5 password hashes) |

Every user is returned:

![All users returned](../evidence/01-sqli-all-users.png)

The password table is reached. The hashes are hidden in this image:

![Password hashes reached](../evidence/01-sqli-union.png)

At Impossible, the same input returns nothing:

![Attack blocked](../evidence/01-sqli-impossible.png)

Automated proof: `tests/test_dvwa_vulnerabilities.py::test_sqli_low_returns_every_user`.

## Root cause
The Low-level code builds the query by joining strings (open **View Source** in DVWA to read it):

```php
$query = "SELECT first_name, last_name FROM users WHERE user_id = '$id';";
```

The input `1' OR '1'='1` turns the query into:

```sql
SELECT first_name, last_name FROM users WHERE user_id = '1' OR '1'='1';
```

`'1'='1'` is always true, so the `WHERE` filter matches every row. The application cannot tell the difference between data (the ID) and code (SQL) because both are in one string.

## Impact
**Rating: High to Critical** on a real shop.
- Read any table the database account can read (customers, orders, password hashes).
- With a powerful database account, also modify or delete data.
- The attack needs no login on a public page and is easy to automate (see write-up 05).

Likelihood is high and impact is high, so this is handled as a top priority.

## Fix
1. **Prepared statements with bound parameters.** The query text and the data travel separately, so data can never become code.
2. **Validate the input type.** An ID should be a number.
3. **Least privilege.** The web app's database user should not be able to read tables it does not need, or write where it only reads.

DVWA's Impossible level does the first two. It uses a PDO prepared statement (`WHERE user_id = (:id) LIMIT 1`) and checks that the value is numeric. It also requires an anti-CSRF token.

## How to retest
```
pytest tests -k sqli
```
- Low: the injected request returns more rows than a normal one.
- Impossible: a normal request returns one row (the control), and the injected request returns none.

## What I learned
The database receives one string, so it cannot know which part came from the user. A prepared statement solves this because the query and the value are sent separately. Checking that an ID is a number helps, but it does not work for fields such as names, where a quote is normal (O'Brien). So validation is a second layer and the prepared statement is the real fix.

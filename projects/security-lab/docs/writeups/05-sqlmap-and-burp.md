# Write-up: Automating SQL injection with sqlmap and Burp Suite

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection
**Status:** sqlmap done on 2026-12-28. Burp Suite (Part A) not done yet.

> Only against your own local DVWA at `127.0.0.1`. Never run sqlmap against a system you do not own.

## Goal
Show that a manual finding (write-up 01) can be confirmed and measured with the standard tools, and write down what each tool adds.

## Part A: Burp Suite (steps, not done yet)
1. Start Burp, open its built-in browser, and log in to DVWA at `http://127.0.0.1:4280`.
2. Set DVWA security to Low and submit the SQL Injection form with `1`.
3. In **Proxy > HTTP history**, find the request `GET /vulnerabilities/sqli/?id=1&Submit=Submit`.
4. Send it to **Repeater**, change `id` to `1' OR '1'='1` and send. Compare the two responses.
5. Note the cookie line. You will need `PHPSESSID` for sqlmap.

## Part B: sqlmap
Get the session cookie from Burp (or browser developer tools), then run:

```
sqlmap -u "http://127.0.0.1:4280/vulnerabilities/sqli/?id=1&Submit=Submit" --cookie="PHPSESSID=<your value>; security=low" --batch --dbs
```

Useful follow-ups (same lab only):
```
sqlmap -u "<same url>" --cookie="<same cookie>" --batch -D dvwa --tables
sqlmap -u "<same url>" --cookie="<same cookie>" --batch -D dvwa -T users --columns
```

Do not dump or publish real password hashes in your write-up. The DVWA users are fake, but keep the habit: show that you can reach the data, and blur or omit the sensitive values.

## Results (sqlmap 1.10.12)
| Item | Result |
|------|--------|
| Injection types found | Boolean-based blind, error-based, time-based blind, UNION query |
| Database | MariaDB 10.11.20 |
| Databases found | 2 (`dvwa`, `information_schema`) |
| Tables in `dvwa` | 5, including `users` with a `password` column |
| Requests to confirm the injection | 182 |
| Time | 7 seconds |

No table contents were dumped.

![sqlmap at Low and Impossible](../evidence/05-sqlmap.png)

## Compare manual and automated
- The manual test shows **why** the attack works: the quote closes the value and the rest becomes SQL. sqlmap only reports that it works.
- sqlmap found three more techniques than the manual `UNION` test. Blind techniques matter when a page shows no data or errors.
- sqlmap sent 182 requests in seconds, and some make the database wait. On a real system this can trigger alarms or slow the service, so scope and permission must be agreed in writing first.

## Fix and retest
Same fix as write-up 01. At Impossible, sqlmap reported that `id` "does not seem to be injectable".

That level also needs a fresh token for every request, so sqlmap ran with `--csrf-token=user_token --csrf-url=<page>`. Without this, every request would be rejected and the result would prove nothing. I checked the traffic log: all 202 responses showed the real form, with no rejected tokens.

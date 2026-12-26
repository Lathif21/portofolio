# Write-up: Automating SQL injection with sqlmap and Burp Suite

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection
**Status:** guide and template. Run it yourself and replace the notes below with your real output.

> Only against your own local DVWA at `127.0.0.1`. Never run sqlmap against a system you do not own.

## Goal
Show that a manual finding (write-up 01) can be confirmed and measured with the standard tools, and write down what each tool adds.

## Part A: Burp Suite (Community edition is enough)
1. Start Burp, open its built-in browser, and log in to DVWA at `http://127.0.0.1:4280`.
2. Set DVWA security to Low and submit the SQL Injection form with `1`.
3. In **Proxy > HTTP history**, find the request `GET /vulnerabilities/sqli/?id=1&Submit=Submit`.
4. Send it to **Repeater**, change `id` to `1' OR '1'='1` and send. Compare the two responses.
5. Note the cookie line. You will need `PHPSESSID` for sqlmap.

Screenshot: the Repeater request and response.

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

## What to record
| Item | Your result |
|------|-------------|
| Injection type sqlmap reports (boolean, error, union, time based) | |
| Database system and version | |
| Number of databases found | |
| Time sqlmap needed compared with the manual test | |

## Compare manual and automated
- What did the manual test teach you that the tool output hides?
- What would you do if the application had a firewall that blocks `OR 1=1`?
- Why must a tester agree the scope and permission before running this on a real system?

## Fix and retest
Same fix as write-up 01. After the Impossible level is set, run sqlmap again. It should report that the parameter does not seem injectable. Add that output as proof of the fix.

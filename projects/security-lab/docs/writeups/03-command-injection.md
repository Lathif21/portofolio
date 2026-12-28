# Write-up: OS command injection

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection
**Status:** confirmed at Low and blocked at Impossible, 2026-12-28

## Summary
The "ping a device" form passes the typed value to a shell command. Adding `;` and a second command makes the server run it too.

## Steps to reproduce
1. Set security to Low and open Command Injection.
2. Enter `127.0.0.1`. Normal ping output appears.
3. Enter `127.0.0.1; echo INJECTED_MARKER`. The marker appears under the ping output, which proves a second command ran.
4. Try `127.0.0.1; whoami` to see which operating system user runs the web server.

## Evidence
`127.0.0.1; whoami` returns the ping result and then `www-data`, the user that runs the web server:

![whoami runs on the server](../evidence/03-cmd-whoami.png)

| Input | Last line of the output |
|---|---|
| `127.0.0.1; echo INJECTED_MARKER` | `INJECTED_MARKER` |
| `127.0.0.1 && echo ALT_AND` | `ALT_AND` |
| `127.0.0.1 \| echo ALT_PIPE` | `ALT_PIPE` |

At Impossible, the input is rejected:

![Invalid IP error](../evidence/03-cmd-impossible.png)

Automated proof: `test_command_injection_low_runs_second_command`.

## Root cause
The code concatenates the input into a command line and runs it in a shell:

```php
$cmd = shell_exec( 'ping  -c 4 ' . $target );
```

A shell treats `;`, `&&`, `|` and backticks as separators. Everything after them is a new command.

## Impact
**Rating: Critical.** The attacker runs commands as the web server user: read files and secrets, download tools, and move on to other systems from the server. This is remote code execution.

## Fix
1. **Do not use a shell** for this. Call a library function, or pass arguments as an array so there is no shell to interpret `;`.
2. **Allow-list validation.** Accept only a valid IPv4 address (four numbers from 0 to 255).
3. **Least privilege.** Run the web server as a user that can do very little.

DVWA's Impossible level splits the input on `.`, checks that all four parts are numbers, and requires a token.

## How to retest
```
pytest tests -k command
```
At Impossible, the page loads normally ("Ping a device") and the marker never appears.

## What I learned
Blocking `;` does not fix this. In my test, `&&` and `|` also ran a second command, and newlines and backticks are other options. A list of forbidden characters is easy to get wrong because one missing item is enough. It is safer to define what is allowed (a valid IP address) and to avoid the shell completely.

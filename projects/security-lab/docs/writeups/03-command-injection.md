# Write-up: Command injection (starter)

**Target:** DVWA (local Docker), security level: low
**Category:** OWASP A03:2021 Injection

## Summary
The "ping a device" form passes your input to a shell command, so adding `;` and another command runs it on the server.

## Steps to reproduce
1. Set security to Low and open Command Injection.
2. Enter `127.0.0.1` and observe the normal ping output.
3. Enter `127.0.0.1; echo INJECTED_MARKER` and observe the extra line.

## Evidence
(Screenshot.) Automated proof: `test_command_injection_low_runs_second_command`.

## Root cause
(Explain how the input reaches the shell.)

## Impact
(Remote code execution is usually rated Critical. Explain why, in your words.)

## Fix
Do not call a shell. Validate the input as an IP address with an allow-list and use a library or argument array.

## How to retest
Re-run the check at the Impossible level and confirm the marker never appears.
